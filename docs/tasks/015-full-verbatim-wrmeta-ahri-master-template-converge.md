# CONVERGE REPORT — SPEC 015: Bê Nguyên Bản 100% Trang wr-meta.com/1-ahri.html + Phong Cách WR-Meta Tactical Dark

**Ngày hoàn tất:** 2026-12-30  
**Trạng thái:** **HOÀN TẤT 9/9 BƯỚC SDD · TẤT CẢ 5 CỔNG DUYỆT ĐẠT · 29/29 BỘ TEST PASS (119/119) · 25/25 KHÓA SHA-256 NGUYÊN VẸN**

---

## 1. Tóm Tắt Thực Thi Theo Quyết Định Đã Duyệt (`Q1 = B`, `Q2 = A`, WR-Meta Tactical Dark)

1. **Bê nguyên bản 10/10 mục cốt lõi từ `https://wr-meta.com/1-ahri.html` sang tiếng Việt chuẩn Tốc Chiến (`Q2 = A`, giữ nguyên 100% số liệu gốc):**
   - **Mục 1 — Trang bị & Phép bổ trợ (`ChampionWrMetaBuildSection.tsx`):** Đủ đoạn `TIPS` Khởi đầu & `TIPS` Cốt lõi, dải 4 khối `PHÉP BỔ TRỢ | KHỞI ĐẦU | CỐT LÕI | GIÀY`, Lộ trình 6 món hoàn chỉnh không cắt cụt tên, kèm nút chuyển đổi `⇄` mở ngăn trang bị thay thế cho Ô #5 (`Đồng Hồ Cát Zhonya` ⇄ 4 món) và Ô #6 (`Trượng Hư Vô` ⇄ 2 món), chạm vào bất kỳ món đồ/phép nào đều mở hộp phân tích công dụng, chỉ số, nội tại & mẹo dùng.
   - **Mục 2 — Bảng ngọc (`ChampionWrMetaBuildSection.tsx`):** Đủ đoạn giới thiệu tổng quan bảng ngọc, trục dọc kết nối 3 tầng công dụng (Nhãn ngắn + Tóm tắt + Mô tả chi tiết) kèm nút đổi ngọc `⇄` cho Ngọc Siêu Cấp (`Sốc Điện` ⇄ `Thu Thập Hắc Ám`) và Ngọc Phụ (`Nhát Chém Ân Huệ` ⇄ `Giáp Cốt`, `Tác Động Bất Chợt`, `Đốn Hạ`).
   - **Mục 3 — 5 Kỹ năng chuẩn Tốc Chiến + Mẹo + Video MP4 (`ChampionWrMetaBuildSection.tsx`):** Sửa dứt điểm lỗi nội tại PC cũ (`"hạ 9 lính"`), cập nhật chuẩn cơ chế Tốc Chiến (`3 cộng dồn chiêu trúng hồi 40 (+30 ở cấp 4) + 20% SMPT`, hạ gục trong 3s hồi `80/120/160/200 + 35% SMPT`), đủ Mẹo dùng cho cả 5 chiêu `P/Q/W/E/R`, ảnh poster và `<video controls playsInline>` trực tiếp từ WR-Meta.
   - **Mục 4 — Kèo Khắc Chế & Sự Cộng Hợp (`ChampionCounterAndSynergySection.tsx`):** Lưới thẻ ảnh chân dung lớn 2 cột: `MỐI ĐE DỌA` (`#ff3b6b`) đủ 4 tab `Nhẹ (7) · Cân kèo (15) · Lớn (14) · Rất nặng (3)` và `SỰ CỘNG HỢP` (`#34f5a1`) đủ 4 tab `Thấp (3) · Ổn (3) · Mạnh (7) · Lý tưởng (7)`.
   - **Mục 5 — Đồ Khắc Chế (`ChampionCounterAndSynergySection.tsx`):** Đủ 3 nhóm (`Kháng Phép`, `Giải Khống Chế & Chặn Kỹ Năng`, `Giảm Cơ Động & Làm Chậm`) kèm mô tả nhóm và công dụng/mẹo chi tiết cho 100% trang bị & phép bổ trợ (`Thanh Tẩy`, `Kiệt Sức`, v.v.).
   - **Mục 6–8 — Combo, Mẹo 3 phần, Điểm mạnh / Điểm yếu & WRChina phụ (`ChampionGameplayGuideSection.tsx`):** Hiển thị chính các Combo dạng chuỗi chip chiêu thức, 3 mục Mẹo (Đi đường / Giao tranh / Mốc sức mạnh) và Điểm mạnh/Điểm yếu từ WR-Meta; đồng thời giữ nguyên hướng dẫn tiếng Việt đầy đủ từ `wrchina.gg/vi/guida/ahri/` trong ngăn gập `<details>` phụ bên dưới (`Q1 = B`) với icon chiêu thức nội tuyến (`InlineSkillText`).
   - **Mục 9 & 10 — 10 Chỉ số DNA & 8 Bản vá thật (`ChampionDetailPage.tsx`):** Máy tính chỉ số DNA tương tác từ Cấp 1 → 15 (`LV 1 | LV 5 | LV 10 | LV 15` + thanh kéo) và đủ 8 bản vá lịch sử (`6.3E` → `2.2C`, chuẩn hóa mã `4.3C` không lẫn ký tự Cyrillic) dịch chuẩn tiếng Việt.
