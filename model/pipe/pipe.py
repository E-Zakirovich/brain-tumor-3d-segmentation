"""
pipe.py
~~~~~~~

with a help of this file, i read train validation and test file and I will
return all of them into train file as 2D slices.
"""

# here I will load all packages and improtant classes
import numpy as np
import torch
from torch.utils.data import Dataset

from model.methods import Methods
import model.configs as get


# one item of this dataset is one 2D slice of one patient
class SliceDataset(Dataset):

    def __init__(self, folders : list):
        self.folders = folders # only paths are kept, so DataLoader workers do not copy the volumes
        self.index = [] # (patient folder, slice number) pairs

        for folder in folders:
            images = np.load(folder + "/images.npy", mmap_mode="r") # (4, 155, 240, 240)
            has_brain = np.any(images != 0, axis=(0, 2, 3)) # empty slices teach nothing, so they are skipped
            self.index.extend((folder, int(z)) for z in np.flatnonzero(has_brain))

    def __len__(self) -> int:
        return len(self.index)

    # following method will return one slice as (image, label)
    def __getitem__(self, position : int) -> tuple:
        folder, z = self.index[position]
        images = np.load(folder + "/images.npy", mmap_mode="r") # mmap_mode reads from disk only when needed
        labels = np.load(folder + "/labels.npy", mmap_mode="r")

        image = torch.from_numpy(np.array(images[:, z], dtype=np.float32)) # (4, 240, 240)
        label = torch.from_numpy(np.array(labels[z], dtype=np.int64)) # (240, 240), int64 is what the loss expects

        return image, label


class Pipe:

    def __init__(self):
        self.method = Methods()

    # following method will read every case of one split folder as 2D slices
    def read_split(self, path : str) -> SliceDataset:
        folders = [path + "/" + patient for patient in sorted(self.method.get_folder_names(path))]
        return SliceDataset(folders)

    # following method will read train dataset
    def read_train(self, path : str) -> SliceDataset:
        return self.read_split(path)

    # following method will read validation dataset
    def read_validation(self, path : str) -> SliceDataset:
        return self.read_split(path)

    # following method will read test dataset
    def read_test(self, path : str) -> SliceDataset:
        return self.read_split(path)

    # following method will return all data at the same time
    def load_dataset(self) -> tuple:
        return self.read_train(get.train_path), self.read_validation(get.validation_path), self.read_test(get.test_path)
