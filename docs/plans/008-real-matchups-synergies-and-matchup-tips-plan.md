# PLAN 008 — Kế Hoạch Kỹ Thuật Đồng Bộ Toàn Bộ Kèo Thật, Đồng Minh & Mẹo Khắc Chế Từng Kèo (Bước 3/9 — PLAN)

- **Dựa trên:** [008-real-matchups-synergies-and-matchup-tips.md](../specs/008-real-matchups-synergies-and-matchup-tips.md) (đã chốt `A1–A5`, 0 điểm chưa rõ) & [constitution.md](../constitution.md).
- **Trạng thái:** **ĐÃ DUYỆT (Cổng duyệt 3/5 PASSED)** → Đang sang **Bước 4/9 (`CHECKLIST`)**. Chưa sửa bất kỳ dòng mã nguồn nào.

---

## 1. Kiến Trúc Tách Module Chuẩn Luật 5 (0% AI · Không Phá 17 Tệp Test Đã Khóa)

Để dữ liệu kèo đấu giàu, sạch và không làm phình `builds-wrmeta.json` hay phá chữ ký cũ của 17 tệp test đã khóa, tách riêng **kho kèo đấu toàn diện `public/data/matchups.json`** và **động cơ `src/core/matchup-engine/`**:

```text
scripts/sync/
├── adapters/
│   ├── wrchina-counter-adapter.ts     # ★ MỚI: kéo wrchina.gg/api/counter/<cnId> cho đủ 144/144 tướng (đủ 4 bậc rank × mọi đường, 0 cắt 12 kèo!)
│   └── wrmeta-adapter.ts              # ★ Nâng cấp: sửa alias vukong & nunuampwillump (144/144), gom TOÀN BỘ minor + even + synergies (bỏ .slice(0,6)!)
├── normalizer/
│   └── matchups-builder.ts            # ★ MỚI: hợp nhất WRChina (% thắng thật + đảo chiều) + WR-Meta (toàn bộ minor/even/synergies + đảo chiều) + Riot vi_VN allyTips/enemyTips → public/data/matchups.json
└── cli.ts                             # Gắn wrchina-counter-adapter + matchups-builder vào đường ống đồng bộ hằng ngày

src/
├── core/
│   ├── types/matchups.ts              # ★ MỚI: MatchupEntry, SynergyEntry, ChampionMatchupIntel, MatchupsData, MatchupTacticalBrief, SynergyTacticalBrief
│   ├── matchup-engine/
│   │   └── index.ts                   # ★ MỚI: buildMatchupTacticalBrief(A vs B) & buildSynergyTacticalBrief(A + B) (0% AI, chạy cho đủ 144×143 cặp!)
│   ├── draft-engine/index.ts          # ★ Nâng cấp (tương thích ngược): nhận optional matchups?: MatchupsData để chấm điểm theo winRate% thật & synergy thật
│   └── static-scorer/index.ts         # ★ Nâng cấp (tương thích ngược): nhận optional matchups?: MatchupsData để chấm trục Khắc Chế chuẩn theo winRate% thật
├── shared/
│   └── DataContext.tsx                # Tải thêm public/data/matchups.json (cache: 'no-store')
└── features/
    ├── champion-guide/
    │   ├── ChampionMatchupsPanel.tsx  # ★ MỚI: Khối Kèo Khắc Chế & Đồng Minh đặt ngay Tầng 1 (4 tab + hiển thị TẤT CẢ kèo thật + tìm bất kỳ 143 tướng + thẻ 4 mục A vs B)
    │   └── ChampionDetailPage.tsx     # Gắn ChampionMatchupsPanel ngay trong Tầng 1 (Cẩm nang 30 giây)
    └── match-assistant/
        └── MatchAssistantPage.tsx     # Truyền matchups vào recommendDraftPicks & evaluateStaticMatchScorecard
```

---

## 2. Thiết Kế Kỹ Thuật Chi Tiết

### P8.1 — Kéo Toàn Bộ Kèo Thật Từ `wrchina.gg/api/counter/<cnId>` (`wrchina-counter-adapter.ts`)
- Quét toàn bộ **144/144 tướng** (`CONCURRENCY = 8`, retry 1 lần, tổng thời gian ~4–6 giây!).
- Với mỗi tướng `A`, duyệt **TOÀN BỘ 4 bậc rank (`1=Kim Cương+`, `2=Cao Thủ+`, `3=Thách Đấu+`, `4=Đỉnh Phong`) × TOÀN BỘ các đường (`pos`)** trong `blocks` — **TUYỆT ĐỐI KHÔNG CHỈ LẤY 12 KÈO ĐẦU**:
  - Ghi nhận mọi đối thủ `B` cùng `enemyWinRate` (`win`), `pickRate` (`pick`), `lane` và bậc rank ghi nhận. Nếu `B` xuất hiện ở nhiều bậc rank của `A`, ưu tiên số liệu bậc `1 (Kim Cương+)` (mẫu trận lớn nhất, ổn định nhất), và vẫn giữ nguyên mọi đối thủ chỉ xuất hiện ở bậc `2/3/4`!
