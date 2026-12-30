# Spec 009: Bỏ Nhãn "0% AI", Biểu Đồ Tứ Giác & Đường Cong 5 Trục, Sân Đấu Giả Lập 2D, Full Chỉ Số 144 Tướng (Wiki WR) & Đồng Bộ Khắc Chế

- **Mã Spec:** `009-2d-battle-sim-radar-and-full-wr-stats`
- **Trạng thái:** Bước 1 (`SPECIFY`) & Bước 2 (`CLARIFY`) — **ĐÃ CHỐT (Cổng 1/5 & 2/5 PASSED)** — Đang xếp hàng ngay sau khi hoàn tất **Spec 008** (`C1 = Làm Spec 008 trước`).
- **Tuân thủ Hiến pháp:** Quy trình SDD 9 bước — 5 cổng duyệt (`docs/constitution.md` Luật 6). Tuyệt đối không sửa bất kỳ file code (`src/`, `scripts/`, `public/data/`, `tests/`) trước khi qua đủ 5 cổng duyệt. Bên dưới vẫn chạy 100% thuật toán tĩnh cục bộ tại trình duyệt (không dùng AI/API ngoài theo Luật 7), chỉ gỡ hoàn toàn chữ `"0% AI"` khỏi giao diện hiển thị.

---

## 1. Bối cảnh & 6 Yêu cầu trực tiếp từ PO

1. **Xóa sạch chữ `"0% AI"` trên toàn bộ giao diện web:**
   - Gỡ bỏ 100% mọi nhãn hiển thị có chữ `"0% AI"` ở các màn hình (`ScreenshotScannerPanel`, `StaticScorecardView`, `TacticalSimulatorPanel` và toàn bộ UI khác).
   - Thay bằng ngôn ngữ tự nhiên tiếng Việt (VD: *"Bảng Chấm Điểm Tĩnh 5 Trục · Minh Bạch 0–100"*, *"Đọc Ảnh Trận Đấu Tự Động · Không Cần Căn Khung"*, *"Hiện Trạng Trận & Giả Lập Giao Tranh 2D"*).
2. **Nâng cấp Bảng Chấm Điểm Tĩnh 5 Trục bằng biểu đồ trực quan đè lên nhau:**
   - **4 trục chỉ số chính** (*Cân bằng sát thương*, *Giao tranh & Kiểm soát*, *Khắc chế đối đầu*, *Sức mạnh Meta CN*): thay 4 thanh ngang rời rạc bằng **Biểu đồ Radar Tứ Giác SVG với 2 hình tứ giác bán trong suốt đè trực tiếp lên nhau** — **Đội Ta (xanh ngọc Teal)** vs **Đội Địch (đỏ hồng Rose)** trên lưới 25 / 50 / 75 / 100, có nhãn trục & cặp điểm `Ta vs Địch` ngay 4 đỉnh.
   - **Trục 5 (*Ngưỡng sức mạnh Đầu / Giữa / Cuối trận*):** thay 3 ô số thô bằng **Biểu đồ Đường Cong 2 lớp đè lên nhau (Dual-line Area Chart SVG)** vẽ đường sức mạnh **Đội Ta (Teal)** đè cùng **Đội Địch (Rose)** qua 3 giai đoạn *Đầu → Giữa → Cuối trận*, thể hiện trực quan giai đoạn áp đảo & điểm giao cắt.
3. **Sân Đấu Giả Lập Giao Tranh 2D Trực Quan (xem trận đánh thật 2D kiểu Bot TFT):**
   - Trong khối `Hiện Trạng Trận & Giả Lập Giao Tranh`, hiển thị trực tiếp **Sân Đấu 2D (`Canvas` / `SVG` mượt trên cả iPad & PC)** chiếu lại toàn bộ diễn biến từng nhịp `0.25s` cho cả **1v1** và **5v5**:
     - Avatar thật của từng tướng đặt đúng tuyến (Đấu Sĩ/Chống Chịu tuyến trước, Xạ Thủ/Pháp Sư/Hỗ Trợ tuyến sau) dựa trên **tầm đánh thật (`attackRange`)** và vai trò.
     - Hoạt ảnh di chuyển tiến vào tầm đánh, lao bọc hậu (`backline_dive`), thả diều lùi (`duel_kite_and_poke`), đường đạn đánh thường / vệt chém cận chiến, hiệu ứng tung chiêu & chiêu cuối.
     - Thanh **Máu + Lá chắn** trực tiếp trên đầu mỗi tướng, **số sát thương bay lên theo 3 màu** (Cam = Vật lý, Xanh dương = Phép, Trắng = Chuẩn, Xanh lá = +Hồi máu), vòng hiệu ứng trạng thái (CC tím, Đồng Hồ Cát vàng, Hồi sinh Giáp Thiên Thần, Vết Thương Sâu, Thiêu Đốt, Kiệt Sức) và trạng thái hạ gục.
     - Bộ điều khiển phát lại đầy đủ: **Phát / Tạm dừng**, **Chạy lại**, **Tốc độ `0.5x | 1x | 2x`**, **Thanh tua thời gian (`0.0s → cuối giao tranh`)**. Khi bấm chọn bất kỳ phương án nào trong *Kết Quả Quét Tự Động*, sân đấu 2D lập tức chuyển sang chiếu đúng kịch bản đó.
