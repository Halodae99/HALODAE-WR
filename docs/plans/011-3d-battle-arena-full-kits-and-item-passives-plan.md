# PLAN 011 — Kế Hoạch Kỹ Thuật Sân Đấu 3D WebGL (`Three.js`), 720 Công Thức Chiêu Thật, Cơ Chế Nội Tại Tướng & Đủ Nội Tại Đồ / Giày / Ngọc (Bước 3/9 — PLAN)

- **Dựa trên:** [Spec 011](../specs/011-3d-battle-arena-full-kits-and-item-passives.md) (Cổng 1/5 & 2/5 **ĐÃ CHỐT: `Q1=A, Q2=A, Q3=A`**) & [constitution.md](../constitution.md).
- **Trạng thái:** **Đã duyệt Cổng 3/5** → Đang chờ PO duyệt Bước 4 (`CHECKLIST 011` — Cổng 4/5). Chưa chỉnh sửa bất kỳ tệp mã nguồn hay cài gói nào.

---

## 1. Kiến Trúc Tách Module (Tải Lười 3D · Bảo Toàn 20/20 Tệp Test Đã Khóa)

```text
package.json                             # Thêm three + @types/three (tải lười qua React.lazy -> không làm chậm trang chính!)

scripts/sync/adapters/
└── wiki-adapter.ts                      # ★ P11.2: Kéo lô 15 request Template:WR Data <Tướng>/I,1,2,3,4 (720 chiêu thật 144 tướng) -> skillKits[] trong mechanics-wiki.json

src/core/
├── types/
│   ├── index.ts                         # ★ P11.1: Thêm WikiSkillCombatFormula & optional skillKits? trên WikiChampionMechanics
│   └── combat-sim.ts                    # ★ P11.1: Mở rộng CombatUnitFrame (z, undying, untargetable, windwall, armorShredPct, empowerVulnerable, crownShield) & CombatActionFrame (vfxKind, labelVi)
└── combat-sim/
    ├── effects-registry.ts              # ★ P11.3: Mở rộng +15 cờ nội tại trang bị/giày/phù phép (Luden, Rìu Đen, Nguyệt Đao, Vũ Điệu Tử Thần, Giáp Tâm Linh, Giáp Thiên Nhiên, Vương Miện, Súng Hải Tặc, Giáo Thiên Ly, Trái Tim, Áo Choàng Lửa, Búa Rìu Sát Thần, Thú Tượng, Giày Thép Gai, Giày Thủy Ngân)
    ├── champion-kits.ts                 # ★ P11.4 (MỚI): resolveChampionCombatKit (phân bổ cấp chiêu 1..15 từ 720 chiêu Wiki thật) + SIGNATURE_CHAMPION_TRAITS (25+ cơ chế độc quyền: Tryndamere R bất tử 5s, Yasuo/Yone x2 chí mạng & Tường Gió, Aatrox Q/R, Blitzcrank kéo 3D, Master Yi Q/E, Syndra R cầu, Vayne W chuẩn, Darius/Garen R chuẩn, Zed R nổ trễ, Ahri Q/R, Sivir W/E, Lucian 2 viên, Shyvana Hóa Rồng, Soraka/Lulu/Janna/Nami bảo kê...)
    ├── stat-builder.ts                  # ★ P11.3/P11.4: Áp dụng nội tại tăng chỉ số gốc (Yasuo/Yone x2 chí mạng, Giáp Tâm Linh, Giày Thép Gai/Thủy Ngân...)
    └── tick-simulator.ts                # ★ P11.5: Nâng cấp vòng mô phỏng 0.25s chạy riêng 4 chiêu thật + nội tại tướng + đủ 28 nội tại đồ/giày + 12 Ngọc Siêu Cấp + độ cao trục Z nhảy/hất tung + kéo tọa độ 3D + ghi vfxKind & labelVi vào frames[]

src/features/match-assistant/
├── BattleArena3D.tsx                    # ★ P11.6 (MỚI — Lazy-loaded): Sân Đấu WebGL 3D Three.js 60fps (camera 3D nghiêng/trên cao, kéo xoay & zoom iPad/PC, 15 hiệu ứng VFX 3D trục Z, số ST 3D & nhãn chiêu bật/tắt, tự lùi mượt về 2D nếu không có WebGL)
└── TacticalSimulatorPanel.tsx           # ★ P11.6: Gắn bộ chuyển đổi nhanh 3D Nghiêng | 3D Trên Cao | 2D (mặc định mở 3D!) + Suspense fallback mượt
```

