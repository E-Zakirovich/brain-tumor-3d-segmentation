"""
main.py
~~~~~~~

with a help of this folder, i will run the whole project. 

    python main.py                          # encode everything
    python main.py --start 0 --count 100    # encode one batch of scans
"""

import argparse

# load classess
from methods import Methods
from pipe.dataset import get_loaders
from pipe.encode import encode


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--start", type=int, default=0, help="first scan to encode")
    parser.add_argument("--count", type=int, default=None, help="how many scans to encode")
    args = parser.parse_args()

    # 1. make dataset folders first
    Methods().create_dataset_folder_structure()

    # 2. one time encoding, finished scans are skipped
    encode(args.start, args.count)

    # 3. data pipeline
    names = ("train", "validation", "test")
    for name, loader in zip(names, get_loaders()):
        print(f"\n{name}: {len(loader.dataset)} slices, {len(loader)} batches")
        if len(loader.dataset):
            image, label = next(iter(loader))
            print("  image", tuple(image.shape), image.dtype)
            print("  label", tuple(label.shape), label.dtype, "values", label.unique().tolist())


if __name__ == "__main__":
    main()
