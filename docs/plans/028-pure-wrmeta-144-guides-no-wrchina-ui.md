# PLAN 028 — Thuần 100% WR-Meta Cho Đủ 144/144 Tướng & Ẩn WRChina Khỏi Hướng Dẫn Tướng

## 1. Kiến Trúc Giải Pháp
1. **Dữ liệu nguồn gốc đã quét sẵn:** `scratch/wrmeta-raw-en-144.json` (144/144 trang `wr-meta.com` sống, 0 lỗi).
2. **Dịch chuẩn Tốc Chiến Tiếng Việt 1-1 cho 139 tướng còn lại (song song 12 phân mảnh ~11–12 tướng/phân mảnh):**
   - Chia 139 tướng (trừ 5 tướng đã dịch tay chuẩn `ahri, fiora, jinx, leesin, thresh`) thành 12 file `scratch/shards/shard-01.json`..`shard-12.json` kèm sẵn bảng 5 tên chiêu Việt (`P/Q/W/E/R`) của từng tướng.
   - Chạy 2 đợt song song (mỗi đợt 6 subagent dịch thuật) dịch **1-1 từng đoạn văn** của 4 phần (`tipsCards`, `strengthsEn`, `weaknessesEn`, `combosEn`, `abilityTipsEn`) sang tiếng Việt Tốc Chiến tự nhiên, chuẩn thuật ngữ Riot VN, giữ đúng thẻ `(P)/(Q)/(W)/(E)/(R)` + tên chiêu Việt, lọc sạch `:shortcode:` hỏng và món đã xóa `Crown of the Shattered Queen`.
   - Kiểm định tự động 100% phân mảnh bằng script xác thực: khớp số đoạn văn gốc WR-Meta, 0 tiếng Anh thô, 0 chữ Trung, 0 cắt cụt `...`, 0 câu mẫu Combo, 0 trùng câu `wrchinaGuide`.
3. **Lưu từ điển dịch bền vững & Cập nhật Adapter (`scripts/sync/`):**
   - Gộp toàn bộ bản dịch đã kiểm định vào `scripts/sync/translations/wrmeta-all-144-vi.json`.
   - Nâng cấp `scripts/sync/adapters/wrmeta-detail-adapter.ts`:
     - Parse thật HTML gốc `#wrm2-guide-panel-tips`, `#wrm2-guide-panel-con`, `.wrm2-combo-description`, `[data-wrm2-ability-tips]` (bỏ `_unused` và bỏ nhánh đổ `wrchinaGuide` vào `wrmeta.*`, bỏ câu mẫu Combo).
     - Với 29 tướng WR-Meta để trống `[data-wrm2-ability-tips]`, trích tự động các câu nhắc chiêu từ chính bài dịch WR-Meta Tips/Con/Combo của tướng đó (100% nguồn WR-Meta, 0% WRChina).
   - Áp dữ liệu sạch vào đủ **144/144 tệp `public/data/champions/<id>.json`** (giữ nguyên phần `wrchinaGuide` ngủ đông để không làm vỡ khóa `tests/28` và sẵn sàng cho tương lai).
4. **Cập nhật Giao diện (`src/features/champion-guide/`):**
   - `ChampionDetailPage.tsx`: Không truyền `wrchinaGuide` / `wrchinaGuideUrl` xuống `ChampionGameplayGuideSection` → **0 hiển thị WRChina trên trang Hướng dẫn tướng**.
   - `ChampionGameplayGuideSection.tsx`: Nâng cấp bố cục Tab `Mẹo Chơi` (`view === 'tips'`) sang lưới `grid gap-4 lg:grid-cols-2` với thẻ cuối hàng lẻ trải rộng `lg:col-span-2` đúng y hệt `wr-meta.com` (01 trái | 02 phải | 03 full width bên dưới).
5. **Khóa Test Bất Biến (`tests/42-pure-wrmeta-144-guides-no-wrchina-ui.test.ts`):**
   - **C28.1:** 144/144 tướng có `wrmeta.tipsSections`, `strengthsVi`, `weaknessesVi` thuần WR-Meta (0 tiêu đề fallback `"Đi Đường & Giai Đoạn Đầu Trận"`, 0 câu trùng nguyên văn `wrchinaGuide`, khớp đúng cấu trúc 3 phần `Đối Đầu / Khắc Chế / Mốc Bùng Nổ Sức Mạnh` của Annie, Yasuo, Zed, Lux, Darius...).
   - **C28.2:** 108/108 combo công khai không còn câu mẫu tự ghép (`"Chuỗi combo thực chiến của"`, `"Thực hiện nối tiếp theo trình tự:"`, `"Ghi chú thực chiến:"`), 0 tiếng Anh thô, 0 shortcode hỏng `:crown-of-the-shattered-queen:`, 0 gợi ý `Vương Miện Hậu Vương Tan Vỡ`.
   - **C28.3:** 144/144 tướng có `abilities[].tipsVi` thuần WR-Meta (0 câu chép từ `wrchinaGuide`), đạt ≥ 650/720 ô kỹ năng (`tests/40` GREEN).
   - **C28.4:** Render HTML thật (`renderToStaticMarkup`) & kiểm mã nguồn: `ChampionDetailPage.tsx` KHÔNG truyền `wrchinaGuide` vào `ChampionGameplayGuideSection` (0 ngăn gập WRChina hiển thị trên UI) VÀ Tab `Mẹo Chơi` dùng bố cục `lg:grid-cols-2` + `lg:col-span-2` khớp WR-Meta.
6. **Cập nhật Skill `wr` + Rebuild Dashboard + Deploy & Verify Live:**
   - Cập nhật `SKILL.md` & `references/asset-urls-and-checklists.md`, đồng bộ 3 thư mục (`.gemini`, `.agents`, `.claude`), chạy `build_dashboard.py`.
   - Verify `tsc --noEmit`, **42/42 suites PASS**, `npm run build`, SHA-256 `tests/42`, push `origin/main`, đợi GitHub Actions `conclusion=success` + `build-version.json` HTTP 200.
