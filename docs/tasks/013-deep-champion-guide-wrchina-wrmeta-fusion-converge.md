# CONVERGE 013 — Báo Cáo Nghiệm Thu Nâng Cấp Toàn Diện Trang Hướng Dẫn Tướng 144/144 (Bước 9/9)

- **Đặc tả & Kế hoạch:** [Spec 013](../specs/013-deep-champion-guide-wrchina-wrmeta-fusion.md) · [Plan 013](../plans/013-deep-champion-guide-wrchina-wrmeta-fusion-plan.md) · [Checklist 013](../checklists/013-deep-champion-guide-wrchina-wrmeta-fusion-checklist.md) · [Test Lock 013](./013-test-lock-manifest.md)
- **Quyết định đã chốt:** `Q1 = A` (4 Tab gọn cho iPad/PC), `Q2 = A` (Top 30 CN tổng hợp `%` + Top 5 mở rộng), `Q3 = A` (Đồng bộ sâu 144/144 tướng từ WRChina + WR-Meta + LoL Wiki vào `public/data/deep-guides.json`).
- **Trạng thái:** **HOÀN TẤT 9/9 BƯỚC SDD — ĐẠT TOÀN BỘ 27/27 BỘ KIỂM THỬ (113/113 CA TEST)**

---

## 1. Kết Quả Kiểm Chứng Bắt Buộc (Bằng Chứng Thực Tế)

| Hạng mục kiểm chứng | Kết quả | Chi tiết |
|---|---|---|
| TypeScript Check (`npx tsc --noEmit`) | **PASS (`0` lỗi)** | Sạch toàn bộ `src/` và `scripts/` |
| Toàn bộ bộ kiểm thử (`npm test`) | **27/27 tệp · 113/113 ca PASS** | Bao gồm `tests/27-deep-champion-guide-fusion.test.ts` (3/3 PASS) và toàn bộ 26 bộ test cũ |
| Build Production + PWA (`npm run build`) | **PASS (`2.91s`)** | `BattleArena3D` tách lazy chunk (`149.65 kB gzip`), PWA precache `8 entries` |
| Dung lượng `public/data/deep-guides.json` | **`2.14 MB` (`2,243,421 bytes`)** | Dưới ngưỡng `2.5 MB` (`2,621,440 bytes`), dư ~`378 KB` biên an toàn |
| Luật 2 — 100% Tiếng Việt (`public/data/*.json`) | **`0` chữ Trung Quốc trên 12/12 tệp JSON** | Đã lọc sạch CJK khỏi tên cao thủ CN, mô tả chiêu, giáo trình & đồng minh |
| Luật 7 & UI sạch (`src/**/*.tsx`) | **`0` chuỗi `"0% AI"` · `0` gọi API AI** | Hoàn toàn tĩnh, phân tích ngoại tuyến & tải dữ liệu cục bộ |
| Khóa SHA-256 kiểm thử (`docs/tasks/013-test-lock-manifest.md`) | **`23/23` tệp khớp 100% (`MISMATCH = 0`)** | Không chỉnh sửa bất kỳ tệp test nào đã khóa |

---

## 2. Sửa Triệt Để 4 Lỗi Sai Cũ (Đối Chiếu Thực Tế Trên Fiora & 144/144 Tướng)

1. **Độ khó chuẩn 100% từ WRChina / LoL Wiki:** Fiora sửa từ *Trung bình* sang **Khó (`hard`, `3/3`)**, đồng bộ nhất quán qua `dictionary.json`, `quick-guides.json` và `deep-guides.json`.
2. **Sửa lỗi cào nhầm toàn trang ở `wrmeta-adapter.ts`:** Giới hạn chặt bộ chọn DOM trong `#wrm2-guide-panel-build .wrm2-legacy-build` + kết hợp Top Build CN thực chiến — loại bỏ hoàn toàn **Giáp Máu Warmog** khỏi cốt lõi Fiora (`eclipse → trinity-force → hullbreaker`) và sửa phép bổ trợ về **Tốc Biến + Thiêu Đốt** (`flash`, `ignite`).
3. **Sửa lỗi tự sinh combo mở bằng Chiêu 2 (Phản Đòn):** Thay bằng combo thực chiến đúng từ nguồn hướng dẫn tiếng Việt (`Chiêu 1 (Q)` mở nhịp đánh điểm yếu → reset đòn đánh bằng `Chiêu 3 (E)`).
4. **Hết mô tả cắt cụt `...` và bổ sung chiều sâu 144/144 tướng:**
   - Bảng thống kê **4 bậc rank** (`Kim Cương+`, `Cao Thủ+`, `Thách Đấu`, `Chúa Tể`) kèm **thứ hạng `#X / N`** trong đường & biến động WR ngày.
   - **Top Bộ 3 Đồ Cốt Lõi & Top Bảng Ngọc 5 Ô** có `% Thắng` và `% Dùng` theo từng bậc rank, tích hợp tooltip **di chuột/chạm xem cây mảnh ghép & giá vàng**.
   - Khối **Top 30 Cao Thủ Trung Quốc** (thanh `%` đồ/ngọc dùng nhiều nhất + Top 5 build công khai kèm nút mở rộng).
   - **Lưới nâng kỹ năng cấp 1 → 15** chuẩn Tốc Chiến (`R` ở cấp `5, 9, 13`) và **5 thẻ kỹ năng** đủ sát thương, hồi chiêu, tiêu hao.
   - **Giáo trình 7 mục** (Giới thiệu, Điểm mạnh, Điểm yếu, Combo, Đầu trận, Giữa–Cuối trận, Ngưỡng sức mạnh & Mẹo cao thủ) + ghi chú riêng cá nhân.
   - **Kèo khắc chế phân tích sâu** (`Vì sao khắc chế` + `Cách xử lý`), **Đồng minh chia 4 đường** kèm nhãn *Cặp tốt nhất*, và **Trang bị khắc chế ngược lại tướng** sạch 100% đồ Xếp Hạng hiện hành.

---

## 3. Tệp Mã Nguồn & Dữ Liệu Chính Đã Thêm / Cập Nhật

- `src/core/types/deep-guide.ts`
- `scripts/sync/adapters/wrchina-guide-adapter.ts`
- `scripts/sync/adapters/wrmeta-adapter.ts`
- `scripts/sync/normalizer/deep-guides-builder.ts`
- `scripts/sync/cli.ts`
- `src/shared/DataContext.tsx`
- `src/features/champion-guide/ChampionDetailPage.tsx`
- `src/features/champion-guide/ChampionDeepBuildSection.tsx`
- `src/features/champion-guide/ChampionGameplayGuideSection.tsx`
- `src/features/champion-guide/ChampionCounterAndSynergySection.tsx`
- `public/data/deep-guides.json`, `public/data/dictionary.json`, `public/data/builds-wrmeta.json`, `public/data/quick-guides.json`
- `tests/27-deep-champion-guide-fusion.test.ts` (LOCKED)
