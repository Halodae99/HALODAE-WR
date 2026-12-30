# ANALYZE 009 — Phân Tích Chéo Spec ↔ Plan ↔ Checklist ↔ Tasks (Bước 6/9 — ANALYZE)

- **Ngày thực hiện:** `2026-12-30`
- **Mục đích:** Soi chéo toàn bộ thiết kế Spec 009 trước khi khóa SHA-256 bộ kiểm thử `tests/23-2d-battle-sim-radar-and-full-wr-stats.test.ts` (Bước 7).

---

## 1. Ma Trận Truy Vết 6 Yêu Cầu PO (`Spec → Plan → Checklist → Tasks → Test`)

| Yêu cầu PO | Kế hoạch (Plan) | Kiểm soát biên (Checklist) | Công việc (Tasks) | Kiểm chứng trong `tests/23` |
| :--- | :--- | :--- | :--- | :--- |
| **1. Bỏ hết chữ `"0% AI"` trên web** | `P9.1` | `R1` | `T9.5`, `T9.6`, `T9.7` | Quét đệ quy 100% `src/**/*.tsx`, khẳng định `0` lần xuất hiện `/0%\s*AI/i`. |
| **2. Biểu đồ Tứ Giác 2 lớp đè nhau (4 trục) + Đường Cong 2 lớp Trục 5 (`C2=A`)** | `P9.2` (`ScorecardCharts.tsx`) | `R2`, `R3` | `T9.5` | Kiểm tra tích hợp `ScorecardCharts` trong `StaticScorecardView.tsx` + build/render sạch. |
| **3. Sân Đấu Giả Lập 2D thật trực quan** | `P9.4` (`frames[]` + `BattleArena2D.tsx`) | `R7` | `T9.1`, `T9.3`, `T9.6` | Kiểm tra `runCombatSimulation` (`1v1` & `5v5`) xuất `frames[]` trong biên sân, có di chuyển `(x,y)`, đường đạn/chiêu và số ST 3 màu. |
| **4. Ảnh đồ Quét Tự Động + 100% thông số 144 tướng (giống 2 ảnh Aatrox) + Thích ứng đồ & lối đánh địch + Bảng Lv 1–15 trang tướng (`C3`)** | `P9.3`, `P9.5` | `R4`, `R5`, `R6`, `R8`, `R9` | `T9.2`, `T9.3`, `T9.4`, `T9.6`, `T9.8` | Kiểm tra `144/144` tướng có `fullStats` thật, exact match Aatrox Lv1→15 trong `mechanics-wiki.json` & `stat-builder.ts`, Loadout Set 1/2, và `runAutoTestMatrix` tự xoay đồ theo 3 đội hình địch khác nhau (Hút máu / Khiên / Phép dồn). |
| **5. Sửa nút `"Xem đủ mọi hệ"` không biến mất** | `P9.6` | `R10` | `T9.7` | Kiểm tra `MatchAssistantPage.tsx` không bọc nút `"Xem đủ mọi hệ"` trong điều kiện ẩn `{(activeChampion || selectedRole) &&`. |
| **6. Đồng bộ thống nhất `Quét Tự Động ↔ Phần 3`** | `P9.7` | `R11` | `T9.6`, `T9.7` | Kiểm tra kết nối `onAutoMatrixChange` từ `TacticalSimulatorPanel` sang Phần 3 của `MatchAssistantPage.tsx`. |

---

## 2. Soi Mâu Thuẫn Với 18 Tệp Test Đã Khóa (Đợt 1–8)

1. **`tests/20-tft-combat-simulator.test.ts` (đã khóa):**
   - Kiểm tra `buildCombatantStatSheet`, `runCombatSimulation`, `runAutoTestMatrix` với fixture/dữ liệu thật và quy tắc C3 (không trùng nội tại duy nhất), trần Vết Thương Sâu `40%`, dừng tại `25s`, kích hoạt Stasis/GA.
   - Khi nâng cấp `stat-builder.ts` dùng `fullStats` thật (khi `mechanics` có `fullStats`), mọi bài test của `tests/20` dùng `mechanics` thật vẫn giữ đúng tính đơn điệu (Lv cao hơn khỏe hơn, thêm đồ khỏe hơn, C3 giữ nguyên `100%`) và mọi test truyền `mechanics: null` fallback sạch về `ROLE_PROFILES` như cũ!
   - Trong `auto-test-matrix.ts`, khi `selectCandidateTestItems` ưu tiên món theo mối đe dọa địch, vẫn giữ quy tắc lọc C3 (`uniquePassiveGroups`) và trả tối đa 6 ứng cử viên nên `tests/20` hoàn toàn giữ `PASS`.
2. **`tests/21-full-real-data-and-mode-items.test.ts` & `tests/17` (đã khóa):**
   - Chỉ yêu cầu `mechanics-wiki.json` có `144` tướng, `uniqueHp.size >= 20`, `>= 110` patch history thật và `0` CJK. Việc bổ sung `fullStats` thật từ `Module:ChampionDataWR/data` giúp `uniqueHp` càng sát thực tế Tốc Chiến hơn nữa (`> 25` mức máu thật) và `0` ký tự Trung Quốc!
3. **`tests/22-real-matchups-and-synergies.test.ts` (đã khóa ở Spec 008):**
   - Spec 009 không thay đổi `matchups.json` hay `matchup-engine`, nên `tests/22` bảo toàn `100% PASS`.

---

## 3. Kết Luận Bước 6 (`ANALYZE`)
- **Mâu thuẫn còn lại:** `0`.
- **Sẵn sàng Bước 7 (`TEST & SHA-256 LOCK`)**: viết `tests/23-2d-battle-sim-radar-and-full-wr-stats.test.ts`, xuất mã băm SHA-256 và trình PO duyệt **Cổng duyệt cuối 5/5**.
