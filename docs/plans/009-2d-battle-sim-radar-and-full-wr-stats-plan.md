# PLAN 009 — Kế Hoạch Kỹ Thuật Bỏ "0% AI", Biểu Đồ Tứ Giác & Đường Cong 5 Trục, Giả Lập 2D Thật, Full Chỉ Số 144 Tướng & Đồng Bộ Khắc Chế (Bước 3/9 — PLAN)

- **Dựa trên:** [Spec 009](../specs/009-2d-battle-sim-radar-and-full-wr-stats.md) (Cổng 1/5 & 2/5 **ĐÃ CHỐT**: `C1 = Làm Spec 008 trước → Spec 009 sau`, `C2 = Phương án A`, `C3 = Có`) & [constitution.md](../constitution.md).
- **Trạng thái:** **ĐÃ DUYỆT (Cổng duyệt 3/5 PASSED)** → Đang sang **Bước 4/9 (`CHECKLIST 009`)**. Chưa chỉnh sửa bất kỳ tệp mã nguồn nào của Spec 009.

---

## 1. Kiến Trúc Tách Module (Bảo Toàn Tuyệt Đối 18 Tệp Test Đã Khóa)

```text
scripts/sync/
└── adapters/
    └── wiki-adapter.ts                 # ★ P9.3: Kéo 1 request Module:ChampionDataWR/data (khớp 144/144 tướng!) + parse Loadouts Set 1/Set 2 từ WR:<Champion>

src/
├── core/
│   ├── types/
│   │   ├── index.ts                    # ★ P9.3: Thêm optional fullStats?: WikiChampionFullStats & loadouts?: WikiChampionLoadout[] trên WikiChampionMechanics
│   │   └── combat-sim.ts               # ★ P9.4 & P9.5: Thêm optional frames?: CombatTickFrame[], enemyContextSummaryVi, counterReasonVi (100% tương thích tests/20!)
│   └── combat-sim/
│       ├── stat-builder.ts             # ★ P9.3: Dùng công thức Lv 1–15 thật từ fullStats (HP, Regen, Armor, MR, AD, AS ratio/base/lvl, CritDmg, MS, Range)
│       ├── tick-simulator.ts           # ★ P9.4: Ghi nhận tọa độ 2D (x, y), chuyển động áp sát/bọc hậu/thả diều, tia đánh/chiêu, số ST 3 màu & trạng thái mỗi 0.25s → frames[]
│       └── auto-test-matrix.ts         # ★ P9.5: Đọc đồ địch + hướng đánh địch (inferEnemyPlaystyleDirections) để chọn món thử khắc chế & kịch bản thích ứng
└── features/
    ├── match-assistant/
    │   ├── ScorecardCharts.tsx         # ★ P9.2 (MỚI): Biểu đồ Radar Tứ Giác 2 lớp đè nhau (4 chỉ số) + Biểu đồ Đường Cong 2 lớp đè nhau (Trục 5)
    │   ├── StaticScorecardView.tsx     # ★ P9.1 & P9.2: Bỏ chữ "0% AI", gắn ScorecardCharts
    │   ├── BattleArena2D.tsx           # ★ P9.4 (MỚI): Sân Đấu Giả Lập 2D (1v1 & 5v5) có Avatar, thanh Máu/Khiên, đường đạn/chiêu, số ST bay, Play/Pause/Replay/Speed/Scrubber
    │   ├── TacticalSimulatorPanel.tsx  # ★ P9.1, P9.4, P9.5, P9.7: Bỏ "0% AI", nhúng BattleArena2D, ảnh đồ 40x40 + tooltip mảnh ghép trên Quét Tự Động, phát kết quả lên MatchAssistantPage
    │   ├── ScreenshotScannerPanel.tsx  # ★ P9.1: Bỏ hoàn toàn chữ "0% AI"
    │   └── MatchAssistantPage.tsx      # ★ P9.6 & P9.7: Giữ cố định nút "Xem đủ mọi hệ" (highlight khi active) + đồng bộ Phương án #1 Quét Tự Động thẳng vào đầu Phần 3
    └── champion-guide/
        ├── ChampionFullStatsPanel.tsx  # ★ P9.3 (C3 — MỚI): Bảng Thông Số Lv 1–15 (kéo chọn cấp 1→15 giống ảnh Wiki) + Loadout Set 1 / Set 2
        └── ChampionDetailPage.tsx      # ★ P9.3 (C3): Gắn ChampionFullStatsPanel vào trang chi tiết tướng
```

