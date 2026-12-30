# SPEC 007 — Dữ Liệu Thật 100% Cho 144/144 Tướng (Không Chung Chung) & Phân Tách Đồ Xếp Hạng vs ARAM / AAA ARAM

- **Trạng thái quy trình:** Bước 1 (`SPECIFY`) & Bước 2 (`CLARIFY`) **ĐÃ CHỐT (0 điểm `[!] Chưa rõ`)** → Đang chờ duyệt **Bước 3/9 (`PLAN`)**.
- **Tuân thủ:** [constitution.md](../constitution.md) (Luật 1–7: 100% Tiếng Việt, 0 chữ Trung Quốc, 0% AI, chặn cứng SDD 9 bước).

---

## 1. Bảng Quyết Định Đã Chốt Từ Chủ Dự Án (Bước 2 — CLARIFY)

| Mã | Hạng mục | Quyết định PO đã chốt |
| :--- | :--- | :--- |
| **`A1`** | **Phân tách chế độ trong Bách Khoa Trang Bị** | Chia **2 tab chế độ rõ ràng**: **Chế độ Xếp Hạng** (mặc định, sạch 100% chỉ đồ Rank, không lẫn đồ ARAM) và **Chế độ ARAM / AAA ARAM** (đủ cả đồ đặc quyền: 7 đôi Giày nâng cấp `2412–2418`, đồ `27xx–29xx`, và toàn bộ 48 món `34xx` Việt hóa 100%). |
| **`A2`** | **Ảnh hưởng tới Quét Ảnh & Khắc Chế (Vào Trận)** | Mặc định bộ quét ảnh & gợi ý đồ counter chỉ dùng bộ đồ **Xếp Hạng** (chống nhận nhầm sang đồ ARAM), **có công tắc nhỏ chuyển sang ARAM / AAA ARAM** ngay khi cần. |
| **`A3`** | **Độ đầy đủ dữ liệu thật cho 144/144 tướng (`/#/tuong`)** | Lấy **ĐẦY ĐỦ TỐI ĐA 144/144 tướng**: Build + Ngọc + Phép + Thứ tự nâng chiêu + **Kèo khắc chế thật (`wr-meta.com`)** + **Mô tả chi tiết thật 5 chiêu (`P/1/2/3/R`) & Mẹo chơi / Khắc chế thật tiếng Việt (`Riot Data Dragon vi_VN`)** + **Chỉ số gốc, tỉ lệ kỹ năng & Lịch sử bản vá thật (`LoL Wiki WR`)** → xóa sạch hướng dẫn chung chung. |
| **`A4`** | **Thanh nguồn dữ liệu trên Meta & Tướng** | **KHÔNG thêm thanh nguồn** trên trang Meta & Dạy Chơi Tướng (giữ giao diện gọn, chỉ xem trạng thái nguồn trong tab Đồng bộ). |

---

## 2. Đặc Tả Hành Vi Chi Tiết (Đã Chốt)

### S7.1 — Tách Sạch Đồ Xếp Hạng vs ARAM / AAA ARAM Trong Bách Khoa & Quét Ảnh
- Mọi trang bị trong `game-encyclopedia.json` và `item-fingerprints.json` có trường `gameModes: ('ranked' | 'aram')[]` (và `aramExclusive?: boolean` cho món chỉ có ở ARAM / AAA ARAM):
  - **Chế độ Xếp Hạng (`ranked`):** Chỉ gồm trang bị thật trong cửa hàng Xếp Hạng / Đánh Thường Tốc Chiến (`21xx–2410`, `2601`, các mảnh WR Wiki chính thức). Loại sạch 7 đôi Giày nâng cấp `2412–2418` và các món đặc quyền `27xx–29xx` khỏi chế độ Xếp Hạng.
  - **Chế độ ARAM / AAA ARAM (`aram`):** Gồm đồ dùng chung + toàn bộ đồ đặc quyền ARAM / AAA ARAM (`2412–2418`, đồ chiến đấu `27xx–29xx`, và **48 trang bị đặc biệt `34xx`**), Việt hóa 100% tên, chỉ số & nội tại (0 ký tự tiếng Trung).
