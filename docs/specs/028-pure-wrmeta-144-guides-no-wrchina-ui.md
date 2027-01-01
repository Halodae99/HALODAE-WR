# SPEC 028 — Thuần 100% Nội Dung Gốc WR-Meta Cho Đủ 144/144 Tướng & Tách Sạch WRChina Khỏi Hướng Dẫn Tướng

- **Ngày tạo:** 2027-01-01
- **Trạng thái:** Cổng duyệt 1/2 (Chờ duyệt Plan & Checklist)
- **Phạm vi:** Toàn bộ **144/144 tướng** (`public/data/champions/<id>.json`), adapter đồng bộ (`scripts/sync/adapters/wrmeta-detail-adapter.ts` + từ điển dịch nguyên bản WR-Meta `scripts/sync/translations/wrmeta-all-144-vi.json`), giao diện `ChampionDetailPage.tsx` & `ChampionGameplayGuideSection.tsx`, và đồng bộ quy tắc mới vào skill **`wr`**.

## 1. Bối Cảnh & Vấn Đề Thực Tế
Khi đối chiếu trực tiếp trang sống `HALODAE-WR/#/tuong/annie?tab=tips` với trang gốc `https://wr-meta.com/45-annie.html`, phát hiện:
1. Chỉ **5/144 tướng đầu** (`ahri, fiora, jinx, leesin, thresh`) dùng nội dung dịch nguyên bản từ `wr-meta.com`.
2. **139/144 tướng còn lại** bị adapter `wrmeta-detail-adapter.ts` bỏ qua HTML gốc WR-Meta (`_unused`) rồi **đổ bài từ `wrchina.gg/vi/guida/<slug>/` đè lên** Tab `Mẹo Chơi` (`01/02/03`), Tab `Mạnh & Yếu`, `Mẹo về kỹ năng`, và dùng **câu mẫu ghép tự động** ở Tab `Combo` (*"Chuỗi combo thực chiến của Annie theo thứ tự chuẩn WR-Meta..."*) thay vì dịch đúng mô tả combo gốc WR-Meta.
3. Người dùng yêu cầu rõ: **`wrchina.gg/vi/guida/` hiện tại KHÔNG lấy/hiển thị vào trang Hướng dẫn tướng** (để sau này mới dùng).
4. Bố cục Tab `Mẹo Chơi` trên `wr-meta.com` xếp **`01` & `02` thành 2 cột song song** (`lg:grid-cols-2`) và **`03` rộng ngang bên dưới** (`lg:col-span-2`), còn trang mình đang xếp 3 thẻ dọc 1 cột.

## 2. Kết Quả Quét Thật Toàn Bộ 144/144 Trang Gốc `wr-meta.com` (0 lỗi tải)
| Mục trên `wr-meta.com` (công khai, không khóa PRO) | Độ phủ thật | Ghi chú |
| --- | --- | --- |
| Tab `TIPS` (`#wrm2-guide-panel-tips`: `01 Laning Against`, `02 Strategy Vs`, `03 Power Spikes`) | **144 / 144 tướng** | 100% tướng đều có đủ bài gốc WR-Meta |
| Tab `CON` (`#wrm2-guide-panel-con`: `01 Strengths`, `02 Weaknesses`) | **144 / 144 tướng** | 100% tướng đều có đủ bài gốc WR-Meta |
| Tab `COMBO` (`.wrm2-combo-description` không khóa PRO) | **108 / 144 tướng** | 108 combo công khai có đủ mô tả từng nhịp thật |
| Tab `DNA → Ability Tips` (`[data-wrm2-ability-tips]`) | **115 / 144 tướng (575/720 chiêu)** | 29 tướng đời đầu không có ô Ability Tips riêng trên WR-Meta → trích đúng câu nhắc chiêu từ chính bài WR-Meta Tips/Con/Combo của tướng đó (0% WRChina, 0% bịa, giữ trọn `tests/40` ≥ 650 ô) |

