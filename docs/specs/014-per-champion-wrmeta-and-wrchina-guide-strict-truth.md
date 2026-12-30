# SPEC 014 — Chia Nhỏ Làm Từng Tướng Chi Tiết 100% Dữ Liệu Thật Từ WR-Meta + Hướng Dẫn WRChina (Bước 1/9 — Cổng duyệt 1/5)

- **Ngày lập:** 2026-12-30
- **Bối cảnh & Lỗi gốc cần dọn sạch triệt để:**
  1. Ở bản Spec 013, `wrchina-guide-adapter.ts` đọc sai cấu trúc JSON `stats[rank].rows[]` nên đã điền số giả `50.00% WR / 2.00% Chọn / 0.50% Cấm` trên `561/561` dòng rank.
  2. Hàm nén `trimCleanNoEllipsis` ép cắt ngang giữa câu (`"...và đừng bao."`, `"...đáp thẳng xuống chỗ."`, `"...ghi thẳng trong trang của."`) để ép `deep-guides.json < 2.5 MB`.
  3. Mục *"Ngưỡng Sức Mạnh"* (144/144 tướng) và *"Lịch Sử Bản Vá"* (538/542 dòng) dùng câu mẫu tự sinh không lấy từ nguồn thật.
  4. Bộ tách Combo bằng regex làm lặp bước sai (`Chiêu cuối (R) → Chiêu cuối (R) → Chiêu 1 (Q)`).
  5. Mục đồng minh ở `matchups.json` vẫn dính danh sách cào lỗi chữ cái ABC từ WR-Meta cũ.
- **Mục tiêu cốt lõi của người dùng:**
  > *"Chia nhỏ công việc làm từng tướng thật chi tiết tại `https://wr-meta.com/`, còn trang `https://wrchina.gg/vi/guida/<slug>/` thì chỉ lấy thông tin hướng dẫn thôi. Tuyệt đối không bịa, lấy 100% data tại 2 trang."*

---

## 1. Kiến Trúc Tách Riêng Từng Tướng — Không Bao Giờ Cắt Cụt Dữ Liệu

- Tạo thư mục tệp chi tiết riêng cho từng tướng: **`public/data/champions/<championId>.json`** (144 tệp độc lập, mỗi tệp ~8–15 KB).
- Khi mở `/#/tuong/:id`, ứng dụng tải đúng 1 tệp `data/champions/<id>.json` của tướng đó (tải siêu nhanh trên iPad, **0 cắt câu, 0 nén mất chữ**).
- Ghi rõ `sourceUrls` (`wrmetaUrl`, `wrchinaGuideUrl`) và `fetchedAt` ngay trong từng tệp JSON của tướng để người dùng có thể bấm đối chiếu trực tiếp 1-1 với trang gốc bất cứ lúc nào.

---

## 2. Phân Vai Dữ Liệu 100% Thật Từ Đúng 2 Nguồn (Nguyên Tắc Thép: 0% Bịa Đặt)

### 2.1. Nguồn 1 — `https://wr-meta.com/<id>-<slug>.html` (144/144 URL đã xác minh)
Chỉ lấy từ các panel công khai thật trên trang tướng `wr-meta.com` (bỏ qua toàn bộ khung khóa `PRO UNLOCK`):
1. **Lộ Trình Trang Bị & Ngọc theo từng đường (`#wrm2-guide-panel-build`):**
   - `summonerSpells`: Phép bổ trợ thật + hồi chiêu (`Flash`, `Ignite`, `Barrier`...).
   - `startItems`: Trang bị khởi đầu + Phụ kiện (`Amplifying Tome` + `Warding Totem`...).
   - `coreItems`: Bộ trang bị cốt lõi đúng thứ tự WR-Meta.
   - `boots`: Giày cơ bản & Giày nâng cấp T3 (`Boots of Mana → Spellslinger's Shoes`, `Plated Steelcaps → Armored Advance`...).
   - `exampleFullBuild`: Đủ 6 ô trang bị hoàn chỉnh trên WR-Meta.
   - `situationalItems`: Trang bị tình huống (nếu có trên trang).
   - `runes`: Đúng 5 viên ngọc (`Keystone` + `Primary Path` 3 viên + `Secondary Path` 1 viên).
   - `skillMatrix`: **Đọc trực tiếp ma trận cấp 1 → 15 từ `.wrm2-legacy-skill-matrix`** (ô nào có chữ `Q/W/E/R` ở cột cấp `1..15` lấy đúng ô đó — KHÔNG tự bịa mảng cố định!) + thứ tự tối đa (`Max: Q → W → E`).
