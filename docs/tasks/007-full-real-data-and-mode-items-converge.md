# CONVERGE 007 — Biên Bản Đối Chiếu Mã Nguồn & Dữ Liệu Thực Tế Với Spec 007 (Bước 9/9 — CONVERGE)

- **Ngày đối chiếu:** 2026-12-30
- **Đặc tả gốc:** [007-full-real-data-and-mode-items.md](../specs/007-full-real-data-and-mode-items.md)
- **Checklist rà soát:** [007-full-real-data-and-mode-items-checklist.md](../checklists/007-full-real-data-and-mode-items-checklist.md)
- **Biên bản khóa kiểm thử:** [007-test-lock-manifest.md](007-test-lock-manifest.md)

## 1. Bảng Hội Tụ Từng Hạng Mục (Spec ↔ Thực Tế)

| Mã | Yêu cầu đã chốt | Bằng chứng triển khai & Số liệu kiểm chứng | Kết luận |
| :--- | :--- | :--- | :--- |
| **`S7.1` / `A1` / `E6` / `E7` / `E9`** | Tách sạch **Chế độ Xếp Hạng** vs **Chế độ ARAM / AAA ARAM** trong Bách Khoa (đủ đồ `34xx`, 7 giày nâng cấp, `27xx–29xx`, 0 chữ Trung, tự đổi tab khi mở `?item=`) | `item-mode-catalog.ts`, `item-fingerprint-builder.ts`, `encyclopedia-builder.ts`, `EncyclopediaPage.tsx`, `EquippedItemTile.tsx`: **242 trang bị** = **171 món Xếp Hạng sạch 100%** + **71 món Độc quyền ARAM / AAA ARAM** (có bộ lọc *Chỉ đồ độc quyền ARAM / AAA* & nhãn rõ cho đồ không ghép mảnh). | Khớp 100% ✓ |
| **`S7.1` / `A2` / `E8`** | Quét ảnh & Khắc chế trang Vào Trận mặc định chỉ dùng đồ Xếp Hạng, có công tắc chuyển ARAM / AAA ARAM | `filterItemFingerprintsByMode` trong `item-matcher.ts` + công tắc `Đồ Xếp Hạng | ARAM / AAA` trong `ScreenshotScannerPanel.tsx`. | Khớp 100% ✓ |
| **`S7.2` / `A3` / `E3` / `E4` / `E5`** | Cào thật 144/144 tướng `wr-meta.com` kèm kèo khắc chế & đồng minh hợp rơ (parser `wrm2`, đảo chiều khử xung đột) | `wrmeta-adapter.ts` + `builds-wrmeta.json`: **144/144 tướng**, tăng từ `0` lên **139/144 tướng có kèo khắc chế thật** & **123/144 tướng có đồng minh hợp rơ thật**, 0 tự khắc chế, 0 xung đột. | Khớp 100% ✓ |
| **`S7.3` / `A3` / `E1` / `E2` / `E10` / `E11`** | Cào thật 144/144 tướng LoL Wiki WR + Riot Data Dragon `vi_VN` + Norra → xóa sạch 100% hướng dẫn chung chung | `wiki-adapter.ts` (batch API: tăng từ `16` lên **142/144 tướng có lịch sử patch thật**, **45 mức máu gốc thật**), `ddragon-detail-adapter.ts` (143 tướng + Norra), `guide-engine/index.ts` (`cleanRiotSkillTextVi` + combo tên chiêu thật + mẹo/điểm yếu thật Riot `vi_VN` cho đủ **144/144 tướng**, **0 câu khuôn mẫu chung chung**). | Khớp 100% ✓ |
| **`S7.4` / `A4` / `E12`** | Không thêm thanh nguồn trên `/#/meta` & `/#/tuong`; giữ nguyên 16 tệp khóa cũ & khóa thêm `tests/21` | Giao diện `/#/meta` & `/#/tuong` giữ sạch gọn; **17/17 tệp test khóa khớp nguyên vẹn SHA-256 (0 lệch)**. | Khớp 100% ✓ |

## 2. Kết Quả Kiểm Chứng Kỹ Thuật
- `npm run sync`: hoàn tất trong ~59 giây (`< 90s` theo `E11`), 3/3 nguồn `success`.
- `npx tsc --noEmit`: **0 lỗi**.
- `npm test` (`vitest run`): **21/21 bộ kiểm thử — 86/86 bài test đạt 100%**.
- `npm run build`: đóng gói PWA thành công (`656.45 KiB`).
- Kiểm tra tiếng Trung trên toàn bộ 10 tệp `public/data/*.json`: **0 ký tự tiếng Trung**.
- Kiểm tra khóa kiểm thử: **17/17 tệp khóa khớp SHA-256, 0 sửa đổi tệp test**.

## 3. Điều Kiện Kết Thúc Bước 9 (`CONVERGE`)
- Số hạng mục Spec còn thiếu: **0** ✓
- Kết luận: **HỘI TỤ HOÀN TOÀN (CONVERGED) — Sẵn sàng phát hành lên GitHub Pages (`main`).**
