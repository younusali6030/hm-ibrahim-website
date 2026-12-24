"""Service page photos: real frames from the shop's own clips, cropped and toned only.
Usage: python service-photos.py <folder with frames> <out folder>
Frames (ffmpeg, 8 fps, HLG clips tone-mapped with zscale + mobius):
  r2 = Customers/customer interaction...mp4 from 1 s
  d1 = Shop, Street and Staff/20260417_133558.mp4 from 1.6 s
  f3 = Products/Welded Wire Mesh/weldmesh customer1.mp4 from 1 s
"""
import sys
import cv2
import numpy as np

SRC, OUT = sys.argv[1:3]


def tone(i, sat, gamma):
    v = i.astype(np.float32) / 255
    m = (v @ np.float32([.114, .587, .299]))[..., None]
    v = np.clip(m + (v - m) * sat, 0, 1)
    v = np.where(v > .75, .75 + (v - .75) * .8, v) ** gamma
    return np.uint8(np.clip(v, 0, 1) * 255 + .5)


for name, frame, y0, y1, sat, gamma in [
    ("service-retail-customers", "r2_19", 640, 1400, .8, 1.2),
    ("service-delivery-auto", "d1_14", 620, 1380, .78, 1.15),
    ("service-cutting-weldmesh", "f3_29", 560, 1310, .75, 1.12),
]:
    i = cv2.imread(f"{SRC}/{frame}.png")[y0:y1]
    cv2.imwrite(f"{OUT}/{name}.png", tone(i, sat, gamma))
