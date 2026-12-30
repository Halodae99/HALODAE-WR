# CHECKLIST 011 — Danh Sách Kiểm Tra Chất Lượng, Biên Lỗi & Chống Rủi Ro (Bước 4/9 — CHECKLIST)

- **Dựa trên:** [Spec 011](../specs/011-3d-battle-arena-full-kits-and-item-passives.md) (`Q1=A, Q2=A, Q3=A`) & [Plan 011](../plans/011-3d-battle-arena-full-kits-and-item-passives-plan.md) (**Đã duyệt Cổng 3/5**).
- **Trạng thái:** **Đã duyệt Cổng 4/5** → Đã chuyển sang Bước 5 (`TASKS`), Bước 6 (`ANALYZE`) & Bước 7 (`TEST LOCK 011` — Cổng duyệt 5/5).

---

## Danh Mục 10 Hạng Mục Kiểm Soát Bắt Buộc (`S1 – S10`)

### S1. Độ bền & độ sạch của 720 công thức kỹ năng thật (`wiki-adapter.ts` → `mechanics-wiki.json`)
- [ ] Gửi 15 lô MediaWiki API (`50 titles/lô`, `&redirects=1`) có cơ chế chịu lỗi từng lô; nếu 1 tướng mới chưa có template (`Norra`, `Yunara`) thì suy diễn sạch từ `abilities` tiếng Việt & `fullStats`, tuyệt đối không làm hỏng bước đồng bộ.
- [ ] Đủ **144/144 tướng × 5 kỹ năng (`P, 1, 2, 3, R`) = 720 công thức `skillKits`** hợp lệ.
- [ ] Chặn biên số học an toàn: không `NaN`, không `Infinity`, không số âm; `cooldownSec ∈ [1.5, 180]`, `range ∈ [125, 1500]`, `baseDmgMax >= baseDmgMin >= 0`.
- [ ] **0 ký tự tiếng Trung (`\u4E00-\u9FFF`)** trên toàn bộ `mechanics-wiki.json` (kể cả `nameVi` của 720 kỹ năng).

### S2. Phân bổ cấp chiêu thật `Lv 1 → 15` & nhật ký chuẩn tên chiêu (`champion-kits.ts`)
- [ ] Cấp `Lv 1..4`: Chiêu cuối `R` có bậc `0` (**không được phép tung chiêu cuối trước Lv 5**).
- [ ] Cấp `Lv 5..15`: Mở `R` đúng mốc Tốc Chiến (`Lv 5 → bậc 1`, `Lv 9 → bậc 2`, `Lv 13 → bậc 3`); chiêu cơ bản `1/2/3` phân bổ trong `[0..4]` theo đúng `skillOrder` của tướng.
- [ ] Mọi đòn tung chiêu ghi đúng `labelVi` bằng tên chiêu tiếng Việt thật, không rỗng và không lẫn tên tiếng Anh thô nếu đã có bản dịch chuẩn.