---

## 2. Thiết Kế Kỹ Thuật Chi Tiết (`P11.1 – P11.6`)

### P11.1 — Kiểu Dữ Liệu 3D & Công Thức Kỹ Năng (`types/index.ts`, `types/combat-sim.ts`)
- **`WikiSkillCombatFormula`:** lưu gọn cho từng chiêu `P / 1 / 2 / 3 / R`:
  - `slot`, `nameVi`, `baseDmgMin`, `baseDmgMax`, `adRatio`, `bonusAdRatio`, `apRatio`, `maxHpRatio`, `damageType` (`physical | magic | true | mixed`), `cooldownSec`, `range`, `isAoe`, `ccType`, `ccDurSec`, `healBase`, `healRatio`, `shieldBase`, `shieldRatio`, `hasDash`, `grantsUndying`, `grantsUntargetable`, `pullsTarget`, `visualKind`.
- **`CombatVfxKind` (16 loại hiệu ứng hiển thị trực tiếp trên 3D):**
  - `'auto_projectile' | 'slash' | 'orb' | 'boomerang' | 'laser' | 'lightning_chain' | 'hook' | 'aoe_ring' | 'slam_knockup' | 'windwall' | 'undying_flame' | 'shield_dome' | 'heal_pillar' | 'stasis_gold' | 'revive_wings' | 'execute_mark'`.
- Toàn bộ trường mới trên `WikiChampionMechanics`, `CombatUnitFrame`, `CombatActionFrame` đều **tùy chọn (`?`)** để bảo toàn **100% tương thích với 20 tệp test đã khóa**.

### P11.2 — Đồng Bộ 720 Công Thức Chiêu Thật Từ LoL Wiki (`wiki-adapter.ts`)
- Gửi 15 lô MediaWiki API (`50 titles/lô`, `&redirects=1`, 4 luồng song song, ~3–4 giây) tải `Template:WR Data <Champion>/I, 1, 2, 3, 4` cho toàn bộ **144 tướng**.
- Bộ trích xuất chuẩn hóa wikitext:
  - Bóc tách sát thương cơ bản (`{{ap|40 to 145 4}}`, `#vardefine:b1/b2`), tỉ lệ scaling (`(+ 45% AP)`, `(+ 90% AD)`, `(+ 110% bonus AD)`, `4 to 13% max health`), loại sát thương (`physical / magic / true / mixed`), hồi chiêu (`cooldown`), tầm chiêu (`range`).
  - Phát hiện cơ chế từ mô tả gốc: `knocked up / airborne` → `knockup` + `slam_knockup`, `pull / hook` → `pullsTarget` + `hook`, `minimum health threshold / cannot die` → `grantsUndying` + `undying_flame`, `untargetable` → `grantsUntargetable`, `wind wall` → `windwall`, `heal` → `heal_pillar`, `shield` → `shield_dome`, `dash / blink / leap` → `hasDash`.
  - Tướng mới chưa có `WR Data` (như `Norra` / `Yunara`) được suy diễn sạch từ `abilities` tiếng Việt & `fullStats`, đảm bảo **144/144 tướng đều có đủ 5 công thức chiêu hợp lệ**, `0` chữ Trung Quốc.

