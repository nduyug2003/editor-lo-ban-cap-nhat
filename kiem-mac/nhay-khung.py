"""Dò nhảy hình cả khung (máy quay xoay phụt, lớp sương bật tắt đột ngột) giữa hai khung liền nhau.
Dùng: python nhay-khung.py video.mp4 [...]   thoát 1 nếu có chỗ nhảy."""
import subprocess, sys
import numpy as np
W, H = 108, 192
def doc(v):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, H, W).astype(float)
def nhay(a):
    """khung i xấu khi mức đổi so với khung trước cao gấp nhiều lần mức đổi của các khung quanh nó"""
    tren, giua = slice(0, H // 4), slice(H // 4, H * 3 // 4); ra = []
    for ten, vung, nguong in (("trên", tren, 5), ("giữa", giua, 7)):
        d = np.abs(np.diff(a[:, vung], axis=0)).mean((1, 2))
        for i in range(3, len(d) - 3):
            nen = np.median(np.r_[d[i - 3:i], d[i + 1:i + 4]])
            if d[i] > nguong and d[i] > 2.2 * nen: ra.append((i + 1, ten, round(d[i], 1), round(nen, 1)))
    return ra
if __name__ == "__main__":
    hong = 0
    for v in sys.argv[1:]:
        r = nhay(doc(v)); hong |= bool(r); print(v.replace("\\", "/").split("/")[-1], "NHẢY" if r else "êm", r)
    sys.exit(int(hong))
