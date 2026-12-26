"""
configs.py
~~~~~~~~~~

In this file, I will store all static settings and configurations 
that used in whole project. 
"""

# folder paths
datasets_folder = "model/dataset"
raw_folder = datasets_folder + "/raw/ASNR-MICCAI-BraTS2023-GLI-Challenge-TrainingData"
processed_folder = datasets_folder + "/processed"
train_path = ...
validation_path = ...
test_path = ...

# split the dataset parameters
train = 0.8
validation = 0.1
test = 0.1
seed = 42