### P11.3 — Hoàn Thiện Toàn Bộ Nội Tại Trang Bị, Giày, Phù Phép & Ngọc (`effects-registry.ts` + `tick-simulator.ts`)
- **+15 hiệu ứng đồ & giày thật:**
  - `Vọng Âm Luden`: nạp 4s → nổ `110 + 10% AP` phép lan sang mục tiêu + 2 địch gần nhất (`vfxKind: 'lightning_chain'`).
  - `Rìu Đen`: mỗi lần gây ST vật lý trừ `4%` giáp mục tiêu (tối đa 6 tầng = `-24%` giáp) trong 6s.
  - `Nguyệt Đao`: sau 2 đòn/chiêu (hồi 6s) → nổ `+6%` máu tối đa ST vật lý + lá chắn `160 + 35% bonusAD` (`shield_dome`).
  - `Vũ Điệu Tử Thần`: chặn `30%` ST vật lý tức thì chuyển sang chảy máu chậm 3s + hạ gục địch hồi `12%` máu tối đa.
  - `Giáp Tâm Linh`: nhân `×1.30` toàn bộ Hồi máu & Lá chắn bản thân nhận được.
  - `Giáp Thiên Nhiên`: mỗi lần trúng ST phép tích 1 tầng (tối đa 6) → đạt 6 tầng giảm `25%` ST phép nhận vào.
  - `Vương Miện Suy Vong`: bắt đầu giao tranh có khiên phép giảm `50%` sát thương đòn đầu trong `1.5s`.
  - `Súng Hải Tặc`: kết liễu tức thì (`execute_mark`) khi địch tụt dưới `5%` máu tối đa (trừ khi đang Bất tử / Stasis).
  - `Giáo Thiên Ly`: đòn đánh đầu mỗi 6s chắc chắn chí mạng + hồi `6%` máu đã mất.
  - `Trái Tim Khổng Thần`: sau `3.0s` giao tranh đập nổ `120 + 6% maxHp` ST vật lý (`aoe_ring`).
  - `Áo Choàng Lửa`: mỗi 1s đốt `20 + 1.5% bonusHp` ST phép lên địch cận chiến (`aoe_ring`).
  - `Búa Rìu Sát Thần`: đòn Kiếm Phép cộng `+6% maxHp` ST vật lý + hồi `55%` sát thương đó.
  - `Phù Phép Thú Tượng`: khi máu `< 50%`, tạo lá chắn lớn `25% + 5% × số địch` máu tối đa (`shield_dome`).
  - `Giày Thép Gai`: giảm `12%` sát thương đòn đánh tay nhận vào.
  - `Giày Thủy Ngân`: giảm `12%` sát thương phép nhận vào & giảm `35%` thời gian bị Khống chế cứng.
- **+5 Ngọc Siêu Cấp mới:**
  - `Sẵn Sàng Tấn Công (empowerment)`: 3 đòn đánh tay → nổ `40..180` ST thích ứng + mục tiêu chịu `+8%` sát thương từ mọi nguồn trong `6s`.
  - `Bước Chân Thần Tốc (fleet-footwork)`: mỗi 4s hồi `20..115 + 25% bonusAD + 20% AP` máu + tăng tốc.
  - `Thu Thập Hắc Ám (dark-harvest)`: mục tiêu `< 50%` máu → nổ `45 + 25% bonusAD + 15% AP` ST thích ứng (hồi khi hạ gục).
  - `Hộ Vệ (guardian)`: khi bị đánh tụt `< 75%` máu → tạo khiên `110 + 12% bonusHp + 20% AP` cho bản thân & 1 đồng minh gần nhất.
  - `Tăng Tốc Pha (phase-rush)`: 3 đòn/chiêu → giảm `20%` hồi chiêu đang đếm & tăng tốc thả diều.