---

## 2. Thiết Kế Kỹ Thuật Chi Tiết (`P9.1 – P9.7`)

### P9.1 — Xóa Sạch Chữ `"0% AI"` Khỏi Toàn Bộ UI
- Gỡ bỏ tất cả 5 vị trí hiển thị `"0% AI"` (và comment JSX liên quan) ở `ScreenshotScannerPanel.tsx`, `StaticScorecardView.tsx`, `TacticalSimulatorPanel.tsx`, `MatchAssistantPage.tsx`.
- Hệ thống bên dưới vẫn chạy thuần thuật toán cục bộ tại trình duyệt (0 gọi AI API theo Luật 7).

### P9.2 — Biểu Đồ Trực Quan 5 Trục (`ScorecardCharts.tsx` — Theo Chốt `C2 = A`)
- **Bên trái — Biểu đồ Radar Tứ Giác 2 lớp đè lên nhau (`ScorecardRadarQuad`):**
  - SVG responsive sắc nét trên iPad & PC với 4 trục: **Trên** (*Cân bằng sát thương*), **Phải** (*Giao tranh & Kiểm soát*), **Dưới** (*Khắc chế đối đầu*), **Trái** (*Sức mạnh Meta CN*).
  - 4 vòng lưới đồng tâm 25 / 50 / 75 / 100.
  - Vẽ **Tứ giác Đội Ta** (viền Teal `#2dd4bf`, nền mờ `rgba(45,212,191,0.28)`) đè trực tiếp với **Tứ giác Đội Địch** (viền Rose `#fb7185`, nền mờ `rgba(251,113,133,0.24)`), kèm chấm tròn tại 4 đỉnh & nhãn điểm `Ta vs Địch` ngay sát từng đỉnh.
- **Bên phải — Biểu đồ Đường Cong 2 lớp đè lên nhau cho Trục 5 (`PowerCurveOverlapChart`):**
  - Vẽ 2 đường cong mượt (cubic/polyline SVG) cùng vùng tô bán trong suốt của **Đội Ta (Teal)** đè cùng **Đội Địch (Rose)** qua 3 mốc *Đầu trận → Giữa trận → Cuối trận*, có lưới trục tung `0–100`, điểm tròn và số điểm cụ thể từng giai đoạn + câu kết luận kế hoạch đánh.

### P9.3 — Đồng Bộ 100% Thông Số Cấp 1–15 & Loadout Set 1/Set 2 Cho 144/144 Tướng (`wiki-adapter.ts` + `stat-builder.ts` + `C3`)
- Kéo `Module:ChampionDataWR/data` qua MediaWiki API (**1 request duy nhất `< 0.5s`**, đã kiểm chứng khớp **144/144 tướng, 0 thiếu**!) và parse sạch bảng Lua thành JSON:
  - `releaseDate`, `classesVi` (`Juggernaut → Dũng Sĩ`...), `positionsVi`, `resourceVi` (`Mana → Năng lượng`, `Blood Well → Bể Máu`...), `rangeType` (`Melee`/`Ranged`), `adaptiveType` (`Physical`/`Magic`), `ratings` (`damage`, `toughness`, `utility`, `difficulty` 1–3).
  - Bảng chỉ số Cấp 1–15 chính xác tới số lẻ: `hpBase`, `hpPerLvl`, `hpRegenBase`, `hpRegenPerLvl`, `mpBase`, `mpPerLvl`, `mpRegenBase`, `mpRegenPerLvl`, `armorBase`, `armorPerLvl`, `mrBase`, `mrPerLvl`, `adBase`, `adPerLvl`, `critDamagePct` (mặc định 200%, hoặc chỉ số thật từ Wiki), `moveSpeed`, `attackRange`, `asRatio`, `asBase`, `baseBonusAsPct`, `asPerLvlPct`, `missileSpeed`.
