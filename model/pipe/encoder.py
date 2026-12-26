"""
encoder.py
~~~~~~~~~~

With a help of this file, I will encode dataset from parquet style to regular version. 
Also, I will read each patient and encode his or her file  into numpy format  in order 
to make suitable for training
"""

# here I will load packages
import numpy as np
import pathlib
import nibabel as nib

from model.methods import Methods
import model.configs as get

class Encoder:

    def __init__(self):
        self.method = Methods()

    # following method will normalize the data and return normalized data
    def normalize_the_data(self, data : np.ndarray) -> np.ndarray:
        # i will normalize it right here
        brain = data > 0 # get only positive values right here
        normalized = np.zeros_like(data, dtype=np.float32) # copy the clone of data but filled with zeros

        # if brain got smth, we will edit it. 
        if brain.any():
            voxels = data[brain]
            normalized[brain] = (voxels - voxels.mean()) / (voxels.std() + 1e-8) # normalization part

        return normalized

    # following method will help me to create a folder for each patiend and each image itself
    def create_folder(self, destination : str, name_proposal : str) -> None:
        # create a folder according to destination and name_proposal 
        folder_name = pathlib.Path(destination + "/" + name_proposal) # make a new format in order to create a comfort for pathlib package
        folder_name.mkdir(parents=True, exist_ok=True) # create that folder

    # it will encode patient data and sent it to required destination
    def encode_patient(self, location : str, file_names : np.ndarray) -> set:
        # read the file first, encide it and send it to normalization method
        image = {} # better create a set for images 
        label = {

        } # better create a set for labels

        seg = [name for name in file_names if "seg" in name]
        file_names.remove(seg[0])
        file_names.sort()


        for channel in range(4):
            slices = nib.load(location + "/" + file_names[channel])
            image[f"{channel + 1}"] = self.normalize_the_data(slices)

        label["labels"] = nib.load(location + "/" + seg[0])

        data = {
                    "images" : image,
                    "label" : label
                } # a set that holds data and label

        return data # and then return that data with a normalized value

    # this is seems like a main method, it will encode each patients data and it will store it to dataset folder
    def encode_all_patients(self) -> None:
        ...