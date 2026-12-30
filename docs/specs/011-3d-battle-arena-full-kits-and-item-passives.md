# Spec 011: Nâng Cấp Giả Lập Giao Tranh 3D Trực Quan Với Đầy Đủ 720 Kỹ Năng Thật, Nội Tại Tướng & Toàn Bộ Nội Tại Trang Bị / Giày / Ngọc

- **Mã Spec:** `011-3d-battle-arena-full-kits-and-item-passives`
- **Trạng thái:** Bước 1 (`SPECIFY`) & Bước 2 (`CLARIFY`) — **Đã duyệt Cổng 1/5 & 2/5 (`Q1=A, Q2=A, Q3=A`)** → Đang chờ PO duyệt Bước 3 (`PLAN 011` — Cổng 3/5)
- **Tuân thủ Hiến pháp:** Quy trình SDD 9 bước — 5 cổng duyệt (`docs/constitution.md` Luật 6). 0% AI API (Luật 7), 100% Tiếng Việt (`0` chữ Trung Quốc, `0` nhãn `"0% AI"` trên UI). Tuyệt đối chưa chỉnh sửa bất kỳ tệp mã nguồn nào trước khi qua đủ 5 cổng duyệt.

---

## 1. Mục Tiêu & 4 Trụ Cột Của Spec 011

Hoàn thiện toàn bộ những phần còn thiếu mà PO yêu cầu để biến động cơ giả lập thành **mô phỏng giao tranh 3D chân thực sát cơ chế Tốc Chiến nhất**:

### Trụ cột 1 — Hoàn thiện 100% Nội tại Trang bị, Giày, Phù phép & Ngọc Siêu Cấp còn thiếu
- **Trang bị bổ sung cơ chế thật trong `effects-registry.ts` & `tick-simulator.ts`:**
  1. **Vọng Âm Luden (`ludens-echo`):** Tích điện mỗi vài giây / tung chiêu → nổ sát thương phép lan sang mục tiêu chính + tối đa 3 địch gần nhất.
  2. **Rìu Đen (`black-cleaver`):** Mỗi lần gây sát thương vật lý trừ `4%` giáp mục tiêu (tối đa `6` tầng = `-24%` giáp địch cho cả đội mình được hưởng!).
  3. **Nguyệt Đao (`eclipse`):** Trúng 2 đòn/chiêu trong thời gian ngắn → gây thêm `% máu tối đa` sát thương vật lý + tự tạo lá chắn (hồi mỗi 6s).
  4. **Vũ Điệu Tử Thần (`deaths-dance`):** Trì hoãn `30%` sát thương vật lý gánh chịu thành sát thương chảy máu trong 3 giây + hồi máu lớn khi tham gia hạ gục.
  5. **Giáp Tâm Linh (`spirit-visage`):** Tăng `+30%` toàn bộ lượng Hồi máu & Lá chắn bản thân nhận vào.
  6. **Giáp Thiên Nhiên (`force-of-nature`):** Tích tầng khi trúng sát thương phép → giảm `25%` sát thương phép nhận vào ở tầng tối đa.
  7. **Vương Miện Suy Vong (`crown-shattered-queen`):** Lá chắn phép giảm `50%` sát thương của đòn/chiêu đầu tiên đánh trúng trong 1.5s.
  8. **Súng Hải Tặc (`the-collector`):** Kết liễu tức thì mục tiêu khi tụt xuống dưới `5%` máu tối đa.
  9. **Giáo Thiên Ly (`sundered-sky`):** Đòn đánh đầu tiên lên mỗi địch tự chí mạng + hồi máu theo máu đã mất (hồi mỗi 6s/mục tiêu).
  10. **Trái Tim Khổng Thần (`heartsteel`):** Tích dấu sau 3s giao tranh → đòn đánh kế tiếp nổ sát thương vật lý lớn theo `% máu tối đa`.
  11. **Áo Choàng Lửa (`sunfire-aegis`):** Đốt sát thương phép mỗi giây xung quanh kẻ địch tầm gần.
  12. **Búa Rìu Sát Thần (`divine-sunderer`):** Đòn Kiếm Phép gây thêm `% máu tối đa` + hồi máu trực tiếp cho bản thân.
  13. **Phù Phép Thú Tượng (`enchant-gargoyle`):** Khi máu xuống `< 50%`, kích hoạt lá chắn khổng lồ tỉ lệ theo máu tối đa (tăng mạnh khi có nhiều địch xung quanh).
  14. **Giày phòng thủ:** **Giày Thép Gai (`boots-plated-steelcaps`)** giảm `12%` sát thương đòn đánh tay nhận vào; **Giày Thủy Ngân (`boots-mercurys-treads`)** giảm `12%` sát thương phép nhận vào & giảm `35%` thời gian bị Khống chế cứng!
