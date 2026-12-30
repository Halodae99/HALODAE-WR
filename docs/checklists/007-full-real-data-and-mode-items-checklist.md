# CHECKLIST 007 — Rà Soát Tính Đầy Đủ & 12 Trường Hợp Biên (Bước 4/9 — CHECKLIST)

- **Dựa trên:** [007-full-real-data-and-mode-items.md](../specs/007-full-real-data-and-mode-items.md) & [007-full-real-data-and-mode-items-plan.md](../plans/007-full-real-data-and-mode-items-plan.md).
- **Trạng thái:** **CHỜ QA / CHỦ DỰ ÁN DUYỆT (Cổng duyệt 4/5)**. Nếu có mục chưa rõ → quay lại Bước 2 (`CLARIFY`); nếu đủ & rõ → sang Bước 5 (`TASKS`) & Bước 6 (`ANALYZE`).

---

## Danh Sách 12 Trường Hợp Biên Đã Rà Soát

| Mã | Tình huống biên cần kiểm soát | Cách xử lý chuẩn hóa đề xuất | Trạng thái Spec |
| :--- | :--- | :--- | :--- |
| **`E1`** | Tướng độc quyền Tốc Chiến không có trên Riot Data Dragon PC (như **Norra**) hoặc tên slug khác PC (`Wukong ↔ MonkeyKing`, `Dr. Mundo ↔ DrMundo`)? | Dùng bảng ánh xạ đầy đủ `ddKey` cho 143/144 tướng; riêng **Norra** biên soạn thủ công đầy đủ 5 chiêu thật, mẹo chơi & lỗi cần tránh 100% tiếng Việt (0 câu chung chung, 0 chữ Trung/Anh). | Đã rõ ✓ |
| **`E2`** | Mô tả kỹ năng tiếng Việt từ Riot Data Dragon chứa thẻ HTML (`<br>`, `<magicDamage>`, `<status>`) hoặc biến giữ chỗ `{{ e1 }}`? | Cài bộ làm sạch `cleanRiotSkillTextVi` loại bỏ sạch 100% thẻ HTML và mọi mẫu `{{ ... }}` / `@...@`, giữ câu tiếng Việt mượt mà, dễ đọc 30 giây. | Đã rõ ✓ |
| **`E3`** | Trong lúc cào 144 trang `wr-meta.com` hoặc 1 batch LoL Wiki WR, có 1–2 trang bị lỗi mạng / timeout tạm thời? | Thử lại (`retry`) 1 lần; nếu vẫn lỗi thì **giữ nguyên bản thật đã lưu trước đó (`previous`)** thay vì ghi đè mẫu chung chung, không làm sập cả đợt đồng bộ. | Đã rõ ✓ |
| **`E4`** | Một vài tướng tên slug trên `wr-meta.com` khác với `enSlug` (khiến trước đó chỉ khớp `141/144`)? | Thêm bảng alias slug (`monkeyking → wukong`, `nunu → nunu-and-willump`, `renata → renata-glasc`, `ksante → k-sante`, `belveth → bel-veth`...) để khớp tối đa URL thật từ `wr-meta.com`. | Đã rõ ✓ |
| **`E5`** | Đảo chiều kèo khắc chế `strongAgainst ↔ weakAgainst` trên 144 tướng gây tự khắc chế chính mình hoặc vừa mạnh vừa yếu với cùng 1 tướng? | Chặn `otherId === champId`, khử trùng lặp bằng `Set`, và loại bỏ khỏi cả 2 phía nếu 1 cặp xung đột vừa ở `strong` vừa ở `weak`. | Đã rõ ✓ |
| **`E6`** | Lẫn vật phẩm không phải trang bị (`Thẻ Ngọc 2751–2753`, thuốc `Medicine`, mục `Recommend`) hoặc sót chữ Trung Quốc ở 48 món `34xx` & đồ `27xx–29xx`? | Loại bỏ hoàn toàn vật phẩm `type === 'Recommend' | 'Medicine'`; Việt hóa 100% toàn bộ đồ thật `2412–2418`, `27xx–29xx`, `34xx` và chạy cổng kiểm định `0` ký tự tiếng Trung trước khi xuất JSON. | Đã rõ ✓ |
| **`E7`** | Đồ đặc biệt ARAM / AAA ARAM (48 món `34xx` giá `2000g`) không có mảnh ghép (`buildFromIds: []`) thì hiện thế nào trong Modal & Tooltip? | Hiển thị rõ nhãn **"Trang bị đặc biệt chế độ ARAM / AAA ARAM (không ghép từ mảnh)"** thay vì để khoảng trống công thức. | Đã rõ ✓ |
| **`E8`** | Quét ảnh bảng điểm ở chế độ **Xếp Hạng** (mặc định) có bị nhận nhầm sang đồ ARAM / Giày nâng cấp mới thêm không? | Hàm `filterItemFingerprintsByMode(fps, 'ranked')` lọc chỉ giữ đồ `ranked` trước khi so khớp → bảo toàn tuyệt đối độ chính xác Xếp Hạng; bật công tắc `ARAM / AAA ARAM` mới mở tập đồ ARAM. | Đã rõ ✓ |
| **`E9`** | Người dùng gõ tìm 1 món đồ độc quyền ARAM ở thanh tìm kiếm Header hoặc mở link `/bach-khoa?item=<id>` khi tab mặc định đang là `Xếp Hạng`? | `EncyclopediaPage` tự kiểm tra `item.aramExclusive`: nếu là đồ ARAM độc quyền sẽ **tự chuyển sang tab `ARAM / AAA ARAM`** rồi mở ngay chi tiết món đó. | Đã rõ ✓ |
| **`E10`** | Đồng bộ lại dữ liệu thật 144/144 tướng có làm mất ghi chú/tùy chỉnh cá nhân của bạn trong Sổ tay (`Personal Lab`) không? | Tuyệt đối không (Luật 3): lớp `Personal Lab` nằm riêng trên `localStorage`, luôn trộn đè lên trên sau mỗi lần đồng bộ. | Đã rõ ✓ |
| **`E11`** | Tốc độ `npm run sync` trên GitHub Actions hàng ngày khi mở rộng lên đủ 144/144 tướng? | Tối ưu song song (`WR-Meta` 6 luồng, `LoL Wiki` batch 20 tướng/request ~16 calls, `DDragon` 12 luồng) → hoàn tất trọn bộ trong `< 90 giây`, tổng dung lượng JSON gọn nhẹ cho PWA iPad. | Đã rõ ✓ |
| **`E12`** | Bảo toàn 16 tệp kiểm thử đã khóa Đợt 1–6 & giao diện gọn theo `A4`? | Không thêm thanh nguồn trên `/#/meta` và `/#/tuong` (`A4`), giữ nguyên 100% SHA-256 của 16 tệp test khóa cũ, khóa thêm `tests/21-full-real-data-and-mode-items.test.ts` ở Bước 7. | Đã rõ ✓ |

---

## Điều Kiện Chuyển Bước
- Số mục còn thiếu / cần quay lại Bước 2 (`CLARIFY`): **0** ✓
- Chờ bạn duyệt Checklist này (**Cổng 4/5**) → nếu đồng ý, tôi sẽ tự làm **Bước 5 (`TASKS`)** & **Bước 6 (`ANALYZE`)**, rồi trình **Bước 7 (`TEST`)** cho bạn kiểm duyệt & chốt khóa SHA-256 trước khi viết mã nguồn.
