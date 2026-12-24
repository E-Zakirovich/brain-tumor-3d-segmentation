"""
encoder.py
~~~~~~~~~~

With a help of this file, I will encode dataset from parquet style to regular version. 
Also, I will read each patient and encode his or her file  into numpy format  in order 
to make suitable for training
"""

# here I will load packages
import numpy as np

class Encoder:

    # with a help of this method, I can encode parquet files to normal version, we dont need to supply it with path, there is only 1 static path for actual data tbh
    def encode_parquet_file(self) -> None:
        # just encode parquet file, thats it. Nothing difficult
        ...

    # following method will normalize the data and return normalized data
    def normalize_the_data(self, data : np.ndarray) -> np.ndarray:
        # i will normalize it right here
        return np.ndarray

    # following method will help me to create a folder for each patiend and each image itself
    def create_folder(self, destination : str, name_proposal : str) -> set:
        # create a folder according to destination and name_proposal 
        return set # return folder structure as set

    # it will encode patient data and sent it to required destination
    def encode_patient(self, location : str, destination : str) -> None:
        # read the file first, encide it and send it to normalization method
        self.normalize_the_data(...) # i used other method to normalize it after encoding
        # store it to destination
        ...

    # following method will help to get all names of each patient
    def get_names(self, location : str) -> np.ndarray:
        return np.ndarray 

    # this is seems like a main method, it will encode each patients data and it will store it to dataset folder
    def encode_all_patients(self) -> None:
        patients : np.ndarray = self.get_names(...) # first i will get the names of all patients

        for patient in patients: # with a help of loop, i can touch each patient one by one
            folder = self.create_folder(patient, ...) # it will create new folder for each patient one by one, the method will return set in order to make new destination for encoded data 
            self.encode_patient(patient, folder[...]) # it will encode the patient and store it to the destination. 