2. **Chỉ Số Cơ Bản Cấp 1 → 15 & DNA 4 Trục (`#wrm2-guide-panel-dna`):**
   - Đọc 10 chỉ số gốc + tăng mỗi cấp (SMCK, Máu, Hồi máu, Tốc đánh, Năng lượng, Hồi năng lượng, Tốc chạy, Giáp, Kháng phép, Sát thương chí mạng) + 4 trục đánh giá (`Sát thương / Chống chịu / Tiện ích / Độ khó`).
3. **5 Kỹ Năng Thật Của Tốc Chiến (`#wrm2-ability-panel-P`, `Q`, `W`, `E`, `R`):**
   - Hồi chiêu 4 cấp chiêu thật của Tốc Chiến (`7s`, `8/7/6/5s`, `12s`, `75/65/55s`), tiêu hao năng lượng thật (`65/70/75/80`), nhãn hiệu ứng (`Phép`, `Sát thương chuẩn`, `Khống chế`, `Cơ động`, `Hồi máu`, `Cường hóa`), công thức sát thương Tốc Chiến thật, và mẹo kỹ năng (`ABILITY TIPS`).
4. **Trang Bị Khắc Chế Tướng Này (`#wrm2-guide-panel-counter-items`):**
   - Đọc trực tiếp từng nhóm & món đồ khắc chế thật từ `wr-meta.com` (VD gặp Ahri: nhóm *Kháng Phép* → *Giày Thủy Ngân, Giáp Thiên Nhiên...*), KHÔNG tự sinh theo công thức đoán vai trò!
5. **Kèo Đấu & Đồng Minh Công Khai (`#wrm2-guide-panel-counters`):**
   - Đọc đúng từng nhóm công khai: *Khắc chế nhẹ (Minor)*, *Kèo cân bằng (Even)*, *Đồng minh (Low / Ok)* — bỏ hoàn toàn khung khóa `PRO`.
6. **Lịch Sử Bản Vá Thật (`#wrm2-guide-panel-patch-changes`):**
   - Đọc trực tiếp từng bản vá thật kèm **ngày cập nhật, số hiệu bản vá, loại thay đổi (`BUFFED / NERFED / ADJUSTED`) và từng dòng thông số thay đổi thật** (VD: `22/09/2026 — Bản 7.3: Sát thương chí mạng 175% → 200%, Giới hạn tốc đánh 2.5 → 3 đòn/giây`). Xóa sạch 100% câu mẫu bịa cũ!

### 2.2. Nguồn 2 — `https://wrchina.gg/vi/guida/<slug>/` (CHỈ phần `#guide` — Hướng Dẫn Chơi)
Lấy **100% nguyên văn tiếng Việt, không cắt 1 chữ nào**, giữ đúng bố cục & trải nghiệm như ảnh mẫu `Ahri` người dùng cung cấp:
1. **Tổng quan bản chất tướng (`p.g-over`)** — nguyên văn 100%.
2. **Điểm mạnh (`.g-str li`)** — nguyên văn 100%, **hiển thị icon kỹ năng + huy hiệu `[P]/[Q]/[W]/[E]/[R]` ngay trong dòng chữ** (nhận diện tự động tên kỹ năng + ký hiệu `(P)/(Q)/(W)/(E)/(R)` và thay bằng chip `[icon + Q]` gọn gàng y hệt giao diện ảnh mẫu!).
3. **Điểm yếu (`.g-wk li`)** — nguyên văn 100% + icon & huy hiệu kỹ năng trong dòng.
4. **Combo (`ul.g-combos li`)** — nguyên văn 100% từng dòng combo + icon & huy hiệu kỹ năng trong dòng (bỏ bộ regex đoán bước gây lỗi `R → R → Q`).
5. **Thứ tự lên kỹ năng (`p.g-skill`)** — nguyên văn 100%.
6. **Giai đoạn đầu game** — nguyên văn 100%.
7. **Giữa & cuối game — giao tranh** — nguyên văn 100%.
8. **Mẹo từ Pro (`ul.g-tips li`)** — nguyên văn 100% + icon & huy hiệu kỹ năng trong dòng.