2. **Phong cách thiết kế WR-Meta Tactical Dark:** Áp dụng nền `#0a0e13` / `#0e141b`, lưới đường kẻ mảnh `border-white/10`, điểm nhấn xanh mint điện `#34f5a1` và đỏ crimson `#ff3b6b`, font đơn cách kỹ thuật `font-mono` trên toàn trang chi tiết tướng.

---

## 2. Bằng Chứng Kiểm Định Tự Động (Chạy Thực Tế)

| Hạng mục kiểm tra | Kết quả thực tế |
|---|---|
| Đồng bộ dữ liệu Ahri (`npx tsx scripts/sync/build-champion-batch.ts --champs=ahri`) | **PASS** — `1/1 OK`, `0` cảnh báo, `Spells: Tốc Biến+Thiêu Đốt`, `Core: 3`, `Full: 6`, `Runes: 5`, `Patches: 8`, `CounterGroups: 3`, `WRChinaGuide: OK (S=4, W=4, C=4)` |
| TypeScript (`npx tsc --noEmit`) | **PASS** — `0` lỗi |
| Unit & Regression Tests (`npm test`) | **PASS** — **`29/29` bộ test · `119/119` test PASS** (gồm `tests/29-wrmeta-full-ahri-master-template.test.ts` 3/3 PASS) |
| Production Build + PWA (`npm run build`) | **PASS** — Vite built in `3.91s`, `BattleArena3D` tách chunk riêng (`589.49 kB`), `sw.js` & `build-version.json` sinh đầy đủ |
| Kiểm tra 0 chữ Trung Quốc (`public/data/**/*.json`) | **PASS** — `18` tệp JSON quét, **`0` ký tự CJK (`\u4E00-\u9FFF`)** |
| Kiểm tra 0 chuỗi `"0% AI"` (`src/**/*.tsx`) | **PASS** — `27` tệp TSX quét, **`0` vi phạm** |
| Toàn vẹn 25 tệp Test Khóa SHA-256 (`docs/tasks/015-test-lock-manifest.md`) | **PASS** — **`25/25` tệp khớp tuyệt đối (`MISMATCHES: 0`)** |

---

## 3. Tệp Chính Đã Tạo / Cập Nhật

- Schema: `src/core/types/champion-detail-file.ts`
- Bộ dịch chuẩn Tốc Chiến & từ điển dùng chung: `scripts/sync/translations/wrmeta-ahri-vi.ts`
- Bộ trích xuất 10/10 mục WR-Meta: `scripts/sync/adapters/wrmeta-detail-adapter.ts`
- Dữ liệu mẫu chuẩn Ahri + Batch 0: `public/data/champions/ahri.json` (và `fiora.json`, `leesin.json`, `jinx.json`, `thresh.json`, `index.json`)
- Giao diện WR-Meta Tactical Dark:
  - `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`
  - `src/features/champion-guide/ChampionGameplayGuideSection.tsx`
  - `src/features/champion-guide/ChampionCounterAndSynergySection.tsx`
  - `src/features/champion-guide/ChampionDetailPage.tsx`
- Bộ test khóa Spec 015: `tests/29-wrmeta-full-ahri-master-template.test.ts`
