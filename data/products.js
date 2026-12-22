/* =====================================================================
   DỮ LIỆU – AN NGỌC CÁC
   ---------------------------------------------------------------------
   File DUY NHẤT cần sửa khi thêm / bớt / đổi sản phẩm, danh mục, phân khúc.
   Gồm: CATEGORIES (danh mục), SHOWCASE_EXTRA (ô thêm ở trang chủ),
   TIERS (phân khúc), PRODUCTS (sản phẩm).

   LƯU Ý: ảnh hiện tại là ẢNH MINH HOẠ lấy từ Wikimedia Commons (giấy phép mở),
   KHÔNG phải sản phẩm thật của cửa hàng; vài mẫu dùng chung ảnh. Thay bằng ảnh
   chụp sản phẩm thật trước khi bán. Nguồn & tác giả: assets/images/CREDITS.md
   ===================================================================== */

/* ---------------------------------------------------------------------
   DANH MỤC – hiện ở khối "Khám phá thế giới phỉ thúy" (trang chủ)
   và là các tab trên trang danh-muc.html. Thứ tự trong mảng = thứ tự hiển thị.
   key   : mã danh mục, khớp "category" của sản phẩm và link danh-muc.html?loai=key
   name  : tên hiển thị
   image : ảnh dọc (tỉ lệ 2:3) cho ô danh mục
   desc  : một câu giới thiệu, hiện trên trang danh mục
   --------------------------------------------------------------------- */
const CATEGORIES = [
  { key: "vong-tay", name: "Vòng tay", image: "assets/images/category-01.jpg",
    desc: "Vòng bản tròn, bản dẹt và chuỗi hạt – món trang sức gắn với người đeo lâu nhất." },
  { key: "mat-day", name: "Vòng cổ & mặt dây", image: "assets/images/category-02.jpg",
    desc: "Mặt dây chạm khắc và vòng cổ phỉ thúy, mang ý nghĩa bình an, hộ mệnh." },
  { key: "nhan", name: "Nhẫn", image: "assets/images/category-03.jpg",
    desc: "Nhẫn mặt trứng, nhẫn yên ngựa – điểm nhấn tinh tế trên bàn tay." },
  { key: "bong-tai", name: "Bông tai", image: "assets/images/category-04.jpg",
    desc: "Bông tai đồng điếu, giọt nước và hoa phỉ thúy cho cả ngày thường lẫn dịp đặc biệt." }
];

/* ---------------------------------------------------------------------
   Ô THÊM ở khối "Khám phá" trang chủ (sau các danh mục). Có thể để mảng rỗng [].
   href: link bất kỳ, VD "danh-muc.html?tier=cao-cap" (chỉ hiện hàng cao cấp)
   --------------------------------------------------------------------- */
const SHOWCASE_EXTRA = [
  { name: "Bộ sưu tập cao cấp", image: "assets/images/category-05.jpg", href: "danh-muc.html?tier=cao-cap", note: "Từ 30 triệu" },
  { name: "Toàn bộ sản phẩm", image: "assets/images/product-12-main.jpg", href: "danh-muc.html", note: "Mọi phân khúc" }
];

/* ---------------------------------------------------------------------
   PHÂN KHÚC – sắp xếp từ cao xuống thấp. Muốn đổi tên (VD "Bình dân" thành
   "Phổ thông") hoặc khoảng giá thì sửa "name" / "priceHint" ở đây.
   key       : mã phân khúc, khớp "tier" của sản phẩm
   name      : tên hiển thị
   priceHint : khoảng giá tham khảo hiện dưới tiêu đề phân khúc
   --------------------------------------------------------------------- */