### 2.3. Luật Cấm Bịa Đặt (Zero-Fabrication Guard)
- **Xóa bỏ vĩnh viễn** mọi hàm tự sinh văn bản mẫu: `inferPowerSpikes()`, mẫu bản vá *"Được điều chỉnh cơ chế / tối ưu cảm giác tung chiêu"*, fallback số giả `50 / 2 / 0.5`, fallback *"Combo trao đổi ngắn chuẩn"*.
- Nếu 1 tướng trên nguồn gốc chưa có 1 mục (ví dụ tướng mới chưa có bản vá hoặc chưa có bài `guida` trên WRChina) → **trả về mảng rỗng `[]` và ẩn khung đó hoặc ghi đúng sự thật *"Trang nguồn chưa cập nhật mục này"*** — tuyệt đối không bịa dữ liệu lấp chỗ trống.
- **Bảo toàn 100% 23 tệp kiểm thử đã khóa (`tests/01..27`)**: không chỉnh sửa bất kỳ tệp test nào; `public/data/deep-guides.json` vẫn được cập nhật sạch (sửa hết lỗi số giả `50%`, hết cắt giữa từ, hết lặp `R → R → Q`) để mọi kiểm thử cũ qua 100%, trong khi UI `/#/tuong/:id` ưu tiên hiển thị dữ liệu nguyên văn từ `public/data/champions/<id>.json`.

---

## 3. Chiến Lược Chia Nhỏ Từng Tướng / Từng Lô Có Kiểm Soát

Thay vì cào ồ ạt 144 tướng một lúc không kiểm soát chất lượng:
- **Giai đoạn Mẫu (Lô 0):** Xây dựng parser chuẩn + giao diện có inline icon kỹ năng + kiểm chứng chi tiết bằng mắt & kiểm thử tự động trên **tướng mẫu (`Ahri` hoặc 5 tướng 5 đường)**, đối chiếu 1-1 với `wr-meta.com` và `wrchina.gg/vi/guida/`.
- **Giai đoạn Cuốn Chiếu (Lô 1 → Lô N):** Chạy từng lô **15–20 tướng**, xuất báo cáo kiểm định từng tướng (đủ build WR-Meta, đủ lưới 1–15 thật, đủ 5 chiêu Tốc Chiến, đủ bản vá thật, đủ 100% nguyên văn bài hướng dẫn WRChina, 0 chữ Trung, 0 cắt cụt, 0 số giả) trước khi chuyển sang lô kế tiếp cho tới đủ **144/144 tướng**.

---

## 4. Câu Hỏi Làm Rõ (Bước 2/9 — Cổng duyệt 2/5)

- **Q1 — Khối thống kê rank CN / Top 30 CN trên trang chi tiết tướng `/#/tuong/:id`:**
  - **(A — Khuyên dùng, đúng yêu cầu 2 nguồn):** Ẩn hẳn khối bảng rank CN / Top 30 CN / kèo WRChina trên trang tướng — trang chi tiết tướng **chỉ hiển thị 100% dữ liệu từ `wr-meta.com` + phần Hướng dẫn từ `wrchina.gg/vi/guida/<slug>/`**.
  - **(B):** Vẫn giữ bảng 4 bậc rank & Top 30 CN (sau khi sửa đúng 100% số thật & đủ 5/5 ngọc từ API WRChina) đặt ở 1 tab phụ riêng tách biệt hoàn toàn với WR-Meta.
- **Q2 — Xử lý tiếng Việt cho phần chi tiết của `wr-meta.com` (vốn viết bằng tiếng Anh):**
  - **(A — Khuyên dùng):** Tên trang bị, ngọc, phép bổ trợ, tên chiêu, tên chỉ số & các dòng đổi số bản vá (VD `Base health: 600 → 630` → `Máu cơ bản: 600 → 630`) chuyển sang **tiếng Việt chuẩn Tốc Chiến** kèm **100% số liệu gốc từ `wr-meta.com`**; mô tả 5 chiêu dùng **văn bản tiếng Việt chính thức của Riot (`vi_VN`) + bảng số liệu hồi chiêu/năng lượng/sát thương Tốc Chiến 4 cấp của `wr-meta.com`** (không dịch máy sai thuật ngữ, 0 bịa).
  - **(B):** Dịch đầy đủ cả phần mẹo kỹ năng (`ABILITY TIPS`) và mô tả thay đổi bản vá bằng câu tiếng Việt từ `wr-meta.com` theo từng lô tướng.
- **Q3 — Quy mô Lô 0 làm mẫu trước khi cuốn chiếu 144 tướng:**
  - **(A — Khuyên dùng):** Làm mẫu **5 tướng tiêu biểu 5 đường** (`Ahri`, `Fiora`, `Lee Sin`, `Jinx`, `Thresh`) để kiểm tra đầy đủ mọi dạng tướng (Pháp sư, Đấu sĩ, Đi rừng, Xạ thủ, Hỗ trợ) rồi nhân rộng cuốn chiếu từng lô 20 tướng.
  - **(B):** Làm mẫu **1 tướng duy nhất (`Ahri`)** trước cho bạn soi kỹ từng dòng, duyệt xong mới chạy tiếp từng lô 15–20 tướng.
