# PLAN 012 — Kế Hoạch Kỹ Thuật Thanh Lọc Đồ Đã Bị Riot Gỡ, Bổ Sung 5 Đồ Bản 7.0–7.2 & Lá Chắn Chống "Đồ Không Ảnh" (Bước 3/9 — PLAN)

- **Dựa trên:** [Spec 012](../specs/012-live-ranked-items-hygiene-and-replacements.md) (**Đã duyệt Cổng 1/5 & 2/5: `Q1 = A`**) & [constitution.md](../constitution.md).
- **Trạng thái:** **Đã duyệt Cổng 3/5** → Đang chờ PO duyệt Bước 4 (`CHECKLIST 012` — Cổng 4/5). Chưa chỉnh sửa bất kỳ tệp mã nguồn, dữ liệu hay test nào.

---

## 1. Bản Đồ Thay Đổi Sạch Gọn (`P12.1 – P12.5`)

```text
scripts/sync/
├── normalizer/catalog-vi.ts             # ★ P12.1: Gỡ 4 món đã bị xóa khỏi ITEM_CATALOG_VI; thêm 5 món thật bản 7.0–7.2 (banshee-s-veil, kaenic-rookern, hollow-radiance, sundered-sky, searing-crown) + bảng ánh xạ thay thế REMOVED_ITEM_REPLACEMENTS
├── adapters/wrmeta-adapter.ts           # ★ P12.2: Thay crown-shattered-queen -> banshee-s-veil trong đồ mặc định & tự ánh xạ mọi đồ đã xóa khi cào build
└── cli.ts                               # ★ P12.2: Bổ sung bước thanh lọc cuối đồng bộ — ép 100% dictionary.items khớp kho Ranked trong game-encyclopedia.json + bắt buộc có iconUrl hợp lệ + làm sạch builds-wrmeta.json

public/data/
├── dictionary.json                      # ★ P12.2: Cập nhật 62 món Xếp Hạng thật (0 món đã xóa, 100% có iconUrl & khớp Bách Khoa)
└── builds-wrmeta.json                   # ★ P12.2: Ánh xạ sạch 15 chỗ tham chiếu đồ đã xóa sang món thật tương ứng

src/core/
├── combat-sim/
│   ├── effects-registry.ts              # ★ P12.3: Bổ sung cờ nội tại cho banshee-s-veil (Khiên Phép Vô Hình), kaenic-rookern (Khiên Chống Phép 15% máu), hollow-radiance & searing-crown (đốt phép AoE) — giữ nguyên cờ cũ để bảo toàn 21/21 test khóa
│   ├── tick-simulator.ts                # ★ P12.3: Thực thi nội tại thật của 4 món mới trong mô phỏng 3D (shield_dome / aoe_ring / heal_pillar)
│   └── auto-test-matrix.ts              # ★ P12.4: Thay crown-shattered-queen/spirit-visage bằng banshee-s-veil/kaenic-rookern/hollow-radiance/sundered-sky/searing-crown + lá chắn bỏ qua mọi món thiếu iconUrl hoặc không thuộc Xếp Hạng
├── counter-engine/index.ts              # ★ P12.4: Gắn bộ lọc an toàn loại bỏ mọi món không có iconUrl hợp lệ khi chạy trên dữ liệu thật (giữ tương thích 100% FIXTURE_ITEMS của tests/05)
└── random-engine/index.ts               # ★ P12.4: Gắn bộ lọc an toàn chỉ quay trong nhóm đồ có iconUrl hợp lệ khi chạy trên dữ liệu thật (giữ tương thích 100% tests/07)
```

---

## 2. Thiết Kế Kỹ Thuật Chi Tiết

### P12.1 — Thanh Lọc `catalog-vi.ts` & Bảng Ánh Xạ Đồ Bị Xóa
- Xóa khỏi `ITEM_CATALOG_VI` 4 món đã bị Riot gỡ khỏi Xếp Hạng:
  - `crown-shattered-queen`, `spirit-visage`, `enchant-repulsor`, `blackfire-torch`.
- Thêm 5 trang bị Xếp Hạng thật bản 7.0–7.2 (đã xác minh tồn tại trong `game-encyclopedia.json` với `gameModes: ['ranked', 'aram']`, đủ `iconUrl`, đủ cây mảnh ghép):
  1. `banshee-s-veil` — **Dây Chuyền Chữ Thập** (`3000g`, `magic`, `uniquePassiveGroups: ['annul']`, `+105 SMPT, +40 Kháng phép`, khắc chế `heavy_burst`, `heavy_cc`, `heavy_mr`)
  2. `kaenic-rookern` — **Vòng Sắt Cổ Tự** (`2800g`, `tank`, `uniquePassiveGroups: ['magebane']`, `+350 Máu, +80 Kháng phép`, khắc chế `heavy_mr`, `heavy_burst`)
  3. `hollow-radiance` — **Áo Choàng Hắc Quang** (`2800g`, `tank`, `uniquePassiveGroups: ['immolate']`, `+400 Máu, +40 Kháng phép`, khắc chế `heavy_mr`, `heavy_hp`)
  4. `sundered-sky` — **Giáo Thiên Ly** (`3000g`, `physical`, `uniquePassiveGroups: ['lightshield_strike']`, `+300 Máu, +40 SMCK`, khắc chế `heavy_hp`, `heavy_burst`)
  5. `searing-crown` — **Áo Choàng Nhật Thực** (`2700g`, `tank`, `uniquePassiveGroups: ['fiery_touch']`, `+250 Máu, +50 Giáp, +30 Kháng phép`, khắc chế `heavy_hp`, `heavy_armor`, `heavy_mr`)