- **Ngọc Siêu Cấp bổ sung cơ chế thật:**
  1. **Sẵn Sàng Tấn Công (`empowerment`):** Đánh 3 đòn lên 1 mục tiêu → nổ sát thương thích ứng + mục tiêu chịu thêm `+8%` sát thương từ mọi nguồn trong 6s!
  2. **Bước Chân Thần Tốc (`fleet-footwork`):** Tích năng lượng mỗi ~4s → hồi máu + tăng tốc di chuyển giúp thả diều.
  3. **Thu Thập Hắc Ám (`dark-harvest`):** Khi mục tiêu dưới `50%` máu → nổ thêm sát thương thích ứng kết liễu.
  4. **Hộ Vệ (`guardian`):** Tạo lá chắn cho bản thân & đồng minh gần nhất khi bị dồn sát thương.
  5. **Tăng Tốc Pha (`phase-rush`):** 3 đòn/chiêu → tăng mạnh tốc chạy & giảm hồi chiêu kỹ năng cơ bản.

### Trụ cột 2 — Đồng bộ 720 Công Thức Kỹ Năng Thật (`144 tướng × 5 chiêu`) Từ LoL Wiki Wild Rift
- **Nguồn đã kiểm chứng thực tế trên `wiki.leagueoflegends.com`:** Toàn bộ 144 tướng đều có 5 trang dữ liệu chuẩn `Template:WR Data <Champion>/I, 1, 2, 3, 4` chứa trực tiếp:
  - Sát thương gốc theo cấp chiêu (`baseDmgMin`, `baseDmgMax`), tỉ lệ `% AD / % bonus AD / % AP / % Max HP / % Armor`, loại sát thương (`physical` / `magic` / `true` / `mixed`), thời gian hồi chiêu thật (`cooldownSec`), tầm đánh chiêu (`range`), diện rộng (`isAoe`), loại & thời lượng khống chế (`stun`, `knockup`, `root`, `charm`, `fear`, `hook`, `suppress`, `slow`), hồi máu/lá chắn, lướt (`dash`), và kiểu hình ảnh 3D (`visualKind`).
- Lưu gọn trong `public/data/mechanics-wiki.json` (`skillKits` cho đủ `144/144` tướng, `0` chữ Trung Quốc) để động cơ giả lập tính sát thương từng chiêu `1 / 2 / 3 / R` thật theo đúng cấp độ `Lv 1 → 15` (cấp chiêu tự động phân bổ chuẩn Tốc Chiến theo `skillOrder` của tướng)!

### Trụ cột 3 — Nội Tại & Chiêu Cuối Đặc Thù Riêng Của Từng Tướng (`champion-kits.ts`)
- Tách riêng module `src/core/combat-sim/champion-kits.ts` kết hợp:
  1. **Công thức thật 720 chiêu từ Wiki** (áp dụng cho đủ **144/144 tướng** — mọi tướng đều tung đúng chiêu 1, chiêu 2, chiêu 3, chiêu cuối theo đúng thời gian hồi chiêu & sát thương/scaling thật!).
  2. **Bộ cơ chế đặc trưng độc quyền cho các tướng tiêu biểu & nhóm cơ chế đặc biệt:**
     - **Bất tử / Không thể chết:** *Tryndamere R (Từ Chối Tử Thần — bất tử 5s ở máu tối thiểu, bấm được cả khi bị choáng)*, *Kayle R (bất tử + kiếm ánh sáng rơi AoE)*, *Kindred R (vùng bất tử + hồi máu cuối)*.
     - **Nhân đôi chí mạng / Chắn đạn:** *Yasuo & Yone (x2 tỉ lệ chí mạng + Khiên nội tại / Tường Gió chặn đạn đánh xa trong 2.5s)*.
     - **Chiến binh Hút máu / Cuồng nộ:** *Aatrox (Nội tại % máu + hồi máu, Q 3 nhát hất tung +60% vùng rìa, R tăng SMCK & tăng mạnh hồi máu)*, *Darius (5 tầng Xuất Huyết + R bổ Sát thương Chuẩn)*, *Garen (R kết liễu Sát thương Chuẩn theo máu đã mất)*, *Olaf (R miễn nhiễm CC + tăng SMCK)*.
     - **Kéo & Mở giao tranh AoE:** *Blitzcrank / Thresh / Nautilus (kéo thật tọa độ 3D của mục tiêu về phía đội mình!)*, *Malphite / Amumu / Orianna / Leona (hất tung / choáng AoE đa mục tiêu)*.
     - **Sát thủ & Chủ lực cơ chế riêng:** *Master Yi (Q không thể bị chỉ định + E Sát thương Chuẩn)*, *Syndra (tích cầu + R bắn chùm cầu phép)*, *Vayne (W 3 đòn nổ % máu tối đa Sát thương Chuẩn)*, *Zed (R Dấu Ấn Tử Thần nổ trễ theo sát thương gây ra)*, *Ahri (Q 2 chiều Phép + Chuẩn, E Hôn Gió, R 3 lần lướt)*, *Evelynn (R kết liễu cực mạnh dưới 35% máu)*, *Sivir (W bật nảy nhiều mục tiêu + E Khiên Chống Phép chặn chiêu)*, *Lucian (Nội tại bắn 2 viên sau mỗi chiêu + R Thanh Trừng)*, *Shyvana (R Hóa Rồng tăng máu + đánh AoE)*, *Soraka / Lulu / Janna / Nami (ưu tiên hồi máu / tạo khiên / biến hình bảo kê chủ lực đồng đội)*.

