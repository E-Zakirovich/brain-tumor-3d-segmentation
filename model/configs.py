"""
configs.py
~~~~~~~~~~

With a help of this file, I can store all static settings, paths or other
configurations that needed for whole project. 
"""

# get important packages
from pathlib import Path

# get the dataset paths
train = Path("model/dataset/train") # path for train dataset
validation = Path("model/dataset/validation") # path for validation dataset
test = Path("model/dataset/test") # path for test dataset
