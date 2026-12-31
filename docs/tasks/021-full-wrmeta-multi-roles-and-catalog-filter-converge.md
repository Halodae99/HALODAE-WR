# CONVERGE 021 — Biên Bản Hội Tụ Spec 021 (174 Tướng Đa Vai Trò, Bảng Ngọc & Combo/Mẹo/Mạnh-Yếu Chuẩn WR-Meta)

## 1. Đối Chiếu Từng Yêu Cầu Spec 021 Với Mã Nguồn & Dữ Liệu Thực Tế
| Hạng mục | Yêu cầu Spec 021 | Tệp đã triển khai | Kết quả xác minh |
|---|---|---|---|
| **C21.1 — Đa vai trò 144 tướng & sửa kẹt lọc Đường** | Đồng bộ 6 danh mục vai trò từ `wr-meta.com` → `99/144` tướng 2 vai trò (`Ahri` đủ `assassin + mage`); sửa `setLane(l ?? 'all')` trong `ChampionCatalogPage.tsx` | `scripts/sync/adapters/wrmeta-adapter.ts`, `scripts/sync/cli.ts`, `public/data/dictionary.json`, `src/features/champion-guide/ChampionCatalogPage.tsx` | **PASS** (`tests/35` C21.1) |
| **C21.2 — Đủ 30 tướng `SẮP RA MẮT` (Tổng 174 tướng)** | Tạo `upcoming-champions.json` (30 tướng `COMING SOON` với ảnh `wr-meta`, 5 kỹ năng Riot `vi_VN`, 0 trùng ID, 0 `gtimg`, 0 chữ Trung); hợp nhất hiển thị tại `#/tuong` (36/55/70/33/43/38) & mở xem chi tiết `/tuong/<id>` | `src/core/types/index.ts`, `src/shared/DataContext.tsx`, `src/features/champion-guide/ChampionCatalogPage.tsx`, `src/features/champion-guide/ChampionDetailPage.tsx`, `public/data/upcoming-champions.json` | **PASS** (`tests/35` C21.2) |
| **C21.3 — Bảng Ngọc đúng màu động, 5 SVG nhánh thật & 100% mô tả 7.3i** | `RuneTreeIconSvg` + `getRuneVisualTheme` (Kiên Định `#2bff65`, Áp Đảo `#ff1c5c`, Chuẩn Xác `#ffbc00`, Pháp Thuật `#6093ff`, Cảm Hứng `#47d7ff`); vòng tròn đôi ở cả Bảng Ngọc chính & Build Cộng Đồng; phủ 100% `shortTagVi` & mô tả 7.3i (`Tác Động Bất Chợt` sát thương chuẩn, Việt hóa `Nhiệt Huyết Chiến Đấu`) | `src/shared/WrMetaIcons.tsx`, `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`, `scripts/sync/translations/wrmeta-ahri-vi.ts`, `scripts/sync/adapters/wrmeta-detail-adapter.ts`, `public/data/champions/*.json` | **PASS** (`tests/35` C21.3) |
| **C21.4 — Combo Video MP4 + ảnh `56px` + kiếm AA; Mẹo Chơi & Mạnh/Yếu chuẩn `.wrm2-legacy-editorial`** | Sửa lặp bước combo & kéo đủ Video MP4/Poster thật cho 5 tướng mẫu; bố cục 2 cột Video + ô ảnh `56×56px` + kiếm `aa.png` + nhãn màu đáy; Mẹo Chơi & Mạnh/Yếu dạng thẻ editorial tối chuẩn WR-Meta đầy đủ cho 5 tướng mẫu | `src/core/types/champion-detail-file.ts`, `scripts/sync/adapters/wrmeta-detail-adapter.ts`, `scripts/sync/translations/wrmeta-ahri-vi.ts`, `src/features/champion-guide/ChampionGameplayGuideSection.tsx`, `public/data/champions/*.json` | **PASS** (`tests/35` C21.4) |

## 2. Kết Quả Kiểm Định Trước Khi Deploy
- `npx tsc --noEmit`: **0 lỗi**.
- `npx vitest run --fileParallelism=false`: **35/35 file test · 141/141 test PASS** (`8.16s`).
- `npm run build`: **Xanh** (`PWA v1.3.0`).
- **31/31 tệp test khóa SHA-256 (`tests/01..35`):** Nguyên vẹn (`tests/35` khớp `E57EFA25FF0C6FCC830CC30190ED5F4458720653B0EE46B424E8CCE6BE3F7FA8`, `0` thay đổi trên `tests/01..34`).
