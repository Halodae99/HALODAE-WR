# SPEC 016 — Xóa Sạch 100% Thông Tin Cũ Tự Làm & Bê Nguyên Xi Cấu Trúc + Giao Diện WR-Meta (`wr-meta.com/1-ahri.html`)

**Trạng thái:** Đang chờ duyệt Bước 1 & Bước 2 (`SPECIFY` & `CLARIFY`)  
**Phản hồi người dùng:** *"tôi nói là bê 100% về để làm mà sao vẫn còn các thông tin cũ mà bạn tự làm"*

---

## 1. Kiểm Toán Thẳng Thắn: 6 Khối Cũ Tự Làm Vẫn Còn Sót Trong Code Hiện Tại

Sau khi rà soát toàn bộ mã nguồn trang chi tiết tướng Ahri và vỏ trang web hiện tại, phát hiện **6 phần thông tin/giao diện cũ tự chế** chưa được dọn sạch:

1. **Khối cũ `ChampionFullStatsPanel` ở Tab 4 (`ChampionDetailPage.tsx` dòng 680–686):**
   - Khung xanh dương cũ `"Bảng Thông Số Gốc Cấp 1–15 & Bộ Trang Bị Chuẩn (LoL Wiki Tốc Chiến)"`, kèm chữ `"nạp trực tiếp vào động cơ Giả Lập Giao Tranh 2D"` và mục **`Bộ Đồ Đề Xuất Trong Game (Loadouts)`** cũ từ LoL Wiki (khác hoàn toàn bộ đồ WR-Meta, trùng lặp bảng chỉ số Lv 1–15).
2. **Khối tự chế `Giáo Án "Hay Nhưng Độc Lạ" Của Bạn` ở Tab 4 (`ChampionDetailPage.tsx` dòng 612–677):**
   - Form tự tạo giáo án cá nhân + chữ `"Độc Lạ"` nằm ngay trên tên Tab 4 (`Chỉ Số, Độc Lạ & Bản Vá`).
3. **Khối tự chế `Ghi Chú Cá Nhân Của Bạn Cho Ahri` ở đáy Tab 2 (`ChampionGameplayGuideSection.tsx` dòng 472–539):**
   - Hộp `"Viết / Sửa ghi chú"`, `"Khôi phục gốc"` không hề có trên `wr-meta.com`.
4. **Dữ liệu kho cũ lọt vào hộp chi tiết trang bị (`wrmeta-detail-adapter.ts` + `ChampionWrMetaBuildSection.tsx`):**
   - Trộn nội tại/công thức mảnh ghép từ `game-encyclopedia.json` cũ dẫn đến lỗi thực tế trong `ahri.json`:
     - `Động Cơ Vũ Trụ` bị lọt câu `"cho 0 Tốc Độ Di Chuyển trong 4 giây"`.
     - `Trượng Hư Vô` trên chỉ số ghi `+40% Xuyên Kháng Phép` nhưng dòng nội tại lấy từ kho cũ lại ghi `35% Kháng Phép` (mâu thuẫn).
     - `Đai Lưng Hextech` lấy giá `500g` (giá phù phép cũ) thay vì trang bị hoàn chỉnh trên WR-Meta.
     - Hộp `Công thức mảnh ghép` ở đáy panel chi tiết là từ kho cũ, không phải nội dung của WR-Meta.
5. **Thanh 4 Tab tự đặt tên & Nút thừa trên đầu trang (`ChampionDetailPage.tsx`):**
   - Hiện vẫn chia 4 tab tự đặt (`Tổng Quan & Build`, `Cách Chơi & Combo`, `Kèo, Đồng Minh & Đồ Khắc Chế`, `Chỉ Số, Độc Lạ & Bản Vá`), thay vì thanh tab đúng chuẩn 8 mục công khai của `https://wr-meta.com/1-ahri.html`:
     `BUILD | DNA & KỸ NĂNG | BẢN VÁ | KHẮC CHẾ | ĐỒ KHẮC CHẾ | COMBO | MẸO | MẠNH & YẾU`
   - Đầu trang còn nhãn tự viết `"Đủ 10/10 mục WR-Meta"`, `"HỒ SƠ TƯỚNG TỐC CHIẾN · WR-META TACTICAL"`.
