# PLAN 002 — Kế Hoạch Kỹ Thuật Quét Ảnh Cục Bộ (Kiểu Bot TFT), Chấm Điểm Tĩnh & Data iPad

- **Trạng thái quy trình:** Bước 3/9 — PLAN *(Chờ Tech Lead duyệt — Cổng 3/5)*
- **Bám sát:** [constitution.md](../constitution.md) · [002-screenshot-vision-spec.md](../specs/002-screenshot-vision-spec.md)
- **Nguyên tắc cốt lõi:** **0% AI · 0% API Key · 100% Chạy cục bộ trên iPad & PC · 100% Chấm điểm tĩnh minh bạch · Bảo toàn nguyên vẹn 32/32 test khóa Đợt 1.**

---

## 1. Kiến Trúc Tổng Thể Không Dùng AI (100% Client-Side)

```mermaid
flowchart TD
    SYNC["npm run sync (Node.js + pngjs)<br/>Tải 144 ảnh đại diện PNG chính chủ"] --> FP["public/data/visual-fingerprints.json<br/>(~140 KB vector 8x8 RGB cắt tròn trung tâm)"]

    IMG["Ảnh chụp màn hình iPad / PC<br/>(Chọn ảnh / Dán Ctrl+V / Kéo thả)"] --> CANV["Canvas Extractor (Trình duyệt)<br/>Cắt 10 ô theo Preset iPad + Khung căn lưu sẵn"]
    FP --> MATCH["Fingerprint Matcher (< 200ms)<br/>Cosine + L2 → Top 1 + Top 3 ứng viên + Ô trống"]
    CANV --> MATCH

    MATCH --> EDIT["Người chơi liếc 2 giây<br/>Chạm sửa 1 chạm nếu cần (lưu scanCorrections)"]
    EDIT --> SCORE["Static Scorer Engine (0-100)<br/>5 trục chấm điểm tĩnh + Đường cong Đầu/Giữa/Cuối"]
    EDIT --> CORE["Tự nạp thẳng vào draft-engine & counter-engine"]
    SCORE --> HIST["Match History + Outbox Queue (iPad)<br/>Lưu cục bộ + Tự đẩy ngầm khi có mạng"]
    HIST -->|"Tự động 0 thao tác"| PRIV["Kho GitHub Riêng Tư (Private)<br/>Halodae99/HALODAE-WR-DATA"]
    PRIV -->|"Antigravity đọc thẳng"| ANTI["Antigravity phân tích & nâng cấp"]
```

---

## 2. Cấu Trúc Module Mới (Cắm Thêm Độc Lập — Luật 5)

```text
HALODAE-WR/
├── scripts/sync/
│   └── normalizer/
│       └── fingerprint-builder.ts       # Giải mã 144 PNG bằng pngjs → sinh visual-fingerprints.json
├── public/data/
│   └── visual-fingerprints.json         # Kho dấu vân tay hình ảnh 144 tướng (0 CORS, chạy offline)
├── src/
│   ├── core/
│   │   ├── types/
│   │   │   ├── index.ts                 # Giữ nguyên 100% Đợt 1
│   │   │   └── scanner.ts               # Kiểu dữ liệu Scanner, Preset iPad, Static Scorecard, Telemetry
│   │   ├── scanner-engine/
│   │   │   ├── index.ts                 # Lõi toán học thuần: chuẩn hóa vector, Cosine/L2, Top-3, ô trống
│   │   │   ├── layout-presets.ts        # Tọa độ mẫu cho iPad (4:3 / 10:7), 16:9, Phone 19.5:9 + Calibration
│   │   │   └── canvas-extractor.ts      # Cắt 10 ô avatar trên Canvas trình duyệt (hỗ trợ Safari iPadOS)
│   │   ├── static-scorer/
│   │   │   └── index.ts                 # Động cơ Chấm Điểm Tĩnh 5 trục (0-100) + Suy luận mối đe dọa địch
│   │   └── storage/
│   │       ├── index.ts                 # Giữ nguyên 100% Đợt 1
│   │       ├── match-history.ts         # Lưu vĩnh viễn mọi trận + Hàng đợi Outbox + Thống kê Telemetry
│   │       └── github-telemetry-sync.ts # Tự động đẩy ngầm lên kho Private Halodae99/HALODAE-WR-DATA
│   └── features/
│       └── match-assistant/
│           ├── MatchAssistantPage.tsx   # Tích hợp bảng Quét Ảnh + Bảng Chấm Điểm Tĩnh 5 trục
│           └── ScreenshotScannerPanel.tsx # Giao diện thân thiện iPad: xem khung cắt, sửa Top-3, Lưu & Gửi Antigravity
└── tests/
    ├── 01..08-*.test.ts + fixtures.ts   # KHÓA CỨNG ĐỢT 1 — KHÔNG ĐỤNG CHẠM (32/32 XANH)
    ├── 09-scanner-engine.test.ts        # TEST KHÓA MỚI (So khớp vector, Top-3, ô trống, Preset iPad & Calibration)
    ├── 10-static-scorer.test.ts         # TEST KHÓA MỚI (Chấm điểm tĩnh 5 trục, tính xác định 100%, đường cong sức mạnh)
    └── 11-match-history.test.ts         # TEST KHÓA MỚI (Lưu trận, lưu sửa tay, Thắng/Thua, Xuất Dataset Antigravity)
```

