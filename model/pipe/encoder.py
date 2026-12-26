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
    def encode_patient(self, location : str, file_names : np.ndarray) -> tuple:
        # find each file by its ending, so the channel order is always t1n, t1c, t2w, t2f
        files = {key : location + "/" + next(name for name in file_names if name.endswith("-" + key + ".nii.gz"))
                 for key in ("t1n", "t1c", "t2w", "t2f", "seg")}

        channels = []
        for key in ("t1n", "t1c", "t2w", "t2f"):
            data = nib.load(files[key]).get_fdata(dtype=np.float32) # get voxels, not the image object
            channels.append(self.normalize_the_data(data.transpose(2, 0, 1))) # slice axis goes first

        images = np.stack(channels) # (4, 155, 240, 240)

        # labels are classes, so they are not normalized
        labels = np.asarray(nib.load(files["seg"]).dataobj).transpose(2, 0, 1).astype(np.uint8) # (155, 240, 240)

        return images, labels

    # this is seems like a main method, it will encode each patients data and it will store it to dataset folder
    def encode_all_patients(self) -> None:
        patients : np.ndarray = self.method.get_folder_names(get.raw_folder) # first i will get the names of all patients

        for patient in patients: # with a help of loop, i can touch each patient one by one
            patient_folder = get.raw_folder + "/" + patient
            images, labels = self.encode_patient(patient_folder, self.method.get_file_names(patient_folder))

            self.create_folder(get.processed_folder, patient) # new folder for each patient, processed folder is created too
            np.save(get.processed_folder + "/" + patient + "/images.npy", images)
            np.save(get.processed_folder + "/" + patient + "/labels.npy", labels)