### Trụ cột 4 — Sân Đấu Giả Lập Giao Tranh 3D Trực Quan (`BattleArena3D.tsx`)
- Hiển thị trực tiếp mọi kỹ năng & hiệu ứng lên **Sân Đấu 3D có độ sâu trục `Z` thật**:
  - Sân đấu Summoner's Rift 3D có ánh sáng, bóng đổ mềm, cột sáng chiến tuyến 2 đội, camera góc nhìn MOBA ~48° có thể **kéo xoay góc / phóng to thu nhỏ** mượt trên iPad & PC.
  - Tướng có bệ 3D phát sáng theo đội + Avatar 3D dựng đứng + thanh Máu/Lá chắn 3D nổi trên đầu.
  - **12+ Hiệu ứng Kỹ năng & Trang bị 3D có chiều cao trục `Z`:**
    1. **Nhảy bổ & Hất tung trục `Z`** (`Aatrox Q`, `Malphite R`, `Yone R`, `Shyvana R`) kèm sóng xung kích mặt đất 3D.
    2. **Quạt chém kiếm bán nguyệt 3D** (`Aatrox`, `Yasuo`, `Yone`, `Garen`, `Darius`, `Tryndamere`).
    3. **Đạn / Quả cầu / Boomerang bay 3D** (`Ahri Q`, `Syndra`, `Lucian`, `Sivir`, `Jinx`) + **Tia sét lan Vọng Âm Luden 3D**.
    4. **Chùm tia Laser / Bùng nổ R 3D** (`Syndra R`, `Lux R`, `Sốc Điện`, `Sẵn Sàng Tấn Công`).
    5. **Dây kéo xích 3D kéo thật vị trí tướng địch** (`Blitzcrank`, `Thresh`, `Nautilus`).
    6. **Tường Gió 3D** (`Yasuo`) dựng đứng chắn giữa chiến trường.
    7. **Vòng ma thuật AoE phát sáng trên mặt sàn 3D** (`Orianna R`, `Amumu R`, `Áo Choàng Lửa`, `Trái Tim Khổng Thần`).
    8. **Quả cầu Lá chắn năng lượng 3D** (`Sterak`, `Nguyệt Đao`, `Vương Miện`, `Thú Tượng`, `Hộ Vệ`, `Lulu E`, `Lá Chắn`).
    9. **Ngọn lửa Bất tử 3D** (`Tryndamere R`, `Kayle R`, `Kindred R`) + **Cột ánh sáng Hồi máu xanh 3D** (`Aatrox R`, `Soraka`, `Hồi Máu`, `Bước Chân Thần Tốc`).
    10. **Tượng Vàng Đồng Hồ Cát 3D (`Stasis`)** & **Cánh Hồi Sinh Giáp Thiên Thần 3D (`GA`)**.
    11. **Vòng Choáng tím quay trên đầu 3D**, **Lửa Thiêu Đốt**, **Vòng vỡ giáp Rìu Đen**, **Vòng băng Nâng Cấp Băng Giá / Randuin**.
    12. **Số sát thương 3D bay lên đúng 3 màu + Nhãn tên chiêu / hiệu ứng vừa kích hoạt** + nút chuyển nhanh góc nhìn **`3D Nghiêng | 3D Trên Cao | 2D`** và thanh **Phát / Tạm dừng · Từ đầu · `0.5x | 1x | 2x` · Tua từng giây**.

---

## 2. Kết Quả Chốt Cổng 1/5 & 2/5 (`CLARIFY` — PO đã chọn `A-A-A`)

- **Q1 = A (Đã chốt):** Dùng **WebGL 3D thật với `Three.js` (tải lười khi mở Sân Đấu để trang chính vẫn mở nhanh `< 1s`)** — kéo xoay/zoom camera 3D mượt 60fps trên iPad & PC, ánh sáng + bóng đổ + trục Z thật, 3 chế độ góc nhìn `3D Nghiêng | 3D Trên Cao | 2D` và tự lùi về 2D an toàn nếu thiết bị tắt WebGL.
- **Q2 = A (Đã chốt):** Hiện **hiệu ứng 3D + số sát thương 3 màu + nhãn ngắn tên chiêu / nội tại trang bị nổi bật vừa kích hoạt** (kèm nút bật/tắt nhanh nhãn chữ khi đánh 5v5).
- **Q3 = A (Đã chốt):** Kết hợp **cả hai** — đồng bộ tự động **720 công thức chiêu thật (144 tướng × 5 chiêu từ LoL Wiki)** CỘNG THÊM **29 bộ cơ chế đặc thù riêng cho các tướng tiêu biểu** (`champion-kits.ts`).
