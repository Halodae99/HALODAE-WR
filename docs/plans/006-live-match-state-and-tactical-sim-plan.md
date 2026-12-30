# PLAN 006 — Kế Hoạch Kỹ Thuật & Kiến Trúc (Bước 3/9 — PLAN)

- **Dựa trên:** [006-live-match-state-and-tactical-sim.md](../specs/006-live-match-state-and-tactical-sim.md) (đã chốt `A1–A5`, 0 điểm chưa rõ) & [constitution.md](../constitution.md).
- **Trạng thái:** **CHỜ TECH LEAD / CHỦ DỰ ÁN DUYỆT (Cổng duyệt 3/5)**. Chưa sửa bất kỳ dòng mã nguồn nào.

---

## 1. Kiến Trúc Tổng Thể (0% AI · Tách Module Chuẩn Luật 5)

Không phá vỡ các module đang chạy (`draft-engine`, `counter-engine`, `static-scorer`, `scanner-engine`), mà mở rộng sạch bằng 1 động cơ mới chuyên biệt **`src/core/combat-sim/`** và nâng cấp nhẹ 3 điểm giao diện:

```text
src/core/
├── types/tactics.ts                   # Kiểu dữ liệu Hiện trạng + Combat Sim + Auto-Test Matrix
├── tactics-engine/
│   └── live-state-parser.ts           # Đọc thời gian/giai đoạn/KDA/vàng/cấp + 2A tự nhận hướng đánh địch
├── combat-sim/                        # ★ MỚI: Động cơ Giả lập giao tranh thực thụ kiểu Bot TFT (0% AI)
│   ├── stat-builder.ts                # Dựng Stat Sheet thực (Cấp 1–15 + Đồ + Ngọc + Phép + Wiki baseStats)
│   ├── effects-registry.ts            # Kho hiệu ứng tĩnh: Đồ (GW, Phá khiên, ĐHC, GA, Sterak, Liandry, Gai...) + Ngọc + Phép
│   ├── tick-simulator.ts              # Vòng lặp mô phỏng tĩnh 0.25s/tick (tối đa 25s) cho cả 1v1 và 5v5
│   ├── auto-test-matrix.ts            # Chạy quét tự động kịch bản × đồ đề xuất → Bảng xếp hạng kết quả tĩnh Trước vs Sau
│   └── index.ts                       # Cổng xuất chuẩn
└── scanner-engine/
    ├── rune-spell-matcher.ts          # Khớp dấu vân tay 13 Ngọc Siêu Cấp & 9 Phép Bổ Trợ (chống Sương Mù / đen trắng)
    └── scoreboard-ocr.ts              # Đọc đồng hồ + 10 Cấp/KDA/Vàng + 10 Ngọc + 20 Phép trong 1 lần quét

src/shared/
├── Layout.tsx                         # Nút 'Góp ý' cố định cạnh 'Đồng bộ' trên MỌI trang + gắn Modal Góp Ý toàn cục
└── DataContext.tsx                    # Thêm trạng thái mở/đóng Modal Góp Ý dùng chung toàn app

src/features/match-assistant/
├── PostMatchFeedbackBox.tsx           # Modal Góp Ý nổi giữa màn hình (Esc, bấm nền đóng, auto thiết bị)
├── ScreenshotScannerPanel.tsx         # Hiển thị sạch Cấp/KDA/Vàng/Ngọc/Phép/Đồ đã quét (KHÔNG form sửa tay số)
├── TacticalSimulatorPanel.tsx         # UI Giả lập Bot TFT: Thanh Hiện Trạng + Bảng Sát Thương 3 màu + Log Hiệu Ứng + Quét Tự Động
└── MatchAssistantPage.tsx             # Mục 2A tự nhận thông minh + nút nổi Góp ý + nối TacticalSimulatorPanel
```

---

## 2. Thiết Kế Kỹ Thuật Chi Tiết Từng Khối

