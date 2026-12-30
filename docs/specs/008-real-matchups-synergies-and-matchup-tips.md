# SPEC 008 — Dữ Liệu Thật 100% Toàn Bộ Kèo Khắc Chế, Đồng Minh Hợp Rơ & Mẹo Khắc Chế Từng Kèo Đấu (144/144 Tướng)

- **Trạng thái quy trình:** Bước 1 (`SPECIFY`) & Bước 2 (`CLARIFY`) **ĐÃ CHỐT (0 điểm `[!] Chưa rõ`)** → Đang chờ duyệt **Bước 3/9 (`PLAN`)**.
- **Tuân thủ:** [constitution.md](../constitution.md) (Luật 1–7: 100% Tiếng Việt, 0 chữ Trung Quốc, 0% AI, chặn cứng SDD 9 bước).

---

## 1. Bảng Quyết Định Đã Chốt Từ Chủ Dự Án (`A1–A5`)

| Mã | Hạng mục | Quyết định PO đã chốt |
| :--- | :--- | :--- |
| **`A1`** | **Vị trí hiển thị Kèo & Đồng minh trên `/#/tuong/<id>`** | Đặt **ngay trong Tầng 1 (Cẩm nang 30 giây)** — mở tướng lên là thấy ngay Kèo Khắc Chế Mạnh · Kèo Cân Bằng · Kèo Bị Khắc Chế · Tướng Đồng Minh Phù Hợp kèm `%` thắng thật, chạm vào từng tướng bung ngay mẹo đánh & cách khắc chế kèo đó. |
| **`A2`** | **Chi tiết khi chạm vào từng kèo `A vs B` & cặp đồng minh `A + B`** | Hiển thị **đầy đủ 4 mục**: (1) Tỉ lệ thắng `%` thật (WRChina CN) + bậc kèo; (2) **Cách khắc chế đích danh đối thủ** (lấy thật 100% từ `enemytips` tiếng Việt của Riot); (3) **Chiêu nguy hiểm cần né của địch & chiêu đáp trả thật của mình** (đúng tên chiêu thật); (4) **1–2 món đồ counter nên lên sớm cho riêng kèo đó**. Với đồng minh `A + B`: hiện cách phối hợp combo thật theo đúng tên kỹ năng CC/Mở/Bảo kê của cả 2 tướng. |
| **`A3`** | **Tích hợp vào Trợ Lý Cấm/Chọn & Bảng Chấm Điểm 5 Trục** | Nâng cấp `draft-engine` và `static-scorer` sử dụng trực tiếp **tỉ lệ thắng kèo thật (`%`)** từ `wrchina.gg/api/counter/` và **đồng minh hợp rơ thật (`synergies`)** từ `wr-meta.com`. |
| **`A4`** | **Phủ kín 144/144 tướng không bị trống** | Sửa đủ URL trên `wr-meta.com` (`50-vukong.html`, `314-nunu-amp-willump.html`...) + gộp `wrchina.gg/api/counter/` + đảo chiều đối xứng toàn bộ 144 tướng; nếu tướng mới ra chưa kịp có bảng đồng minh riêng thì bổ sung qua đảo chiều + phân tích tương thích kỹ năng thật (ghi rõ nhãn) để đủ **144/144 tướng không trống**. |
| **`A5`** | **KHÔNG cắt giới hạn 6 hay 12 kèo — lấy TẤT CẢ các kèo thật!** | **Bỏ hoàn toàn mọi giới hạn cắt `.slice(0, 6)` hay chỉ lấy 12 kèo.** Gom **TẤT CẢ 100% kèo thật** có trên `wrchina.gg/api/counter/<cnId>` (đủ cả 4 bậc rank `Kim Cương+ / Cao Thủ+ / Thách Đấu+ / Đỉnh Phong` × mọi đường + đảo chiều toàn bộ 144 tướng) kết hợp **TẤT CẢ** kèo thật từ `wr-meta.com` (`minor` + `even` + `major/extreme` + `synergies` + đảo chiều toàn bộ 144 tướng), đồng thời hỗ trợ **ô chọn/tìm nhanh bất kỳ 1 trong 143 tướng còn lại** để xem ngay phân tích kèo `A vs B` tức thì. |

---

## 2. Đặc Tả Hành Vi Chi Tiết (Đã Chốt)

### S8.1 — Kho Kèo Đấu & Đồng Minh Toàn Diện (`public/data/matchups.json`)
- Thu thập **TẤT CẢ kèo thật** cho đủ **144/144 tướng** (không cắt bớt!):
  1. Từ **`wrchina.gg/api/counter/<cnId>`** (đủ 144 tướng, đủ cả 4 bậc rank `1..4` × mọi đường):
     - Giữ toàn bộ mọi đối thủ xuất hiện trên mọi bậc rank & mọi đường (ưu tiên số liệu `winRate%` & `pickRate%` của bậc cao nhất có mặt hoặc `Kim Cương+` chuẩn, không bỏ sót kèo ở các bậc rank khác!).
     - Thực hiện **đảo chiều đối xứng toàn cục trên đủ 144 tướng**: nếu `B` xuất hiện trong `counters` của `A` với `win = 54.7%` (nghĩa là `B` thắng `A` 54.7%) → ghi vào `weakAgainst` của `A` (`winRate: 45.3%`, `enemyWinRate: 54.7%`) VÀ tự động ghi `A` vào `strongAgainst` của `B` (`winRate: 54.7%`)!
  2. Từ **`wr-meta.com`** (sửa đủ alias `vukong → monkeyking`, `nunuampwillump → nunu` → khớp **144/144 trang thật**, bỏ hoàn toàn `.slice(0, 6)`!):
     - Gom toàn bộ panel **`minor`** (Khắc chế mạnh / dễ đè), **`even`** (Kèo kỹ năng cân bằng 50–50), **`major / extreme`** (nếu có), và toàn bộ panel **`synergies`** (`ideal`, `strong`, `ok`, `low`) + đảo chiều đối xứng toàn cục trên đủ 144 tướng!
  3. Từ **Riot Data Dragon `vi_VN` + Norra** (`matchups.json` lưu sẵn `allyTipsVi[]` & `enemyTipsVi[]` tiếng Việt chính hãng cho đủ **144/144 tướng** — 0 chữ Trung Quốc, 0 câu khuôn mẫu chung chung!).

