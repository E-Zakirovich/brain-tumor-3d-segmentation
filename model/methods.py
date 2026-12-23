"""
methods.py
~~~~~~~~~~

With a help of this folder, I will write most common methods that 
used in this project, in order to save time.
"""

# load packages
import os
import pathlib
import time
from configs import get

class Methods:

    # following method will help me to built a whole dataset folder structure
    def create_dataset_folder_structure(self):
        for folder in (get.train, get.validation, get.test):
            folder.mkdir(parents=True, exist_ok=True)
            print("ready:", folder)