### P6.1 — Bảng Chỉ Số Chiến Đấu Thực (`stat-builder.ts`)
- **Không cần tải thêm dữ liệu ngoài:** Tận dụng 100% 3 kho dữ liệu đã có sẵn trên máy:
  1. `mechanics-wiki.json`: Lấy `baseStats` (`hp, ad, armor, mr, moveSpeed`) và danh sách 5 kỹ năng `abilities` (`cooldownText`, `scalings`) của từng tướng. Nếu 1 tướng thiếu `baseStats`, dùng bộ gốc chuẩn theo vai trò (`marksman / mage / assassin / fighter / tank / support`).
  2. **Nội suy tăng trưởng chuẩn Tốc Chiến từ Cấp `1` đến `15`:**
     - Công thức tuyến tính chuẩn theo hệ vai trò:
       - Máu/cấp: `+85` (Pháp sư/Xạ thủ) đến `+115` (Đỡ đòn/Đấu sĩ).
       - SMCK/cấp: `+3.0` đến `+4.5`; Giáp/cấp: `+3.8` đến `+5.0`; Kháng phép/cấp: `+1.2` đến `+2.0`; Tốc đánh/cấp: `+2%` đến `+3.5%`.
  3. **Trích xuất chỉ số trang bị thực tế (`parseItemStatsFromSummary`):**
     - Đọc trực tiếp từ chuỗi tiếng Việt chuẩn hóa trong `game-encyclopedia.json` (`item.statsSummaryVi`, kết hợp `dictionary.json`): bắt chính xác `+Máu`, `+SMCK`, `+SMPT`, `+Giáp`, `+Kháng phép`, `+% Tốc đánh`, `+% Chí mạng`, `+Điểm hồi kỹ năng`, `+% Hút máu / Hút máu toàn phần`, `+Xuyên giáp / % Xuyên giáp`, `+Xuyên kháng phép / % Xuyên KP`.
     - Nếu người chơi có **Vàng dư lớn hơn tổng giá đồ đã đọc** (VD: đồ bị mờ 1 ô hoặc đang cầm vàng chưa về mua): chỉ cộng **chỉ số thực từ đồ đang cầm**, KHÔNG bịa chỉ số từ vàng chưa tiêu (để đúng với bản chất game thật — cầm 2000 vàng trong túi chưa mua đồ thì đánh nhau không mạnh hơn!).

### P6.2 — Kho Hiệu Ứng Chiến Đấu Tĩnh (`effects-registry.ts`)
Mỗi hiệu ứng được mã hóa thành luật tĩnh có mốc kích hoạt và số liệu minh bạch:
- **Hiệu ứng Trang bị đang cầm:**
  - *Vết Thương Sâu* (`mortal-reminder`, `morellonomicon`, `thornmail`, `chempunk-chainsword`, `executioners-calling`, `oblivion-orb`, `bramble-vest`): gắn cờ `grievousWounds (4s)` làm giảm **40%** mọi hồi máu của mục tiêu.
  - *Phá Lá Chắn* (`serpents-fang`, `oceanids-trident`): giảm **45%** lá chắn mục tiêu nhận được (35% nếu tay dài).
  - *Bảo Hiểm Ma Pháp* (`immortal-shieldbow`, `steraks-gage`, `maw-of-malmortius`): khi máu tụt xuống `< 35%`, tự bật lá chắn hấp thụ sát thương (1 lần/giao tranh) + ghi vào Nhật ký hiệu ứng.
  - *Đồng Hồ Cát* (`enchant-stasis` / `zhonyas`): khi máu tụt `< 30%`, bất tử & không bị chọn trong `2.5s` (tránh dồn sát thương chủ lực địch, đồng đội vẫn đánh tiếp).
  - *Giáp Thiên Thần* (`guardian-angel`): khi máu về `0` lần đầu, bất tử `3.0s` rồi hồi sinh với `50%` Máu gốc.
  - *Đốt % Máu* (`liandrys-torment`: `1.5%` máu tối đa ST Phép/giây trong `3s`; `blade-of-the-ruined-king`: `+6%` máu hiện tại ST Vật lý mỗi đòn đánh).
  - *Phản sát thương & Chống chí mạng* (`thornmail`: phản ST Phép khi trúng đòn đánh tay + gắn Vết Thương Sâu; `randuins-omen`: giảm `15%` ST chí mạng nhận vào).
  - *Đẩy lẻ 1v1* (`hullbreaker`): khi giao tranh ở chế độ **1v1**, cộng `+25` Giáp & `+20` Kháng phép.