6. **Vỏ khung web & trang Kho Tướng (`Layout.tsx`, `ChampionCatalogPage.tsx`) vẫn giữ thiết kế + chữ cũ:**
   - Vẫn dùng nền xanh-tím bo tròn `rounded-2xl bg-[#090d16]` và các dòng chữ cũ tự đặt: `"Kho Tướng & Dạy Chơi 30 Giây"`, `"góc phân tích 3 nguồn"`, `"Nghiên cứu sâu Meta & Trợ lý Tốc Chiến"`, nhãn `"Chi tiết"` / `"Đã ghi chú"`.

---

## 2. Yêu Cầu Xử Lý (Bắt Buộc)

- **Dọn sạch 100%** các khối tự làm trên trang chi tiết tướng:
  - Xóa `<ChampionFullStatsPanel />` khỏi `ChampionDetailPage.tsx`.
  - Xóa khối `Giáo Án "Hay Nhưng Độc Lạ" Của Bạn` khỏi `ChampionDetailPage.tsx`.
  - Xóa khối `Ghi Chú Cá Nhân Của Bạn` khỏi `ChampionGameplayGuideSection.tsx`.
  - Gỡ việc trộn dữ liệu encyclopedia cũ vào trang bị WR-Meta (`wrmeta-detail-adapter.ts`, `ChampionWrMetaBuildSection.tsx`, `ChampionCounterAndSynergySection.tsx`) — chỉ giữ 100% chỉ số/nội tại/mẹo chuẩn từ WR-Meta (hết lỗi `0 Tốc Độ Di Chuyển`, hết lệch `35%`/`40%`).
- **Bê đúng cấu trúc tab & bố cục của `wr-meta.com/1-ahri.html`:**
  - Thanh tab 8 mục công khai đúng hệt thứ tự WR-Meta (`Trang Bị & Ngọc` · `DNA & Kỹ Năng` · `Bản Vá` · `Khắc Chế & Cộng Hợp` · `Đồ Khắc Chế` · `Combo` · `Mẹo Chơi` · `Mạnh & Yếu`), hoặc chế độ hiển thị tương ứng theo lựa chọn của người dùng.
- **Đồng bộ phong cách WR-Meta Tactical Dark** sang cả `Layout.tsx` (Header/Nav) và `ChampionCatalogPage.tsx` (xóa chữ cũ `"Dạy Chơi 30 Giây"`, `"góc phân tích 3 nguồn"`).
- **Bảo toàn 100% 25 tệp test khóa SHA-256** (không sửa bất kỳ tệp test nào từ `tests/01` đến `tests/29`).

---

## 3. Câu Hỏi Chốt Trước Khi Lập Plan (Bước 2 CLARIFY)

- **Q1 (Bố cục trang chi tiết tướng Ahri):**
  - **(A — Giống hệt WR-Meta 100%):** Đúng thanh **8 tab ngang của `wr-meta.com`** (`Trang Bị & Ngọc | DNA & Kỹ Năng | Bản Vá | Khắc Chế | Đồ Khắc Chế | Combo | Mẹo | Mạnh & Yếu`) — bấm tab nào chỉ hiện đúng mục đó như web gốc.
  - **(B — Cuộn liền 1 trang có thanh mục lục bám trên cùng):** Hiện tuần tự từ trên xuống dưới toàn bộ mục của `wr-meta.com` (Build → Ngọc → Cộng đồng → Nâng chiêu → DNA & Kỹ năng + Video → Khắc chế & Cộng hợp → Đồ khắc chế → Combo → Mẹo → Mạnh/Yếu → Bản vá), thanh 8 nút trên cùng bấm là cuộn tới đúng mục.
- **Q2 (Phạm vi đồng bộ giao diện WR-Meta Tactical Dark):**
  - **(A — Toàn bộ web):** Đổi đồng bộ cả Thanh Header/Menu (`Layout.tsx`) + Trang Kho Tướng (`ChampionCatalogPage.tsx`) + Trang Chi Tiết Tướng sang phong cách WR-Meta Tactical Dark sắc cạnh (xóa sạch chữ cũ `"Dạy Chơi 30 Giây"`, `"phân tích 3 nguồn"`).
  - **(B — Chỉ dọn trang Chi Tiết Tướng + Kho Tướng):** Giữ nguyên Header/Menu chung, chỉ dọn sạch trang Kho Tướng và Chi Tiết Tướng.