- **Đảo chiều đối xứng toàn cục trên đủ 144 tướng:**
  - Nếu `A` có `B` là counter với `B` thắng `win = 54.7%` →
    - `A.weakAgainst` nhận `B` với `winRate = 45.3%` (`100 - 54.7`), `pickRate`, `source: 'wrchina'`.
    - `B.strongAgainst` tự động nhận `A` với `winRate = 54.7%`, `pickRate`, `source: 'wrchina'`.
  - Nếu cả 2 trang `A` và `B` cùng ghi chéo nhau, chuẩn hóa lấy chênh lệch nhất quán (`winRate > 50.5%` → `strongAgainst`, `winRate < 49.5%` → `weakAgainst`, `49.5–50.5%` → `evenMatchups`) — **không bao giờ xung đột 1 cặp vừa mạnh vừa yếu**!

### P8.2 — Sửa Đủ 144/144 URL `wr-meta.com` & Bỏ Giới Hạn `.slice(0, 6)` (`wrmeta-adapter.ts`)
- Thêm alias đã kiểm chứng trực tiếp trên trang chủ `wr-meta.com`:
  - `vukong → monkeyking` (`https://wr-meta.com/50-vukong.html`)
  - `nunuampwillump → nunu` (`https://wr-meta.com/314-nunu-amp-willump.html`)
- Trích xuất **TOÀN BỘ 100%** thẻ tướng trong:
  - `section[data-wrm2-matchups-type="threats"] [data-wrm2-matchups-panel="minor"]` → toàn bộ `strongAgainst` (KHÔNG giới hạn 6!)
  - `section[data-wrm2-matchups-type="threats"] [data-wrm2-matchups-panel="even"]` → toàn bộ `evenAgainst` (KHÔNG giới hạn!)
  - `section[data-wrm2-matchups-type="threats"] [data-wrm2-matchups-panel="major"], [data-wrm2-matchups-panel="extreme"]` → toàn bộ `weakAgainst`
  - `section[data-wrm2-matchups-type="synergies"]` (`ideal`, `strong`, `ok`, `low`) → giữ rõ **bậc hợp rơ** (`ideal` > `strong` > `ok` > `low`), **KHÔNG giới hạn 5!**
- Đảo chiều đối xứng toàn bộ `synergies` trên cả 144 tướng (nếu `Ahri` hợp rơ với `Nidalee`, tự động ghi `Ahri` vào danh sách đồng minh hợp rơ của `Nidalee`!).

### P8.3 — Hợp Nhất `public/data/matchups.json` (`matchups-builder.ts`)
- Mỗi tướng trong `matchups.json` chứa:
  - `strongAgainst: MatchupEntry[]` — **TẤT CẢ** kèo khắc chế mạnh (sắp xếp từ `winRate%` cao nhất xuống, ghép cả `wrchina` lẫn `wrmeta`, ghi rõ `sources: ('wrchina'|'wrmeta')[]`).
  - `weakAgainst: MatchupEntry[]` — **TẤT CẢ** kèo bị khắc chế (sắp xếp từ khó nhất / `winRate%` thấp nhất trước).
  - `evenMatchups: MatchupEntry[]` — **TẤT CẢ** kèo kỹ năng cân bằng (`49.5–50.5%` từ `wrchina` + toàn bộ `even` từ `wr-meta.com`).
  - `synergies: SynergyEntry[]` — **TẤT CẢ** đồng minh hợp rơ thật từ `wr-meta.com` + đảo chiều 144 tướng; chỉ bổ sung thêm 3 đồng minh tương thích kỹ năng thật (gắn rõ `source: 'kit_synergy'`) cho những tướng mới ra nếu sau đảo chiều vẫn `< 3` đồng minh (`A4` → đảm bảo **144/144 tướng không bao giờ bị trống**!).
  - `allyTipsVi: string[]` & `enemyTipsVi: string[]` — lưu trọn gói tiếng Việt thật từ **Riot Data Dragon `vi_VN`** (+ gói **Norra**), phục vụ tra cứu tức thì trên trình duyệt cho mọi cặp `A vs B`!

### P8.4 — Động Cơ Mẹo Chơi & Cách Khắc Chế Từng Kèo (`src/core/matchup-engine/index.ts`)
- `buildMatchupTacticalBrief({ champA, champB, matchups, quickGuides, builds, items, champions })`:
  1. Tìm kèo thật `A vs B` trong `strongAgainst / evenMatchups / weakAgainst` → trả `winRate` thật (`VD: 45.3%`), `pickRate` thật, `stance` (`favorable | even | unfavorable | custom`), `sources`.
  2. **`counterTipsAgainstEnemyVi` (Cách khắc chế đích danh `B`):** Lấy trực tiếp `matchups.champions[B.id].enemyTipsVi` (mẹo khắc chế thật của Riot viết riêng cho `B`).
  3. **`allyTipsVi` (Mẹo vận hành `A`):** Lấy trực tiếp `matchups.champions[A.id].allyTipsVi` kết hợp nhận diện tự động **kỹ năng nguy hiểm nhất của `B`** (chiêu có nhãn `Khống chế` / `Hồi phục` / `Chiêu cuối` thật trong `quickGuides[B.id].skills`) và **kỹ năng đáp trả tốt nhất của `A`** (chiêu `Cơ động` / `Phòng thủ` / `Khống chế` thật trong `quickGuides[A.id].skills`)!
  4. **`recommendedCounterItems` (1–2 món đồ counter sớm riêng cho kèo `A vs B`):** Gọi `inferEnemyPlaystyleDirections` trên `[B.id]` + `builds[B.id].coreItemIds` → gọi `recommendInGameCounters` cho đúng chất tướng `A` → trả 1–2 món đồ + lý do rõ ràng!
