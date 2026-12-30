# ANALYZE 011 — Kiểm Tra Chéo Đặc Tả ↔ Kế Hoạch ↔ Checklist ↔ Tác Vụ ↔ Test Khóa (Bước 6/9 — ANALYZE)

- **Trạng thái:** Đã hoàn tất đối chiếu chéo trước khi khóa bộ test **`tests/25-3d-arena-full-kits-and-item-passives.test.ts`** (Cổng 5/5).

---

## 1. Bảng Đối Chiếu Truy Vết (Traceability Matrix)

| Yêu cầu Spec 011 | Kiến trúc Plan 011 | Kiểm soát Checklist | Tác vụ | Kiểm chứng tự động (`tests/25`) |
|---|---|---|---|---|
| **Trụ cột 1:** +15 nội tại trang bị, giày, phù phép & +5 Ngọc Siêu Cấp | `P11.3` (`effects-registry.ts`, `stat-builder.ts`, `tick-simulator.ts`) | `S3`, `S5` | `T11.4`, `T11.6`, `T11.7` | Test #2 (15 cờ nội tại + thử nghiệm thật Giày Thép Gai, Giày Thủy Ngân, Rìu Đen, Luden, Nguyệt Đao, Giáp Tâm Linh, Vũ Điệu Tử Thần) & Test #3 (5 Ngọc Siêu Cấp mới) |
| **Trụ cột 2:** Đồng bộ 720 công thức chiêu thật (`144 × 5`) từ LoL Wiki WR | `P11.2` (`wiki-adapter.ts` → `mechanics-wiki.json`) | `S1` | `T11.1`, `T11.2`, `T11.3` | Test #1 (`144/144 × 5 = 720` `skillKits`, chặn `NaN`/âm, `0` chữ Trung, đối chiếu thật Aatrox/Tryndamere/Blitzcrank/Yasuo/Ahri) |
| **Trụ cột 3:** Phân bổ cấp chiêu `Lv 1→15` + 29 cơ chế tướng đặc thù (`Q3=A`) | `P11.4` (`champion-kits.ts`, `stat-builder.ts`, `tick-simulator.ts`) | `S2`, `S4` | `T11.5`, `T11.6`, `T11.7` | Test #4 (Tryndamere Lv4 không bật R vs Lv10 bất tử 5s chống cả Súng Hải Tặc; Yasuo x2 chí mạng & Tường Gió; Blitzcrank kéo thật tọa độ trong biên; Aatrox hất tung trục `Z > 0`; Master Yi Q `untargetable` + E chuẩn; tất định 100%) |
| **Trụ cột 4:** Sân Đấu WebGL 3D `Three.js` tải lười + 16 VFX + nhãn chiêu (`Q1=A`, `Q2=A`) | `P11.5`, `P11.6` (`BattleArena3D.tsx`, `TacticalSimulatorPanel.tsx`) | `S6`, `S7`, `S8` | `T11.7`, `T11.8`, `T11.9` | Test #5 (`frames[]` có `vfxKind`, `labelVi`, `z`; `BattleArena3D.tsx` dùng `three`, có fallback WebGL, `dispose()`, `3D Nghiêng/3D Trên Cao/2D`, `0` `"0% AI"`; `TacticalSimulatorPanel` tải lười `lazy` + `Suspense`; `runAutoTestMatrix` `< 200ms`) |

---

## 2. Phát Hiện Mâu Thuẫn & Điểm Đã Xử Lý Sớm Trước Khi Code

1. **ID thật của Giày Thủy Ngân trong `dictionary.json` & `game-encyclopedia.json`:**
   - Trong từ điển thực tế ID là **`boots-mercury-treads`** (không có chữ `s` ở `mercury`).
   - **Giải pháp:** `effects-registry.ts` chấp nhận cả hai alias `boots-mercury-treads` và `boots-mercurys-treads`; `tests/25` kiểm tra bằng đúng ID chuẩn `boots-mercury-treads`.
2. **ID thật của Gươm Của Vua Vô Danh (`blade-of-the-ruined-king` vs `blade-ruined-king`):**
   - `auto-test-matrix.ts` có dùng alias `blade-ruined-king` trong khi `effects-registry.ts` chỉ kiểm tra `blade-of-the-ruined-king`.
   - **Giải pháp:** Chuẩn hóa `effects-registry.ts` nhận cả 2 ID để không bỏ sót nội tại `% máu hiện tại`.
3. **Giới hạn thời gian mô phỏng `MAX_TICKS = 100` (`25.0s`) của `tests/20` (đã khóa):**
   - `tests/20` kiểm chứng `durationSec <= 25` cho cả kèo siêu trâu.
   - **Giải pháp:** Giữ nguyên `MAX_TICKS = 100` (`25.0s`, bước `0.25s`, tối đa `101` khung hình) — vừa thỏa `tests/20`, vừa giữ mượt bộ nhớ trên iPad!
4. **Hồi sinh Giáp Thiên Thần của Yasuo Lv 8 vs Ahri Lv 13 trong `tests/20` (đã khóa):**
   - Nếu Tường Gió Yasuo quá dài làm Yasuo Lv 8 không bị Ahri Lv 13 hạ gục trong 25s thì `tests/20` sẽ không thấy sự kiện Giáp Thiên Thần!
   - **Giải pháp:** Tường Gió có thời lượng chuẩn `2.5s` và hồi chiêu chuẩn `22s` (tối đa 1 lần trong giao tranh ngắn), chỉ chặn đạn bay tầm xa (không chặn Thiêu Đốt / sát thương cận chiến / đánh thường khi hết 2.5s) nên Ahri Lv 13 áp đảo 5 cấp + 3 đồ lớn vẫn kích hoạt được Giáp Thiên Thần của Yasuo Lv 8 cleanly!
5. **Tính năng bấm xem lại ngay từng phương án trong `autoMatrix.rankings`:**
   - `TacticalSimulatorPanel.tsx` đọc trực tiếp `ranking.simulation.frames` khi người dùng bấm chọn bất kỳ phương án nào trong bảng xếp hạng.
   - **Giải pháp:** Giữ `recordFrames` mặc định `true` (đồng thời mở tùy chọn `recordFrames?: boolean`), tối ưu hóa vòng tick không tạo cấp phát thừa để cả ma trận 11–14 kịch bản vẫn chạy `< 80ms` (xa dưới ngưỡng `< 200ms` của `tests/20`).
6. **Không phá vỡ `tests/21` và `tests/23` trên `mechanics-wiki.json`:**
   - `T11.2` chỉ bổ sung trường tùy chọn `skillKits[]` cho 144 tướng, giữ nguyên tuyệt đối `baseStats` (duy trì `uniqueHp >= 20` của `tests/21`), `fullStats` (Aatrox exact numbers + `asRatio > 0.4` của `tests/23`) và `loadouts`.
