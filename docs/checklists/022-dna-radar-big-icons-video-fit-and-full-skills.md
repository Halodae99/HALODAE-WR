# CHECKLIST 022 — Rà Soát Trường Hợp Biên Trước Khi Khóa Test

- [ ] **E22.1 — Hình `Giày Thường` & mọi trang bị/ngọc trong đoạn văn đều có icon:** `itemTipEntities` có `Giày Thường` (`1753390529_boots-of-speed.avif`); cả 5 tệp `champions/*.json` có `itemStartTipVi`, `itemCoreTipVi`, `runeIntroVi` **100% tiếng Việt** (không còn `"Start your build"`, `"For runes, you should pick"`, `"Finally, for your items"`).
- [ ] **E22.2 — Trang bị & Ngọc phóng to rõ ràng:** Ô trang bị chính `h-16 w-16` (`64px`), Lộ trình 6 món `h-14 w-14` (`56px`) vẫn gọn 1 hàng, Ngọc Siêu Cấp `h-16 w-16` (`64px`), Ngọc thường `h-14 w-14` (`56px`) với `object-cover` khít vòng tròn đôi; Giày hiển thị đúng `↔` giữa 2 đôi giày và `→` lên T3.
- [ ] **E22.3 — Tab DNA có đủ 2 biểu đồ Radar SVG giống Ảnh 3:** Radar 10 trục Thông Số Tướng (`AD`, `HP`, `HP REG`, `AS`, `MANA`, `MP REG`, `MS`, `ARMOR`, `MR`, `CRIT`) co giãn theo `dnaLevel` + Radar hình thoi 4 trục Hồ Sơ Lối Chơi (`SÁT THƯƠNG`, `CHỐNG CHỊU`, `TIỆN ÍCH`, `ĐỘ KHÓ`).
- [ ] **E22.4 — Video Combo & Kỹ năng Fullscreen không cắt khung hình:** `0` `<video ... object-cover>` còn sót trong `ChampionGameplayGuideSection.tsx` & `ChampionWrMetaBuildSection.tsx`; toàn bộ `<video>` dùng `object-contain`.
- [ ] **E22.5 — 100% Kỹ Năng & Mẹo của cả 5 tướng (`Ahri`, `Fiora`, `Jinx`, `Lee Sin`, `Thresh`) đầy đủ thông số & 100% tiếng Việt:**
  - Fiora `(P) Vũ Điệu Kiếm Sư` có đủ `2 giây`, `4%`, `0.055%`, `45`, `+5/cấp`, `30%`, `1.75`, `16.75` và đủ 3 đoạn `tipsVi` tiếng Việt tách rõ.
  - Không còn `Per Level`, `Fiora reveals Vitals`, `Lunges in a direction`, `Jinx fires`, `Lee Sin`, `Thresh throws` tiếng Anh thô trong `descriptionVi` hoặc `tipsVi` của bất kỳ tướng nào trong 5 tướng mẫu.
  - `InlineSkillText` áp dụng cho cả `descriptionVi` và `tipsVi` của kỹ năng.
- [ ] **E22.6 — 31/31 tệp test khóa cũ (`tests/01..35`) nguyên vẹn 100%:** `0` `game.gtimg.cn`, `0` chữ Trung Quốc, `0` `"0% AI"`.