- `buildSynergyTacticalBrief({ champA, champB, matchups, quickGuides })`:
  - Ghép đúng kỹ năng mở/khống chế/bảo kê/sát thương thật của `A` và `B` thành chuỗi phối hợp combo cụ thể + ghi rõ bậc hợp rơ từ `wr-meta.com`.

### P8.5 — Giao Diện `ChampionMatchupsPanel.tsx` Ngay Tầng 1 (`A1`, `A2`, `A5`)
- Đặt ngay trong **Tầng 1 (Cẩm nang 30 giây)** của `ChampionDetailPage.tsx` (bên dưới Kỹ năng & Combo):
  - **4 tab có bộ đếm toàn bộ kèo thật:** `Khắc chế mạnh (N)` · `Bị khắc chế (N)` · `Kèo kỹ năng 50-50 (N)` · `Đồng minh hợp rơ (N)`.
  - **Không cắt ẩn 6/12 kèo:** Hiển thị **TẤT CẢ** kèo thật trong tab đang chọn (dạng lưới chip gọn có ảnh tướng + tên + `%` thắng thật màu xanh/đỏ, có thể lọc gõ tên ngay trên thanh tìm kèo).
  - **Ô chọn "Xem kèo với BẤT KỲ tướng nào (143 tướng)":** Cho phép gõ/chọn bất kỳ tướng nào kể cả tướng trái đường không có trong bảng rank để mở ngay 4 mục phân tích kèo `A vs B`!
  - **Khung Chi Tiết Kèo Đang Chọn (đủ 4 mục theo `A2`):** Hiện ngay bên dưới khi chạm bất kỳ tướng nào (mặc định mở sẵn kèo khắc chế số #1 để nhìn phát thấy ngay giá trị!).

### P8.6 — Nối Vào `draft-engine` & `static-scorer` (`A3`)
- Thêm tham số tùy chọn `matchups?: MatchupsData` (mặc định `undefined` để **100% tương thích ngược với 17 tệp test đã khóa**!):
  - Trong `draft-engine`: khi có `matchups`, tính điểm khắc chế tỉ lệ trực tiếp theo `winRate%` thật (`(winRate - 50) * 3.2`) + cộng điểm đồng minh hợp rơ thật từ `synergies` (`ideal +10`, `strong +8`, `ok +5`), hiện rõ `%` thật trong `reasonsVi`.
  - Trong `static-scorer`: trục *Khắc Chế Kèo Đối Đầu* cộng/trừ chính xác theo độ lệch `winRate%` thật của từng cặp tướng 2 đội!

---

## 3. Chiến Lược Kiểm Thử & Khóa Test (Cho Bước 7)
- **Bảo toàn tuyệt đối 17 tệp test đã khóa từ Đợt 1–7** (`0` sửa đổi).
- Ở **Bước 7 (`TEST`)**, sẽ viết & trình bạn duyệt khóa **`tests/22-real-matchups-and-synergies.test.ts`** kiểm chứng:
  1. `matchups.json` đủ **144/144 tướng**, 0 chữ Trung Quốc, **không bị cắt cứng ở 6 hay 12 kèo** (chứng minh có các tướng phổ biến như Ahri / Yasuo / Lee Sin sở hữu `> 15` tổng kèo thật!), 100% không tự khắc chế & không xung đột `strong ↔ weak`.
  2. **144/144 tướng** đều có `synergies.length >= 3`, `allyTipsVi.length >= 1` & `enemyTipsVi.length >= 1` (gồm cả `monkeyking`, `nunu`, `norra`, `mel`, `yunara`).
  3. `buildMatchupTacticalBrief` trả đủ **4 mục thật** cho cả kèo có `%` WRChina lẫn kèo bất kỳ trong 143 tướng (`counterTipsAgainstEnemyVi` lấy đúng `enemyTipsVi` của đối thủ, gọi đúng tên chiêu thật, có món đồ counter phù hợp).
  4. `buildSynergyTacticalBrief` trả đúng tên kỹ năng phối hợp thật của cả 2 đồng minh.
  5. `draft-engine` ưu tiên tướng có `winRate%` kèo thật cao hơn & đồng minh hợp rơ thật từ `matchups.json`!

---

> **Cổng duyệt 3/5 (`PLAN 008`):** Mời bạn xem kế hoạch kỹ thuật trên. Nếu đã ổn, nhắn **"duyệt"** để tôi chuyển sang **Bước 4/9 (`CHECKLIST` — rà soát trường hợp biên)** (chưa sửa mã nguồn trước Cổng duyệt 5/5).
