"""
methods.py
~~~~~~~~~~

With a help of this file,  I will  make common  methods in order to save time
and efficieny, simplicity and clearness of the codebase in order to be under-
standable for all developers. 
"""

# load packages
import time
import os
import pathlib
import numpy as np

class Methods:

    def __init__(self):
        ...

    # with a help of this method, I can get all folder names (only folder names, files are skipped)
    def get_folder_names(self, location : str) -> np.ndarray:
        path = pathlib.Path(location) # better change location type to make comfort to Pathlib package
        folder_names = [item.name for item in path.iterdir() if item.is_dir()] # geting names of folder
        return np.array(folder_names) # return the result in numpy format
    
    # with a help of this method, I can get all file names (only file names, folder are skipped)
    def get_file_names(self, location : str) -> np.ndarray:
        path = pathlib.Path(location) # better change destination type to make comfort to Pathlib package
        folder_names = [item.name for item in path.iterdir() if item.is_file()] # geting names of files from destination folder
        return np.array(folder_names) # return the result in numpy format
    