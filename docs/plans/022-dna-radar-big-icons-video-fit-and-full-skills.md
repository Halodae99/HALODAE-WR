# PLAN 022 — Kế Hoạch Kỹ Thuật Biểu Đồ Radar DNA, Phóng To Item/Ngọc, Video Fullscreen & Kỹ Năng Đầy Đủ

## 1. Các Tệp Sửa Đổi
1. **[`src/shared/InlineEntityText.tsx`](../../src/shared/InlineEntityText.tsx):**
   - Hỗ trợ nhận thêm `nameEn` tùy chọn trên `InlineEntityRef` (hoặc truyền thêm bản ghi alias) và giữ màu nổi bật kèm ảnh tròn/vuông sắc nét cho mọi trang bị (`Giày Thường`, `Sách Cũ`, `Kiếm Dài`, `Tam Hợp Kiếm`...) & ngọc (`Chinh Phục`, `Tàn Phá Hủy Diệt`, `Ngọn Gió Thứ Hai`, `Lan Tràn`, `Tác Động Bất Chợt`...).
2. **[`src/features/champion-guide/ChampionWrMetaBuildSection.tsx`](../../src/features/champion-guide/ChampionWrMetaBuildSection.tsx):**
   - **Item & Rune lớn hơn:** `ItemTileSquare` mặc định `h-16 w-16` (`64px`) + `w-[78px]`; `row6` `h-14 w-14` (`56px`) + `w-[64px]`; `compact` (Build Cộng Đồng) `h-[52px] w-[52px]`; xếp 3 hàng thoáng (`Phép Bổ Trợ + Khởi Đầu` | `Cốt Lõi` | `Giày & Nâng Cấp T3` với mũi tên `↔` / `→`).
   - **Bảng Ngọc lớn & đầy đặn:** Keystone `h-16 w-16` (`64px`), ngọc nhánh `h-14 w-14` (`56px`), `p-0.5 object-cover` đầy khít vòng tròn đôi; icon nhánh `h-11 w-11` căn trục `left-[27px]`.
   - **Bổ sung `Giày Thường` (`Boots of Speed`):** Luôn đưa `Giày Thường` (`https://wr-meta.com/uploads/posts/2025-07/1753390529_boots-of-speed.avif`) + tất cả `itemMap` & `runeMap` vào `itemTipEntities` & `runeTipEntities`.
   - **DNA Radar Charts (SVG):**
     - `DnaBaseStatsRadarSvg`: Radar 10 trục (`AD`, `HP`, `HP REG`, `AS`, `MANA`, `MP REG`, `MS`, `ARMOR`, `MR`, `CRIT`) tính tỷ lệ chuẩn hóa theo `dnaLevel` (1–15), tô `#1cfb8c` + chấm đỉnh phát sáng, dưới là lưới 2 cột 10 chỉ số có progress bar xanh neon + `+X/LV`.
     - `DnaPlaystyleRadarSvg`: Radar hình thoi 4 trục (`SÁT THƯƠNG`, `CHỐNG CHỊU`, `TIỆN ÍCH`, `ĐỘ KHÓ` với chấm đỏ `#ff1c5c`) + 4 thanh `/100` xanh neon bên dưới.
   - **Kỹ năng & Video:** Đổi `<video>` sang **`object-contain`**, thêm khung chờ Poster + nút Play xanh neon (`▶`), dùng `InlineSkillText` trên cả mô tả & từng đoạn `Mẹo Về Kỹ Năng` để `(Q) Lao Tới`, `(W) Phản Đòn` hiện đủ icon kỹ năng.
3. **[`src/features/champion-guide/ChampionGameplayGuideSection.tsx`](../../src/features/champion-guide/ChampionGameplayGuideSection.tsx):**
   - Đổi `<video>` Combo từ `object-cover` → **`object-contain`** để Fullscreen giữ nguyên 100% tỉ lệ khung hình gốc không bị cắt viền.
4. **[`scripts/sync/translations/wrmeta-ahri-vi.ts`](../../scripts/sync/translations/wrmeta-ahri-vi.ts) & [`scripts/sync/adapters/wrmeta-detail-adapter.ts`](../../scripts/sync/adapters/wrmeta-detail-adapter.ts):**
   - Viết hàm dịch tự động 100% tiếng Việt cho 3 đoạn `itemStartTipVi`, `itemCoreTipVi`, `runeIntroVi` (áp cho mọi tướng không nằm trong bảng thủ công, thay tên trang bị/ngọc sang tiếng Việt chuẩn + `Giày Thường`).
   - Sửa `parseWrMetaAbilities`: tách rõ đoạn `tipsVi` theo `</p>` / `<br><br>`, Việt hóa `Per Level` → `/cấp`.
   - Bổ sung bản dịch **đầy đủ 100% 5 kỹ năng `P · Q · W · E · R` (đủ mọi con số, % tỉ lệ, từng đoạn mẹo chi tiết)** cho **Fiora, Jinx, Lee Sin, Thresh** (bên cạnh Ahri đã có sẵn) trong `wrmeta-ahri-vi.ts`.
   - Tái xuất cả 5 tệp `public/data/champions/{ahri,fiora,jinx,leesin,thresh}.json`.

## 2. Kiểm Thử & Hội Tụ
- **Bước 7:** Khóa `tests/36-dna-radar-big-icons-video-fit-and-full-skills.test.ts` (TDD RED → SHA-256 lock).
- **Bước 8–9:** Triển khai, chạy `tsc --noEmit`, `npx vitest run --fileParallelism=false` (**36/36 suite PASS**), `npm run build`, đối chiếu **32/32 khóa SHA-256**, đẩy GitHub Pages, xác minh CI `success` & live JSON.
