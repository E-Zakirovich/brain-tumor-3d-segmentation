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

    def __init__(self):
        self.dataset = get.dataset

    # following method will help me to built a whole dataset folder structure
    def create_dataset_folder_structure(self) -> None:
        folder_name_proposals = ["/processed", "/processed/train", "/processed/validation", "/processed/test"]

        # check, the folder existed or not
        if os.path.isdir(get.dataset + folder_name_proposals[0]):
            print("your proposed folder is already existed")
            return
        
        # Creating folders
        for folder in folder_name_proposals:
            self.create_folder(
                location = self.dataset,
                name_proposal = folder
            )
        print("Creating train, validation and test folders...")

        # Run the 3-second countdown cleanly on one line
        for i in range(3):
            print(f"\rTime(s): {i + 1}", end="", flush=True)
            time.sleep(1)

        if os.path.isdir(self.dataset + folder_name_proposals[1]) and os.path.isdir(self.dataset + folder_name_proposals[2]) and os.path.isdir(self.dataset + folder_name_proposals[3]):
            print(f"""

Done
 train folder created at {self.dataset + folder_name_proposals[1]} \n
 validation folder created at {self.dataset + folder_name_proposals[2]} \n
 test folder created at {self.dataset + folder_name_proposals[3]} \n
            """)
            return

        print("system is unable to create folders")
    
    # with a help of following method, we can create a folder
    def create_folder(self, location : str, name_proposal : str) -> None:
        os.makedirs(
            location + name_proposal
        )