# CHECKLIST 012 — Danh Sách Kiểm Tra Chất Lượng, Chống Hồi Quy & Biên Lỗi (Bước 4/9 — CHECKLIST)

- **Dựa trên:** [Spec 012](../specs/012-live-ranked-items-hygiene-and-replacements.md) (`Q1 = A`) & [Plan 012](../plans/012-live-ranked-items-hygiene-and-replacements-plan.md) (**Đã duyệt Cổng 3/5**).
- **Trạng thái:** **Đã duyệt Cổng 4/5** → Đã chuyển sang Bước 5 (`TASKS`), Bước 6 (`ANALYZE`) & Bước 7 (`TEST LOCK 012` — Cổng duyệt 5/5).

---

## 7 Hạng Mục Kiểm Soát Bắt Buộc (`H1 – H7`)

### H1. 100% Trang bị trong `dictionary.json` có hình thật & tồn tại ở Xếp Hạng
- [ ] Không còn 1 trong 4 món đã bị xóa (`crown-shattered-queen`, `spirit-visage`, `enchant-repulsor`, `blackfire-torch`) trong `public/data/dictionary.json`.
- [ ] Đủ 5 món thay thế bản 7.0–7.2 (`banshee-s-veil`, `kaenic-rookern`, `hollow-radiance`, `sundered-sky`, `searing-crown`) trong `dictionary.json`, mỗi món đều khớp ID với `game-encyclopedia.json` (`gameModes.includes('ranked')`), có `iconUrl` bắt đầu bằng `https://`, có đủ cây mảnh ghép khi rê chuột.
- [ ] **100%** trang bị trong `dictionary.json` có `iconUrl` hợp lệ và tồn tại ở chế độ Xếp Hạng (`game-encyclopedia.json`).

### H2. Thanh lọc 100% giáo án `builds-wrmeta.json` không trùng món
- [ ] `0` tham chiếu tới `crown-shattered-queen`, `spirit-visage`, `enchant-repulsor`, `blackfire-torch` trong toàn bộ `coreItemIds`, `situationalItemIds`, `bootId`, `enchantId` của `builds-wrmeta.json`.
- [ ] Khi ánh xạ thay thế (VD `crown-shattered-queen` → `banshee-s-veil`), tự loại bỏ trùng lặp nếu giáo án đã có sẵn món thay thế đó.

### H3. Lá chắn chống "đồ không ảnh" ở Runtime không làm vỡ các bộ test fixture cũ
- [ ] Ở `counter-engine`, `auto-test-matrix`, `random-engine`: khi dữ liệu đầu vào là dữ liệu thật (có ít nhất 1 món mang `iconUrl`), bắt buộc loại bỏ mọi món thiếu `iconUrl` hợp lệ (`https://...`) và loại bỏ món không nằm trong kho Xếp Hạng nếu có truyền `encyclopediaItems`.
- [ ] Khi dữ liệu đầu vào là `FIXTURE_ITEMS` không chứa `iconUrl` trong các test đơn vị (`tests/05`, `tests/07`, `tests/20`), giữ nguyên hành vi cũ → **không phá vỡ bất kỳ test khóa nào**.

### H4. Không rò rỉ trùng nhóm nội tại duy nhất (`C3`) khi thêm 5 món mới
- [ ] `banshee-s-veil` mang nhóm `annul` (cùng nhóm Khiên Phép với `edge-of-night` để không lên chồng 2 khiên phép vô nghĩa), `hollow-radiance` mang nhóm `immolate` (cùng nhóm đốt với `sunfire-aegis`), `kaenic-rookern` mang nhóm `magebane`, `sundered-sky` mang nhóm `lightshield_strike`, `searing-crown` mang nhóm `fiery_touch`.

### H5. Nội tại thật trên Sân Đấu 3D cho các món mới không tạo vòng lặp / `NaN`
- [ ] `banshee-s-veil`: Khiên Phép *Vô Hình* chặn đúng **1** kỹ năng đầu tiên đánh trúng (`vfxKind: 'shield_dome'`, `labelVi: 'Dây Chuyền Chữ Thập'`), không chặn vĩnh viễn mọi kỹ năng.
- [ ] `kaenic-rookern`: Tạo lớp Khiên Phép khởi giao tranh bằng `15%` máu tối đa (`shieldingDone > 0`, bị ảnh hưởng chuẩn bởi Phá Lá Chắn).
- [ ] `hollow-radiance` & `searing-crown`: Đốt phép AoE định kỳ mỗi 1s (`vfxKind: 'aoe_ring'`), mọi chỉ số hữu hạn, không vượt quá `MAX_TICKS = 100`.
- [ ] Giữ nguyên cờ tương thích ngược `hasCrownShield` & `hasSpiritVisage` trong `effects-registry.ts` để `tests/25` (đã khóa) vẫn PASS 100%.

### H6. Ngôn ngữ & Hiến pháp
- [ ] **100% Tiếng Việt**, **0 ký tự tiếng Trung** trên toàn bộ `11/11` tệp `public/data/*.json`, **0 chuỗi `"0% AI"`** trên toàn bộ `src/**/*.tsx`.

### H7. Bảo toàn tuyệt đối `21/21` tệp test đã khóa
- [ ] Không chỉnh sửa 1 byte nào của 21 tệp test từ Đợt 1–11; sau khi hoàn thành `npx tsc --noEmit`, `npm test` (**26/26 bộ test PASS**), `npm run build` và **`22/22` mã băm SHA-256** khớp tuyệt đối.