4. **Ảnh đồ trong Quét Tự Động + Cập nhật 100% Thông Số Cấp 1–15 Toàn Bộ 144 Tướng (chuẩn bảng Wiki Wild Rift) + Giả Lập Thích Ứng Đồ & Lối Đánh Địch:**
   - **4a. Hình ảnh món đồ trên Kết Quả Quét Tự Động:** Mọi thẻ phương án thử lắp đồ đều hiển thị **ảnh icon trang bị thật (`40×40px`) + tên tiếng Việt + giá vàng**, rê chuột hoặc chạm (iPad) mở ngay cây mảnh đồ ghép & mô tả chi tiết.
   - **4b. Nguồn thông số 100% thật cho 144/144 tướng (ĐÃ KIỂM CHỨNG TRỰC TIẾP: `Module:ChampionDataWR/data` khớp `144/144` tướng, 0 thiếu!):**
     - Đồng bộ đầy đủ mọi trường đúng như bảng Aatrox trong 2 ảnh PO gửi:
       - Hồ sơ: `releaseDate`, `classes` (VD: Juggernaut / Dũng Sĩ), `positions`, `resource`, `rangeType` (`Melee`/`Ranged`), `adaptiveType` (`Physical`/`Magic`), `ratings` 4 thanh (`damage`, `toughness`, `utility`, `difficulty` mức 1–3).
       - Chỉ số Cấp 1–15 thật từng tướng: `hpBase`, `hpPerLvl`, `hpRegenBase`, `hpRegenPerLvl`, `mpBase`, `mpPerLvl`, `mpRegenBase`, `mpRegenPerLvl`, `armorBase`, `armorPerLvl`, `mrBase`, `mrPerLvl`, `adBase`, `adPerLvl`, `critDamagePct`, `moveSpeed`, `attackRange`, `asRatio`, `asBase`, `asPerLvlPct`, `missileSpeed`.
       - `loadouts` Set 1 & Set 2 (`Items`, `Runes`, `Spells`) từ trang `WR:<Champion>`.
     - Nạp trực tiếp toàn bộ thông số tăng trưởng thật này vào `stat-builder.ts` và `tick-simulator.ts` (thay thế hoàn toàn bảng ước lượng chung `ROLE_PROFILES`) để giả lập 1v1 / 5v5 / 2D chuẩn xác từng tướng ở đúng cấp độ Lv 1–15.
   - **4c. Giả Lập & Quét Tự Động Tự Thích Ứng Theo Đồ Địch & Lối Đánh Địch:**
     - `auto-test-matrix.ts` đọc trực tiếp **trang bị địch đang cầm + lối đánh/mối đe dọa địch (`inferEnemyPlaystyleDirections`)** để:
       - Tự động chọn tập món đồ ứng cử viên khắc chế đúng hướng lên đồ địch (hút máu → Vết Thương Sâu; nhiều khiên → Phá Lá Chắn; nhiều phép dồn → Kháng Phép/Đồng Hồ Cát; nhiều chí mạng/AD → Randuin/Tim Băng/Giáp Thiên Thần; tank máu dày → Xuyên %/Đốt % máu...).
       - Tự điều chỉnh danh sách thế đánh đối chiếu theo lối đánh địch (VD: địch thiên Bọc hậu/Mở giao tranh thì kiểm thử kỹ thế *Địch lao vào trước* & *Bảo kê / Phản công*; địch thiên Cấu rỉa thì kiểm thử *Đột kích bọc hậu*).
       - Giải thích rõ tại sao món đồ & thế đánh đó khắc chế đúng hướng lên đồ của địch trong trận hiện tại.
