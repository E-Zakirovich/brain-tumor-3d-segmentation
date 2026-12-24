"""
pipe.py
~~~~~~~

with a help of this file, i read train validation and test file and I will 
return all of them into train file.
"""

# here I will load all packages and improtant classes
import numpy as np
from numpy.lib.npyio import NpzFile
import model.configs as get

class Pipe:

    # following method will read train dataset
    def read_train(self, path : str) -> NpzFile:
        return NpzFile

    # following method will read validation dataset
    def read_validation(self, path : str) -> NpzFile:
        return NpzFile

    # following method will read test dataset
    def read_test(self, path : str) -> NpzFile:
        return NpzFile

    # following method will return all data at the same time
    def load_dataset(self):
        return self.read_train(get.train_path), self.read_validation(get.validation_path), self.read_test(get.test_path)