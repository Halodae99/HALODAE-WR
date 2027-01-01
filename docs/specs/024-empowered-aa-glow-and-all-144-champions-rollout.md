# Spec 024 — Icon Kiếm Phát Sáng Đòn Đánh Cường Hóa (`eAA`) & Phủ Chuẩn Toàn Bộ 144/144 Tướng

**Mã Spec:** `024`
**Trạng thái:** Chờ duyệt Gate 1 (Spec + Plan + Checklist)
**Liên kết nguồn thật:**
- Icon đòn đánh cường hóa gốc WR-Meta: `https://wr-meta.com/uploads/eaa.webp` (`HTTP 200`, `2,710 bytes`, `data-wrm2-combo-attack="empowered"`, `data-wrm2-combo-tone="aqua"`)
- Icon đánh thường gốc WR-Meta: `https://wr-meta.com/uploads/aa.png`
- Dữ liệu thật 144/144 tướng: `https://wr-meta.com/<id>-<slug>.html` (đã ánh xạ đủ `144/144` trong `public/data/builds-wrmeta.json`) + hướng dẫn tiếng Việt `https://wrchina.gg/vi/guida/<slug>/`

---

## 1. Bối cảnh & Yêu cầu Người dùng

Sau khi hoàn thiện toàn bộ giao diện và tiêu chuẩn chi tiết cho 5 tướng mẫu (`Ahri, Fiora, Jinx, Lee Sin, Thresh`) qua Specs 018–023, người dùng phát hiện và yêu cầu 2 hạng mục then chốt:

1. **Đòn đánh cường hóa (`eAA`) phải dùng icon kiếm phát sáng gốc của `wr-meta.com`:**
   - Hiện tại ô `eAA` trong tab **Combo** của Fiora (và các tướng khác có `eAA`) đang dùng chung `aa.png` (kiếm thường) thay vì ảnh kiếm phát sáng tia sét `https://wr-meta.com/uploads/eaa.webp` kèm viền phát sáng xanh ngọc (`aqua`) và kích thước ô `64×64px` giống hệt trang gốc `wr-meta.com`.
   - Ngoài `eAA`, nhiều tướng trên `wr-meta.com` có ảnh riêng cho từng bước recast/dạng chiêu (`Q3` của Yasuo/Riven, `W1/W2` và `R1/R2` của Zed, `F` Tốc Biến `1691694210_flash.avif`, v.v.) cần giữ nguyên ảnh gốc theo từng bước combo (`stepIcons`).
2. **Mở rộng toàn bộ các tiêu chuẩn đã lưu ý (Specs 018–023 + `eAA`) áp dụng cho TẤT CẢ 144/144 TƯỚNG:**
   - Hiện `public/data/champions/` mới chỉ có 5 tướng mẫu (`ahri, fiora, jinx, leesin, thresh`); 139 tướng còn lại khi mở trang chi tiết đều bị dừng ở thông báo *"Tướng này đang chờ chạy lô trích xuất chi tiết từ WR-Meta"*.
   - Toàn bộ 144/144 tướng đều phải có tệp chi tiết riêng `public/data/champions/<id>.json` (cập nhật `index.json` với `totalCompleted: 144`) thỏa mãn đầy đủ mọi tiêu chuẩn đã chốt:
     - **0% AI API**, **0 chuỗi `"0% AI"`**, **0 ký tự tiếng Trung (`\u4E00-\u9FFF`)**, **0 URL `game.gtimg.cn`**.
     - **Đủ 8 tab chuẩn WR-Meta:** Trang Bị & Ngọc (đồ 64px, ngọc 64/56px, đủ 3 đoạn intro có icon `Giày Thường` + ngọc tô màu theo nhánh, nút đổi `⇄`, 4 SVG nhánh ngọc gốc), DNA & Kỹ Năng (Radar 5 vòng + 14 icon chỉ số + `RichSkillText` nổi bật màu & icon + 5 kỹ năng đầy đủ + video `object-contain`), Bản Vá, Khắc Chế, Đồ Khắc Chế, Combo (video `object-contain` + `eAA` kiếm phát sáng + `stepIcons`), Mẹo Chơi, Mạnh & Yếu.
     - **100% tiếng Việt sạch** cho tất cả 144/144 tướng: phủ đủ từ điển Việt hóa mọi trang bị, giày T3, phụ kiện, ngọc 7.3i (bao gồm `Grasp of Undying`, `Aery`, `Botanist`, `Absolute Focus`, `Axiom Arcanist`, `Chain Assault`, ...), nhóm đồ khắc chế; KHÔNG thả đoạn văn tiếng Anh thô từ WR-Meta vào Tab Mẹo Chơi, Điểm Mạnh/Yếu, Combo hay Mẹo Kỹ Năng.