- **Tab Bách Khoa → Trang bị (`A1`):**
  - 2 tab chế độ rõ ràng ở trên cùng: **Chế độ Xếp Hạng** *(mặc định)* | **Chế độ ARAM / AAA ARAM** (trong tab ARAM có thêm nút lọc nhanh *Chỉ đồ độc quyền ARAM / AAA ARAM*).
- **Trang Vào Trận (`A2`):**
  - Bộ quét ảnh trang bị & gợi ý đồ counter mặc định chỉ so khớp trên tập đồ `ranked`; có công tắc gọn **Chế độ: Xếp Hạng / ARAM** để mở rộng sang tập `aram` khi chơi ARAM / AAA ARAM.

### S7.2 — Đồng Bộ Đầy Đủ 144/144 Tướng Thật Từ `wr-meta.com`
- Gỡ hoàn toàn giới hạn `24` tướng trong `scripts/sync/cli.ts` → cào thật toàn bộ **144/144 tướng** (khớp đủ URL từ `wr-meta.com`).
- Nâng cấp HTML parser đọc đúng cấu trúc mới `wrm2` của `wr-meta.com`:
  - Trích xuất đồ cốt lõi, đồ tình huống, giày, phù phép, ngọc siêu cấp, ngọc phụ, 2 phép bổ trợ và thứ tự nâng chiêu thật.
  - Đọc đúng `section[data-wrm2-matchups-type="threats"]` (`minor` → kèo mạnh hơn `strongAgainstIds`; `major/extreme` → `weakAgainstIds`) và `section[data-wrm2-matchups-type="synergies"]` (`strong/ideal` → `synergyIds`), kết hợp đảo chiều đối xứng trên toàn bộ 144 tướng để **mỗi tướng có danh sách kèo Khắc chế mạnh & Bị khắc chế thật**.

### S7.3 — Dữ Liệu Thật 144/144 Tướng Cho `/#/tuong` (Không Còn Hướng Dẫn Chung Chung)
- **LoL Wiki WR (`wiki-adapter.ts`):** Gỡ hoàn toàn giới hạn `16` tướng → đồng bộ đủ **144/144 tướng** qua MediaWiki batch query (`baseStats` thật, `abilities` scalings/cooldowns thật, `patchHistory` lịch sử cân bằng thật).
- **Riot Data Dragon `vi_VN` (`riot-guides-builder.ts`):** Kéo chi tiết `vi_VN/champion/<Key>.json` cho tất cả tướng (kèm dữ liệu biên soạn riêng cho tướng độc quyền WR như Norra) để lấy:
  - **Mô tả cơ chế thật 5 kỹ năng (`P, 1, 2, 3, R`)** bằng tiếng Việt chính hãng (làm sạch HTML).
  - **Mẹo chơi thật của chính tướng đó (`allytips`)** & **Điểm yếu / Lỗi cần tránh thật (`enemytips`)**.
- **Động cơ tạo Cẩm nang 30 giây (`guide-engine`):**
  - Sử dụng trực tiếp tên chiêu thật, mô tả cơ chế thật, nhãn vai trò chiêu thật (`Khống chế`, `Cơ động`, `Hồi phục`, `Phòng thủ`, `Sát thương chính`), `allytips/enemytips` thật từ Riot, thứ tự nâng chiêu + build + kèo khắc chế thật từ `wr-meta.com` và tỉ lệ chiêu thật từ LoL Wiki để **144/144 tướng đều có nội dung hướng dẫn riêng biệt, cụ thể, không còn câu mẫu chung chung**.

### S7.4 — Giao Diện Gọn (`A4`)
- Không thêm thanh hiển thị nguồn trên `/#/meta` và `/#/tuong`; toàn bộ thống kê đồng bộ thật (`144/144` tướng) cập nhật rõ trong tab **Đồng bộ** (`sync-status.json`).

---

## 3. Trạng Thái Spec 007
- **Số điểm `[!] Chưa rõ` còn lại:** `0` ✓ — Sẵn sàng duyệt **Bước 3 (`PLAN`)**.