### S3. Chống xung đột & vòng lặp vô hạn giữa 28 nội tại Trang bị / Giày / Phù phép (`effects-registry.ts` & `tick-simulator.ts`)
- [ ] **Vũ Điệu Tử Thần (`deaths-dance`):** 30% sát thương vật lý bị trì hoãn thành chảy máu 3s **KHÔNG tự kích hoạt ngược lại chính Vũ Điệu Tử Thần** (chặn vòng lặp vô hạn) và KHÔNG bị trừ giáp lần 2.
- [ ] **Giáp Tâm Linh (`spirit-visage`) + Vết Thương Sâu (`grievousWounds`):** Áp dụng nhân `×1.30` hồi máu/lá chắn kết hợp chuẩn xác với giảm hồi máu `40%–50%`, kết quả luôn hữu hạn và `>= 0`.
- [ ] **Súng Hải Tặc (`the-collector`) vs Bất tử / Đồng Hồ Cát:** Khi mục tiêu đang `undying` (`Tryndamere R` / `Kayle R` / `Kindred R`) hoặc `stasis` (`Đồng Hồ Cát`), **tuyệt đối KHÔNG kết liễu** dù máu `< 5%`.
- [ ] **Rìu Đen (`black-cleaver`):** Tối đa `6` tầng (`-24%` giáp), có thời gian hết hạn `6s`, không trừ giáp xuống âm; đồng minh đánh vật lý cùng mục tiêu đều được hưởng phần phá giáp.
- [ ] **Vọng Âm Luden (`ludens-echo`):** Nổ lan sang tối đa `2` mục tiêu địch **còn sống, không `stasis`, không `untargetable`** ở gần mục tiêu chính.
- [ ] **Giày Thép Gai & Giày Thủy Ngân:** Giày Thép Gai chỉ giảm `12%` sát thương đòn đánh tay (không giảm sát thương chuẩn/phép); Giày Thủy Ngân chỉ giảm `12%` sát thương phép (không giảm sát thương chuẩn/vật lý) và giảm `35%` thời lượng khống chế cứng (không âm).
- [ ] **Vương Miện Suy Vong (`crown-shattered-queen`):** Giảm `50%` sát thương đòn trúng đầu tiên trong tối đa `1.5s`, sau đó tắt hoàn toàn.

### S4. Chống lỗi biên cho 29 cơ chế tướng đặc thù (`champion-kits.ts`)
- [ ] **Tryndamere R (`Từ Chối Tử Thần`):** Dùng được **ngay cả khi đang bị choáng/hất tung** khi tụt máu nguy hiểm ở `Lv 5+`; giữ máu tối thiểu `>= 30 HP` suốt `5.0s` (`undying: true`), không thể chết trước bất kỳ nguồn sát thương hay Súng Hải Tặc nào trong 5s đó; tối đa 1 lần mỗi trận mô phỏng 30s.
- [ ] **Yasuo & Yone:** Nhân đôi tỉ lệ chí mạng từ trang bị nhưng **chặn trần tối đa `100%`** (`Math.min(1, crit * 2)`). **Tường Gió Yasuo (`windwall: true`)** chỉ chặn đạn/chiêu bay tầm xa trong `2.5s`, **không chặn** chém cận chiến hay sát thương AoE dưới đất.
- [ ] **Blitzcrank / Thresh / Nautilus (`hook`):** Kéo thật tọa độ `(x, y)` mục tiêu địch về gần đội mình nhưng **luôn kẹp trong biên sàn đấu `[60..940] × [60..360]`**; không kéo mục tiêu đang `stasis` / `untargetable` hoặc bị Tường Gió chặn.
- [ ] **Master Yi Q (`untargetable: true`):** Miễn chỉ định trong `0.75s`; nếu toàn bộ địch đang `untargetable`/`stasis` cùng lúc, vòng lặp bỏ qua tick sạch sẽ, không đứng máy hay `NaN`.
- [ ] **Zed R (`Dấu Ấn Tử Thần`):** Cộng dồn sát thương trong `3.0s` rồi nổ đúng 1 lần (`execute_mark`); không gây trừ máu âm nếu mục tiêu đã chết / đang `stasis` / đang `undying`.
- [ ] **Nhóm Bảo kê (`Soraka`, `Lulu`, `Janna`, `Nami`):** Chọn đúng đồng minh còn sống có `% HP` thấp nhất để bơm máu/khiên, không bơm vào xác chết.

### S5. Kiểm soát 5 Ngọc Siêu Cấp mới
- [ ] `Sẵn Sàng Tấn Công` (`empowerment`): Đếm đúng 3 đòn lên cùng 1 mục tiêu → nổ sát thương thích ứng + bật `empowerVulnerable: true` (`+8%` sát thương từ mọi nguồn trong `6s`).
- [ ] `Bước Chân Thần Tốc`, `Thu Thập Hắc Ám`, `Hộ Vệ`, `Tăng Tốc Pha` đều có hồi chiêu rõ ràng, không kích hoạt liên thanh mỗi `0.25s`, ghi `labelVi` tiếng Việt vào khung hình.

