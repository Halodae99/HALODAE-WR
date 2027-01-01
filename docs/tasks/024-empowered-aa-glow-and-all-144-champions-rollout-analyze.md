# Analyze 024 — Kiểm Tra Tác Động & Bảo Toàn 33 Bộ Test Đã Khóa

## 1. Đối chiếu ảnh hưởng đến 33 bộ test cũ (`tests/01..37`)

| Nhóm Test | Kiểm tra tương thích | Kết luận |
|---|---|---|
| `tests/28` (Spec 014 — Lô 0) | Kiểm tra 5 tướng `ahri, fiora, jinx, leesin, thresh` trong `index.json` và `champions/<id>.json`, `ChampionGameplayGuideSection.tsx` phải chứa `InlineSkillText`. | **AN TOÀN** — Giữ nguyên bản curated của 5 tướng Lô 0 & giữ `InlineSkillText` song song với `RichSkillText`. |
| `tests/29, 30, 31, 33` (Ahri Master Template & Parity) | Kiểm tra cấu trúc `ahri.json`, 0 `game.gtimg.cn`, 0 chữ Trung, bố cục 2 cột. | **AN TOÀN** — `ahri.json` giữ nguyên 100% dữ liệu curated + bổ sung `stepIcons` nếu có combo. |
| `tests/32, 34, 35` (HUD toàn site, 23 ADCs, 174 tướng, màu ngọc động) | Kiểm tra `dictionary.json`, `upcoming-champions.json`, 5 tướng mẫu. | **AN TOÀN** — Không đụng `dictionary.json` hay `upcoming-champions.json`; 5 tướng mẫu vượt mọi assertion. |
| `tests/36, 37` (DNA 5 vòng, 14 icon, 64px items/runes, `object-contain` video, 4 SVG nhánh ngọc) | Kiểm tra `ChampionWrMetaBuildSection.tsx`, `WrMetaIcons.tsx`, `InlineSkillText.tsx`, và `object-contain` trên mọi `<video>`. | **AN TOÀN** — Không sửa `<video className="... object-contain" />` trong `ChampionGameplayGuideSection.tsx`, không đụng `ChampionWrMetaBuildSection.tsx` / `WrMetaIcons.tsx`. |

## 2. Rà soát hiệu năng & đóng gói PWA
- `vite.config.ts` chỉ precache `**/*.{js,css,html,svg}` và dùng `NetworkFirst` cho `/data/*.json`; các tệp `public/data/champions/<id>.json` được tải lười on-demand bởi `useChampionDetailFile.ts`.
- Do đó mở rộng từ 5 → 144 tệp `public/data/champions/*.json` **không tăng 1 byte nào** vào JS bundle hay lượng dữ liệu tải trang đầu.

## 3. Chiến lược Zero-English-Leak & Zero-Fabrication cho 139 tướng mới
- **100% dữ liệu thật từ `wr-meta.com`:** Hero splash, 6 chỉ số meta, Build 6 món, Khởi đầu, Cốt lõi, Giày + Giày T3, Đồ thay thế `⇄`, Bảng ngọc 5 ô + Ngọc thay thế `⇄`, Phép bổ trợ, Build cộng đồng, Ma trận nâng chiêu 1–15, 10 chỉ số DNA + 4 trục Playstyle, 5 Kỹ năng (ảnh, video MP4, hồi chiêu, năng lượng, công thức số liệu), Đồ khắc chế, Kèo đấu, Bản vá, Video & chuỗi bước Combo (`steps` + `stepIcons`).
- **100% tiếng Việt sạch (0 văn bản tiếng Anh thô):**
  - Tên & công dụng Trang Bị / Ngọc / Phép / Nhóm khắc chế: Phủ kín từ điển 7.3i trong `wrmeta-ahri-vi.ts` + `wrmeta-detail-adapter.ts`.
  - Mẹo chơi (`tipsSections`) & Điểm Mạnh / Điểm Yếu (`strengthsVi`, `weaknessesVi`): Sử dụng nguyên văn 100% tiếng Việt thật từ `wrchina.gg/vi/guida/<slug>/` (trình bày đúng thẻ editorial WR-Meta).
  - Mô tả bước Combo (`titleVi`, `introVi`, `detailVi`): Dịch chuẩn tên chuỗi + ghép đúng tên kỹ năng tiếng Việt của tướng theo trình tự bước thật từ WR-Meta (kết hợp mô tả combo tiếng Việt từ `wrchina.gg/vi/guida/` khi sẵn có).
  - Mô tả 5 Kỹ Năng: Tiếng Việt đầy đủ từ Riot Data Dragon (không cắt cụt) + dòng thông số Tốc Chiến thật từ WR-Meta (`wrStatsLineVi`) đã Việt hóa thuật ngữ để `RichSkillText` tự nổi bật màu & icon.
