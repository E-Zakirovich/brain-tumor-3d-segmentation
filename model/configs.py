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
split_folder = datasets_folder + "/data"
train_path = split_folder + "/train"
validation_path = split_folder + "/val"
test_path = split_folder + "/test"

# split the dataset parameters
train = 0.8
validation = 0.1
test = 0.1
seed = 42