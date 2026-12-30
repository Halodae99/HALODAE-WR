# CHECKLIST 013 — Danh Sách Kiểm Tra Chất Lượng, Chống Rò Rỉ Chữ Trung & Biên Lỗi (Bước 4/9 — CHECKLIST)

- **Dựa trên:** [Spec 013](../specs/013-deep-champion-guide-wrchina-wrmeta-fusion.md) (`Q1=A, Q2=A, Q3=A`) & [Plan 013](../plans/013-deep-champion-guide-wrchina-wrmeta-fusion-plan.md) (**Đã duyệt Cổng 3/5**).
- **Trạng thái:** **Đã duyệt Cổng 4/5** → Đã chuyển sang Bước 5 (`TASKS`), Bước 6 (`ANALYZE`) & Bước 7 (`TEST LOCK 013` — Cổng duyệt 5/5).

---

## 9 Hạng Mục Kiểm Soát Bắt Buộc (`G1 – G9`)

### G1. Khử 100% chữ Trung Quốc (`\u4E00-\u9FFF`) từ API Trung Quốc & Top 30 Cao Thủ
- [ ] Mọi món đồ từ `wrchina.gg/api/build/<cnId>.json` và phần Top 30 cao thủ được ánh xạ sang ID đồ tiếng Việt chuẩn trong `game-encyclopedia.json` (tuyệt đối không lưu tên đồ chữ Trung như `星蚀`, `三相之力`).
- [ ] Mọi ngọc được ánh xạ sang ID ngọc tiếng Việt chuẩn (không lưu `不灭之握`).
- [ ] Nhãn cao thủ Top 30 có ký tự Trung (VD `怜悯`, `指四剑为红尘`) được chuyển thành nhãn sạch tiếng Việt như `Cao thủ #2 CN`; tên Latin sạch (VD `FAKER`) giữ nguyên kèm `#1`.
- [ ] Toàn bộ `public/data/deep-guides.json` và `quick-guides.json` đạt **`0` ký tự tiếng Trung**.

### G2. Sửa triệt để lỗi cào nhầm của `wrmeta-adapter.ts` & lọc sạch đồ bị xóa (Spec 012)
- [ ] Khoanh vùng chính xác khung Official Build trên `wr-meta.com` — không còn cào nhầm đồ/phép từ tab khắc chế hay bình luận (Fiora hết lỗi *Giáp Máu Warmog* và *Lá Chắn + Hồi Máu*!).
- [ ] Mọi `itemId` xuất hiện trong `coreCombos`, `wrmetaBuild`, `topPlayersSummary`, `counterItemsAgainstMe` đều đi qua `REMOVED_ITEM_REPLACEMENTS` và xác minh có `iconUrl` hợp lệ ở chế độ Xếp Hạng (`game-encyclopedia.json`).

### G3. Độ phủ `144/144` tướng, chịu lỗi mạng & kích thước nén gọn cho iPad
- [ ] Đồng bộ lô song song có retry (`concurrency = 6`); tướng chưa có đủ mục trên `wrchina.gg` có fallback sạch từ `wr-meta` + `wiki` + `quick-guides`, không làm vỡ tiến trình đồng bộ.
- [ ] Đủ **144/144 tướng** trong `public/data/deep-guides.json`, định dạng JSON nén gọn **`< 2.5 MB`** để tải nhanh trên iPad/4G.

### G4. Tính toàn vẹn của Lưới nâng kỹ năng Cấp `1 → 15` (`levelGrid`)
- [ ] Mọi tướng đều có `levelGrid` gồm 4 khóa `'1'`, `'2'`, `'3'`, `'R'` với tổng đúng `15` số từ `1` tới `15` không trùng, không thiếu.
- [ ] Chiêu cuối `'R'` luôn nằm đúng mốc `[5, 9, 13]`; mỗi chiêu cơ bản `'1' / '2' / '3'` có đúng `4` mốc cấp nâng.

### G5. Chất lượng giáo trình 7 mục & bảo toàn `tests/06`, `tests/17`, `tests/21`
- [ ] Độ khó thật từ API `wrchina.gg/api/champion/<cnId>.json` (`1..3`) đồng bộ sang cả `dictionary.json` & `quick-guides.json` (Fiora = `hard` / `3`).
- [ ] Fiora có đủ `strengthsVi >= 3`, `weaknessesVi >= 3`, `proTipsVi >= 2`, `combos` thực chiến (KHÔNG mở combo đầu bằng *Phản Đòn W*!), `detailedCounters` (`whyCounterVi` + `howToPlayVi`), và `synergiesByLane` chia theo đường còn lại.
- [ ] `quick-guides.json` vẫn giữ đủ `5` ảnh kỹ năng/tướng, `plainSummaryVi >= 20` ký tự sạch HTML/placeholder, không vi phạm bất kỳ câu chung chung bị cấm nào của `tests/21`.

### G6. Khối "Đồ khắc chế khi gặp tướng này" (`counterItemsAgainstMe`) sát thực tế
- [ ] Mọi tướng đều có ít nhất 2 nhóm đồ khắc chế khi *địch* chọn tướng đó (chia theo đặc tính thật: Cắt hồi máu / Phá lá chắn / Giáp & Chống chí mạng / Kháng phép / Giải khống chế / Chống sốc sát thương), 100% món có `iconUrl` thật & rê chuột/chạm xem cây mảnh ghép.

### G7. Giao diện 4 Tab mượt trên iPad & PC (`Q1 = A`, `Q2 = A`)
- [ ] 4 tab rõ ràng trên `ChampionDetailPage.tsx`: `Tổng Quan & Build` *(mặc định)* · `Cách Chơi & Combo` · `Kèo, Đồng Minh & Đồ Khắc Chế` · `Chỉ Số, Độc Lạ & Bản Vá`.
- [ ] Giữ tương thích đường dẫn `?tab=deep` cũ (tự chuyển sang Tab 4), không tràn ngang trên iPad/di động, giữ nguyên chức năng *"Sửa / Ghi chú riêng"* và *"Tạo giáo án Độc lạ"* trong `localStorage`.
- [ ] Phần Top 30 Cao Thủ CN hiển thị thanh tổng hợp `% đồ/ngọc dùng nhiều nhất` + Top 5 cao thủ mặc định kèm nút mở rộng xem thêm (`Q2 = A`).

### G8. Hiến pháp Ngôn ngữ & Chuỗi cấm
- [ ] **100% Tiếng Việt**, **`0` chữ Trung Quốc** trên toàn bộ `12/12` tệp `public/data/*.json`, **`0` chuỗi `"0% AI"`** trên toàn bộ `src/**/*.tsx`, **`0` gọi API AI**.

### G9. Bảo toàn tuyệt đối `22/22` tệp test đã khóa & Nghiệm thu `CONVERGE`
- [ ] Không chỉnh sửa 1 byte nào của 22 tệp test từ Đợt 1–12.
- [ ] Chạy `npx tsc --noEmit` (`0` lỗi), `npm test` (**27/27 bộ test PASS**), `npm run build` xanh, kiểm tra `0` chữ Trung & `0` `"0% AI"`, và **`23/23` mã băm SHA-256** khớp tuyệt đối (`MISMATCH = 0`) trước khi đẩy lên `origin main`.
