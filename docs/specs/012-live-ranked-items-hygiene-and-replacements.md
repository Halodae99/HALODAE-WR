# Spec 012: Thanh Lọc 100% Trang Bị Đã Bị Riot Xóa Khỏi Xếp Hạng, Bổ Sung Đồ Mới Bản 7.0–7.2 & Khóa Chặn Đề Xuất "Đồ Không Ảnh"

- **Mã Spec:** `012-live-ranked-items-hygiene-and-replacements`
- **Trạng thái:** Bước 1 (`SPECIFY`) & Bước 2 (`CLARIFY`) — **Đã duyệt Cổng 1/5 & 2/5 (`Q1 = A`)** → Đang chờ PO duyệt Bước 3 (`PLAN 012` — Cổng 3/5)
- **Tuân thủ Hiến pháp:** Quy trình SDD 9 bước — 5 cổng duyệt (`docs/constitution.md` Luật 6). Tuyệt đối chưa sửa bất kỳ tệp mã nguồn, dữ liệu hay test nào.

---

## 1. Nguyên Nhân Gốc Đã Kiểm Chứng Trực Tiếp Từ Dữ Liệu Thật & LoL Wiki Wild Rift

Kiểm tra chéo toàn bộ 61 trang bị trong `public/data/dictionary.json` với kho đồ thật bản 7.0–7.2 (`public/data/game-encyclopedia.json` đồng bộ từ máy chủ Tốc Chiến & LoL Wiki) phát hiện **chính xác 4 trang bị đã bị Riot gỡ khỏi chế độ Xếp Hạng** (nên không còn trong Bách Khoa và không có `iconUrl`), nhưng vẫn nằm trong danh sách đề xuất & `builds-wrmeta.json` (15 chỗ):

| Trang bị cũ bị lỗi không ảnh | Trạng thái thật bản 7.0–7.2 (LoL Wiki + Tencent Equip) | Món thay thế thật đang có trong Xếp Hạng (đủ ảnh + mảnh ghép) |
|---|---|---|
| `crown-shattered-queen` (**Vương Miện Hậu Vương Tan Vỡ**) | Không còn trong kho đồ Xếp Hạng hiện hành (`hasIcon: false`) | **`banshee-s-veil` (Dây Chuyền Chữ Thập)** — Trở lại từ bản 7.2 (`+105 SMPT, +40 Kháng phép`, Khiên Phép *Vô Hình* chặn kỹ năng địch) |
| `spirit-visage` (**Giáp Tâm Linh**) | Đã bị Riot xóa khỏi game ở bản `7.0` (*Removed from the game*) | **`kaenic-rookern` (Vòng Sắt Cổ Tự)** (`+350 Máu, +80 Kháng phép`, Khiên Phép) & **`hollow-radiance` (Áo Choàng Hắc Quang)** (`+400 Máu, +40 Kháng phép`) |
| `enchant-repulsor` (**Phù Phép: Đẩy Lùi**) | Đã bị Riot xóa khỏi game ở bản `6.3` | Các phù phép đang có thật (`enchant-stasis`, `enchant-quicksilver`, `enchant-gargoyle`, `enchant-locket`, `enchant-protobelt`) |
| `blackfire-torch` (**Đuốc Lửa Đen**) | Không có trong danh sách Xếp Hạng hiện hành (`hasIcon: false`) | **`liandrys-torment` (Mặt Nạ Đọa Đầy Liandry)** & **`searing-crown` (Áo Choàng Nhật Thực)** |

---

## 2. Yêu Cầu Chức Năng (`R1 – R5`)

- **R1 — Gỡ sạch 4 món đã bị xóa khỏi kho đề xuất:** Xóa `crown-shattered-queen`, `spirit-visage`, `enchant-repulsor`, `blackfire-torch` khỏi danh sách đồ khuyến nghị (`dictionary.json`, `catalog-vi.ts`, `builds-wrmeta.json`, `auto-test-matrix.ts`, `wrmeta-adapter.ts`).
- **R2 — Bổ sung các trang bị Xếp Hạng bản 7.0–7.2 có đủ ảnh + cây mảnh ghép vào `dictionary.json` & động cơ khắc chế:**
  - `banshee-s-veil` (**Dây Chuyền Chữ Thập** — khắc chế `heavy_burst`, `heavy_cc`, `heavy_mr` cho Pháp sư)
  - `kaenic-rookern` (**Vòng Sắt Cổ Tự** — khắc chế `heavy_mr` cực mạnh cho Đỡ đòn / Đấu sĩ)
  - `hollow-radiance` (**Áo Choàng Hắc Quang** — chống phép + đốt AoE)
  - `sundered-sky` (**Giáo Thiên Ly** — đấu sĩ chí mạng đòn đầu + hồi máu)
  - `searing-crown` (**Áo Choàng Nhật Thực** — đốt `%` máu tối đa + giáp + kháng phép)
- **R3 — Nội tại thật trong giả lập 3D cho các món mới (`effects-registry.ts` & `tick-simulator.ts`):**
  - `banshee-s-veil`: Khiên Phép *Vô Hình* chặn kỹ năng đầu tiên đánh trúng (`shield_dome` + giảm sốc phép) + hồi máu sau khi vỡ khiên.
  - `kaenic-rookern`: Khởi giao tranh có sẵn lớp Khiên Phép hấp thụ sát thương phép (`15%` máu tối đa).
  - `hollow-radiance` & `searing-crown`: Đốt sát thương phép theo giây/theo `%` máu tối đa (`aoe_ring`).
  - Giữ tương thích ngược các cờ cũ trong `effects-registry.ts` để **bảo toàn 100% `21/21` tệp test đã khóa**.
- **R4 — Lá chắn chống "đồ ma không ảnh" vĩnh viễn (ở cả Sync lẫn Runtime):**
  - Ở bước đồng bộ: **100% trang bị trong `dictionary.json` BẮT BUỘC tồn tại trong `game-encyclopedia.json` với `gameModes.includes('ranked')` và có `iconUrl` hợp lệ (`https://...`)**.
  - Ở `counter-engine`, `auto-test-matrix` và `random-engine`: tự động bỏ qua mọi món không có `iconUrl` hợp lệ, đảm bảo tuyệt đối không bao giờ hiện đề xuất đồ thiếu hình hoặc đồ đã bị Riot gỡ.
- **R5 — Thanh lọc toàn bộ `builds-wrmeta.json`:** Tự động ánh xạ mọi đồ đã bị xóa (`crown-shattered-queen` → `banshee-s-veil`, `spirit-visage` → `kaenic-rookern`, `enchant-repulsor` → `enchant-gargoyle`, `blackfire-torch` → `liandrys-torment`) để `0` giáo án nào còn chứa món đã xóa.

---

## 3. Kết Quả Chốt Cổng 1/5 & 2/5 (`CLARIFY` — PO đã chọn `Q1 = A`)

- **Q1 = A (Đã chốt):** Thanh lọc **toàn bộ cả 4 món đã bị xóa/không ảnh** (`Vương Miện Hậu Vương Tan Vỡ`, `Giáp Tâm Linh`, `Phù Phép: Đẩy Lùi`, `Đuốc Lửa Đen`), thay thế bằng 5 món thật đang có ở bản 7.0–7.2 (`Dây Chuyền Chữ Thập`, `Vòng Sắt Cổ Tự`, `Áo Choàng Hắc Quang`, `Giáo Thiên Ly`, `Áo Choàng Nhật Thực`) kèm nội tại thật trên Sân Đấu 3D và gắn khóa tự động chống đề xuất đồ không ảnh vĩnh viễn.
