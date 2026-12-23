"""
dataset.py
~~~~~~~~~~

Reads the encoded .npz slices, augments the training ones and gives them
as batches of tensors.
"""

import json
import math
import random

import numpy as np
import torch
import torch.nn.functional as F
from torch.utils.data import DataLoader, Dataset

from configs import get


class SliceDataset(Dataset):

    def __init__(self, folder, training=False):
        self.training = training
        self.files = []
        picker = random.Random(get.seed)

        for scan in sorted(folder.glob("*")):
            if not (scan / "slices.json").is_file():   # unfinished scan
                continue
            files = sorted(scan.glob("*.npz"))

            if training:
                # all tumor slices, and only some of the tumor free ones
                tumor = set(json.loads((scan / "slices.json").read_text())["tumor"])
                with_tumor = [f for f in files if int(f.stem) in tumor]
                without = [f for f in files if int(f.stem) not in tumor]
                keep = round(len(without) * get.tumor_free_keep)
                files = with_tumor + picker.sample(without, keep)

            self.files.extend(files)

    def __len__(self):
        return len(self.files)

    def __getitem__(self, index):
        with np.load(self.files[index]) as data:
            image = torch.from_numpy(data["image"].astype(np.float32))   # (4, H, W)
            label = torch.from_numpy(data["label"].astype(np.int64))     # (H, W)

        if self.training:
            image, label = augment(image, label)
        return image, label


def augment(image, label):
    # left-right flip
    if torch.rand(1).item() < get.flip_probability:
        image = image.flip(1)
        label = label.flip(0)

    # small rotation, same for image and label
    angle = math.radians((torch.rand(1).item() * 2 - 1) * get.max_rotation)
    theta = torch.tensor([[math.cos(angle), -math.sin(angle), 0.0],
                          [math.sin(angle),  math.cos(angle), 0.0]]).unsqueeze(0)
    grid = F.affine_grid(theta, [1, *image.shape], align_corners=False)
    image = F.grid_sample(image[None], grid, mode="bilinear", align_corners=False)[0]
    # nearest, so label values stay 0, 1, 2 or 3
    label = F.grid_sample(label[None, None].float(), grid, mode="nearest",
                          align_corners=False)[0, 0].long()

    # brightness change, brain pixels only
    scale = 1 + (torch.rand(1).item() * 2 - 1) * get.max_scale
    shift = (torch.rand(1).item() * 2 - 1) * get.max_shift
    image = torch.where(image != 0, image * scale + shift, image)

    return image, label


def get_loaders():
    """Returns train, validation and test loaders."""
    loaders = []
    for folder, training in ((get.train, True), (get.validation, False), (get.test, False)):
        dataset = SliceDataset(folder, training)
        loaders.append(DataLoader(dataset,
                                  batch_size=get.batch_size,
                                  shuffle=training and len(dataset) > 0,
                                  num_workers=get.num_workers,
                                  pin_memory=torch.cuda.is_available()))
    return tuple(loaders)