---

## 3. Chi Tiết Kỹ Thuật Từng Động Cơ

### 3.1 Dấu Vân Tay Hình Ảnh 144 Tướng (`fingerprint-builder.ts` & `scanner-engine`)
- **Trích xuất đặc trưng đồng nhất giữa Node.js (`pngjs`) và Trình duyệt (`<canvas>`):**
  - Chỉ lấy vùng **hình vuông nội tiếp hình tròn trung tâm (tỉ lệ 68% chính giữa của ô)** để loại bỏ hoàn toàn viền khung cấp độ, khung viền đội xanh/đỏ, hoặc bo góc khác nhau trong game!
  - Thu nhỏ về lưới **`8×8` điểm ảnh** (64 ô × 3 kênh màu RGB = **192 số nguyên `0..255`**) + chuẩn hóa sáng/tương phản (z-score / mean-centered) để **chống lệch độ sáng màn hình iPad hoặc chế độ Night Shift / True Tone**!
  - Dung lượng toàn bộ 144 tướng chỉ khoảng **~110–140 KB JSON** (nén gzip còn ~45 KB — tải tức thì trên iPad!).
- **Nhận diện ô trống (`isEmptySlot`):** Nếu độ lệch chuẩn màu của ô cắt quá thấp (vùng nền tối đồng nhất chưa chọn tướng ở màn hình Cấm/Chọn), trả thẳng `null` thay vì đoán bừa một tướng!
- **So khớp Top 3:** Kết hợp `70% Cosine Similarity (chống lệch độ sáng) + 30% Color Distance (giữ sắc thái màu đặc trưng)` → trả về **Tướng #1 + điểm tin cậy (0–100%) + Top 3 ứng viên giống nhất** để bạn chạm đổi trong 1 giây nếu tướng địch mặc skin khác màu.

### 3.2 Tối Ưu Sẵn Cho iPad (`layout-presets.ts`)
- Cung cấp sẵn 3 cấu hình tỷ lệ màn hình, mặc định chọn **`ipad_landscape` (iPad ngang `4:3` / `10:7`)**:
  1. **iPad (Màn hình ngang — mặc định)**
  2. **Màn hình 16:9 (PC / Giả lập / iPad đời mới tỷ lệ rộng)**
  3. **Điện thoại màn hình dài (19.5:9 – 20:9)**
- Hỗ trợ 2 chế độ màn hình chụp:
  - **Bảng Điểm Trong Trận (Scoreboard):** 5 ô dọc bên trái (Đội Ta) & 5 ô dọc bên phải (Đội Địch).
  - **Màn Hình Cấm / Chọn (Draft):** 5 ô dọc mép trái (Đội Ta) & 5 ô dọc mép phải (Đội Địch).
- **Xem trực tiếp khung quét vẽ đè trên ảnh:** Ngay khi chọn ảnh trên iPad, vẽ 10 hình vuông màu xanh/đỏ trực tiếp lên ảnh kèm 4 thanh chỉnh mượt (`Dịch X`, `Dịch Y`, `Rộng`, `Cao`) + nút **"Lưu khung cho iPad này"** → lưu vào `localStorage` để mọi trận sau bấm ảnh là khớp ngay không cần chỉnh lại!

### 3.3 Động Cơ Chấm Điểm Tĩnh 5 Trục (`src/core/static-scorer/index.ts`)
- **Hoàn toàn xác định (Deterministic — 0% ngẫu nhiên, 0% AI):**
  - **Trục 1 — Cân bằng sát thương (`0–100`):** Có đủ cả Vật lý & Phép (`90–100`), nghiêng 4-1 (`70`), toàn 1 loại sát thương (`35`).
  - **Trục 2 — Giao tranh & Kiểm soát (`0–100`):** Cộng điểm chuẩn hóa cho Chống chịu tuyến đầu (`+28`), Khống chế cứng (`+26`), Mở giao tranh (`+24`), Hồi phục/Lá chắn (`+22`).
  - **Trục 3 — Khắc chế đối đầu (`0–100`):** Dựa trên số cặp kèo `strongAgainstIds / weakAgainstIds` từ `wr-meta.com` + tương khắc hệ thống (chống chịu trước đội nhiều STVL, khống chế cứng trước đội nhiều cơ động).
  - **Trục 4 — Sức mạnh Meta CN (`0–100`):** Trung bình `strengthScore` bản vá hiện tại của 5 tướng đội đó trên server Trung Quốc.
  - **Trục 5 — Đường cong ngưỡng sức mạnh (`early / mid / late`):** Tính điểm từng giai đoạn từ đặc tính tướng (`isScaling`, `isBurst`, `isFrontline`, vai trò) để so sánh `Đội Ta − Đội Địch` ở từng mốc thời gian và rút ra **chiến lược thắng trận rõ ràng bằng tiếng Việt**.
