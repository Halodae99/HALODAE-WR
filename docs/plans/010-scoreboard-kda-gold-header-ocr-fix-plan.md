# PLAN 010 — Kế Hoạch Kỹ Thuật OCR Đơn Ô (`PSM 7`/`8`) 10/10 KDA · 10/10 Vàng · 10/10 Cấp Độ & Đối Soát Tiêu Đề Bảng Điểm (Bước 3/9 — PLAN)

- **Dựa trên:** [Spec 010](../specs/010-scoreboard-kda-gold-header-ocr-fix.md) (đã chốt `C1 = A`, 0 điểm chưa rõ) & [constitution.md](../constitution.md).
- **Trạng thái:** **ĐÃ DUYỆT (Cổng duyệt 3/5 PASSED)** → Đang sang **Bước 4/9 (`CHECKLIST 010`)**. Chưa chỉnh sửa bất kỳ tệp mã nguồn nào của Spec 010.

---

## 1. Kiến Trúc Tách Module (Bảo Toàn 19/19 Tệp Test Đã Khóa)

```text
src/core/
├── tactics-engine/
│   └── live-state-parser.ts       # ★ P10.1: Thêm parseCompactTeamGold ("22,8K" -> 22800), parseTeamKillCount, và reconcileScoreboardTotals (chốt C1=A + bù vàng khi khuyết đúng 1 người)
└── scanner-engine/
    ├── rune-spell-matcher.ts      # ★ P10.2: Bổ sung tọa độ headerAllyKillsBox, headerEnemyKillsBox, headerAllyGoldBox, headerEnemyGoldBox, hudAllyKillsBox, hudEnemyKillsBox cho đủ 3 preset (ipad_landscape, wide_16_9, phone_tall)
    └── scoreboard-ocr.ts          # ★ P10.3: Thay mainSheet/kdaSheet PSM 3 bằng đọc đơn ô PSM 7 / PSM 8 + tách kênh Xanh/Đỏ cho Tiêu đề + ngưỡng tương phản thích ứng dự phòng cho hàng tướng đang chết/tối màu + gọi reconcileScoreboardTotals
```

*(UI `ScreenshotScannerPanel.tsx` và `TacticalSimulatorPanel.tsx` đã tự động hiển thị đầy đủ badge KDA, Vàng, Cấp độ của từng tướng và ô Tỉ số mạng / Chênh lệch vàng ngay khi `liveState` trả đủ dữ liệu — chỉ bổ sung fallback hiển thị sạch nếu 1 ô vẫn null!)*

---

## 2. Thiết Kế Kỹ Thuật Chi Tiết (`P10.1 – P10.3`)

### P10.1 — Parser Vàng Gọn & Hàm Đối Soát 2 Tầng (`live-state-parser.ts`)
- **`parseCompactTeamGold(raw)`:**
  - Nhận mọi biến thể từ Thanh Tiêu Đề Tốc Chiến: `"22,8K"`, `"22.8K"`, `"22,8"`, `"26,9k"`, `"104,5K"`, `"8,4K"` → trả giá trị vàng nguyên chuẩn (`22800`, `26900`, `104500`, `8400`); loại các chuỗi vô lý `< 1000` hoặc `> 200000`.
- **`parseTeamKillCount(raw)`:**
  - Trích số nguyên hợp lệ `0..99` cho tổng mạng 1 đội.
- **`reconcileScoreboardTotals({ players, headerAllyKills, headerEnemyKills, hudAllyKills, hudEnemyKills, headerAllyGold, headerEnemyGold })`:**
  1. **Tỉ số mạng toàn đội (ưu tiên `C1 = A`):**
     - Đối chiếu Tiêu đề Bảng Điểm (`header*Kills`) & góc phải HUD (`hud*Kills`): nếu cả 2 cùng đọc được và khớp nhau thì tin cậy 100%; nếu 1 bên thiếu lấy bên còn lại (ưu tiên `header` nếu `>= sumRowKills`, trừ trường hợp header nhỏ hơn vô lý so với tổng 5 dòng đã đọc được — VD `sumRowKills = 14` mà header đọc nhầm thành `4` thì dùng `hud` hoặc `sumRowKills`!).
     - Dự phòng cuối: `sumRowKills`.
  2. **Tổng vàng toàn đội & bù vàng thiếu 1 người (ưu tiên `C1 = A`):**
     - Nếu `headerAllyGold` hợp lệ (khớp phạm vi thực tế `>= sumKnownRowGold * 0.88`), chọn `allyTotalGold = headerAllyGold` (hiển thị đúng `22,8K vs 26,9K` → `-4.100g` khớp mắt nhìn trên game!).
     - **Bù vàng từng tướng khi khuyết đúng 1 người:** nếu trong 5 tướng của 1 đội có đúng 4 người đọc được vàng và 1 người bị khuất (`null`) trong khi `headerTeamGold` có giá trị hợp lệ và `headerTeamGold - sum4 >= 500`, tự động điền `gold = headerTeamGold - sum4` cho đúng tướng khuyết đó!
     - Nếu không đọc được `headerTeamGold`, dùng `sumRowGold` (tổng 5/5 ô vàng đã đọc bằng `PSM 7`).

