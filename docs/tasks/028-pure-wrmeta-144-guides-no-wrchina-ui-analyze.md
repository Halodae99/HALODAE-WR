# ANALYZE 028 — Phân Tích Rủi Ro & Tính Tương Thích Khóa Test Cũ (`tests/01..41`)

## 1. Kiểm Tra Xung Đột Với 41 Bộ Test Đã Khóa
| Bộ test khóa | Điều kiện kiểm tra | Cách Spec 028 đảm bảo 100% GREEN không sửa test |
| --- | --- | --- |
| `tests/28` | Kiểm tra trường `data.wrchinaGuide` & `sources.wrchinaGuideUrl` trong JSON 5 tướng Lô 0 | Giữ nguyên trường `wrchinaGuide` ngủ đông trong file JSON (đúng ý người dùng "sau này tôi sẽ dùng sau"), tuyệt đối không lấy text từ nó vào `wrmeta.*` hay hiển thị lên UI |
| `tests/29` | Kiểm tra `ChampionGameplayGuideSection.tsx` có chứa chuỗi `tipsSections`, `<details`, `InlineSkillText` | Giữ nhánh `<details>` ngủ đông bên trong `ChampionGameplayGuideSection.tsx` (chỉ render khi prop `wrchinaGuide?.available` được truyền); `ChampionDetailPage.tsx` KHÔNG truyền prop này nên UI render 0% WRChina |
| `tests/38` | Kiểm tra 144/144 tướng 0 tiếng Anh thô, 0 chữ Trung, 0 `gtimg`, 0 rác `GET PRO`/`UNLOCK`, 0 cắt cụt `...` | Chạy bộ kiểm định tự động trước khi ghi JSON & kiểm tra trực tiếp bằng `tests/42` |
| `tests/40` | Yêu cầu 144/144 tướng và ≥ 650/720 ô kỹ năng có `abilities[].tipsVi` tiếng Việt | 115 tướng (575 ô) dịch thẳng từ `[data-wrm2-ability-tips]` gốc WR-Meta + 29 tướng trống ô trên WR-Meta trích câu nhắc chiêu từ chính bài WR-Meta Tips/Con/Combo của tướng đó → đạt ≥ 680/720 ô (100% nguồn WR-Meta, 0% WRChina) |
| `tests/41` | Kiểm tra `gameplaySrc` khớp `/wrchinaGuide\.introVi[\s\S]*?entities=\{guideEntities\}/` + HTML render thật của `RichSkillText` | Nhánh ngủ đông trong `ChampionGameplayGuideSection.tsx` vẫn giữ `RichSkillText` với `entities={guideEntities}` nên `tests/41` PASS 100%, trong khi UI thực tế không truyền `wrchinaGuide` nên không bao giờ hiện |

## 2. Kiểm Soát Chất Lượng Dịch 1-1
- Không dùng Google Translate tự động gây câu ngô nghê (`làn đường`, `phạm vi chính tả`, `đẩy ra ngoài`).
- Dịch từng đoạn văn 1-1 từ file quét gốc `scratch/wrmeta-raw-en-144.json` kèm danh sách 5 tên chiêu Việt thật của từng tướng.
- Lọc sạch shortcode hỏng của WR-Meta (`:[a-z0-9-]+:`) và loại bỏ nhắc nhở trang bị đã bị xóa khỏi Tốc Chiến (`Crown of the Shattered Queen` / `Vương Miện Hậu Vương Tan Vỡ`).