- **Tổng điểm trận đấu:**
  $$\text{Tổng điểm đội} = 0.25 \times \text{Cân bằng ST} + 0.25 \times \text{Giao tranh} + 0.30 \times \text{Khắc chế kèo} + 0.20 \times \text{Meta CN}$$
- **Tự suy luận mối đe dọa từ 5 tướng địch** (VD: địch có ≥ 2 tướng `hasHealOrShield` hoặc tướng hồi máu đặc trưng → tự kích hoạt `heavy_heal`; ≥ 2 tướng `isFrontline` → `heavy_armor` + `heavy_hp`; ≥ 2 `isBurst` → `heavy_burst`; ≥ 3 `hasHardCC` → `heavy_cc`) để đổ thẳng sang `counter-engine` gợi ý đồ counter ngay cả trước khi chọn từng món đồ địch!

### 3.4 Tự Động Gửi Ngầm Toàn Bộ Data Về Antigravity 24/7 (`match-history.ts` & `github-telemetry-sync.ts`)
- **Kho dữ liệu riêng tư chuyên dụng (`Private`):** Tạo sẵn kho **`Halodae99/HALODAE-WR-DATA`** ở chế độ **Private** (chỉ mình bạn & Antigravity có quyền truy cập, miễn phí 100% trên GitHub).
- **Cơ chế đẩy ngầm không cần thao tác người (Auto-Push Outbox Queue):**
  - Mỗi trận được lưu cục bộ trên iPad ở khóa `halodae_wr_match_history_v1` (tối đa 500 trận, không lưu ảnh thô) kèm trạng thái `syncState: 'pending' | 'synced' | 'error'`.
  - Ngay lập tức sau khi quét xong ảnh, sửa tay 1 ô tướng, lưu khung iPad, hoặc đánh dấu `Thắng/Thua`, hệ thống **tự động gửi ngầm** file riêng `matches/YYYY-MM-DD/<matchId>.json` (và `calibration/latest.json`) lên `Halodae99/HALODAE-WR-DATA` qua GitHub REST API (`PUT /contents/...` hỗ trợ CORS trực tiếp từ Safari iPadOS!).
  - **Chống mất dữ liệu & chống xung đột:** Mỗi trận là 1 file độc lập (0 xung đột); nếu iPad tạm mất mạng, bản ghi giữ trạng thái `pending` và **tự động đẩy bù ngay khi sự kiện `online` kích hoạt hoặc lần mở trang tiếp theo**.
  - **Chỉ dán 1 mã Token 1 lần duy nhất trên iPad:** Dùng chung ô GitHub Token cá nhân ở trang Đồng Bộ (hoặc cài ngay trong góc Kết nối tự động), chỉ cấp quyền cho 2 kho `HALODAE-WR` & `HALODAE-WR-DATA` — tuyệt đối không nhúng vào mã nguồn công khai. Sau lần dán duy nhất đó, bạn **không bao giờ phải chạm thao tác xuất/copy thủ công nữa**!
  - **Antigravity đọc thẳng:** Khi bạn muốn nâng cấp, Antigravity dùng `github` MCP đọc trực tiếp toàn bộ thư mục `matches/`, `feedback/` và `calibration/` từ `Halodae99/HALODAE-WR-DATA` (kèm tính sẵn thống kê độ chính xác quét theo từng thiết bị & tỉ lệ thắng theo điểm tĩnh!).

### 3.5 Ô Đóng Góp Ý Kiến Cuối Trận & Nhận Diện Thiết Bị Test (`PostMatchFeedback`)
- Tự động đính kèm siêu dữ liệu thiết bị (`deviceType: 'ipad' | 'iphone' | 'android' | 'desktop'`, `screenResolution`, `activePreset`, `testerName` lưu nhớ trong `localStorage`).
- Khung góp ý cuối mỗi trận cho phép chọn nhanh: `Thắng / Thua`, chấm sao **Quét ảnh (1–5★)**, chấm sao **Lời khuyên tĩnh (1–5★)** và nhập **Ý kiến đóng góp tiếng Việt**.
- Bấm **Gửi góp ý** → lưu cục bộ vào lịch sử + tự đẩy ngầm lên `Halodae99/HALODAE-WR-DATA/feedback/YYYY-MM-DD/<id>.json` (cùng Outbox retry khi mất mạng); nếu máy người bạn chưa gắn mã kết nối thì cung cấp ngay nút **Sao chép góp ý gửi Zalo** để không bị kẹt.