- **Hiệu ứng Ngọc Siêu Cấp:**
  - `conqueror`: cộng dồn tối đa 6 tầng (mỗi đòn/chiêu +SMCK/SMPT thích ứng; đủ 6 tầng mở **+8% Hút máu toàn phần**).
  - `electrocute`: sau mỗi 3 đòn/chiêu trúng cùng mục tiêu → nổ **Sát thương thích ứng** (`40 + 14*Cấp + 40% SMCK cộng thêm + 25% SMPT`), hồi `15s`.
  - `lethal-tempo`: mỗi đòn đánh tay cộng `+9%` tốc đánh (tối đa 6 tầng).
  - `grasp`: mỗi `4s` giao tranh gây thêm `3%` Máu tối đa ST Phép & hồi `2%` Máu tối đa.
  - `first-strike`: `3s` đầu khi chủ động đánh trước gây thêm `+7%` **Sát thương Chuẩn**.
  - `glacial-augment`: khi trúng kỹ năng/CC tạo vùng băng giảm `15%` sát thương mục tiêu gây ra trong `3s`.
  - `aery`, `arcane-comet`, `dark-harvest`, `fleet-footwork`, `guardian`, `empowerment`, `phase-rush`: mỗi viên có công thức tĩnh rõ ràng.
- **Hiệu ứng Phép Bổ Trợ:**
  - `ignite`: bật ở `1.0s` (hoặc khi mục tiêu `< 65%` máu) → gây `60 + 25*Cấp` **Sát thương Chuẩn** trong `5s` + gắn **Vết Thương Sâu (-40% hồi máu)**.
  - `exhaust`: bật khi kẻ địch gây sát thương lớn nhất bắt đầu xả chiêu → giảm **40% sát thương** địch gây ra trong `2.5s`.
  - `barrier`: bật khi máu tụt `< 55%` → tạo khiên `100 + 25*Cấp` trong `2s`.
  - `heal`: bật khi bản thân hoặc đồng minh tụt `< 45%` máu → hồi `80 + 20*Cấp` máu cho tối đa 2 tướng (chịu giảm bởi Vết Thương Sâu).
  - `ghost`: giảm `12%` hiệu quả đánh tay của tướng cận chiến đuổi theo (mô phỏng thả diều).

