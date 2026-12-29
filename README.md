# HALODAE WR

Trạm nghiên cứu sâu **2 nhánh lối chơi (Chuẩn Meta & Hay Nhưng Độc Lạ)**, trợ lý **Cấm/Chọn & Khắc chế trong trận**, cẩm nang **Dạy chơi từng tướng 30 giây (phủ 100% 144 tướng)** và góc **Random Giải trí 2 chế độ** dành riêng cho cá nhân — **100% Tiếng Việt**, xuất bản dạng Web + PWA trên **GitHub Pages** để dùng mượt trên cả **máy tính và điện thoại**.

- **Địa chỉ Web (GitHub Pages):** `https://halodae99.github.io/HALODAE-WR/`
- **3 nguồn dữ liệu Tốc Chiến hợp nhất:**
  1. `https://wrchina.gg/?lang=vi` (Thống kê rank & meta máy chủ Trung Quốc — 144 tướng × 5 bậc rank × 5 đường)
  2. `https://wr-meta.com/` (Build chuẩn, bảng ngọc, thứ tự nâng chiêu & kèo khắc chế)
  3. `https://wiki.leagueoflegends.com/en-us/WR:Wild_Rift` (Thông số cơ chế kỹ năng, tỉ lệ sát thương & lịch sử bản vá)

---

## Lệnh Chạy Cục Bộ Trên Máy Tính

```bash
# Cài gói phụ thuộc
npm install

# Đồng bộ dữ liệu sống mới nhất từ 3 nguồn Tốc Chiến
npm run sync

# Chạy 32 bài kiểm thử đã khóa (Bước 7)
npm test

# Chạy chế độ phát triển (mở trên máy tính & điện thoại chung Wi-Fi)
npm run dev -- --host

# Build bản sản phẩm PWA
npm run build
```

---

## Hồ Sơ Quy Trình Spec-Driven Development (9/9 Bước Hoàn Tất ✓)

Dự án được xây dựng chuẩn **Spec-Driven Development** (không Vibe Coding) để mở rộng lâu dài bền vững:

- **Nền tảng bất biến:** [docs/constitution.md](docs/constitution.md) ✓
- **Bước 1 & 2 — SPECIFY + CLARIFY:** [docs/specs/001-foundation-spec.md](docs/specs/001-foundation-spec.md) ✓
- **Bước 3 — PLAN:** [docs/plans/001-foundation-plan.md](docs/plans/001-foundation-plan.md) ✓
- **Bước 4 — CHECKLIST:** [docs/checklists/001-foundation-checklist.md](docs/checklists/001-foundation-checklist.md) ✓
- **Bước 5 — TASKS:** [docs/tasks/001-foundation-tasks.md](docs/tasks/001-foundation-tasks.md) ✓
- **Bước 6 — ANALYZE:** [docs/tasks/001-foundation-analyze.md](docs/tasks/001-foundation-analyze.md) *(0 sai lệch ✓)*
- **Bước 7 — TEST LOCK:** [docs/tasks/001-test-lock-manifest.md](docs/tasks/001-test-lock-manifest.md) *(32/32 test khóa SHA-256 ✓)*
- **Bước 8 — IMPLEMENT:** Hoàn tất lõi nghiệp vụ + 3 bộ đồng bộ sống + giao diện PWA PC & Mobile ✓
- **Bước 9 — CONVERGE (Đợt 1):** [docs/tasks/001-foundation-converge.md](docs/tasks/001-foundation-converge.md) *(Khớp 100% Spec 001 ✓)*
- **Tính năng 002 — Quét Ảnh Cục Bộ iPad (0% AI), Chấm Điểm Tĩnh 5 Trục, Tự Gửi Data Private Về Antigravity & Góp Ý Cuối Trận:** [docs/specs/002-screenshot-vision-spec.md](docs/specs/002-screenshot-vision-spec.md) · [docs/tasks/002-screenshot-vision-converge.md](docs/tasks/002-screenshot-vision-converge.md) *(47/47 test khóa SHA-256 XANH ✓)*

---

## Kiến Trúc 3 Tầng Dễ Mở Rộng Sau Này

```text
HALODAE-WR/
├── .github/workflows/       # Tự động đồng bộ mỗi ngày (sync-data.yml) & deploy Pages (deploy-pages.yml)
├── docs/                    # Toàn bộ tài liệu SDD (Constitution, Spec, Plan, Checklist, Tasks, Converge)
├── scripts/sync/            # TẦNG 1: 3 Adapter nguồn độc lập chống sập + bộ chuẩn hóa 100% Tiếng Việt
├── public/data/             # TẦNG 2: 6 file JSON tri thức hợp nhất siêu nhẹ tải tức thì (< 300ms)
├── src/
│   ├── core/                # Lõi nghiệp vụ thuần (Search, Meta 2 nhánh, Draft, Counter, Guide, Random, Storage)
│   ├── features/            # 4 không gian tính năng độc lập + Trung tâm Đồng bộ
│   └── shared/              # Khung giao diện PC + Thanh đáy Mobile (PWA) + Tìm nhanh toàn cục
└── tests/                   # 8 bộ kiểm thử tự động khóa cứng theo SHA-256
```