const TIERS = [
  { key: "cao-cap", name: "Cao cấp", priceHint: "Từ 30.000.000 ₫",
    desc: "Ngọc thủy tốt, màu đậm đều, chế tác thủ công cùng vàng 18K và kim cương." },
  { key: "trung-cap", name: "Trung cấp", priceHint: "10.000.000 – 30.000.000 ₫",
    desc: "Ngọc loại A màu đẹp, phù hợp đeo hằng ngày và làm quà tặng." },
  { key: "pho-thong", name: "Bình dân", priceHint: "Dưới 10.000.000 ₫",
    desc: "Ngọc loại A tự nhiên với mức giá dễ tiếp cận cho lần đầu sở hữu phỉ thúy." }
];

/* ---------------------------------------------------------------------
   SẢN PHẨM – mỗi sản phẩm là một khối { ... }, cách nhau bằng dấu phẩy.
   id       : mã nội bộ, không trùng
   code     : mã hiển thị (VD "ANC-012")
   name     : tên sản phẩm
   category : key trong CATEGORIES ("vong-tay" | "mat-day" | "nhan" | "bong-tai")
   tier     : key trong TIERS ("cao-cap" | "trung-cap" | "pho-thong")
   grade    : loại ngọc (VD "LOẠI A")
   price    : GIÁ THAM KHẢO bằng số (VD 25000000); null -> hiện "Liên hệ"
   isNew    : true -> ô "MỚI" màu đỏ mận
   image    : ảnh chính;  gallery: ảnh trong "XEM ẢNH";  specs: bảng "CHI TIẾT"
   --------------------------------------------------------------------- */