### P6.3 — Vòng Lặp Mô Phỏng Tĩnh Theo Từng Nhịp (`tick-simulator.ts`)
- **Bước thời gian:** `dt = 0.25s`, tối đa `100` nhịp (`25.0 giây`). **100% xác định (Deterministic — không dùng `Math.random()`):** chí mạng tính theo hệ số kỳ vọng nhân đều hoặc chu kỳ xác định để chạy 10 lần luôn ra đúng 1 kết quả y hệt.
- **Chu trình mỗi nhịp `t`:**
  1. Xử lý hết hạn / tác dụng theo giây của trạng thái (`CC`, `Stasis`, `GA hồi sinh`, `Thiêu Đốt`, `Liandry`, `Kiệt Sức`, `Vết Thương Sâu`, `Khiên`).
  2. Tướng còn sống và không bị `CC`/`Stasis` chọn mục tiêu theo **Chế độ chiến thuật**:
     - `standard_front_to_back` (Đánh chuẩn tuyến trước → tuyến sau)
     - `focus_enemy_carry` (Ưu tiên dồn Chủ lực sát thương/xanh nhất bên địch)
     - `backline_dive` (Sát thủ/Đấu sĩ cơ động bỏ qua tuyến đầu lao thẳng tuyến sau địch; có độ trễ tiếp cận `0.75s`)
     - `pick_5v4` (Đội ta phục kích hạ trước 1 mục tiêu mỏng / ít giáp nhất hoặc đánh sớm `1.25s` trước khi địch kịp phản ứng)
     - `enemy_engage_first` (Địch mở giao tranh trước, gây CC diện rộng & đánh trước `1.0s` — giúp kiểm thử khả năng sống sót khi bị úp sọt!)
  3. **Thực hiện Đòn đánh tay (`attackTimer <= 0`):** Tính ST Vật lý cơ bản × hệ số Chí mạng × Giảm giáp (`100 / (100 + armorEff)`) + hiệu ứng on-hit (`Gươm Vô Danh`, `Giáp Gai` phản dame, `Chinh Phục`, `Nhịp Độ`, `Hút máu`).
  4. **Thực hiện Bộ kỹ năng (`comboTimer`, `ultTimer`):**
     - Suy luận từ vai trò + `mechanics-wiki.json` (`abilities` cooldowns & damageType): tung chiêu cơ bản mỗi `3.5s–5.5s` (giảm theo Điểm hồi kỹ năng) và chiêu cuối 1 lần ở nhịp mở đầu/giữa (`t ≈ 1.0s–2.0s`), kèm hiệu ứng **CC cứng** (nếu `tags.hasHardCC`), **Hồi máu/Lá chắn** (nếu `tags.hasHealOrShield` hoặc Hỗ trợ bơm máu).
  5. **Ghi số liệu & Nhật ký hiệu ứng:** Cộng dồn chính xác `physicalDamage`, `magicDamage`, `trueDamage`, `damageMitigated` (tổng ST trước giáp/KP trừ ST thực nhận), `healingDone`, `shieldingDone`, và lưu tối đa `24` mốc sự kiện tiêu biểu nhất vào `events[]`.
- **Kết thúc sớm:** Dừng ngay khi toàn bộ 1 bên bị hạ gục (và không còn `GA` hồi sinh) → ghi nhận `durationSec`, `winner`, `remainingHpPct` của từng tướng.

### P6.4 — Bộ Chạy Quét Tự Động (`auto-test-matrix.ts` — Kết Quả Tĩnh Hỗ Trợ Người Chơi)
- **Đầu vào:** Hiện trạng thực (`liveState`), chế độ (`1v1` hoặc `5v5`), và tướng trọng tâm của bạn (`focusAllySlot`).
- **Quy trình Quét 1 chạm (< 25ms, 0% AI):**
  1. Chạy **Kịch bản Gốc (`Baseline`)**: đúng đội hình & đồ đang cầm ở thế đánh chuẩn (`standard_front_to_back`).
  2. Chạy toàn bộ **Kịch bản Chiến Thuật** (`4–5` kịch bản khác nhau cho 5v5; `3` kịch bản cho 1v1: *Đánh trực diện / Đánh sau khi địch hụt chiêu chủ lực / Kéo dài câu Kiệt Sức*).
  3. Lấy **Top 5–6 món đồ tiềm năng nhất** cho tướng bạn cầm (từ `counter-engine` + đồ cốt lõi phù hợp hệ sát thương chưa có trong 6 ô đồ) → chạy thử **lắp thêm từng món đồ** vào đúng tướng của bạn rồi mô phỏng lại!
  4. **Chấm điểm & Xếp hạng Tĩnh (`ScenarioRankingEntry[]`):**
     - So sánh từng phương án với **Kịch bản Gốc**:
       - Có đổi từ **Thua → Thắng** hay không (`+1000` điểm ưu tiên tuyệt đối).
       - Số tướng sống sót chênh lệch (`allySurvivors - enemySurvivors`).
       - Tổng `%` Máu còn lại của Đội Ta trừ Đội Địch.
       - Chênh lệch sát thương gây ra (`deltaDamageDealt`) và sát thương giảm bớt (`deltaDamageTaken`).
     - Trả về **Top phương án tốt nhất** kèm giải thích tiếng Việt 1 câu rõ ràng (VD: *"Lắp thêm Giáp Thiên Nhiên + Đánh khóa Syndra: đổi từ THUA (6.5s) → THẮNG (còn 3 người sống, giảm 1.120 ST phép nhận vào)"*) và **lưu trọn kết quả mô phỏng (`simulation`)** để bấm vào là xem ngay Bảng Sát Thương 3 màu & Nhật ký hiệu ứng của phương án đó!

