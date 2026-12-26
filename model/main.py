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
# from methods import Methods
import model.configs as get

# here everything will be tested, or run

# method = Methods()
from model.pipe.encoder import Encoder

encode = Encoder()
a = encode.create_folder("/Users/macbook/brain-tumor-3d-segmentation/model/dataset", "azamat")