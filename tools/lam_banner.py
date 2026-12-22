"""
Tạo banner từ ảnh gốc (assets/brand/Gemini_Generated_Image_*.png):
  1. Xóa biểu tượng ngôi sao ở góc dưới phải: tô lại vùng đó bằng màu lan từ xung quanh
     (vùng nền đã mờ sẵn nên không lộ vết), thêm chút hạt cho giống phần còn lại.
  2. Phóng lên 1920 px, làm nét nhẹ.
  3. Khung đen chuyển màu (gradient) ở bốn mép để ảnh hòa vào nền trang #0A0A0A.
Kết quả: assets/images/banner-01.jpg

Chạy:  python tools/lam_banner.py
Cần:   Pillow  (pip install pillow)
"""
import argparse
from PIL import Image, ImageChops, ImageDraw, ImageFilter

BG = (10, 10, 10)  # --bg-main


def star_mask(size, cx, cy, r, grow):
    """Mặt nạ hình ngôi sao 4 cánh (astroid) tại (cx, cy), bán kính r, nới thêm grow px."""
    m = Image.new("L", size, 0)
    px = m.load()
    for y in range(int(cy - r - grow - 2), int(cy + r + grow + 3)):
        for x in range(int(cx - r - grow - 2), int(cx + r + grow + 3)):
            dx, dy = abs(x - cx), abs(y - cy)
            if (dx ** (2 / 3) + dy ** (2 / 3)) <= r ** (2 / 3):
                px[x, y] = 255
    return m.filter(ImageFilter.MaxFilter(grow * 2 + 1))


def inpaint(img, mask, rounds=60):
    """Tô vùng mask bằng cách lặp: làm mờ rồi dán lại phần ngoài mask (lan màu từ biên vào)."""
    out = img.copy()
    hole = mask.point(lambda v: 255 if v else 0)
    keep = ImageChops.invert(hole)
    # điểm xuất phát: màu trung bình viền
    out.paste(img.filter(ImageFilter.BoxBlur(30)), mask=hole)
    for i in range(rounds):
        blurred = out.filter(ImageFilter.GaussianBlur(4 if i < rounds // 2 else 2))
        out = Image.composite(img, blurred, keep)
    # thêm hạt nhẹ cho khớp kết cấu ảnh, rồi ghép mềm vào ảnh gốc
    noise = Image.effect_noise(img.size, 6).convert("RGB")
    noisy = ImageChops.add(out, noise, scale=1.0, offset=-128)
    soft = hole.filter(ImageFilter.GaussianBlur(3))
    return Image.composite(Image.blend(out, noisy, 0.35), img, soft)


def black_frame(img, side=0.14, top=0.16, bottom=0.22, strength=1.0):
    """Gradient đen ở bốn mép + tối nhẹ toàn ảnh để hợp tông web."""
    w, h = img.size
    alpha = Image.new("L", (w, h), 0)
    a = alpha.load()
    sw, th, bh = int(w * side), int(h * top), int(h * bottom)

    def ease(t):  # 0..1 -> 0..1, mượt
        t = max(0.0, min(1.0, t))
        return t * t * (3 - 2 * t)

    for y in range(h):
        vy = max(ease(1 - y / th) if y < th else 0, ease(1 - (h - 1 - y) / bh) if y > h - bh else 0)
        for x in range(w):
            vx = max(ease(1 - x / sw) if x < sw else 0, ease(1 - (w - 1 - x) / sw) if x > w - sw else 0)
            v = 1 - (1 - vx) * (1 - vy)
            a[x, y] = int(255 * min(1.0, v * strength))
    dark = Image.new("RGB", (w, h), BG)
    out = Image.composite(dark, img, alpha)
    # tối toàn ảnh 12% để chữ trắng dễ đọc
    return Image.blend(out, dark, 0.12)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default="assets/brand/Gemini_Generated_Image_80ab05cdf540b102.png")
    ap.add_argument("--out", default="assets/images/banner-01.jpg")
    ap.add_argument("--width", type=int, default=1920)
    ap.add_argument("--star", default="1224,638,26", help="tâm x,y và bán kính ngôi sao trên ảnh gốc")
    args = ap.parse_args()

    img = Image.open(args.src).convert("RGB")
    cx, cy, r = (int(v) for v in args.star.split(","))
    img = inpaint(img, star_mask(img.size, cx, cy, r, grow=4))

    h = round(img.height * args.width / img.width)
    img = img.resize((args.width, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=60, threshold=2))
    img = black_frame(img)
    img.save(args.out, "JPEG", quality=88, optimize=True, progressive=True)
    print("Đã lưu", args.out, img.size)


if __name__ == "__main__":
    main()