5. **Sửa lỗi nút `"Xem đủ mọi hệ"` bị biến mất khi bấm:**
   - Trong mục `1. Tướng hoặc Chất tướng bạn đang cầm`, giữ nút **`Xem đủ mọi hệ`** luôn hiển thị cố định với trạng thái **Đang chọn (highlight)** khi đang xem mọi hệ, không bao giờ biến mất khỏi giao diện sau khi bấm.
6. **Đồng bộ thống nhất giữa "Kết Quả Quét Tự Động" và "Phần 3. Đồ Khắc Chế Ưu Tiên & Cách Xử Lý Ngay Trong Trận":**
   - Kết nối dữ liệu giữa 2 khối:
     - **Bên trên (Giả Lập 2D & Quét Tự Động):** Phòng thử nghiệm trực quan kiểm chứng bằng mô phỏng 2D & số liệu trước/sau.
     - **Bên dưới (Phần 3 — Đồ Khắc Chế & Cách Xử Lý Ngay Trong Trận):** Nhận thẳng **Phương án #1 đã kiểm chứng từ Quét Tự Động** làm thẻ ưu tiên trên cùng (**"★ Ưu tiên #1 — Đã kiểm chứng lật kèo bằng Giả Lập 2D"** kèm ảnh đồ + mảnh ghép + lý do), còn danh sách bên dưới là **đồ khắc chế bổ trợ (đã lọc trùng) + Phù phép giày + Mẹo xử lý biến về/giao tranh**, giúp người chơi chỉ cần nhìn 1 kết luận thống nhất, không bị mâu thuẫn giữa trên và dưới.

---

## 2. Quyết Định PO Đã Chốt (`C1–C3` — 0 Điểm Chưa Rõ)

- **C1 (Thứ tự ưu tiên):** **Làm xong Spec 008 trước**, sau đó triển khai ngay **Spec 009**.
- **C2 (Kiểu biểu đồ Trục 5 — Ngưỡng sức mạnh Đầu/Giữa/Cuối trận):** **Phương án A** — Giữ **Biểu đồ Radar Tứ Giác 2 lớp đè lên nhau (Ta vs Địch)** cho 4 chỉ số chính + đặt ngay cạnh **Biểu đồ Đường Cong 2 lớp đè lên nhau (Ta vs Địch)** chạy qua 3 mốc *Đầu → Giữa → Cuối trận*.
- **C3 (Bảng chỉ số Cấp 1–15 trên trang chi tiết tướng `/#/tuong/<id>`):** **CÓ** — Ngoài nạp vào động cơ Giả Lập 2D, hiển thị luôn **Bảng Thông Số Cấp 1–15 (kéo thanh chọn Lv 1→15) + Loadouts Set 1/Set 2** trên trang chi tiết từng tướng `/#/tuong/<id>`.

---

## 3. Tiêu chí nghiệm thu sơ bộ (Sẽ khóa bằng SHA-256 ở Bước 7)

- `0` lần xuất hiện chữ `"0% AI"` trong toàn bộ UI hiển thị `src/**/*.tsx`.
- Biểu đồ Radar Tứ Giác 2 lớp đè lên nhau (4 trục) + biểu đồ Trục 5 trực quan render đầy đủ, không vỡ khung trên iPad & PC.
- Sân Đấu 2D phát lại mượt từng nhịp `0.25s` cho cả 1v1 và 5v5, có Play/Pause/Replay/Speed/Scrubber, phản ánh đúng HP/Shield/Damage/Effects/Kill.
- `mechanics-wiki.json` chứa đủ thông số Cấp 1–15 thật từ `Module:ChampionDataWR/data` cho **144/144 tướng** (`0` ký tự Trung Quốc), và `stat-builder.ts` tính đúng chỉ số theo từng cấp Lv 1–15 (kiểm chứng Aatrox Lv1 HP `630` → Lv15 HP `2534`, Armor `37` → `100`, AD `58` → `135`, MR `40` → `68`).
- `auto-test-matrix.ts` thay đổi rõ rệt danh sách đồ đề xuất theo đồ địch & lối đánh địch, hiển thị đủ ảnh món đồ kèm tooltip mảnh ghép, và đồng bộ thẳng xuống Phần 3.
- Nút `"Xem đủ mọi hệ"` luôn hiển thị ổn định trong mọi trạng thái.
- Toàn bộ 17+ bộ test khóa cũ không bị sửa đổi và giữ nguyên `100% PASS`.
