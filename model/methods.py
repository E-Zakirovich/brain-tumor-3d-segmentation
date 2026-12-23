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
import configs as get

class Methods:

    # following method will help me to built a whole dataset folder structure
    def create_dataset_folder_structure(self):
        processed : str = get.dataset + "/processed"
        train_data : str = get.dataset + "/processed/train" # train data folder
        validation_data : str = get.dataset + "/processed/validation" # validation data folder
        test_data : str = get.dataset + "/processed/test" # test data folder

        # check, the folder existed or not
        if os.path.isdir(processed):
            print("your proposed folder is already existed")
            return
        # Create the folders once
        os.makedirs(processed, exist_ok=True)
        os.makedirs(train_data, exist_ok=True)
        os.makedirs(validation_data, exist_ok=True)
        os.makedirs(test_data, exist_ok=True)

        print("Creating train, validation and test folders...")

        # Run the 3-second countdown cleanly on one line
        for i in range(3):
            print(f"\rTime(s): {i + 1}", end="", flush=True)
            time.sleep(1)

        if os.path.isdir(train_data) and os.path.isdir(train_data) and os.path.isdir(train_data):
            print(f"""

Done
 train folder created at {train_data} \n
 validation folder created at {validation_data} \n
 test folder created at {test_data} \n
            """)
            return

        print("system is unable to create folders")
    
    # with a help of following method, we can create a folder
    def create_folder(self, location : str, name_proposal : str) -> None:
        ...