- Trong cùng các trang `WR:<Champion>` đã tải ở `wiki-adapter.ts`, parse thêm `{{Infobox recommended/WR}}` → `loadouts: [{ title, items, runes, spells }]` (Set 1 / Set 2) dịch chuẩn sang tên/ID tiếng Việt (`0` chữ Trung Quốc).
- Nạp thẳng `fullStats` vào `stat-builder.ts`:
  - `maxHp = hpBase + (lv - 1) * hpPerLvl` (Aatrox Lv1 `630` → Lv15 `2534`!)
  - `armor = armorBase + (lv - 1) * armorPerLvl` (Aatrox Lv1 `37` → Lv15 `100`!)
  - `mr = mrBase + (lv - 1) * mrPerLvl` (Aatrox Lv1 `40` → Lv15 `68`!)
  - `ad = adBase + (lv - 1) * adPerLvl` (Aatrox Lv1 `58` → Lv15 `135`!)
  - `attackSpeed = min(2.5, asBase + asRatio * (((lv - 1) * asPerLvlPct + bonusAsPct) / 100))`
  - `hpRegenPerSec = (hpRegenBase + (lv - 1) * hpRegenPerLvl) / 5` (tích lũy hồi máu tự nhiên trong mô phỏng `tick-simulator.ts`!)
  - `attackRange`, `moveSpeed`, `isRanged = rangeType === 'Ranged'`, `critDamageMult = critDamagePct / 100`.
- Theo chốt **`C3 = Có`**: tạo `ChampionFullStatsPanel.tsx` gắn vào `/#/tuong/<id>` có **thanh trượt chọn Cấp 1 → 15** hiển thị đầy đủ chỉ số, 4 thanh Ratings, tốc đánh (AS ratio / Base Bonus AS / AS mỗi cấp) và tab **Loadout Set 1 / Set 2**.

### P9.4 — Sân Đấu Giả Lập Giao Tranh 2D Trực Quan (`tick-simulator.ts` + `BattleArena2D.tsx`)
- Mở rộng `tick-simulator.ts` sinh thêm `frames: CombatTickFrame[]` tại mỗi bước `0.25s`:
  - Khởi tạo tọa độ 2D trên sân `1000 × 420` (Ta bên trái, Địch bên phải; tuyến trước đứng trước, tướng đánh xa đứng sau tỉ lệ theo `attackRange`).
  - Mỗi bước `0.25s`: tướng di chuyển tiến vào tầm đánh theo `moveSpeed` thực tế; nếu `backline_dive` sát thủ/đột kích vòng vào tuyến sau địch; nếu `duel_kite_and_poke` tướng đánh xa lùi giữ tầm đánh!
  - Ghi lại từng đường đạn đánh thường / vệt chém cận chiến / vòng kỹ năng / chiêu cuối (`actions`), số sát thương & hồi máu nổi 3 màu (`popups`), và trạng thái từng tướng (`hp`, `shield`, `alive`, `stasis`, `reviving`, `cc`, `gw`, `ignite`, `exhaust`).
- `BattleArena2D.tsx` render sân đấu 2D mượt mà bằng SVG nội suy tuyến tính giữa các frame `0.25s` ở `60fps` (nhẹ pin, cực nét trên iPad & PC):
  - Avatar tướng thật, thanh Máu + Lá chắn trên đầu, biểu tượng trạng thái (CC tím, Đồng Hồ Cát vàng, Hồi sinh GA, Vết Thương Sâu, Thiêu Đốt), tia đánh & số sát thương bay lên, banner thắng/thua cuối trận.
  - Thanh điều khiển: **Phát / Tạm dừng**, **Chạy lại**, **Tốc độ `0.5x | 1x | 2x`**, **Thanh kéo tua giây (`0.0s → hết trận`)**. Bấm chọn phương án nào trong *Quét Tự Động* → Sân Đấu 2D tự phát ngay phương án đó!

### P9.5 — Ảnh Đồ Trong Quét Tự Động & Tự Thích Ứng Đồ / Lối Đánh Địch (`auto-test-matrix.ts` + `TacticalSimulatorPanel.tsx`)
- `auto-test-matrix.ts` gọi trực tiếp `inferEnemyPlaystyleDirections` trên đội hình + đồ + ngọc + KDA của địch trong `liveState`:
  - Tính điểm ưu tiên món ứng cử viên theo đúng mối đe dọa thực tế của địch (trùng `counterThreats` với mối đe dọa cao của địch được cộng điểm lớn nhất; giữ nguyên luật C3 không trùng nội tại duy nhất đang cầm).
  - Bổ sung trường `enemyContextSummaryVi` (tóm tắt địch đang lên hướng gì) và `counterReasonVi` trên từng phương án xếp hạng.
