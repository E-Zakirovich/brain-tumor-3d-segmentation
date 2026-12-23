"""
configs.py
~~~~~~~~~~

With a help of this file, I can store all static settings, paths or other
configurations that needed for whole project. 
"""

from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parent   # the model/ folder

class Configs:
    dataset    = MODEL_DIR / "dataset"
    raw        = dataset / "raw"
    processed  = dataset / "processed"
    train      = processed / "train"
    validation = processed / "validation"
    test       = processed / "test"

get = Configs()