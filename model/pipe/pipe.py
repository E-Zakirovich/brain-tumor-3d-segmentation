"""
pipe.py
~~~~~~~

with a help of this file, i read train validation and test file and I will 
return all of them into train file.
"""

# here I will load all packages and improtant classes
import numpy as np
from model.methods import Methods
import model.configs as get

class Pipe:

    def __init__(self):
        self.method = Methods()

    # following method will read every case of one split folder as (images, labels) pairs
    def read_split(self, path : str) -> list:
        cases = []
        for patient in sorted(self.method.get_folder_names(path)):
            folder = path + "/" + patient
            images = np.load(folder + "/images.npy", mmap_mode="r") # mmap_mode reads from disk only when needed
            labels = np.load(folder + "/labels.npy", mmap_mode="r")
            cases.append((images, labels))
        return cases

    # following method will read train dataset
    def read_train(self, path : str) -> list:
        return self.read_split(path)

    # following method will read validation dataset
    def read_validation(self, path : str) -> list:
        return self.read_split(path)

    # following method will read test dataset
    def read_test(self, path : str) -> list:
        return self.read_split(path)

    # following method will return all data at the same time
    def load_dataset(self) -> tuple:
        return self.read_train(get.train_path), self.read_validation(get.validation_path), self.read_test(get.test_path)
