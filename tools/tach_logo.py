"""
TÁCH NỀN LOGO "AN NGỌC CÁC"
---------------------------------------------------------------------
Đầu vào : assets/brand/logo-an-ngoc-cac.jpg (chữ trắng trên nền đỏ mận)
Đầu ra  : assets/brand/logo-white.png       – chỉ chữ thư pháp, nền trong suốt (header)
          assets/brand/logo-full-white.png  – thư pháp + slogan, nền trong suốt (footer, banner)
          assets/brand/favicon.png          – 64x64 cắt từ logo gốc (giữ nền đỏ để nhìn rõ trên tab)

Cách chạy (cần Python + Pillow:  pip install pillow):
    python tools/tach_logo.py
    python tools/tach_logo.py --split 0.62   # tự chỉ định ranh giới thư pháp/slogan (tỉ lệ chiều cao)

Nguyên lý: nền đỏ mận có kênh Xanh lá/Xanh dương rất thấp, chữ trắng thì cao.
Độ "trắng" của mỗi điểm ảnh -> độ đục (alpha). Màu xuất ra luôn là trắng tinh,
nên không còn viền đỏ. KHÔNG làm mờ/làm mịn -> giữ nguyên nét cọ thô ráp,
chỉ cắt bỏ nhiễu JPEG rất nhạt ở nền.
"""
import argparse
import os
import sys

from PIL import Image, ImageChops, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRAND = os.path.join(ROOT, "assets", "brand")


