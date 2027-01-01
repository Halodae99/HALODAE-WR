# Checklist 025 — Thứ Tự 2×5 DNA, Thang `33/66/100` & Dọn Sạch 5 Lỗi Việt Hóa 144 Tướng

| Mã | Hạng mục kiểm định | Tiêu chí PASS | Trạng thái |
|---|---|---|---|
| **C25.1** | Đúng thứ tự 5 hàng × 2 cột chỉ số cơ bản DNA trên đủ 144/144 tướng | `sortDnaStatsForGrid` xếp chính xác `(AD\|AS)`, `(HP\|HP REG)`, `(MANA\|MP REG)`, `(ARMOR\|MR)`, `(MS\|CRIT)` và giữ chỉ số thứ 11 sau Hàng 5; `ChampionWrMetaBuildSection.tsx` sử dụng trực tiếp. | `[ ]` |
| **C25.2** | Đúng thang điểm `0 / 33 / 66 / 100` Hồ Sơ Lối Chơi | `playstyleRatingToPct100` trả đúng `0, 33, 66, 100` (Annie Utility = `66/100`, không phải `67/100`); `ChampionWrMetaBuildSection.tsx` sử dụng trực tiếp. | `[ ]` |
| **C25.3** | Sạch 100% tiếng Việt ngày cập nhật, nhóm & món Đồ Khắc Chế, 7 Giày T3/Phụ kiện & tiêu đề Build Cộng Đồng trên 144/144 tướng | `0` `updatedDateVi` chứa tháng tiếng Anh (`JAN..DEC`); `0` `counterItemGroups` chứa tiêu đề/mô tả tiếng Anh (`HYBRID RESISTANCES`, `REVEAL ENEMIES`); `0` món khắc chế còn `Ignite`/`Abyssal Mask` tiếng Anh; `0` đồ khởi đầu/cốt lõi/full build/giày thiếu mô tả (`51 → 0`); `0` `communityBuilds[].titleVi` ngoại ngữ. | `[ ]` |
| **C25.4** | Nâng cấp dịch tiếng Việt Lịch Sử Bản Vá trên 144/144 tướng | Không còn tag `[New]`, `[Newly Added]`, `[Adjustment]`, `[Removed]` hay cụm chỉ số thô chưa dịch (`Base Damage:`, `Damage Reduction:`, `Turret damage ratio:`, `Minion damage ratio:`, `Bonus damage`, `Critical Strike Damage`) trên toàn bộ 144 tệp; bảo toàn 100% 34 bộ test khóa trước đó. | `[ ]` |
| **C25.5** | Kiểm định & Live Deploy | `tsc --noEmit` 0 lỗi, **39/39 bộ test Vitest PASS** (35/35 test lock nguyên vẹn), `npm run build` xanh, GitHub Actions `conclusion=success`, live `build-version.json` HTTP 200. | `[ ]` |
