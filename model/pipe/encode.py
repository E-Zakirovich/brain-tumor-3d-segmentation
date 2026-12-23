"""
encode.py
~~~~~~~~~

One time step. Reads the .nii / .nii.gz scans, normalizes them and saves
every brain slice as a .npz file:

    processed/<split>/<scan>/<slice>.npz
        image  (4, 240, 240)  float16
        label  (240, 240)     uint8
"""

import hashlib
import json
import re
import shutil

import nibabel as nib
import numpy as np

from configs import get

FILE_PATTERN = re.compile(r"^(.+-\d{5}-\d{3})-(seg|t1n|t1c|t2w|t2f)\.nii(\.gz)?$")
SPLITS = ("train", "validation", "test")


def find_scans():
    """Returns {scan name: {modality: file path}} for all complete scans."""
    scans = {}
    for path in get.raw.rglob("*.nii*"):
        match = FILE_PATTERN.match(path.name)
        if match and path.is_file():
            scans.setdefault(match.group(1), {})[match.group(2)] = path

    needed = set(get.modalities) | {"seg"}
    for name in sorted(scans):
        missing = needed - set(scans[name])
        if missing:
            print(f"skipping {name}, missing: {sorted(missing)}")
            del scans[name]
    return scans


def split_of(scan_name):
    """
    The split depends only on the patient id and the seed, so it stays the same
    in every Kaggle session, even if only a part of the data is encoded.
    All timepoints of one patient go to the same split.
    """
    patient = scan_name.rsplit("-", 1)[0]
    digest = hashlib.md5(f"{get.seed}:{patient}".encode()).hexdigest()
    value = int(digest[:8], 16) / 16 ** 8

    if value < get.train_ratio:
        return "train"
    if value < get.train_ratio + get.validation_ratio:
        return "validation"
    return "test"


def normalize(volume):
    """Z-score on brain voxels only. Background stays 0."""
    brain = volume > 0
    result = np.zeros_like(volume)
    if brain.any():
        values = volume[brain]
        result[brain] = (values - values.mean()) / (values.std() + 1e-8)
    return result


def encode_scan(files, target):
    images, brain = [], None
    for modality in get.modalities:
        volume = nib.load(files[modality]).get_fdata(dtype=np.float32)
        brain = (volume > 0) if brain is None else brain | (volume > 0)
        images.append(normalize(volume).astype(np.float16))
    image = np.stack(images)                                   # (4, H, W, slices)
    label = np.asarray(nib.load(files["seg"]).dataobj).astype(np.uint8)

    if label.max() > 3:
        raise ValueError(f"{files['seg']} has label {label.max()}, expected 0 to 3")

    # write to a temporary folder first, so a stopped run leaves no half scans
    temporary = target.with_name(target.name + ".tmp")
    shutil.rmtree(temporary, ignore_errors=True)
    temporary.mkdir(parents=True)

    tumor_slices = []
    for z in range(label.shape[2]):
        if not brain[:, :, z].any():
            continue
        np.savez_compressed(temporary / f"{z:03d}.npz",
                            image=image[:, :, :, z], label=label[:, :, z])
        if label[:, :, z].any():
            tumor_slices.append(z)

    # list of tumor slices, so training does not need to open every file
    (temporary / "slices.json").write_text(json.dumps({"tumor": tumor_slices}))
    temporary.rename(target)


def encode(start=0, count=None):
    """Encodes scans [start : start + count]. Finished scans are skipped."""
    scans = find_scans()
    if not scans:
        raise FileNotFoundError(f"no complete scans found in {get.raw}")

    names = sorted(scans)
    batch = names[start:None if count is None else start + count]
    print(f"found {len(names)} scans, encoding {len(batch)}")

    for number, name in enumerate(batch, start=1):
        split = split_of(name)
        target = get.processed / split / name

        others = [s for s in SPLITS if s != split and (get.processed / s / name).exists()]
        if others:
            raise RuntimeError(f"{name} is already in {others[0]}. "
                               "Seed or ratios changed, delete the processed folder.")

        if target.exists():
            print(f"[{number}/{len(batch)}] {name} already done")
            continue

        encode_scan(scans[name], target)
        print(f"[{number}/{len(batch)}] {name} -> {split}")
