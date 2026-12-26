"""
splitter.py
~~~~~~~~~~~

with a help of this folder, I am going to split the encoded dataset
into train, validation and test folders - 80/10/10 respectively.
"""

# load all packages and classes right here
import random
import numpy as np

from model.methods import Methods
import model.configs as get


class Splitter:

    def __init__(self):
        self.method = Methods() # load all important and most common methods form here

    # following method will help me to shuffle all folders with manual seed
    def shuffle_folders(self, folders : np.ndarray) -> np.ndarray:
        names = sorted(str(folder) for folder in folders) # sort first, so the seed always gives the same result
        random.Random(get.seed).shuffle(names)
        return np.array(names)

    # this method will help me to move folder from a location to b destination
    def move(self, location : str, destination : str) -> None:
        ...

    # following method will help me to split actual train data
    def train_split(self, names : np.ndarray) -> None:
        for patient in names:
            self.move(patient, ...)

    # following method will help me to split actual validation data
    def validation_split(self, names : np.ndarray) -> None:
        for patient in names:
            self.move(patient, ...)
    
    # following method will help me to split actual test data
    def test_split(self, names : np.ndarray) -> None:
        for patient in names:
            self.move(patient, ...)

    # following method will split the data to train validation and test according to 80/10/10
    def split(self) -> None:

        folder_names = self.shuffle_folders(self.method.get_folder_names(get.processed_folder)) # get folder names first
        total_data = len(folder_names) # get total number of patients

        train_end = int(total_data * get.train)
        val_end = train_end + int(total_data * get.validation)

        self.train_split(folder_names[:train_end])
        self.validation_split(folder_names[train_end:val_end])
        self.test_split(folder_names[val_end:])