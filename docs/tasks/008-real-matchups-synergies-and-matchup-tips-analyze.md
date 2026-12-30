# ANALYZE 008 — Phân Tích Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks (Bước 6/9 — ANALYZE)

- **Ngày thực hiện:** `2026-12-30`
- **Mục đích:** Soi chéo toàn bộ tài liệu Spec 008 trước khi viết và khóa SHA-256 bộ test `tests/22-real-matchups-and-synergies.test.ts` (Bước 7).

---

## 1. Ma Trận Truy Vết Yêu Cầu (`Spec → Plan → Checklist → Tasks → Test`)

| Yêu cầu Spec 008 | Thiết kế trong Plan | Điểm biên Checklist | Công việc Tasks | Kiểm chứng trong `tests/22` |
| :--- | :--- | :--- | :--- | :--- |
| **`A1`** Hiện kèo & đồng minh ngay Tầng 1 `/#/tuong/<id>` | `P8.5` (`ChampionMatchupsPanel` trong Tầng 1) | `M10` | `T8.7` | Kiểm tra build + render contract & dữ liệu Tầng 1 |
| **`A2`** Bấm kèo mở đủ 4 mục (`%` + `enemyTips` + chiêu né/đáp trả + đồ counter); đồng minh hiện combo chiêu thật | `P8.4` (`matchup-engine`) | `M6`, `M7` | `T8.5` | Test `buildMatchupTacticalBrief` & `buildSynergyTacticalBrief` trên cặp thật & cặp tự chọn |
| **`A3`** Nối `%` kèo thật & đồng minh thật vào `draft-engine` & `static-scorer` | `P8.6` (optional `matchups?`) | `M8` | `T8.6`, `T8.7` | Test `recommendDraftPicks` & `evaluateStaticMatchScorecard` phản ánh đúng `winRate%` & `synergies` thật |
| **`A4`** Phủ kín `144/144` tướng không trống (sửa `vukong`/`nunu`, đảo chiều + `kit_synergy`) | `P8.2`, `P8.3` | `M4`, `M5`, `M6` | `T8.3`, `T8.4` | Test `144/144` tướng có `synergies >= 3`, `allyTipsVi >= 1`, `enemyTipsVi >= 1`, kiểm tra `monkeyking`, `nunu`, `norra`, `mel`, `yunara` |
| **`A5`** Giữ TẤT CẢ kèo thật (0 cắt 6/12) + tra cứu bất kỳ 143 tướng còn lại | `P8.1`, `P8.2`, `P8.5` | `M1`, `M2`, `M3`, `M7` | `T8.2`, `T8.3`, `T8.4`, `T8.5`, `T8.7` | Test tướng phổ biến (`ahri`, `yasuo`, `leesin`) có `> 15` tổng kèo thật, tổng số kèo toàn kho vượt xa ngưỡng cắt 12, và tra cứu cặp trái đường `custom` đủ 4 mục |

---

## 2. Phát Hiện Mâu Thuẫn & Điểm Khớp Đã Xử Lý Sớm Trước Khi Khóa Test

1. **Tương thích `wrmeta-adapter.ts` giữa `builds-wrmeta.json` và `matchups.json`:**
   - `tests/21-full-real-data-and-mode-items.test.ts` (đã khóa) kiểm tra `builds-wrmeta.json` phải có `>= 110` tướng có kèo thật, không tự khắc chế và không xung đột `strong ↔ weak`.
   - Khi bỏ `.slice(0, 6)` ở `wrmeta-adapter.ts` và sửa `vukong`/`nunuampwillump`, `builds-wrmeta.json` chỉ càng giàu kèo thật hơn và vẫn giữ 100% đúng luật không tự khắc chế & không xung đột → `tests/21` chắc chắn giữ `PASS`.
2. **Đảm bảo `wr-meta.com` panel `even` và `synergies` không làm mất kiểu dữ liệu cũ `WrMetaBuild`:**
   - Trong `wrmeta-adapter.ts`, tách riêng cấu trúc trả về nội bộ (hoặc bổ sung optional fields `evenAgainstIds?: string[]`, `synergyTiers?: Record<string, SynergyTierId>`) để `matchups-builder.ts` có đủ 100% dữ liệu `minor` + `even` + `major/extreme` + `synergies` theo cấp bậc mà không làm phá vỡ bất kỳ trường cũ nào của `WrMetaBuild`.
3. **Đồng bộ với yêu cầu mới từ PO về bỏ nhãn `"0% AI"`:**
   - Dù việc gỡ chữ `"0% AI"` trên các component cũ thuộc Spec 009, ngay trong `ChampionMatchupsPanel.tsx` của Spec 008 tuyệt đối **không in chữ `"0% AI"`** ra giao diện để không phải quay lại sửa lần hai.
4. **Tính bền vững khi đối chiếu 17 tệp test đã khóa:**
   - Tất cả 17 tệp test khóa từ Đợt 1–7 không cần chạm tới 1 byte nào. Tham số `matchups?` trong `draft-engine` và `static-scorer` đều là tùy chọn (`undefined`-safe).

---

## 3. Kết Luận Bước 6 (`ANALYZE`)
- **Mâu thuẫn còn lại:** `0`.
- **Sẵn sàng chuyển sang Bước 7 (`TEST & SHA-256 LOCK`)**: viết `tests/22-real-matchups-and-synergies.test.ts`, xuất mã băm SHA-256 và trình PO duyệt **Cổng duyệt 5/5**.
