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
    def encode_patient(self, location : str, destination : str) -> None:
        # read the file first, encide it and send it to normalization method
        self.normalize_the_data(...) # i used other method to normalize it after encoding
        # store it to destination
        ...

    # this is seems like a main method, it will encode each patients data and it will store it to dataset folder
    def encode_all_patients(self) -> None:
        patients : np.ndarray = self.method.get_folder_names(get.datasets_folder) # first i will get the names of all patients

        # first create a special folder for processed data
        self.create_folder(get.datasets_folder, "processed")

        for patient in patients: # with a help of loop, i can touch each patient one by one
            self.create_folder(get.datasets_folder + "/" + "processed", patient) # it will create new folder for each patient one by one, the method will return set in order to make new destination for encoded data 
            file_names = self.method.get_file_names(get.datasets_folder + "/raw/" + patient)
            for file in file_names:
                self.encode_patient(get.datasets_folder + "/raw/" + patient + "/" + file)
            