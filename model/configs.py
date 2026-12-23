"""
configs.py
~~~~~~~~~~

With a help of this file, I can store all static settings, paths or other
configurations that needed for whole project. 
"""

import os
from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parent   # the model/ folder

class Configs:
    # paths. On Kaggle, set RAW_DIR and PROCESSED_DIR to change them
    dataset    = MODEL_DIR / "dataset"
    raw        = Path(os.environ.get("RAW_DIR", dataset))   # searched including subfolders
    processed  = Path(os.environ.get("PROCESSED_DIR", dataset / "processed"))
    train      = processed / "train"
    validation = processed / "validation"
    test       = processed / "test"

    # scan order = channel order, do not change it after encoding
    modalities = ("t1n", "t1c", "t2w", "t2f")

    # split (the rest goes to test). Do not change after encoding
    train_ratio      = 0.70
    validation_ratio = 0.15
    seed             = 42

    # loading
    tumor_free_keep = 0.25   # part of tumor free slices used in training
    batch_size      = 16
    num_workers     = 2

    # augmentation, training only
    flip_probability = 0.5
    max_rotation     = 10     # degrees
    max_scale        = 0.10   # brightness multiply
    max_shift        = 0.10   # brightness add

get = Configs()