### S6. Hiệu năng mô phỏng & dữ liệu trục `Z` (`tick-simulator.ts` & `auto-test-matrix.ts`)
- [ ] `auto-test-matrix.ts` giữ tùy chọn `recordFrames: false` khi quét 11–14 kịch bản so sánh và chỉ sinh `frames[]` cho kịch bản được hiển thị → tổng thời gian quét vẫn **nhanh `< 80ms`** trên trình duyệt/iPad.
- [ ] Độ cao trục `z` của mọi đơn vị luôn thuộc `[0, 120]`, trả mượt về `0` khi hết hất tung / nhảy bổ hoặc khi bị hạ gục.
- [ ] Mọi `frames[].actions` mang đúng `vfxKind` (thuộc 16 loại đã định nghĩa) và `labelVi` ngắn gọn.

### S7. An toàn WebGL 3D, Tải Lười & Giải phóng bộ nhớ GPU trên iPad Safari (`BattleArena3D.tsx`)
- [ ] `BattleArena3D.tsx` tải lười bằng `React.lazy` + `Suspense`; kiểm tra sau `npm run build` thấy gói `three` nằm ở chunk riêng, không làm nặng chunk khởi động trang chính.
- [ ] Kiểm tra khả năng tạo WebGL context & lắng nghe `webglcontextlost`: nếu thiết bị không hỗ trợ hoặc mất WebGL → tự động chuyển mượt sang `BattleArena2D.tsx` kèm chú thích tiếng Việt, **không bao giờ trắng màn hình**.
- [ ] Dọn dẹp triệt để tài nguyên GPU khi unmount / đổi kịch bản: `cancelAnimationFrame`, `dispose()` toàn bộ `geometry`, `material`, `texture`, `renderer` để không vượt giới hạn WebGL context của iPad Safari.
- [ ] Hỗ trợ đầy đủ thao tác cảm ứng iPad (kéo xoay góc nhìn, phóng to/thu nhỏ), 3 nút góc nhìn nhanh `3D Nghiêng | 3D Trên Cao | 2D` và nút bật/tắt nhãn chiêu (`Q2 = A`).

### S8. Tuân thủ Hiến pháp Ngôn ngữ & Chống rò rỉ chuỗi cấm
- [ ] **100% Tiếng Việt** trên toàn bộ giao diện `BattleArena3D.tsx` và `TacticalSimulatorPanel.tsx`.
- [ ] **0 chuỗi `"0% AI"`** trên toàn bộ `src/**/*.tsx` (bao gồm tệp 3D mới).
- [ ] **0 gọi API AI / 0 khóa bí mật** trong `src/`.
- [ ] **0 chữ Trung Quốc (`\u4E00-\u9FFF`)** trên toàn bộ 11 tệp `public/data/*.json`.

### S9. Tương thích ngược & Bảo toàn tuyệt đối 20 tệp test đã khóa
- [ ] Không sửa dù 1 byte nào của **20/20 tệp test đã khóa** từ Đợt 1–10.
- [ ] Toàn bộ thuộc tính mới trên `WikiChampionMechanics`, `CombatUnitFrame`, `CombatActionFrame` đều là optional (`?`), giữ nguyên 100% chữ ký hàm cũ.

### S10. Tiêu chuẩn nghiệm thu trước khi đóng Spec 011 (`CONVERGE`)
- [ ] Đồng bộ thực tế `mechanics-wiki.json` (`144/144` tướng × `5` = `720` công thức `skillKits`), chạy `npx tsc --noEmit` (`0` lỗi), `npm test` (**25/25 bộ test PASS**), `npm run build` thành công với chunk `three` tải lười, và kiểm tra **`21/21` mã băm SHA-256** (`mismatch = 0`) trước khi commit & push lên `origin main`.