---

## 2. Yêu cầu Chức năng (Functional Requirements)

- **FR24.1 — Icon Kiếm Phát Sáng `eAA` & Ảnh Từng Bước Combo Gốc WR-Meta:**
  - `ChampionGameplayGuideSection.tsx` định nghĩa hằng `EAA_SWORD_ICON_URL = 'https://wr-meta.com/uploads/eaa.webp'` và dùng ảnh này cho mọi bước `eAA` (kèm khung `h-16 w-16`, viền xanh ngọc phát sáng `#60f0ff` và nhãn `eAA` màu `#60f0ff`), tách biệt hoàn toàn với `AA` (`aa.png`).
  - `ChampionDetailComboEntry` bổ sung trường tùy chọn `stepIcons?: string[]` (độ dài khớp `steps`) do `wrmeta-detail-adapter.ts` trích trực tiếp từ `.wrm2-combo-step img` (kể cả `Q3`, `W1/W2`, `E1/E2`, `R1/R2/R3`, `F`, `eAA`, `AA`, `HR`, `Ignite`, `Stasis`). Khi `stepIcons?.[idx]` có ảnh hợp lệ (không phải `gtimg`), UI ưu tiên hiển thị đúng ảnh đó; nếu không, rơi về bảng ánh xạ chuẩn (`eAA` → `eaa.webp`, `AA` → `aa.png`, `F` → `1691694210_flash.avif`, `P/Q/W/E/R` → ảnh kỹ năng tương ứng).
  - Phần giải thích Combo, Mẹo Chơi và Điểm Mạnh/Yếu sử dụng `RichSkillText` để giữ nguyên icon kỹ năng `(P/Q/W/E/R)` đồng thời tô sáng nổi bật `AA`/`eAA` và các chỉ số sát thương/hồi máu.