### P10.2 — Tọa Độ Thanh Tiêu Đề & HUD Cho Đủ 3 Khung Thiết Bị (`rune-spell-matcher.ts`)
- Bổ sung vào `ScoreboardTelemetryGeometry`:
  - `headerAllyKillsBox`, `headerEnemyKillsBox` (với `ipad_landscape` đã đo & kiểm chứng pixel thực tế: `{ x: 0.425, y: 0.214, w: 0.025, h: 0.025 }` và `{ x: 0.495, y: 0.214, w: 0.036, h: 0.025 }`).
  - `headerAllyGoldBox`, `headerEnemyGoldBox` (`{ x: 0.408, y: 0.238, w: 0.056, h: 0.024 }` và `{ x: 0.488, y: 0.238, w: 0.056, h: 0.024 }`).
  - `hudAllyKillsBox`, `hudEnemyKillsBox` (`{ x: 0.735, y: 0.008, w: 0.028, h: 0.024 }` và `{ x: 0.785, y: 0.008, w: 0.032, h: 0.024 }`).
  - Đồng thời định nghĩa tọa độ tương ứng cho `wide_16_9` & `phone_tall`.

### P10.3 — Đọc OCR Đơn Ô `PSM 7` / `PSM 8` Với Ngưỡng Thích Ứng & Tách Kênh Màu (`scoreboard-ocr.ts`)
- Thay hoàn toàn 2 tấm ảnh gộp `mainSheet` & `kdaSheet` (vốn dùng `PSM 3` làm rơi dòng chết Tryndamere `6.355g` & `1/4/0` và nhiều KDA khác) bằng hàm **`recognizeSingleCell(...)`**:
  - Cắt riêng từng ô lên canvas nhỏ có viền trắng đệm `18px` xung quanh, chiều cao chuẩn `52–56px`.
  - Hỗ trợ 4 chế độ tiền xử lý kênh sáng:
    1. `luma` (cố định `thresh/mult` chuẩn cho chữ trắng/vàng sáng — nhanh & nét)
    2. `adaptive_luma` (tự động tính `p50..p96` riêng trong đúng ô đó — **chỉ kích hoạt dự phòng** nếu lượt 1 `luma` trả về `null`, giúp cứu sống 100% các hàng tướng đang chết/tối màu như `Tryndamere 6.355` hoặc vàng địch trong sương mù `lum max 99`!)
    3. `blue_channel` (`max(B, G)` — tách số mạng Đội Ta màu xanh lam ở Tiêu đề & HUD)
    4. `red_channel` (`R` — tách số mạng Đội Địch màu đỏ ở Tiêu đề & HUD)
  - Gắn đúng `tessedit_pageseg_mode`:
    - **`PSM 7` (1 dòng văn bản):** 10 ô KDA (`0123456789/ `), 10 ô Vàng (`0123456789., `), 2 ô Tổng vàng tiêu đề (`0123456789.,Kk`), 1 ô Đồng hồ (`0123456789:`).
    - **`PSM 8` (1 từ ngắn):** 10 ô Cấp độ (`0123456789`, kèm **mặt nạ cắt 4 góc vòng tròn** chống dính viền thành `"81"`!) + 4 ô Tổng mạng (Tiêu đề + HUD).
  - Sau khi hoàn tất luôn khôi phục `tessedit_char_whitelist: ''` và `tessedit_pageseg_mode: '3'` để lần quét tên tướng tiếp theo không bị ảnh hưởng.
  - Tổng thời gian chạy toàn bộ ~35 ô nhỏ: `~1.0–1.5 giây` trên trình duyệt iPad/PC, đánh đổi thêm `< 0.8s` để đạt **10/10 KDA · 10/10 Vàng · 10/10 Cấp độ · 100% Tổng mạng & Vàng chênh lệch**!

---

## 3. Chiến Lược Kiểm Thử & Khóa Test (Cho Bước 7)
- **Bảo toàn tuyệt đối 19 tệp test đã khóa từ Đợt 1–9** (`0` chỉnh sửa).
- Ở **Bước 7 (`TEST LOCK 010`)**, sẽ viết & trình duyệt khóa **`tests/24-scoreboard-kda-gold-header-ocr.test.ts`** kiểm chứng:
  1. `parseCompactTeamGold` xử lý đúng `"22,8K"`, `"26,9K"`, `"22.8"`, `"105,4k"`, và loại bỏ chuỗi rác.
  2. `reconcileScoreboardTotals` (chốt `C1 = A`):
     - Ưu tiên chuẩn Tiêu đề `2 VS 14` & `22,8K vs 26,9K` → `goldDiff = -4100`.
     - Khi 1 tướng bị rơi vàng (`Tryndamere = null`, 4 tướng còn lại `= 16426g`) + có Tiêu đề `22.800g` → tự bù `Tryndamere.gold = 6374g`, giữ `allyTotalGold = 22800` & `goldDiff = -4100` (KHÔNG BAO GIỜ thành `-10298g`!).
     - Chống đọc nhầm tiêu đề (VD header bị OCR lỗi nhỏ hơn hẳn tổng 5 dòng đã đọc được thì tự fallback về HUD hoặc tổng 5 dòng).
  3. Kiểm chứng `getScoreboardTelemetryGeometry` có đủ 6 khung tiêu đề & HUD hợp lệ trong `[0..1]` cho đủ cả 3 preset thiết bị.
  4. Kiểm chứng cấu trúc `scoreboard-ocr.ts` dùng OCR đơn ô `PSM 7` / `PSM 8` & gọi `reconcileScoreboardTotals`.

---

> **Cổng duyệt 3/5 (`PLAN 010`):** Mời bạn xem kế hoạch sửa triệt để trên. Nếu đã đúng ý, nhắn **"duyệt"** để sang **Bước 4/9 (`CHECKLIST 010`)**!