### P11.4 — Bộ Kỹ Năng & Nội Tại Đặc Thù 144 Tướng (`champion-kits.ts`)
- Chia điểm kỹ năng theo đúng cấp độ `Lv 1 → 15` (cấp chiêu cơ bản `1..4`, Chiêu cuối `0..3` mở từ Lv 5!).
- Vận hành độc lập từng chiêu `1`, `2`, `3`, `R` + `Nội tại` của từng tướng (hiển thị đúng **tên chiêu tiếng Việt thật** trong nhật ký & nhãn 3D!).
- Tích hợp **29 tướng cơ chế độc quyền (`SIGNATURE_CHAMPION_TRAITS`)**:
  - `tryndamere` (R bất tử 5s ở máu tối thiểu, dùng được cả khi bị choáng + nội tại cộng tỉ lệ chí mạng theo Nộ), `kayle` (R bất tử + mưa kiếm AoE), `kindred` (vùng bất tử 3.5s + hồi máu cuối).
  - `yasuo` & `yone` (nhân đôi tỉ lệ chí mạng + Khiên nội tại; Yasuo dựng Tường Gió 3D chặn đạn đánh xa `2.5s`; Yone R hất tung AoE).
  - `aatrox` (Nội tại đánh `%` máu + hồi máu; Q 3 nhát đập hất tung trục Z; R `+25%` SMCK & `+40%` hiệu quả hồi máu trong 10s).
  - `blitzcrank`, `thresh`, `nautilus` (Kéo xích 3D kéo thật vị trí `(x, y)` mục tiêu về sát đội mình + choáng!).
  - `masteryi` (Q không thể bị chỉ định `0.75s` + E cộng ST chuẩn mỗi đòn đánh tay).
  - `syndra` (tích cầu mỗi chiêu → R bắn chùm 5–6 cầu phép dồn mục tiêu).
  - `vayne` (mỗi đòn thứ 3 gây `8–12%` máu tối đa ST chuẩn).
  - `darius` (5 tầng Xuất Huyết tăng SMCK + R bổ ST chuẩn cực lớn), `garen` (R bổ ST chuẩn theo máu đã mất), `olaf` (R miễn nhiễm CC + tăng SMCK).
  - `zed` (R Dấu Ấn Tử Thần nổ trễ sau `3s` bằng `35%` sát thương đã gây ra).
  - `malphite`, `amumu`, `orianna`, `leona` (R khống chế & sát thương AoE nhiều mục tiêu cùng lúc + hất tung trục Z!).
  - `ahri` (Q boomerang 2 chiều Phép + Chuẩn, E Hôn Gió, R 3 nhịp lướt), `evelynn` (R kết liễu x2 sát thương dưới 35% máu), `sivir` (W đánh nảy AoE + E Khiên Chống Phép chặn 1 chiêu), `lucian` (sau mỗi chiêu bắn thêm 1 phát phụ 50% AD), `shyvana` (R Hóa Rồng `+350` máu + đánh AoE), `soraka` / `lulu` / `janna` / `nami` (ưu tiên hồi máu / tạo khiên / biến hình bảo kê chủ lực đồng minh).

### P11.5 — Động Cơ 3D Trục `Z` & Khung Hình Giả Lập (`tick-simulator.ts`)
- Mỗi đơn vị có độ cao `z` (mặc định `0`; khi bị hất tung `knockup` hoặc nhảy bổ `slam_knockup` bay lên `z = 65..85` rồi rơi mượt về `0`).
- Ghi đầy đủ `vfxKind` + `labelVi` vào `frames[].actions` và cờ trạng thái (`z`, `undying`, `untargetable`, `windwall`, `armorShredPct`, `empowerVulnerable`, `crownShield`) vào `frames[].units`.