- **FR24.2 — Nâng Cấp Bộ Trích Xuất & Từ Điển Việt Hóa 100% Cho Toàn Bộ 144 Tướng:**
  - Chặn tuyệt đối mọi URL `game.gtimg.cn` trong `wrmeta-detail-adapter.ts` (`sanitizeNonGtimgUrl`) và bổ sung kiểm tra cấm `game.gtimg.cn` trong `validateStrictZeroFabrication()` của `build-champion-batch.ts`.
  - Mở rộng `EXTRA_ITEM_VI_MAP`, `SHARED_ITEM_DETAIL_VI`, `EXTRA_RUNE_VI_MAP`, `SHARED_RUNE_DETAIL_VI`, `COUNTER_GROUP_VI`, `COUNTER_GROUP_DESC_VI` phủ 100% mọi tên trang bị, giày, giày T3, phụ kiện, ngọc (kể cả các ngọc 7.3i mới trên `wr-meta.com`) và nhóm đồ khắc chế xuất hiện trên toàn bộ 144 trang tướng.
  - Chuẩn hóa nguồn tiếng Việt cho **Combo, Mẹo Chơi (`tipsSections`), Điểm Mạnh/Điểm Yếu (`strengthsVi`, `weaknessesVi`) & Mẹo Kỹ Năng (`abilities[].tipsVi`)** của 139 tướng mới:
    - Giữ nguyên 100% bản biên soạn tinh chuẩn cho 5 tướng mẫu (`ahri, fiora, jinx, leesin, thresh`).
    - Với 139 tướng còn lại:
      - **Tab Combo:** Giữ nguyên video MP4 thật + poster thật + chuỗi bước (`steps`, `stepIcons`) từ `wr-meta.com`; tiêu đề & giải thích combo được chuyển ngữ tiếng Việt rõ ràng (kết hợp mô tả combo tiếng Việt từ `wrchina.gg/vi/guida/` và diễn giải mạch lạc chuỗi bước `steps` bằng tên kỹ năng tiếng Việt thật của tướng — 0 văn bản tiếng Anh thô).
      - **Tab Mẹo Chơi (`tipsSections`) & Mạnh/Yếu (`strengthsVi`, `weaknessesVi`):** Ưu tiên sử dụng nội dung **100% tiếng Việt thật nguyên văn** từ `wrchina.gg/vi/guida/<slug>/` (`Điểm Mạnh`, `Điểm Yếu`, `Giai Đoạn Đầu Trận`, `Giữa & Cuối Trận`, `Mẹo Chơi Thực Chiến`) trình bày theo cấu trúc thẻ `.wrm2-legacy-editorial` chuẩn WR-Meta. Với tướng mới chưa có trang `wrchina` (nếu có), dùng bộ chuyển ngữ chuẩn từ nội dung WR-Meta hoặc chỉ giữ phần đã dịch sạch — đảm bảo 0 đoạn tiếng Anh thô và 0 bịa đặt.
      - **5 Kỹ Năng:** Mô tả `descriptionVi` dùng tiếng Việt đầy đủ từ Riot Data Dragon (không cắt cụt `...`) + `wrStatsLineVi` số liệu Tốc Chiến thật từ WR-Meta (đã chuyển ngữ `SMPT`/`SMCK`/`/cấp` để `RichSkillText` tự động tô màu + gắn icon). Không thả đoạn tiếng Anh nguyên bản vào `tipsVi`.

- **FR24.3 — Triển Khai Đủ 144/144 Tệp `public/data/champions/<id>.json` & `index.json`:**
  - Chạy đồng bộ toàn bộ 144/144 tướng ra `public/data/champions/<id>.json` và cập nhật `public/data/champions/index.json` (`totalCompleted === 144`).
  - Bảo toàn tuyệt đối toàn bộ assertions của 33 file test đã khóa (`tests/01..37`, bao gồm các kiểm tra chi tiết trên 5 tướng mẫu `ahri, fiora, jinx, leesin, thresh`).
  - Mọi tệp trong 144 tệp đều vượt qua bộ kiểm định tự động: 0 chữ Trung Quốc, 0 `game.gtimg.cn`, 0 chuỗi rác `GET PRO`/`UNLOCK`, đủ 5 kỹ năng, lưới nâng chiêu 1–15 hợp lệ, đủ phép bổ trợ/trang bị/ngọc/DNA stats/counter items, 100% ngọc có `shortTagVi` & `shortDescVi` tiếng Việt.

---

## 3. Yêu cầu Phi chức năng & Ràng buộc (Non-Functional & Constitution)

- **0% AI API** trong mã nguồn ứng dụng; **0 chuỗi `"0% AI"`** hiển thị trên UI.
- **Không sửa bất kỳ file nào trong 33 file test đã khóa (`tests/01..37`)**.
- **Tải lười (Lazy Load):** Tệp `public/data/champions/<id>.json` được tải on-demand qua `fetch` trong `useChampionDetailFile.ts`, không làm tăng kích thước bundle JS và không bị precache vào Service Worker (`vite.config.ts`).
- **Tốc độ build & test:** `tsc --noEmit`, 38/38 bộ test Vitest, và `npm run build` hoàn tất sạch, sau đó xác nhận GitHub Actions `conclusion=success` + `build-version.json` HTTP 200.
