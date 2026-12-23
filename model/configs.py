"""
configs.py
~~~~~~~~~~

With a help of this file, I can store all static settings, paths or other
configurations that needed for whole project. 
"""

from pathlib import Path

MODEL_DIR = Path(__file__).resolve().parent      # the model/ folder

dataset = str(MODEL_DIR / "dataset")