- Trong `TacticalSimulatorPanel.tsx`, mỗi thẻ phương án lắp đồ hiện **ảnh icon món đồ thật (`40×40px`) + giá vàng**, chạm/rê chuột mở popup cây mảnh đồ ghép (`resolveEquippedItemTooltip` đã có từ Spec 006).

### P9.6 — Sửa Nút `"Xem đủ mọi hệ"` Không Bao Giờ Biến Mất (`MatchAssistantPage.tsx`)
- Luôn hiển thị cố định nút **`Xem đủ mọi hệ`** ở Bước 1 (`1. Tướng hoặc Chất tướng bạn đang cầm`), có trạng thái sáng nổi bật khi `!activeChampion && !selectedRole` để bấm qua lại rõ ràng, không ẩn/mất nút.

### P9.7 — Đồng Bộ Thống Nhất Quét Tự Động ↔ Phần 3 Đồ Khắc Chế (`MatchAssistantPage.tsx`)
- Khi `TacticalSimulatorPanel` có kết quả `autoMatrix` (hoặc tự động tìm ra phương án #1 lắp thêm đồ tối ưu):
  - Truyền `bestSimItemRecommendation` lên `MatchAssistantPage`.
  - Ngay đầu **Phần 3 (`3. Đồ Khắc Chế Ưu Tiên & Cách Xử Lý Ngay Trong Trận`)**, hiển thị khối nổi bật **`★ Khuyên mua #1 (Đã kiểm chứng bằng Giả Lập 2D)`** kèm ảnh đồ + mảnh ghép + mức cải thiện trước/sau + nút *"Xem lại pha giao tranh 2D"*.
  - Danh sách đồ khắc chế bên dưới tự động lọc bỏ món đã hiện ở `#1` để không trùng lặp, chỉ giữ các món bổ trợ tiếp theo + Phù phép giày + Mẹo xử lý giao tranh.

---

## 3. Chiến Lược Kiểm Thử & Khóa Test (Cho Bước 7)
- **Bảo toàn tuyệt đối 18 tệp test đã khóa từ Đợt 1–8** (`0` chỉnh sửa).
- Ở **Bước 7 (`TEST LOCK 009`)**, viết & trình duyệt khóa **`tests/23-2d-battle-sim-radar-and-full-wr-stats.test.ts`** kiểm chứng:
  1. `0` lần xuất hiện chuỗi `"0% AI"` trong toàn bộ tệp UI `src/**/*.tsx`.
  2. `mechanics-wiki.json` có đủ `fullStats` thật cho **144/144 tướng** (kiểm chứng Aatrox Lv1 HP `630` → Lv15 `2534`, Armor `37→100`, AD `58→135`, MR `40→68`, Range `175`, MS `355`, AS ratio `0.664`) & `0` chữ Trung Quốc.
  3. `stat-builder.ts` tính chính xác chỉ số Aatrox Lv1 vs Lv15 từ `fullStats` thật (chênh khớp chính xác bảng Wiki).
  4. `runCombatSimulation` xuất `frames[]` 2D hợp lệ (tọa độ `(x, y)` trong khung sân, thay đổi theo thời gian, chứa sự kiện đánh/sát thương cho cả 1v1 & 5v5).
  5. `runAutoTestMatrix` thay đổi tập đồ ứng cử viên khắc chế theo đồ & lối đánh địch (gặp đội hình Hút máu/Aatrox ưu tiên Vết Thương Sâu; gặp đội hình Nhiều Khiên ưu tiên Phá Lá Chắn; gặp đội hình Phép Dồn ưu tiên Kháng Phép/Đồng Hồ Cát).
  6. Xác minh nút `"Xem đủ mọi hệ"` trong `MatchAssistantPage.tsx` luôn hiển thị (không bọc điều kiện làm biến mất khi bấm).

---

> **Cổng duyệt 3/5 (`PLAN 009`):** Mời bạn xem kiến trúc Spec 009. Nếu đúng ý, nhắn **"duyệt"** để sang **Bước 4/9 (`CHECKLIST 009`)**!
