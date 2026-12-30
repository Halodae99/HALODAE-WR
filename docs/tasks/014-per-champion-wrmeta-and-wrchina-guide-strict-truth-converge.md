# CONVERGE 014 — Báo Cáo Nghiệm Thu Chia Nhỏ Từng Tướng 100% Dữ Liệu Thật Từ WR-Meta + Hướng Dẫn WRChina (Bước 9/9 — Lô 0)

- **Đặc tả & Kế hoạch:** [Spec 014](../specs/014-per-champion-wrmeta-and-wrchina-guide-strict-truth.md) · [Plan 014](../plans/014-per-champion-wrmeta-and-wrchina-guide-strict-truth-plan.md) · [Checklist 014](../checklists/014-per-champion-wrmeta-and-wrchina-guide-strict-truth-checklist.md) · [Test Lock 014](./014-test-lock-manifest.md)
- **Quyết định đã chốt:** `Q1 = A` (Ẩn bảng rank CN & Top 30 CN trên trang tướng — chỉ hiển thị 100% từ `wr-meta.com` + phần Hướng dẫn từ `wrchina.gg/vi/guida/`), `Q2 = A` (Việt hóa chuẩn tên trang bị/ngọc/phép/chỉ số + giữ 100% con số gốc `wr-meta.com`, mô tả 5 chiêu `vi_VN` Riot + thông số 4 cấp Tốc Chiến của `wr-meta.com`), `Q3 = A` (Lô 0 mẫu 5 tướng 5 đường trước khi chạy cuốn chiếu 7 lô × 20 tướng tới 144/144).

---

## 1. Đối Chiếu 1-1 Kết Quả Thực Tế Lô 0 (5 Tướng 5 Đường — 5/5 Đạt Chuẩn, 0 Cảnh Báo)

