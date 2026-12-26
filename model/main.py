"""
main.py
~~~~~~~

With a help of this file I can run the whole project. I will load the data
from dataset folder first, and then I will send it to train file to train 
the model. 
"""

# load packages
import numpy as np
import torch
from methods import Methods
import configs as get

# here everything will be tested, or run

method = Methods()

a = method.get_folder_names("/Users/macbook/brain-tumor-3d-segmentation/model")

for i in a:
    print(i)