def background_level(img_l):
    """Đo độ sáng trung bình & độ nhiễu của nền ở 4 mép ảnh."""
    w, h = img_l.size
    b = max(4, min(w, h) // 40)
    strips = [img_l.crop((0, 0, w, b)), img_l.crop((0, h - b, w, h)),
              img_l.crop((0, 0, b, h)), img_l.crop((w - b, 0, w, h))]
    means = [ImageStat.Stat(s).median[0] for s in strips]
    stds = [ImageStat.Stat(s).stddev[0] for s in strips]
    return sorted(means)[1], max(stds)


def make_alpha(rgb, noise_floor):
    """Alpha từ min(G, B): nền đỏ ~ thấp, chữ trắng ~ 255."""
    _, g, b = rgb.split()
    gb = ImageChops.darker(g, b)
    bg, bg_std = background_level(gb)
    lo = bg + noise_floor + 2 * bg_std          # dưới mức này coi là nền
    hi = 235                                     # trên mức này coi là chữ đặc
    scale = 255.0 / max(1, hi - lo)
    alpha = gb.point(lambda v: 0 if v <= lo else (255 if v >= hi else int((v - lo) * scale)))
    return alpha, bg, bg_std


def text_bands(alpha, min_ink=0.004, min_gap=None):
    """Tìm các dải hàng có chữ (từ trên xuống)."""
    w, h = alpha.size
    px = alpha.point(lambda v: 255 if v > 96 else 0).load()
    rows = []
    for y in range(h):
        ink = sum(1 for x in range(0, w, 2) if px[x, y])
        rows.append(ink / (w / 2) > min_ink)
    min_gap = min_gap or max(2, h // 120)
    bands, start, gap = [], None, 0
    for y, on in enumerate(rows + [False] * (min_gap + 1)):
        if on:
            if start is None:
                start = y
            gap = 0
        elif start is not None:
            gap += 1
            if gap > min_gap:
                bands.append((start, y - gap + 1))
                start, gap = None, 0
    return bands


def tight_crop(img, alpha, pad_ratio=0.02):
    box = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    if not box:
        return img
    pad = int(max(box[2] - box[0], box[3] - box[1]) * pad_ratio)
    w, h = img.size
    return img.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(w, box[2] + pad), min(h, box[3] + pad)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=os.path.join(BRAND, "logo-an-ngoc-cac.jpg"))
    ap.add_argument("--out", default=BRAND)
    ap.add_argument("--split", type=float, default=None,
                    help="ranh giới thư pháp/slogan theo tỉ lệ chiều cao (0–1), mặc định tự dò")
    ap.add_argument("--noise", type=int, default=18, help="ngưỡng lọc nhiễu nền (tăng nếu còn lấm tấm)")
    ap.add_argument("--fav-width", type=float, default=0.30,
                    help="favicon: tỉ lệ bề ngang chữ 'An' so với cả phần thư pháp")
    ap.add_argument("--preview", default=None, help="xuất thêm ảnh xem thử trên nền đen")
    args = ap.parse_args()

    if not os.path.exists(args.src):
        sys.exit(f"Không thấy file logo: {args.src}")
    os.makedirs(args.out, exist_ok=True)

    rgb = Image.open(args.src).convert("RGB")
    alpha, bg_level, bg_std = make_alpha(rgb, args.noise)

    # Ảnh trắng + alpha (không làm mịn)
    white = Image.new("RGBA", rgb.size, (255, 255, 255, 0))
    white.putalpha(alpha)

    # --- Tách thư pháp / slogan theo dải chữ
    h = rgb.size[1]
    bands = text_bands(alpha)
    if args.split is not None:
        split_y = int(h * args.split)
    elif len(bands) >= 3:
        # 2 dải cuối = 2 dòng slogan; ranh giới nằm giữa khoảng trống phía trên slogan
        split_y = (bands[-3][1] + bands[-2][0]) // 2
    else:
        split_y = None

    full = tight_crop(white, alpha)
    full.save(os.path.join(args.out, "logo-full-white.png"), optimize=True)

    if split_y:
        cal_alpha = alpha.copy()
        cal_alpha.paste(0, (0, split_y, rgb.size[0], h))
        calli = Image.new("RGBA", rgb.size, (255, 255, 255, 0))
        calli.putalpha(cal_alpha)
        tight_crop(calli, cal_alpha).save(os.path.join(args.out, "logo-white.png"), optimize=True)
        cal_box = cal_alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    else:
        full.save(os.path.join(args.out, "logo-white.png"), optimize=True)
        cal_box = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()

    # --- Favicon 64x64: ô vuông quanh chữ "An" đầu logo (cả cụm chữ thu về 64px sẽ không đọc được),
    #     giữ nền đỏ mận gốc để nhìn rõ trên tab trình duyệt
    x0, y0, x1, y1 = cal_box
    word_w = int((x1 - x0) * args.fav_width)          # bề ngang cụm chữ "An"
    side = int(max(word_w, y1 - y0) * 1.08)
    cx, cy = x0 + word_w // 2, (y0 + y1) // 2
    bg_color = rgb.getpixel((2, 2))
    canvas = Image.new("RGB", (side, side), bg_color)
    canvas.paste(rgb.crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2)), (0, 0))
    canvas.resize((64, 64), Image.LANCZOS).save(os.path.join(args.out, "favicon.png"))

    # --- Báo cáo độ sạch
    a_hist = alpha.histogram()
    total = sum(a_hist)
    partial = sum(a_hist[1:200]) / total          # điểm bán trong suốt (mép nét cọ + nhiễu)
    print(f"Nền: mức sáng G/B ≈ {bg_level:.0f}, độ nhiễu ≈ {bg_std:.1f}")
    print(f"Dải chữ tìm thấy: {bands}  → ranh giới thư pháp/slogan: {split_y}")
    print(f"Tỉ lệ điểm bán trong suốt: {partial:.2%}")
    clean = bg_std < 12 and split_y is not None
    print("KẾT QUẢ:", "Tách nền sạch." if clean else
          "CẦN KIỂM TRA: nền nhiễu hoặc không tự tách được slogan (thử --noise 30 hoặc --split 0.6).")

    if args.preview:
        prev = Image.new("RGBA", (full.width + 40, full.height + 40), (10, 10, 10, 255))
        prev.alpha_composite(full, (20, 20))
        prev.convert("RGB").save(args.preview)
    return 0 if clean else 2


if __name__ == "__main__":
    sys.exit(main())