| Tướng (Đường) | Nguồn gốc 1-1 | Build & Ngọc 100% WR-Meta | Ma trận 1–15 thật | Hướng dẫn `wrchina.gg/vi/guida/` |
|---|---|---|---|---|
| **Ahri** (Giữa) | `wr-meta.com/1-ahri.html` · `wrchina.gg/vi/guida/ahri/` | Tốc Biến + Thiêu Đốt · Đuốc Lửa Đen → Giày Năng Lượng → Kiếm Tai Ương (6 món) · 5 Ngọc: Sốc Điện, Dải Băng Năng Lượng, Thăng Tiến Sức Mạnh, Thiêu Rụi, Nhát Chém Ân Huệ · 8 bản vá thật (`7.3`, `7.0C`...) · 3 nhóm đồ khắc chế · 7 Minor / 15 Even / 6 Đồng minh | Cấp 1 nâng **W**, Max `Q > W > E`, R ở `5/9/13` | Nguyên văn 100%: 4 Điểm mạnh, 4 Điểm yếu, 4 Combo, Đầu game, Giữa–Cuối game, 3 Mẹo Pro (0 cắt chữ) |
| **Fiora** (Baron) | `wr-meta.com/9-fiora.html` · `wrchina.gg/vi/guida/fiora/` | Tốc Biến + Lá Chắn · Tam Hợp Kiếm → Giày Thép Gai → Búa Tiến Công (6 món, 0 Warmog) · 5 Ngọc: Chinh Phục, Tàn Phá Hủy Diệt, Ngọn Gió Thứ Hai, Lan Tràn, Tác Động Bất Chợt · 8 bản vá thật · 6 nhóm đồ khắc chế · 11 Minor / 11 Even / 16 Đồng minh | Cấp 1 nâng **Q**, Max `Q > E > W`, R ở `5/9/13` | Nguyên văn 100%: 4 Điểm mạnh, 4 Điểm yếu, 4 Combo, Đầu game, Giữa–Cuối game, Mẹo Pro (0 cắt chữ) |
| **Lee Sin** (Rừng) | `wr-meta.com/44-lee-sin.html` · `wrchina.gg/vi/guida/lee-sin/` | Tốc Biến + Trừng Phạt · Kiếm Ma Youmuu → Giày Phàm Ăn → Tam Hợp Kiếm (6 món) · 5 Ngọc: Chinh Phục, Battle Zeal, Nhát Chém Ân Huệ, Huyền Thoại: Tốc Độ Đánh, Lan Tràn · 8 bản vá thật · 4 nhóm đồ khắc chế · 7 Minor / 17 Even / 19 Đồng minh | Cấp 1 nâng **E**, Max `Q > W > E`, R ở `5/9/13` | Nguyên văn 100%: 4 Điểm mạnh, 4 Điểm yếu, 4 Combo, Đầu game, Giữa–Cuối game, Mẹo Pro (0 cắt chữ) |
| **Jinx** (Rồng) | `wr-meta.com/13-jinx.html` · `wrchina.gg/vi/guida/jinx/` | Tốc Biến + Tốc Hành · Quang Kính Hextech C44 → Giày Cuồng Nộ → Cuồng Cung Runaan (6 món) · 5 Ngọc: Nhịp Độ Chết Người, Tàn Bạo, Nhát Chém Ân Huệ, Huyền Thoại: Tốc Độ Đánh, Giáp Cốt · 8 bản vá thật · 5 nhóm đồ khắc chế · 6 Minor / 15 Even / 19 Đồng minh | Cấp 1 nâng **Q**, Max `Q > W > E`, R ở `5/9/13` | Nguyên văn 100%: 4 Điểm mạnh, 4 Điểm yếu, 4 Combo, Đầu game, Giữa–Cuối game, Mẹo Pro (0 cắt chữ) |
| **Thresh** (Hỗ Trợ) | `wr-meta.com/312-thresh.html` · `wrchina.gg/vi/guida/thresh/` | Tốc Biến + Hồi Máu · Pháo Đài Sơn Thạch → Giày Thép Gai → Dây Chuyền Iron Solari (6 món) · 5 Ngọc: Nâng Cấp Băng Giá, Suối Nguồn Sinh Mệnh, Giáp Cốt, Lan Tràn, Tốc Biến Ma Thuật · 8 bản vá thật · 4 nhóm đồ khắc chế · 7 Minor / 22 Even / 12 Đồng minh | Cấp 1 nâng **Q**, Max `Q > E > W`, R ở `5/9/13` | Nguyên văn 100%: 4 Điểm mạnh, 4 Điểm yếu, 4 Combo, Đầu game, Giữa–Cuối game, Mẹo Pro (0 cắt chữ) |

---

## 2. Kết Quả Kiểm Chứng Tự Động Toàn Cục

- `npx tsc --noEmit`: **PASS (`0` lỗi)**.
- `npm test`: **28/28 tệp kiểm thử · 116/116 ca test PASS** (bao gồm `tests/28-strict-two-source-champion-detail.test.ts` 3/3 PASS và toàn bộ 27 bộ test cũ).
- `npm run build`: **PASS** (Vite + PWA xanh, giữ tách chunk `BattleArena3D`).
- Kiểm tra ký tự Trung Quốc trên toàn bộ tệp JSON (`public/data/**/*.json`): **`0` vi phạm**.
- Kiểm tra `"0% AI"` trên toàn bộ `src/**/*.tsx`: **`0` vi phạm**.
- Kiểm tra khóa SHA-256 trên [014-test-lock-manifest.md](./014-test-lock-manifest.md): **`24/24` tệp khớp 100% (`MISMATCH = 0`)**.

---

## 3. Lệnh Chạy Cuốn Chiếu Các Lô Tiếp Theo (Sau Khi Người Dùng Duyệt Lô 0)

- Lô 1 → Lô 7 (mỗi lô 20 tướng theo A → Z): `npx tsx scripts/sync/build-champion-batch.ts --batch=1` ... `--batch=7`
- Hoặc chạy lẻ từng tướng cụ thể: `npx tsx scripts/sync/build-champion-batch.ts --champs=yasuo,zed,lux`