- Xuất hằng số ánh xạ chuẩn `REMOVED_ITEM_REPLACEMENTS`:
  - `'crown-shattered-queen' -> 'banshee-s-veil'`
  - `'spirit-visage' -> 'kaenic-rookern'`
  - `'enchant-repulsor' -> 'enchant-gargoyle'`
  - `'blackfire-torch' -> 'liandrys-torment'`

### P12.2 — Khóa Vệ Sinh Dữ Liệu Ở `scripts/sync/cli.ts`, `wrmeta-adapter.ts`, `dictionary.json` & `builds-wrmeta.json`
- Trong quá trình đồng bộ (và chạy cập nhật trực tiếp ngay vào `public/data/dictionary.json` & `public/data/builds-wrmeta.json`):
  - Khớp từng món trong `dictionary.items` với `game-encyclopedia.json` (`gameModes.includes('ranked')`), điền `iconUrl` chính xác, và **tự động loại bỏ bất kỳ món nào không tồn tại trong đồ Xếp Hạng thật hoặc thiếu `iconUrl`**.
  - Ánh xạ toàn bộ tham chiếu trong `builds-wrmeta.json` qua `REMOVED_ITEM_REPLACEMENTS` (và lọc trùng) để **0 giáo án nào còn chứa món đã bị xóa**!

### P12.3 — Nội Tại Thật Trên Sân Đấu 3D Cho Các Món Mới (`effects-registry.ts` + `tick-simulator.ts`)
- **`hasBansheeVeil` (`banshee-s-veil`):** Khiên Phép *Vô Hình* chặn kỹ năng đầu tiên đánh trúng (`vfxKind: 'shield_dome'`, `labelVi: 'Dây Chuyền Chữ Thập'`) + kích hoạt hồi máu ngắn khi vỡ khiên.
- **`hasKaenicRookern` (`kaenic-rookern`):** Bắt đầu giao tranh có sẵn lớp Khiên Phép `15%` máu tối đa (`vfxKind: 'shield_dome'`, `labelVi: 'Vòng Sắt Cổ Tự'`).
- **`hasSearingCrown` (`searing-crown`) & `hasSunfireBurn` (`sunfire-aegis` / `hollow-radiance`):** Đốt sát thương phép AoE (`vfxKind: 'aoe_ring'`, kèm `%` máu tối đa cho `Áo Choàng Nhật Thực`).
- Giữ nguyên cờ tương thích ngược `hasCrownShield` & `hasSpiritVisage` trong `effects-registry.ts` để **bảo toàn 100% `21/21` tệp test đã khóa**!

### P12.4 — Lá Chắn Runtime Chống Đề Xuất "Đồ Không Ảnh" (Tương Thích Ngược 100% Fixture Test)
- Tạo helper `filterPlayableItemsWithIcon(items, encyclopediaItems?)`:
  - Nếu danh sách `items` đang ở môi trường dữ liệu thật (`items.some(i => Boolean(i.iconUrl))`), tự động lọc chặt: chỉ giữ các món có `iconUrl` bắt đầu bằng `https://` (và nếu có `encyclopediaItems`, yêu cầu nằm trong kho Ranked!).
  - Nếu đang chạy trên dữ liệu fixture tối giản không gắn URL ảnh (`FIXTURE_ITEMS` của `tests/05`, `tests/07`, `tests/20`), giữ nguyên danh sách đầu vào để không ảnh hưởng bất kỳ test khóa nào.
- Áp dụng đồng bộ tại: `counter-engine/index.ts`, `auto-test-matrix.ts`, `random-engine/index.ts`.

---

## 3. Chiến Lược Kiểm Thử Khóa (`tests/26-live-ranked-items-hygiene.test.ts` ở Bước 7)
- Kiểm chứng:
  1. `100%` trang bị trong `public/data/dictionary.json` đều có `iconUrl` hợp lệ (`https://...`), tồn tại trong `game-encyclopedia.json` ở chế độ `ranked`, và **KHÔNG chứa** 4 món đã bị xóa (`crown-shattered-queen`, `spirit-visage`, `enchant-repulsor`, `blackfire-torch`).
  2. `dictionary.json` đã có đủ 5 món thay thế thật bản 7.0–7.2 (`banshee-s-veil`, `kaenic-rookern`, `hollow-radiance`, `sundered-sky`, `searing-crown`), `0` chữ Trung Quốc.
  3. `public/data/builds-wrmeta.json` có **`0` tham chiếu** tới 4 món đã bị xóa.
  4. `recommendCounterItems`, `runAutoTestMatrix` và `rollRandomBuild` chạy trên dữ liệu thật **không bao giờ** trả về món thiếu `iconUrl` hay đồ đã bị xóa; đồng thời đề xuất đúng `Dây Chuyền Chữ Thập` cho Pháp sư chống sốc/CC và `Vòng Sắt Cổ Tự` cho Đỡ đòn chống phép!
  5. Nội tại thật của `banshee-s-veil` (chặn kỹ năng đầu tiên) và `kaenic-rookern` (khiên phép khởi giao tranh) hoạt động thật trong `runCombatSimulation`.
  6. Bảo toàn **`21/21` tệp test đã khóa trước đó** (`MISMATCH = 0`).
