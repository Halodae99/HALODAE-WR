# CONVERGE 022 — Biên Bản Hội Tụ Spec 022 (Radar DNA, Phóng To Item/Ngọc, Video Fullscreen & Đủ 25 Kỹ Năng + Mẹo)

## 1. Đối Chiếu Từng Yêu Cầu Spec 022 Với Mã Nguồn & Dữ Liệu Thực Tế
| Hạng mục | Yêu cầu Spec 022 | Tệp đã triển khai | Kết quả xác minh |
|---|---|---|---|
| **C22.1 — Icon `Giày Thường` & Việt hóa sạch 3 đoạn build/ngọc** | Bổ sung ảnh gốc `Giày Thường` (`1753390529_boots-of-speed.avif`) + đủ item/rune & màu nhánh ngọc vào `InlineEntityText`; sinh tự động 100% tiếng Việt 3 đoạn `itemStartTipVi`, `itemCoreTipVi`, `runeIntroVi` cho cả 5 tướng | `src/shared/InlineEntityText.tsx`, `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`, `scripts/sync/adapters/wrmeta-detail-adapter.ts`, `public/data/champions/*.json` | **PASS** (`tests/36` C22.1) |
| **C22.2 — Phóng to Item (`64px`/`56px`) & Ngọc (`64px`/`56px` `object-cover` khít vòng đôi)** | Tăng kích thước ô trang bị chính `64px` (`h-16 w-16`), 6 món `56px` (`h-14 w-14`), Build Cộng Đồng `52px`, chia 3 hàng Giày `↔/→`; tăng Ngọc Siêu Cấp `64px` & Ngọc nhánh `56px` `object-cover`, icon nhánh `h-11 w-11` căn đúng trục | `src/features/champion-guide/ChampionWrMetaBuildSection.tsx` | **PASS** (`tests/36` C22.2) |
| **C22.3 — 2 Biểu đồ Radar mạng nhện SVG Tab DNA** | `DnaBaseStatsRadarSvg` 10 trục co giãn theo Cấp 1–15 kèm thanh progress bar & `+X/LV`; `DnaPlaystyleRadarSvg` 4 trục hình thoi kèm chấm đỏ Độ Khó & 4 thanh `/100` | `src/features/champion-guide/ChampionWrMetaBuildSection.tsx` | **PASS** (`tests/36` C22.3) |
| **C22.4 — Video Fullscreen không cắt khung hình** | Đổi 100% thẻ `<video>` ở Combo & Kỹ Năng sang `object-contain` + khung chờ Poster nút Play xanh neon | `src/features/champion-guide/ChampionGameplayGuideSection.tsx`, `src/features/champion-guide/ChampionWrMetaBuildSection.tsx` | **PASS** (`tests/36` C22.4) |
| **C22.5 — Đủ 100% 25/25 Kỹ Năng & Mẹo tiếng Việt của 5 tướng mẫu** | Hoàn thiện đủ mọi con số, % tỉ lệ, thời gian & từng đoạn mẹo tách dòng render qua `InlineSkillText`; sửa `Per Level` → `/cấp`; kiểm chứng Nội tại Fiora khớp 100% Ảnh 7 (`2 giây`, `4%`, `0.055%`, `45`, `30%`, `1.75`, `16.75`, 3 đoạn mẹo) | `scripts/sync/translations/wrmeta-ahri-vi.ts`, `scripts/sync/adapters/wrmeta-detail-adapter.ts`, `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`, `public/data/champions/{ahri,fiora,jinx,leesin,thresh}.json` | **PASS** (`tests/36` C22.5) |

## 2. Kết Quả Kiểm Định Trước Khi Deploy
- `npx tsc --noEmit`: **0 lỗi**.
- `npx vitest run --fileParallelism=false`: **36/36 file test · 146/146 test PASS** (`7.74s`).
- `npm run build`: **Xanh** (`PWA v1.3.0`).
- **32/32 tệp test khóa SHA-256 (`tests/01..36`):** Nguyên vẹn (`tests/36` khớp `1E21C314C802FE68A5B3D4B31979D2881A003EB2C57581240F42FFE0220F2E7D`, `0` sửa đổi trên `tests/01..35`).