### P6.5 — Nâng Cấp Giao Diện Sạch Chuẩn `A1`, `A2`, `A3`, `A4`
1. **Modal Góp Ý Toàn Cục (`Layout.tsx` + `DataContext.tsx` + `PostMatchFeedbackBox.tsx`):**
   - Chuyển `feedbackModalOpen` + `openFeedbackModal(ctx?)` vào `DataContext.tsx`.
   - Thêm nút **Góp ý** nhỏ gọn cạnh nút **Đồng bộ** trên Header của `Layout.tsx` (hoạt động trên cả 5 trang: Vào Trận, Meta, Tướng, Bách Khoa, Random) + giữ nút nổi góc dưới phải trên trang **Vào Trận**.
   - Render duy nhất 1 `<PostMatchFeedbackBox />` dạng Modal nổi giữa màn hình ngay trong `Layout.tsx`.
2. **Mục `2A` Tự Nhận (`MatchAssistantPage.tsx`):**
   - Giữ logic thông minh đã thiết kế: chưa có địch → nhắc bấm tay; có tướng/đồ/ngọc/KDA địch → tự bật kèm lý do, vẫn cho chạm thêm/bỏ thủ công.
3. **Thanh Hiện Trạng Sạch (Bỏ Form Sửa Tay — Đúng `A3`):**
   - Gỡ bỏ hoàn toàn nút `Xem & chỉnh Cấp / KDA / Vàng / Ngọc` và toàn bộ ô `<input type="number">` chỉnh số khỏi `TacticalSimulatorPanel.tsx`.
   - Giữ 4 ô tóm tắt sắc nét: **Thời gian (`07:43`) · Giai đoạn (`Đầu / Giữa / Cuối`) · Tỉ số mạng · Chênh lệch vàng**, cộng thanh hiển thị sạch của 10 tướng (ảnh, cấp, KDA, vàng, ngọc, 2 phép, đồ) ngay trên khung đọc ảnh.
4. **Khu Vực Giả Lập Bot TFT (`TacticalSimulatorPanel.tsx`):**
   - **Tab Solo 1 vs 1** & **Tab Giao Tranh 5 vs 5**.
   - Thanh kết quả lớn: **Bên Thắng + Thời lượng (`X.Xs`) + Thanh Máu & Khiên còn lại của từng tướng**.
   - **Bảng Sát Thương Gây Ra chuẩn TFT** (thanh ngang 3 màu: Cam = Vật lý, Xanh dương = Phép, Trắng = Chuẩn + cột Chống chịu & Hồi máu/Khiên).
   - **Nhật ký Hiệu Ứng Kích Hoạt** (mốc giây + nhãn màu theo loại: Đỏ = Sốc/Đốt, Tím = CC, Vàng = Khiên/Bất tử/Hồi sinh, Xanh = Hồi máu).
   - **Nút "Chạy Quét Tự Động (Tìm Chiến Thuật & Đồ Tối Ưu)"** nổi bật → xổ ra Bảng Xếp Hạng Kết Quả Tĩnh (Trước vs Sau), bấm chọn bất kỳ dòng nào để xem ngay bảng sát thương & hiệu ứng chi tiết của kịch bản đó!

