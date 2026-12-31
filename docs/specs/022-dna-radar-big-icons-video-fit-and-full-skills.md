# SPEC 022 — Biểu Đồ Radar DNA, Phóng To Trang Bị & Ngọc, Sửa Video Fullscreen & Đầy Đủ 100% Kỹ Năng + Mẹo

> **Trạng thái:** Cổng 1/2 — Chờ chủ dự án duyệt Spec + Plan + Checklist.  
> **Phạm vi:** `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`, `src/features/champion-guide/ChampionGameplayGuideSection.tsx`, `src/shared/InlineEntityText.tsx`, `src/shared/WrMetaIcons.tsx`, `scripts/sync/translations/wrmeta-ahri-vi.ts`, `scripts/sync/adapters/wrmeta-detail-adapter.ts`, `public/data/champions/{ahri,fiora,jinx,leesin,thresh}.json`.  
> **Giữ nguyên 100%:** Toàn bộ 31 tệp test đã khóa (`tests/01..35`), 174 tướng (`144 + 30`), 23 AD Đường Rồng, 5 bậc rank `#/meta`, `0` `game.gtimg.cn`, `0` chữ Trung Quốc, `0% AI`.

---

## 1. Toàn Bộ 6 Hạng Mục Từ 8 Ảnh Đối Chiếu Của Chủ Dự Án
1. **Đủ 100% hình nhỏ trong dòng chữ (kể cả `Giày Thường`) & Việt hóa sạch 3 đoạn giới thiệu (`Mẹo Khởi Đầu`, `Mẹo Lên Đồ`, `Bảng Ngọc`) cho mọi tướng:**
   - Bổ sung `Giày Thường` (`Boots of Speed` → `https://wr-meta.com/uploads/posts/2025-07/1753390529_boots-of-speed.avif`) cùng toàn bộ trang bị/ngọc từ `itemMap`, `runeMap` và `wrmeta` vào `InlineEntityText` (khớp được cả tên tiếng Việt lẫn tiếng Anh).
   - Viết bộ dịch tự động chuẩn 100% tiếng Việt cho 3 đoạn khuôn mẫu `itemStartTipVi`, `itemCoreTipVi`, `runeIntroVi` trong `wrmeta-detail-adapter.ts` để **không còn bất kỳ đoạn tiếng Anh hay mất icon nào** trên Fiora, Jinx, Lee Sin, Thresh (và toàn bộ các tướng sync về sau).
2. **Phóng to hình Trang Bị & Ngọc + Bố cục thoáng chuẩn Ảnh 6 `wr-meta.com`:**
   - Tăng kích thước ô **Phép Bổ Trợ / Khởi Đầu / Cốt Lõi / Giày & T3** từ `54×54px` → **`64×64px` (`h-16 w-16`)**; xếp thoáng 3 hàng rõ ràng (`Phép Bổ Trợ + Khởi Đầu` | `Cốt Lõi` | `Giày & Nâng Cấp T3` với mũi tên `↔` giữa 2 đôi giày và `→` lên T3).
   - Tăng kích thước **Lộ trình 6 món (Example Build)** lên **`56×56px` (`h-14 w-14`)** (vẫn giữ thẳng 1 hàng trên màn desktop) và **Build Cộng Đồng** lên **`52×52px` (`h-[52px] w-[52px]`)**.
   - Tăng kích thước **Ngọc Siêu Cấp** lên **`64×64px` (`h-16 w-16`)** và **Ngọc thường** lên **`56×56px` (`h-14 w-14`)**, loại bỏ khoảng đệm đen thừa (`p-0.5 object-cover`) để hình viên ngọc to rõ đầy khít vòng tròn đôi giống Ảnh 6, đồng thời căn chuẩn biểu tượng nhánh `RuneTreeIconSvg` (`h-11 w-11`) & trục dọc xuyên tâm đúng màu nhánh.
3. **Biểu đồ Radar mạng nhện cho Tab `DNA & Kỹ Năng` (chuẩn Ảnh 3 `wr-meta.com`):**
   - **Cột Trái (`01 / CHỈ SỐ CƠ BẢN · THEO CẤP`):** Thêm **Biểu đồ Radar 10 trục SVG** (`AD`, `HP`, `HP REG`, `AS`, `MANA`, `MP REG`, `MS`, `ARMOR`, `MR`, `CRIT`) tô xanh neon `#1cfb8c` phát sáng, tự động co giãn theo thanh trượt Cấp `1 → 15`, kèm thanh progress bar & `+X/LV` bên dưới mỗi chỉ số.
   - **Cột Phải (`02 / NHẬN DIỆN TƯỚNG · LỐI CHƠI`):** Thêm **Biểu đồ Radar hình thoi 4 trục SVG** (`SÁT THƯƠNG`, `CHỐNG CHỊU`, `TIỆN ÍCH`, `ĐỘ KHÓ` với chấm đỏ `#ff1c5c` ở đỉnh Độ Khó) kèm 4 thanh điểm `/100` xanh neon bên dưới.
4. **Sửa lỗi cắt khung hình khi phóng to toàn màn hình (Fullscreen) Video (Ảnh 4):**
   - Đổi toàn bộ `<video>` ở cả **Combo** (`ChampionGameplayGuideSection.tsx`) và **Kỹ năng** (`ChampionWrMetaBuildSection.tsx`) từ `object-cover` sang **`object-contain`** để khi bấm Fullscreen hiển thị trọn vẹn 100% khung hình gốc, **không cắt mất viền trái/phải**.
   - Bổ sung khung chờ Poster + nút Play viền xanh neon (`▶`) + tên kỹ năng ở giữa cho video tab Kỹ Năng (giống Ảnh 7).
5. **Đầy đủ 100% Mô Tả Kỹ Năng & Mẹo Kỹ Năng (không thiếu 1 thông số nào, 100% tiếng Việt — Ảnh 7 & 8):**
   - Sửa parser `wrmeta-detail-adapter.ts` tách rõ từng đoạn `<p>` / `<br><br>` của `Mẹo Về Kỹ Năng` (không dính liền 1 cục), Việt hóa sạch `+5 Per Level` → `+5/cấp`.
   - Hoàn thiện bản dịch **đầy đủ 100% thông số gốc Tốc Chiến** (mọi % sát thương, tỉ lệ SMCK/SMPT, thời gian hồi, hồi máu, tốc chạy, từng đoạn mẹo tách dòng kèm icon kỹ năng trong câu qua `InlineSkillText`) cho **đủ cả 5 chiêu `P · Q · W · E · R`** của **cả 5 tướng mẫu (`Ahri`, `Fiora`, `Jinx`, `Lee Sin`, `Thresh`)** — đặc biệt kiểm chứng từng con số của Fiora khớp Ảnh 7 (`2 giây`, `4% + 0.055% SMCK cộng thêm`, `45 Máu (+5/cấp)`, `30% Tốc Độ Di Chuyển trong 1.75 giây`, `16.75 giây`, 3 đoạn mẹo có icon `(Q) Lao Tới` & `(W) Phản Đòn`).