## 3. Yêu Cầu Nghiệp Vụ (Acceptance Criteria)
1. **AC28.1 — 100% Thuần Nội Dung Gốc WR-Meta Dịch Tiếng Việt Cho Đủ 144/144 Tướng:**
   - **Tab `Mẹo Chơi` (`wrmeta.tipsSections`):** 144/144 tướng dịch sát nghĩa 1-1 từ `#wrm2-guide-panel-tips .wrm2-legacy-editorial` gốc của `wr-meta.com` (đúng 3 phần `Đi Đường Khi Đối Đầu <Tướng>`, `Chiến Thuật Khắc Chế <Tướng>`, `Mốc Bùng Nổ Sức Mạnh Của <Tướng>`, khớp 1-1 số đoạn văn, **0** đoạn chép từ `wrchinaGuide`).
   - **Tab `Mạnh & Yếu` (`wrmeta.strengthsVi` & `wrmeta.weaknessesVi`):** 144/144 tướng dịch sát nghĩa 1-1 từ `#wrm2-guide-panel-con .wrm2-legacy-editorial` gốc WR-Meta (**0** đoạn chép từ `wrchinaGuide`).
   - **Tab `Combo` (`wrmeta.combos`):** 108/108 combo công khai dịch sát nghĩa 1-1 từ `.wrm2-combo-description` gốc WR-Meta — **xóa sạch 100% câu mẫu tự ghép** (`"Chuỗi combo thực chiến của ... theo thứ tự chuẩn WR-Meta"`, `"Thực hiện nối tiếp theo trình tự:"`, `"Ghi chú thực chiến:"`).
   - **Tab `DNA → Mẹo Về Kỹ Năng` (`abilities[].tipsVi`):** 115 tướng (575 ô) dịch sát 1-1 từ `[data-wrm2-ability-tips]` gốc WR-Meta; 29 tướng còn lại trích đúng các câu từ chính bài WR-Meta Tips/Con/Combo của tướng đó (0% WRChina, 0% bịa).
   - **Vệ sinh trang bị đã xóa & shortcode hỏng:** Lọc sạch shortcode hỏng của WR-Meta (như `:crown-of-the-shattered-queen:`) và không gợi ý món đã xóa khỏi game (`Vương Miện Hậu Vương Tan Vỡ` / `Crown of the Shattered Queen`) trong văn bản dịch.
   - **Giữ nguyên tên kỹ năng chuẩn tiếng Việt + thẻ phím `(P)/(Q)/(W)/(E)/(R)`** để `RichSkillText` gắn 100% ảnh kỹ năng, nội tại, trang bị, phép bổ trợ và chỉ số/hiệu ứng.
2. **AC28.2 — Tách Sạch `wrchina.gg/vi/guida/` Khỏi Giao Diện Hướng Dẫn Tướng Hiện Tại:**
   - `ChampionDetailPage.tsx` **KHÔNG truyền** `wrchinaGuide` xuống `ChampionGameplayGuideSection` → **0 ngăn gập / 0 dòng chữ / 0 link `wrchina.gg/vi/guida/` hiển thị trên giao diện Hướng dẫn tướng**.
   - Trường `data.wrchinaGuide` trong JSON giữ nguyên trạng thái lưu trữ ngủ đông (dormant) để sau này người dùng bật lại khi cần và giữ nguyên 100% tính tương thích khóa bất biến `tests/28`, `tests/29`, `tests/41`.
   - `wrchina.gg` chỉ phục vụ đúng bảng xếp hạng 5 bậc rank tại `#/meta` (`meta-cn.json`).
3. **AC28.3 — Sửa Bố Cục Tab `Mẹo Chơi` Giống Hệt Ảnh Gốc `wr-meta.com`:**
   - Tại `ChampionGameplayGuideSection.tsx` (`view === 'tips'`): dùng lưới `grid gap-4 lg:grid-cols-2` sao cho thẻ **`01`** nằm cột trái, thẻ **`02`** nằm cột phải, và thẻ **`03`** (hoặc thẻ cuối khi tổng số thẻ lẻ) trải rộng toàn hàng `lg:col-span-2` đúng y hệt `wr-meta.com`.
4. **AC28.4 — Khóa Quy Tắc Trong Adapter & Skill `wr`:**
   - Sửa `scripts/sync/adapters/wrmeta-detail-adapter.ts` bỏ hoàn toàn `_unused`, parse thật `#wrm2-guide-panel-tips`, `#wrm2-guide-panel-con`, `.wrm2-combo-description`, `[data-wrm2-ability-tips]` và nạp bản dịch từ `scripts/sync/translations/wrmeta-all-144-vi.json` — không bao giờ đổ `wrchinaGuide` vào `wrmeta.*`.
   - Ghi vĩnh viễn toàn bộ quy tắc Spec 028 vào skill **`wr`** (3 thư mục `.gemini`, `.agents`, `.claude` + rebuild `C:\Users\HaloDae\Desktop\qqq\SKILL\index.html`).

## 4. Ràng Buộc Không Được Phá Vỡ
- Tuyệt đối KHÔNG sửa bất kỳ file test khóa nào (`tests/01..41`).
- 0 chữ Trung Quốc (`\u4E00-\u9FFF`), 0 `game.gtimg.cn`, 0 đoạn văn tiếng Anh thô, 0 chuỗi `"0% AI"`, 0 rác `GET PRO`/`UNLOCK`, 0 cắt cụt `...`.
- 42/42 bộ kiểm thử PASS, `tsc --noEmit` 0 lỗi, `npm run build` xanh, xác thực GitHub Actions `conclusion=success` + `build-version.json` HTTP 200.