### S8.2 — Động Cơ Phân Tích Mẹo Chơi & Cách Khắc Chế Từng Kèo (`src/core/matchup-engine/`)
- Chạy **0% AI, tĩnh 100%, `< 2ms`** cho **BẤT KỲ cặp `A vs B` hoặc `A + B` nào trong toàn bộ 144×143 cặp**:
  - **Đối đầu `A vs B` (`buildMatchupTacticalBrief`):**
    1. Tỉ lệ thắng `%` thật (nếu có từ `wrchina.gg`) + phân loại kèo (`Khắc chế mạnh` / `Kèo cân bằng kỹ năng` / `Bị khắc chế` / `Kèo tự tra cứu`).
    2. **Cách khắc chế đích danh `B`:** Lấy trực tiếp toàn bộ `enemyTipsVi` tiếng Việt thật từ Riot cho chính `B`.
    3. **Mẹo vận hành `A` trong kèo này:** Lấy trực tiếp `allyTipsVi` thật của `A` + chỉ rõ **chiêu nguy hiểm cần né của `B`** (chiêu Khống chế / Chiêu cuối thật) và **chiêu đáp trả thật của `A`**.
    4. **1–2 món đồ khắc chế nên lên sớm nhất khi `A` gặp `B`:** Chạy `inferEnemyPlaystyleDirections` + `recommendInGameCounters` trên chất tướng & bộ đồ thật của `B`, lọc đúng hệ sát thương của `A`!
  - **Đồng minh `A + B` (`buildSynergyTacticalBrief`):**
    1. Nguồn xác nhận (`WR-Meta` / `Đảo chiều WR-Meta` / `Tương thích bộ chiêu`).
    2. **Cách phối hợp combo thật `A + B`:** Nối đúng tên chiêu Khống chế / Mở giao tranh / Bảo kê / Sát thương chính / Chiêu cuối thật của `A` và `B` (VD: *"Blitzcrank mở bằng Bàn Tay Hỏa Tiễn → Ahri bồi chuẩn Hôn Gió + Quả Cầu Ma Thuật + Phi Hồ"*).

### S8.3 — Giao Diện Tra Cứu Toàn Bộ Kèo & Đồng Minh Ngay Tầng 1 Trang Tướng (`/#/tuong/<id>`)
- Hiển thị ngay trong **Tầng 1 (Cẩm nang 30 giây)** khối **"Kèo Khắc Chế & Đồng Minh Hợp Rơ (Tất Cả Kèo Thật)"** gồm:
  - **4 tab lọc gọn:** `Khắc chế mạnh (N)` · `Bị khắc chế (N)` · `Kèo kỹ năng 50-50 (N)` · `Đồng minh hợp rơ (N)` (hiển thị **TẤT CẢ kèo thật**, không cắt 6 hay 12!).
  - **Ô tìm / chọn nhanh bất kỳ 1 trong 143 tướng còn lại** (gõ tên tiếng Việt có dấu / không dấu → mở ngay bảng mẹo đánh & cách khắc chế kèo `A vs B` hoặc phối hợp `A + B`!).
  - Khi bấm vào 1 tướng bất kỳ, xổ ngay **Thẻ Chiến Thuật Kèo `A vs B` (đủ 4 mục theo `A2`)** ngay tại chỗ, kèm nút nhảy sang trang tướng đối thủ.

### S8.4 — Nâng Cấp `draft-engine` & `static-scorer` Dùng Số Liệu Kèo `%` Thật & Đồng Minh Thật (`A3`)
- `draft-engine` & `static-scorer` nhận thêm dữ liệu `matchups` (tùy chọn để bảo toàn 100% tương thích với các bài test đã khóa Đợt 1–7!):
  - Cộng/trừ điểm khắc chế theo **độ chênh `winRate%` thật** từ `wrchina.gg` (VD: `54.7%` cộng điểm cao hơn `51.2%`!), đồng thời ghi thẳng tỉ lệ thắng thật vào lý do gợi ý (`VD: Khắc chế mạnh Ahri (54.7% thắng trên máy chủ CN)`).
  - Cộng điểm hợp đội khi đồng minh đang có nằm trong `synergies` thật của `wr-meta.com` (`VD: Hợp rơ mạnh cùng đồng minh Blitzcrank (WR-Meta)`).

---

## 3. Trạng Thái Spec 008
- **Số điểm `[!] Chưa rõ` còn lại:** `0` ✓ — Sẵn sàng duyệt **Bước 3 (`PLAN 008`)**.