const PRODUCTS = [
  // ------------------------------------------------------------ 01
  {
    id: "p01",
    code: "ANC-001",
    name: "Vòng tay phỉ thúy lục bảo",
    category: "vong-tay",
    tier: "cao-cap",
    grade: "LOẠI A",
    price: 48000000,
    isNew: true,
    image: "assets/images/product-01-main.jpg",
    gallery: [
      { src: "assets/images/product-01-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-01-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-01-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-01-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-01-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-01-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước lòng", value: "Ni lòng 56 mm" },
      { label: "Độ dày", value: "8 mm" },
      { label: "Màu", value: "Lục bảo" },
      { label: "Độ trong", value: "Thủy nếp" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0001" }
    ]
  },
  // ------------------------------------------------------------ 02
  {
    id: "p02",
    code: "ANC-002",
    name: "Vòng tay phỉ thúy lục đậm",
    category: "vong-tay",
    tier: "cao-cap",
    grade: "LOẠI A",
    price: 120000000,
    isNew: false,
    image: "assets/images/product-02-main.jpg",
    gallery: [
      { src: "assets/images/product-02-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-02-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-02-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-02-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-02-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-02-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước lòng", value: "Ni lòng 54 mm" },
      { label: "Độ dày", value: "9 mm" },
      { label: "Màu", value: "Lục đậm" },
      { label: "Độ trong", value: "Thủy băng" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0002" }
    ]
  },
  // ------------------------------------------------------------ 03
  {
    id: "p03",
    code: "ANC-003",
    name: "Mặt dây ngọc đen chạm hổ",
    category: "mat-day",
    tier: "trung-cap",
    grade: "LOẠI A",
    price: 15500000,
    isNew: true,
    image: "assets/images/product-03-main.jpg",
    gallery: [
      { src: "assets/images/product-03-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-03-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-03-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-03-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-03-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-03-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "32 × 28 mm" },
      { label: "Độ dày", value: "6 mm" },
      { label: "Màu", value: "Đen tuyền" },
      { label: "Độ trong", value: "Đục" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0003" }
    ]
  },
  // ------------------------------------------------------------ 04
  {
    id: "p04",
    code: "ANC-004",
    name: "Nhẫn phỉ thúy lục hoàng gia",
    category: "nhan",
    tier: "cao-cap",
    grade: "LOẠI A",
    price: 185000000,
    isNew: false,
    image: "assets/images/product-04-main.jpg",
    gallery: [
      { src: "assets/images/product-04-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-04-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-04-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-04-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-04-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-04-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "Size 13 · mặt 16 × 12 mm" },
      { label: "Độ dày", value: "5 mm" },
      { label: "Màu", value: "Lục hoàng gia" },
      { label: "Độ trong", value: "Thủy pha lê" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0004" }
    ]
  },
  // ------------------------------------------------------------ 05
  {
    id: "p05",
    code: "ANC-005",
    name: "Bông tai đồng điếu hoa san hô",
    category: "bong-tai",
    tier: "trung-cap",
    grade: "LOẠI A",
    price: 12000000,
    isNew: false,
    image: "assets/images/product-05-main.jpg",
    gallery: [
      { src: "assets/images/product-05-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-05-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-05-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-05-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-05-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-05-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "Ø 10 mm / bên" },
      { label: "Độ dày", value: "4 mm" },
      { label: "Màu", value: "Lục đậm" },
      { label: "Độ trong", value: "Thủy nếp" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0005" }
    ]
  },
  // ------------------------------------------------------------ 06
  {
    id: "p06",
    code: "ANC-006",
    name: "Vòng tay phỉ thúy xanh rêu",
    category: "vong-tay",
    tier: "trung-cap",
    grade: "LOẠI A",
    price: 26500000,
    isNew: false,
    image: "assets/images/product-06-main.jpg",
    gallery: [
      { src: "assets/images/product-06-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-06-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-06-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-06-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-06-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-06-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước lòng", value: "Ni lòng 58 mm" },
      { label: "Độ dày", value: "8.5 mm" },
      { label: "Màu", value: "Xanh rêu" },
      { label: "Độ trong", value: "Thủy đậu" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0006" }
    ]
  },
  // ------------------------------------------------------------ 07
  {
    id: "p07",
    code: "ANC-007",
    name: "Mặt dây ngọc trắng hồ điệp",
    category: "mat-day",
    tier: "cao-cap",
    grade: "LOẠI A",
    price: 62000000,
    isNew: true,
    image: "assets/images/product-07-main.jpg",
    gallery: [
      { src: "assets/images/product-07-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-07-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-07-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-07-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-07-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-07-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "45 × 26 mm" },
      { label: "Độ dày", value: "7 mm" },
      { label: "Màu", value: "Trắng sữa – lam nhạt" },
      { label: "Độ trong", value: "Thủy băng" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0007" }
    ]
  },
  // ------------------------------------------------------------ 08
  {
    id: "p08",
    code: "ANC-008",
    name: "Vòng tay phỉ thúy vàng lục",
    category: "vong-tay",
    tier: "trung-cap",
    grade: "LOẠI A",
    price: 18000000,
    isNew: false,
    image: "assets/images/product-08-main.jpg",
    gallery: [
      { src: "assets/images/product-08-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-08-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-08-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-08-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-08-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-08-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước lòng", value: "Ni lòng 55 mm" },
      { label: "Độ dày", value: "9 mm" },
      { label: "Màu", value: "Vàng lục" },
      { label: "Độ trong", value: "Thủy nếp" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0008" }
    ]
  },
  // ------------------------------------------------------------ 09
  {
    id: "p09",
    code: "ANC-009",
    name: "Nhẫn trứng viền kim cương",
    category: "nhan",
    tier: "cao-cap",
    grade: "LOẠI A",
    price: 95000000,
    isNew: false,
    image: "assets/images/product-09-main.jpg",
    gallery: [
      { src: "assets/images/product-09-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-09-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-09-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-09-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-09-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-09-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "Size 13 · mặt 12 × 10 mm" },
      { label: "Độ dày", value: "5 mm" },
      { label: "Màu", value: "Lục hoàng gia" },
      { label: "Độ trong", value: "Thủy pha lê" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0009" }
    ]
  },
  // ------------------------------------------------------------ 10
  {
    id: "p10",
    code: "ANC-010",
    name: "Bông tai hoa phỉ thúy",
    category: "bong-tai",
    tier: "cao-cap",
    grade: "LOẠI A",
    price: 68000000,
    isNew: false,
    image: "assets/images/product-10-main.jpg",
    gallery: [
      { src: "assets/images/product-10-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-10-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-10-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-10-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-10-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-10-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "14 × 14 mm / bên" },
      { label: "Độ dày", value: "4 mm" },
      { label: "Màu", value: "Lục tươi" },
      { label: "Độ trong", value: "Thủy băng" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0010" }
    ]
  },
  // ------------------------------------------------------------ 11
  {
    id: "p11",
    code: "ANC-011",
    name: "Vòng chuỗi hạt lục bảo",
    category: "vong-tay",
    tier: "pho-thong",
    grade: "LOẠI A",
    price: 8900000,
    isNew: false,
    image: "assets/images/product-11-main.jpg",
    gallery: [
      { src: "assets/images/product-11-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-11-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-11-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-11-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-11-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-11-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước lòng", value: "Hạt Ø 10 mm · 17 cm" },
      { label: "Độ dày", value: "—" },
      { label: "Màu", value: "Lục bảo" },
      { label: "Độ trong", value: "Đục" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0011" }
    ]
  },
  // ------------------------------------------------------------ 12
  {
    id: "p12",
    code: "ANC-012",
    name: "Vòng tay phỉ thúy tím oải hương",
    category: "vong-tay",
    tier: "cao-cap",
    grade: "LOẠI A",
    price: 36000000,
    isNew: true,
    image: "assets/images/product-12-main.jpg",
    gallery: [
      { src: "assets/images/product-12-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-12-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-12-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-12-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-12-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-12-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước lòng", value: "Ni lòng 52 mm" },
      { label: "Độ dày", value: "8 mm" },
      { label: "Màu", value: "Tím oải hương" },
      { label: "Độ trong", value: "Thủy nếp" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0012" }
    ]
  },
  // ------------------------------------------------------------ 13
  {
    id: "p13",
    code: "ANC-013",
    name: "Vòng tay xanh rêu bản mảnh",
    category: "vong-tay",
    tier: "pho-thong",
    grade: "LOẠI A",
    price: 6500000,
    isNew: false,
    image: "assets/images/product-06-main.jpg",
    gallery: [
      { src: "assets/images/product-06-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-06-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-06-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-06-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-06-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-06-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước lòng", value: "Ni lòng 54 mm" },
      { label: "Độ dày", value: "6 mm" },
      { label: "Màu", value: "Xanh rêu" },
      { label: "Độ trong", value: "Thủy đậu" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0013" }
    ]
  },
  // ------------------------------------------------------------ 14
  {
    id: "p14",
    code: "ANC-014",
    name: "Vòng chuỗi hạt nhỏ",
    category: "vong-tay",
    tier: "pho-thong",
    grade: "LOẠI A",
    price: 3900000,
    isNew: false,
    image: "assets/images/product-11-main.jpg",
    gallery: [
      { src: "assets/images/product-11-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-11-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-11-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-11-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-11-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-11-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước lòng", value: "Hạt Ø 6 mm · 16 cm" },
      { label: "Độ dày", value: "—" },
      { label: "Màu", value: "Lục nhạt" },
      { label: "Độ trong", value: "Đục" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0014" }
    ]
  },
  // ------------------------------------------------------------ 15
  {
    id: "p15",
    code: "ANC-015",
    name: "Mặt dây ngọc đen bình an",
    category: "mat-day",
    tier: "pho-thong",
    grade: "LOẠI A",
    price: 4500000,
    isNew: false,
    image: "assets/images/product-03-main.jpg",
    gallery: [
      { src: "assets/images/product-03-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-03-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-03-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-03-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-03-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-03-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "24 × 18 mm" },
      { label: "Độ dày", value: "5 mm" },
      { label: "Màu", value: "Đen tuyền" },
      { label: "Độ trong", value: "Đục" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0015" }
    ]
  },
  // ------------------------------------------------------------ 16
  {
    id: "p16",
    code: "ANC-016",
    name: "Mặt dây hồ điệp mini",
    category: "mat-day",
    tier: "pho-thong",
    grade: "LOẠI A",
    price: 9800000,
    isNew: false,
    image: "assets/images/product-07-main.jpg",
    gallery: [
      { src: "assets/images/product-07-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-07-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-07-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-07-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-07-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-07-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "28 × 16 mm" },
      { label: "Độ dày", value: "5 mm" },
      { label: "Màu", value: "Trắng sữa" },
      { label: "Độ trong", value: "Thủy đậu" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0016" }
    ]
  },
  // ------------------------------------------------------------ 17
  {
    id: "p17",
    code: "ANC-017",
    name: "Nhẫn trứng bản vàng",
    category: "nhan",
    tier: "trung-cap",
    grade: "LOẠI A",
    price: 22000000,
    isNew: false,
    image: "assets/images/product-09-main.jpg",
    gallery: [
      { src: "assets/images/product-09-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-09-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-09-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-09-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-09-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-09-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "Size 14 · mặt 10 × 8 mm" },
      { label: "Độ dày", value: "4 mm" },
      { label: "Màu", value: "Lục tươi" },
      { label: "Độ trong", value: "Thủy nếp" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0017" }
    ]
  },
  // ------------------------------------------------------------ 18
  {
    id: "p18",
    code: "ANC-018",
    name: "Nhẫn phỉ thúy mini",
    category: "nhan",
    tier: "pho-thong",
    grade: "LOẠI A",
    price: 7800000,
    isNew: false,
    image: "assets/images/product-04-main.jpg",
    gallery: [
      { src: "assets/images/product-04-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-04-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-04-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-04-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-04-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-04-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "Size 12 · mặt 8 × 6 mm" },
      { label: "Độ dày", value: "3.5 mm" },
      { label: "Màu", value: "Lục nhạt" },
      { label: "Độ trong", value: "Thủy đậu" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0018" }
    ]
  },
  // ------------------------------------------------------------ 19
  {
    id: "p19",
    code: "ANC-019",
    name: "Bông tai đồng điếu mini",
    category: "bong-tai",
    tier: "pho-thong",
    grade: "LOẠI A",
    price: 5200000,
    isNew: false,
    image: "assets/images/product-05-main.jpg",
    gallery: [
      { src: "assets/images/product-05-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-05-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-05-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-05-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-05-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-05-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "Ø 7 mm / bên" },
      { label: "Độ dày", value: "3 mm" },
      { label: "Màu", value: "Lục đậm" },
      { label: "Độ trong", value: "Đục" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0019" }
    ]
  },
  // ------------------------------------------------------------ 20
  {
    id: "p20",
    code: "ANC-020",
    name: "Bông tai hoa nhỏ",
    category: "bong-tai",
    tier: "trung-cap",
    grade: "LOẠI A",
    price: 14500000,
    isNew: false,
    image: "assets/images/product-10-main.jpg",
    gallery: [
      { src: "assets/images/product-10-main.jpg", caption: "Góc chính" },
      { src: "assets/images/product-10-detail-1.jpg", caption: "Cận cảnh" },
      { src: "assets/images/product-10-detail-2.jpg", caption: "Soi đèn" },
      { src: "assets/images/product-10-detail-3.jpg", caption: "Đeo trên tay" },
      { src: "assets/images/product-10-detail-4.jpg", caption: "Đo size" },
      { src: "assets/images/product-10-detail-5.jpg", caption: "Giấy kiểm định" }
    ],
    specs: [
      { label: "Kích thước", value: "10 × 10 mm / bên" },
      { label: "Độ dày", value: "3.5 mm" },
      { label: "Màu", value: "Lục tươi" },
      { label: "Độ trong", value: "Thủy nếp" },
      { label: "Nguồn gốc", value: "Myanmar" },
      { label: "Số giấy kiểm định", value: "KĐ-2026-0020" }
    ]
  }
];