### P11.6 — Sân Đấu WebGL 3D `Three.js` Tải Lười (`BattleArena3D.tsx`)
- Cài `three` + `@types/three`; tải lười qua `React.lazy` trong `TacticalSimulatorPanel.tsx`.
- Góc nhìn MOBA 3D chuyên nghiệp:
  - Chế độ camera **`3D Nghiêng` (mặc định, 48°)**, **`3D Trên Cao` (80°)**, và **`2D Cổ Điển`** (giữ nguyên `BattleArena2D.tsx` làm chế độ 2D & fallback tự động nếu WebGL tắt!).
  - Kéo xoay góc camera quanh sân & cuộn/chụm ngón phóng to thu nhỏ trên iPad & PC.
  - Render đầy đủ 16 loại VFX 3D thật (chém bán nguyệt 3D, đạn/cầu/boomerang 3D, sét lan Luden 3D, dây kéo xích 3D, Tường Gió 3D, sóng xung kích đập đất 3D, vòng AoE ma thuật 3D, quả cầu Khiên 3D, ngọn lửa Bất tử 3D, tượng vàng Đồng Hồ Cát 3D, cánh hồi sinh GA 3D, cột Hồi máu xanh 3D, vòng Choáng quay trên đầu 3D, dấu kết liễu Súng Hải Tặc) + số sát thương 3D bay 3 màu + nhãn ngắn tên chiêu có nút bật/tắt (`Q2 = A`)!
  - Giữ đủ thanh **Phát / Tạm dừng · Từ đầu · `0.5x | 1x | 2x` · Tua từng giây**.

---

## 3. Chiến Lược Kiểm Thử & Khóa Test (Cho Bước 7)
- **Bảo toàn tuyệt đối `20/20` tệp test đã khóa từ Đợt 1–10** (`0` chỉnh sửa).
- Ở **Bước 7 (`TEST LOCK 011`)**, khóa **`tests/25-3d-arena-full-kits-and-item-passives.test.ts`** kiểm chứng:
  1. `mechanics-wiki.json` phủ đủ **`144/144` tướng × 5 chiêu = `720` công thức `skillKits`** hợp lệ & `0` chữ Trung Quốc.
  2. Toàn bộ **15 nội tại đồ/giày mới** & **5 Ngọc Siêu Cấp mới** hoạt động thật trong mô phỏng:
     - `Giày Thép Gai` giảm sát thương vật lý đánh tay nhận vào; `Giày Thủy Ngân` giảm thời gian CC.
     - `Rìu Đen` trừ giáp địch tăng sát thương vật lý gây ra; `Vọng Âm Luden` nổ lan sát thương phép lên nhiều địch; `Nguyệt Đao` tạo lá chắn + nổ `%` máu; `Giáp Tâm Linh` tăng `+30%` hồi máu/khiên; `Súng Hải Tặc` kết liễu dưới 5% máu; `Sẵn Sàng Tấn Công` kích hoạt khuếch đại sát thương.
  3. **Cơ chế đặc trưng của tướng hoạt động thật trong `tick-simulator.ts`:**
     - `Tryndamere Lv6+` bật `Từ Chối Tử Thần` sống sót qua đòn kết liễu ít nhất 5 giây (`undying: true` trong `frames[]`)!
     - `Yasuo` nhân đôi tỉ lệ chí mạng từ trang bị & kích hoạt `Tường Gió` (`windwall: true`)!
     - `Blitzcrank` kéo thật vị trí `(x, y)` của mục tiêu địch về phía đội mình (`vfxKind: 'hook'`)!
     - `Aatrox` hất tung trục `Z` (`z > 0` trong `frames[]`) & kích hoạt `Chiến Binh Tận Thế` tăng hồi máu!
  4. `frames[]` xuất đầy đủ `vfxKind`, `labelVi`, `z` & cờ trạng thái 3D cho `BattleArena3D.tsx`, giữ `0` chữ `"0% AI"` trên toàn bộ `src/**/*.tsx` (kể cả `BattleArena3D.tsx`).

---

> **Cổng duyệt 3/5 (`PLAN 011`):** Mời bạn xem kế hoạch kiến trúc 3D & cơ chế đầy đủ trên. Nếu đúng ý, nhắn **"duyệt"** để sang **Bước 4/9 (`CHECKLIST 011`)**!