### P6.6 — Ô Trang Bị Lớn & Tooltip Mảnh Đồ Nhỏ (`EquippedItemTile.tsx`)
- Tạo component dùng chung `src/features/match-assistant/EquippedItemTile.tsx` gắn vào `ScreenshotScannerPanel.tsx`:
  - Khung dọc rộng ~`72px–80px`: trên là ảnh món đồ `48×48px` (`h-12 w-12 rounded-xl`), góc trên phải có nút `×` nhỏ gọn, dưới là tên tiếng Việt (`text-[11px] font-semibold text-center leading-tight line-clamp-2`).
  - Tra thẳng món đồ trong `encyclopedia.items` (193 món đầy đủ `buildFromIds`, `buildsIntoIds`, `combineCost`, `statsSummaryVi`, `passivesVi`).
  - Khi **di chuột (hover PC)** hoặc **chạm (tap iPad)** vào ô đồ → hiện Popover nổi (`z-40`, tự đổi hướng trái/phải cho cột Đội Ta vs Đội Địch để không tràn mép):
    - Tiêu đề món đồ + giá vàng + chỉ số.
    - Hàng **Mảnh đồ nhỏ ghép thành** (hiển thị icon `28×28px` + tên + giá từng mảnh + `+ tiền ghép`).
    - Nếu là mảnh nhỏ (chưa có `buildFromIds`), hiển thị tối đa 6 món lớn trong `buildsIntoIds` (*"Ghép lên thành:"*).

### P6.7 — Sửa Triệt Để OCR KDA 10/10, Cấp Độ 10/10 & Vân Tay Trừng Phạt Nâng Cấp (Màu Xanh)
- **Nguyên nhân thực tế phát hiện qua ảnh bạn gửi:**
  1. KDA bị đọc thiếu 8/10 do ghép chung Level + KDA + Vàng trên 1 hàng mỏng và ngưỡng nhị phân cố định `thresh = 165` làm mờ dấu `/` mỏng trên nền tối.
  2. Aatrox sót `Cấp 9` do hàng cuối cùng lệch dọc ~2px khỏi khung cắt hẹp.
  3. **Trừng Phạt nâng cấp (Chilling Smite màu xanh)** của tướng đi rừng khác hẳn màu vàng của Trừng Phạt đầu game nên bị khớp nhầm sang Tốc Hành/Thanh Tẩy.
- **Giải pháp kỹ thuật (0% AI):**
  1. Tách KDA sang hàng riêng hoặc phóng to `3×` kèm ngưỡng nhị phân thích ứng theo độ sáng cục bộ của từng ô KDA + mở rộng biên dọc khung Cấp độ thêm ±3px → kiểm chứng trực tiếp đạt **10/10 KDA & 10/10 Cấp độ** trên ảnh iPad thật `media_1798565243183_afea8d50.jpg`.
  2. Bổ sung thêm dấu vân tay **Trừng Phạt nâng cấp màu xanh** (`id: 'smite'`, tên `Trừng Phạt`) vào `scripts/sync/normalizer/rune-spell-fingerprint-builder.ts` và tái sinh `public/data/rune-spell-fingerprints.json`.

---

## 3. Chiến Lược Kiểm Thử & Khóa Test (Cho Bước 7)
- **Bảo toàn tuyệt đối 14 tệp test đã khóa từ Đợt 1–5** (0 sửa đổi).
- Ở **Bước 7 (`TEST`)**, sẽ trình bạn duyệt & khóa bộ test đầy đủ cho Spec 006 (kiểm chứng cả `live-state-parser`, `2A tự nhận`, `stat-builder`, `effects-registry` — chứng minh *Vết Thương Sâu* thực sự giảm hồi máu, *Đồng Hồ Cát / Giáp Thiên Thần* thực sự hoạt động, *Kiệt Sức* giảm 40% sát thương, `tick-simulator` xuất đủ ST Vật lý/Phép/Chuẩn + tính nhất quán 100% deterministic, và `auto-test-matrix` trả ra xếp hạng tĩnh hợp lệ).

---

> **Cổng duyệt 3/5 (`PLAN`):** Bạn xem phương án kỹ thuật trên có điểm nào cần thêm/bớt hoặc điều chỉnh công thức/giao diện không? Nếu đã ổn, bạn gõ **"duyệt"** để tôi chuyển sang **Bước 4 (`CHECKLIST` — rà soát toàn bộ trường hợp biên)**.
