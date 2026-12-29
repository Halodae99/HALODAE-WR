# Đặc Tả 005 (Spec 005) — Ảnh Kỹ Năng 100% Tướng & Tab Bách Khoa Cơ Bản Game (Trang Bị · Ngọc · Phép Bổ Trợ)

## 1. Mục tiêu
1. Cập nhật **hình ảnh chính hãng cho cả 5 kỹ năng (`Nội tại`, `Chiêu 1`, `Chiêu 2`, `Chiêu 3`, `Chiêu cuối`) của toàn bộ 144/144 tướng Tốc Chiến** (kể cả tướng độc quyền như Norra) và hiển thị sắc nét trên trang **Dạy Chơi Tướng** (cả Tầng 1 Dạy Chơi 30 Giây lẫn Tầng 2 Phân Tích 3 Nguồn).
2. Bổ sung **Tab Bách Khoa Game (`/bach-khoa`)** tập hợp đầy đủ mọi thông tin nền tảng của Tốc Chiến bằng **100% Tiếng Việt (0 ký tự tiếng Trung)**:
   - **Kho Trang Bị Đầy Đủ (~190+ món):** Đồ lớn, Giày, Phù phép, Mảnh trang bị — kèm ảnh thật, giá vàng, chỉ số tiếng Việt, bộ lọc hệ/loại và tìm kiếm có dấu/không dấu.
   - **Toàn Bộ Bảng Ngọc (55 viên):** Ngọc Siêu Cấp + 4 nhánh Áp Đảo, Chuẩn Xác, Kiên Định, Pháp Thuật/Cảm Hứng — kèm ảnh thật, hàng ngọc, công dụng chi tiết tiếng Việt.
   - **Toàn Bộ Phép Bổ Trợ (11 phép):** Ảnh thật, hồi chiêu, bản đồ áp dụng (Summoner's Rift / ARAM), công dụng & tình huống dùng.
   - **Kiến Thức Cơ Bản Tốc Chiến:** 5 Đường/Vai trò, Mốc thời gian Mục tiêu lớn (Cua, Rồng, Sứ Giả, Baron, Rồng Ngàn Tuổi), Giải thích Chỉ số & Thuật ngữ quan trọng (Vết Thương Sâu, Xuyên Giáp, Kháng Hiệu Ứng…).

## 2. Hợp đồng dữ liệu (`public/data/game-encyclopedia.json` + `quick-guides.json` + `mechanics-wiki.json`)
- `QuickGuideSkill.iconUrl?: string` và `WikiAbilityScaling.iconUrl?: string`: URL ảnh kỹ năng chính hãng Tốc Chiến cho 100% tướng.
- `Rune.iconUrl?: string` và `SummonerSpell.iconUrl?: string`: ảnh chính hãng từ `rune.js` / `skill.js`.
- `GameEncyclopediaData`:
  - `items: EncyclopediaItem[]` (toàn bộ ~190+ trang bị xếp hạng Tốc Chiến với `iconUrl`, `cost`, `tier`, `categoryGroup`, `statsSummaryVi`, `counterTipVi?`)
  - `runes: EncyclopediaRune[]` (toàn bộ 55 ngọc với `iconUrl`, `tree`, `slot`, `summaryVi`, `detailVi`)
  - `spells: EncyclopediaSpell[]` (toàn bộ 11 phép bổ trợ với `iconUrl`, `cooldownSec`, `modesVi`, `summaryVi`, `whenToPickVi`)
  - `basics: GameBasicsSection[]` (kiến thức nền tảng Tốc Chiến: đường đi, mục tiêu lớn, chỉ số & thuật ngữ).

## 3. Ràng buộc bất biến
- 100% Tiếng Việt (0 ký tự chữ Hán trong toàn bộ `public/data/*.json`).
- 100% tướng (`144/144`) có đủ ảnh cho cả 5 ô kỹ năng (`P, 1, 2, 3, R`).
- Không sửa bất kỳ tệp test đã khóa nào (`tests/01..11`, `fixtures.ts`, `15`). Khóa thêm `tests/17-encyclopedia-and-skill-icons.test.ts` bằng SHA-256.
