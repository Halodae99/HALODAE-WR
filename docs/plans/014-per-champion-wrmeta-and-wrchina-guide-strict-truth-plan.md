# PLAN 014 — Kế Hoạch Thiết Kế Kỹ Thuật: Chia Nhỏ Từng Tướng 100% Dữ Liệu Thật Từ `wr-meta.com` + Hướng Dẫn `wrchina.gg/vi/guida/` (Bước 3/9 — Cổng duyệt 3/5)

- **Dựa trên:** [Spec 014](../specs/014-per-champion-wrmeta-and-wrchina-guide-strict-truth.md) (Đã duyệt Cổng 1–2/5 với **`Q1 = A`**, **`Q2 = A`**, **`Q3 = A`**).
- **Phạm vi chốt:**
  - **`Q1 = A`:** Ẩn hẳn 3 khối cũ từ WRChina (Bảng rank CN, Top 30 CN, Kèo/Đồng minh WRChina) trên trang chi tiết tướng `/#/tuong/:id`. Trang tướng chỉ hiển thị **100% dữ liệu từ `wr-meta.com` + phần Hướng dẫn chơi từ `wrchina.gg/vi/guida/<slug>/`**.
  - **`Q2 = A`:** Tên trang bị, ngọc, phép bổ trợ, tên chiêu, tên chỉ số & dòng đổi chỉ số bản vá được Việt hóa chuẩn theo từ điển Tốc Chiến + giữ **100% số liệu gốc từ `wr-meta.com`**; mô tả 5 chiêu dùng văn bản chính thức `vi_VN` của Riot kết hợp bảng số liệu 4 cấp Tốc Chiến thật của `wr-meta.com`.
  - **`Q3 = A`:** Triển khai **Lô 0 gồm 5 tướng tiêu biểu 5 đường (`ahri`, `fiora`, `leesin`, `jinx`, `thresh`)** kèm công cụ chạy cuốn chiếu từng lô 20 tướng (`--batch=1..7`) tới đủ **144/144 tướng**.

---

## 1. Cấu Trúc Dữ Liệu Tách Riêng Từng Tướng (`public/data/champions/<id>.json`)

### Tệp kiểu dữ liệu mới: `src/core/types/champion-detail-file.ts`
Mỗi tướng được lưu vào 1 tệp riêng `public/data/champions/<championId>.json` (~8–15 KB, không bị cắt ngắn bởi giới hạn dung lượng tổng):

```ts
export interface ChampionDetailItemRef {
  itemId?: string;          // ID chuẩn trong dictionary/encyclopedia nếu khớp
  nameVi: string;           // Tên tiếng Việt chuẩn Tốc Chiến (hoặc tên gốc WR-Meta nếu là phụ kiện/giày T3 mới)
  nameEn: string;           // Tên gốc từ wr-meta.com để đối chiếu 1-1
  iconUrl: string;          // Ưu tiên icon cục bộ/encyclopedia, fallback ảnh thật https://wr-meta.com/...
  tierTag?: 'T3';           // Nhãn Giày T3 (Spellslinger's Shoes, Armored Advance...)
}

export interface ChampionDetailRuneRef {
  runeId?: string;
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  slotKind: 'keystone' | 'primary' | 'secondary';
  treeVi?: string;          // Áp Đảo / Pháp Thuật / Chuẩn Xác / Kiên Định / Cảm Hứng
}

export interface ChampionDetailAbilityWr {
  slot: 'P' | '1' | '2' | '3' | 'R';
  keyLabel: 'P' | 'Q' | 'W' | 'E' | 'R';
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  tagsVi: string[];         // Phép, Sát thương chuẩn, Khống chế, Cơ động, Hồi máu...
  cooldownText: string;     // Đọc trực tiếp từ wr-meta.com (VD: "7 giây", "8/7/6/5 giây")
  costText?: string;        // Đọc trực tiếp từ wr-meta.com (VD: "65/70/75/80 Năng lượng")
  wrStatsLineVi: string;    // Số liệu sát thương/hồi phục Tốc Chiến 4 cấp từ wr-meta.com
  descriptionVi: string;    // Mô tả tiếng Việt đầy đủ chính thức vi_VN của Riot (0 cắt cụt)
}

export interface ChampionDetailPatchEntry {
  patch: string;            // VD: "7.3", "7.0C", "6.1D"
  dateText: string;         // VD: "22/09/2026"
  changeType: 'buff' | 'nerf' | 'adjust' | 'rework';
  sections: Array<{
    headingVi: string;      // VD: "Chỉ số cơ bản", "(W) Lửa Hồ Ly", "(E) Hôn Gió"
    linesVi: string[];      // Từng dòng thay đổi thật từ wr-meta.com (Việt hóa tên chỉ số + giữ 100% con số gốc)
  }>;
}

export interface ChampionDetailFile {
  championId: string;
  patch: string;
  fetchedAt: string;
  sources: {
    wrmetaUrl: string;
    wrchinaGuideUrl: string;
  };
  /** 100% dữ liệu lấy trực tiếp từ wr-meta.com */
  wrmeta: {
    laneTitleVi: string;
    summonerSpells: Array<{ spellId?: string; nameVi: string; nameEn: string; iconUrl: string }>;
    startItems: ChampionDetailItemRef[];
    coreItems: ChampionDetailItemRef[];
    boots: ChampionDetailItemRef[];
    exampleFullBuild: ChampionDetailItemRef[];
    situationalItems: ChampionDetailItemRef[];
    runes: ChampionDetailRuneRef[];
    communityBuilds: Array<{
      titleVi: string;
      fullBuild: ChampionDetailItemRef[];
      runes: ChampionDetailRuneRef[];
      summonerSpells: Array<{ spellId?: string; nameVi: string; iconUrl: string }>;
    }>;
    skillOrderMax: Array<'1' | '2' | '3'>;
    levelGrid: Record<'1' | '2' | '3' | 'R', number[]>; // Đọc trực tiếp từng ô cấp 1..15 trên bảng WR-Meta!
    dnaRatings: { damage: number; toughness: number; utility: number; difficulty: number };
    abilities: ChampionDetailAbilityWr[];
    counterItemGroups: Array<{
      groupKeyEn: string;
      groupTitleVi: string;
      items: ChampionDetailItemRef[];
    }>;
    publicMatchups: {
      minorThreats: string[];   // ID tướng (khắc chế nhẹ / thuận lợi)
      evenMatchups: string[];   // ID tướng (kèo cân bằng)
      synergiesLow: string[];   // ID tướng
      synergiesOk: string[];    // ID tướng
    };
    patchChanges: ChampionDetailPatchEntry[];
  };
  /** 100% nguyên văn tiếng Việt lấy từ #guide của wrchina.gg/vi/guida/<slug>/ */
  wrchinaGuide: {
    available: boolean;
    introVi: string;
    strengthsVi: string[];
    weaknessesVi: string[];
    combosVi: string[];         // Nguyên văn từng dòng combo — 0 regex cắt hỏng!
    skillOrderNoteVi: string;
    earlyGameVi: string[];
    midLateGameVi: string[];
    proTipsVi: string[];
  };
}
```

- Tệp mục lục nhẹ: **`public/data/champions/index.json`** chứa danh sách `championId` đã hoàn thiện + đường dẫn + thời gian cập nhật, để UI biết ngay tướng nào đã có tệp chi tiết riêng.

---

## 2. Bộ Trích Xuất Chính Xác Từng Tướng & Kiểm Định Tự Động

### 2.1. `scripts/sync/adapters/wrmeta-detail-adapter.ts` (Nguồn 1 — `wr-meta.com`)
Trích xuất **đúng bộ chọn DOM đã xác minh trực tiếp trên 5 tướng mẫu**:
1. **Đồ & Phép bổ trợ (`#wrm2-guide-panel-build .wrm2-legacy-item-stage`):**
   - Phân loại chuẩn theo tiêu đề từng stage: `SUMMONER SPELLS`, `START`, `CORE`, `BOOTS` (nhận diện thêm thẻ `T3` cho Giày nâng cấp), `EXAMPLE BUILD`, `SITUATIONAL`.
   - Ánh xạ tên tiếng Anh → ID & tên tiếng Việt chuẩn từ `game-encyclopedia.json` + `dictionary.json` + từ điển bổ sung cho Giày T3 & Phụ kiện (`Spellslinger's Shoes` → *Giày Pháp Sư T3*, `Armored Advance` → *Giày Thép Gai T3*, `Chainlaced Crushers` → *Giày Thủy Ngân T3*, `Trinket: Warding Totem` → *Mắt Vật Tổ*, `Trinket: Control Ward` → *Mắt Kiểm Soát*, `Blackfire Torch` → *Đuốc Lửa Đen* kèm ảnh thật từ `https://wr-meta.com<src>`).
2. **Bảng Ngọc 5 Ô (`#wrm2-guide-panel-build .wrm2-rune-intro-piece` + `.champ-rune-game-tree`):**
   - Lấy đúng 1 Keystone + 3 Primary + 1 Secondary (nhận diện cả ngọc mới như `Ice Overlord`, `Chain Assault`, `Courage of the Colossus`, `Hextech Flashtraption` kèm ảnh thật từ `wr-meta.com` nếu từ điển cũ chưa có!).
3. **Community Builds (`#wrm2-guide-panel-build .wrm2-cb-list-section`):**
   - Lấy các bộ build cộng đồng tiêu biểu (`FULL BUILD` 6 món + `RUNES` 5 viên + `SUMMONER SPELLS` 2 phép), bỏ qua phần bị khóa PRO.
4. **Ma Trận Nâng Kỹ Năng Cấp 1 → 15 Thật (`.wrm2-legacy-skill-matrix`):**
   - Đọc `.champ-max-order b` (`Q/W/E`) và duyệt đúng 4 hàng `.champ-skill-row.skill-q / .skill-w / .skill-e / .skill-r` — kiểm tra từng ô cấp `1..15` có dấu tích/chữ cái active để lấy **ma trận 1–15 thật 100% của từng tướng** (chỉ fallback theo chuẩn WR nếu HTML thiếu cột).
5. **DNA 4 Trục (`#wrm2-guide-panel-dna`):**
   - Đọc 4 giá trị phần trăm (`100 / 33 / 33 / 66` → quy đổi thang `1..3` thật của WR-Meta: `damage`, `toughness`, `utility`, `difficulty`).
6. **5 Kỹ Năng Tốc Chiến Thật (`#wrm2-ability-panel-P/Q/W/E/R`):**
   - Đọc `COOLDOWN`, `MANA / ENERGY / COST`, nhãn hiệu ứng (`Magic`, `True Damage`, `Control`, `Mobility`, `Heal`, `Buff`, `Shield`, `Physical`), dòng công thức sát thương Tốc Chiến 4 cấp, và ghép với tên + mô tả `vi_VN` đầy đủ từ `ddragon` (`Q2 = A`, tuyệt đối không cắt ngang chữ).
7. **Đồ Khắc Chế Tướng Này (`#wrm2-guide-panel-counter-items .wrm2-counter-row`):**
   - Đọc từng nhóm thật trên WR-Meta (`MAGIC RESIST` → *Kháng Phép*, `ARMOR` → *Giáp*, `CLEANSE OR BLOCK SPELLS` → *Giải Khống Chế / Chặn Kỹ Năng*, `REDUCE MOBILITY` → *Giảm Cơ Động*, `REDUCE HEALING` → *Giảm Hồi Máu (Vết Thương Sâu)*, `REDUCE SHIELDS` → *Phá Lá Chắn*, `REDUCE ATTACK SPEED` → *Giảm Tốc Độ Đánh*, `PENETRATION` → *Xuyên Giáp & Xuyên Phép*, `HEALTH DAMAGE` → *Đốt % Máu*, `GAIN A SHIELD` → *Tạo Lá Chắn*) cùng danh sách trang bị thật.
8. **Kèo & Đồng Minh Công Khai (`#wrm2-guide-panel-counters`):**
   - Chỉ đọc các panel không có banner PRO: `minor`, `even`, `low`, `ok`, ánh xạ về `championId` chuẩn.
9. **Lịch Sử Bản Vá Thật (`#wrm2-guide-panel-patch-changes [data-wrm2-patch-source] > div`):**
   - Phân biệt loại thay đổi theo class (`.berrorsgreen` = `buff`, `.berrorsred` = `nerf`, `.berrors` = `adjust`) và từ khóa tiêu đề (`BUFFED / NERFED / ADJUSTED / REWORKED`).
   - Trích xuất ngày (`22 SEP 2026` → `22/09/2026`), số bản vá (`7.3`), tiêu đề mục (`BASE STATS` → *Chỉ số cơ bản*, `(Q)/(W)/(E)/(R)` → gắn tên chiêu tiếng Việt thật của tướng) và từng dòng đổi chỉ số đã Việt hóa chuẩn thuật ngữ (`Critical Strike Damage` → *Sát thương chí mạng*, `Base health` → *Máu cơ bản*, `Cooldown` → *Hồi chiêu*, `Armor` → *Giáp*, `Attack Damage` → *SMCK*... giữ nguyên 100% con số gốc!).

### 2.2. `scripts/sync/adapters/wrchina-guida-only-adapter.ts` (Nguồn 2 — `wrchina.gg/vi/guida/<slug>/`)
- Chỉ fetch `https://wrchina.gg/vi/guida/<slug>/` và chỉ đọc vùng `#guide` (đến thẻ `<h2>` kế tiếp):
  - `introVi` (`p.g-over`)
  - `strengthsVi` (`.g-str li`)
  - `weaknessesVi` (`.g-wk li`)
  - `combosVi` (`ul.g-combos li`)
  - `skillOrderNoteVi` (`p.g-skill`)
  - `earlyGameVi`, `midLateGameVi`, `proTipsVi` (`ul.g-tips li`)
- **KHÔNG cắt độ dài**, **KHÔNG chạy regex tách bước combo hỏng**, chỉ làm sạch khoảng trắng thừa & chặn ký tự CJK (nếu có).

### 2.3. `scripts/sync/build-champion-batch.ts` (Công Cụ Chia Nhỏ Theo Lô & Kiểm Định)
- Hỗ trợ tham số rõ ràng:
  - `--batch=0`: 5 tướng mẫu 5 đường (`ahri`, `fiora`, `leesin`, `jinx`, `thresh`).
  - `--batch=1` .. `--batch=7`: mỗi lô 20 tướng theo bảng chữ cái A → Z.
  - `--champs=ahri,fiora`: chạy lẻ từng tướng cụ thể khi cần kiểm tra/cập nhật nóng.
  - `--all`: chạy lần lượt toàn bộ 8 lô (144/144 tướng) với delay an toàn tránh bị chặn rate-limit.
- Sau mỗi tướng, tự động chạy **bộ kiểm định 0% bịa đặt**:
  - Có `wrmetaUrl` và `wrchinaGuideUrl` hợp lệ.
  - Không chứa chuỗi rác `PRO UNLOCK` / `GET PRO`.
  - Không chứa ký tự tiếng Trung (`[\u4E00-\u9FFF]`).
  - Không có câu cắt cụt `...` hay câu mẫu bịa cũ (`tối ưu cảm giác tung chiêu`, `Ngưỡng sức mạnh bùng nổ đầu tiên`).
  - Đủ 5 kỹ năng, đủ lưới cấp 1..15 hợp lệ (`R = [5, 9, 13]`, đủ 15 cấp 1..15).

### 2.4. Sửa Gốc 2 Lỗi Trong Dữ Liệu Cũ Để Bảo Toàn 100% 23 Tệp Test Khóa (`tests/01..27`)
- Trong `scripts/sync/adapters/wrchina-guide-adapter.ts`: sửa đọc `champApi.stats[rkKey].rows` thay vì `champApi.stats[rkKey][pos]` để xóa vĩnh viễn số giả `50 / 2 / 0.5`.
- Trong `scripts/sync/normalizer/deep-guides-builder.ts`: khi nén `deep-guides.json`, chỉ giữ **câu trọn vẹn hoàn chỉnh** (chỉ cắt ở dấu chấm hết câu `. `, không bao giờ cắt ngang giữa câu như `"...và đừng bao."`), và sửa regex `parseComboItem` hết lỗi lặp `R → R → Q`.

---

## 3. Nâng Cấp Giao Diện 4 Tab Chính Xác 2 Nguồn (`Q1 = A`, Giống Ảnh Ahri)

1. **`src/shared/InlineSkillText.tsx` (Mới):**
   - Phân tích văn bản tiếng Việt từ `wrchina.gg/vi/guida/` và tự động nhận diện các vị trí nhắc tới kỹ năng `(P)/(Q)/(W)/(E)/(R)` hoặc tên chiêu kèm chữ cái (`Charm (E)`, `Orb of Deception (Q)`, `E`, `R`, `Q`, `W`, `P` độc lập) → hiển thị ngay **`[icon chiêu thật] [E]`** (chip tròn/vuông có màu riêng theo nút) inline ngay trong câu văn — **đẹp và trực quan y hệt ảnh Ahri người dùng gửi!**
2. **`src/features/champion-guide/useChampionDetailFile.ts` (Mới):**
   - Tải lười `public/data/champions/<id>.json` theo tướng đang mở, lưu cache RAM trong phiên duyệt web.
3. **`src/features/champion-guide/ChampionDetailPage.tsx` (Cập nhật theo `Q1 = A`):**
   - Header hiển thị thêm 2 nút liên kết nguồn đối chiếu trực tiếp: `Mở trang WR-Meta ↗` và `Mở Hướng dẫn WRChina ↗`.
   - **Tab 1 (`Tổng Quan & Build`):** Thay bằng component mới **`ChampionWrMetaBuildSection.tsx`** hiển thị 100% dữ liệu từ `wr-meta.com`:
     - Phép bổ trợ + Đồ khởi đầu + Bộ Core + Giày & Giày T3 + Lộ trình 6 món đầy đủ + Trang bị tình huống (có hover/chạm xem cây mảnh ghép & giá vàng!).
     - Bảng Ngọc 5 Ô WR-Meta + Bộ Build Cộng Đồng WR-Meta (nếu có).
     - Bảng Ma Trận Nâng Kỹ Năng Cấp 1 → 15 thật của WR-Meta.
     - 5 Thẻ Kỹ Năng Tốc Chiến thật (hồi chiêu 4 cấp, năng lượng, nhãn hiệu ứng, công thức sát thương WR-Meta + mô tả đầy đủ `vi_VN` của Riot).
     - **Ẩn hoàn toàn** bảng 4 bậc rank CN và Top 30 CN trên trang chi tiết tướng (`Q1 = A`).
   - **Tab 2 (`Cách Chơi & Combo`):** Cập nhật **`ChampionGameplayGuideSection.tsx`** hiển thị **100% nguyên văn** từ `wrchina.gg/vi/guida/<slug>/` kết hợp `<InlineSkillText />`:
     - Tổng quan bản chất tướng.
     - Điểm mạnh (cột xanh) vs Điểm yếu (cột đỏ) có icon chiêu trong dòng.
     - Combo (nguyên văn từng dòng có icon chiêu trong dòng — hết lỗi `R → R → Q`).
     - Thứ tự lên kỹ năng + Đầu game + Giữa & cuối game — giao tranh + Mẹo từ Pro.
     - **Xóa bỏ hoàn toàn** hộp bịa *"Ngưỡng Sức Mạnh (Power Spikes)"*!
     - Giữ nút *"Sửa / Ghi chú riêng"* của cá nhân.
   - **Tab 3 (`Kèo, Đồng Minh & Đồ Khắc Chế`):** Cập nhật **`ChampionCounterAndSynergySection.tsx`** chỉ hiển thị dữ liệu thật từ `wr-meta.com`:
     - Nhóm **Trang bị khắc chế tướng này** đọc thẳng từ `.wrm2-counter-row` của WR-Meta (có hover/chạm xem mảnh ghép).
     - **Kèo đấu & Đồng minh công khai của WR-Meta** (*Khắc chế nhẹ*, *Kèo cân bằng*, *Đồng minh tốt*) — ẩn khung cũ `matchups.json` bị dính danh sách ABC lỗi.
   - **Tab 4 (`Chỉ Số, Độc Lạ & Bản Vá`):**
     - Bảng chỉ số Cấp 1–15 + DNA 4 trục.
     - **Lịch Sử Bản Vá Thật từ `wr-meta.com`** có ngày, số bản vá, nhãn *Tăng / Giảm / Điều chỉnh* và từng dòng đổi chỉ số thật (ẩn/ghi rõ nếu WR-Meta chưa ghi nhận bản vá, tuyệt đối không dùng câu mẫu bịa!).
     - Giữ khung *"Hay Nhưng Độc Lạ"* cá nhân.

---

## 4. Kế Hoạch Kiểm Thử & Lộ Trình Triển Khai

1. **Bước 7 (Khóa kiểm thử mới `tests/28-strict-two-source-champion-detail.test.ts` — SHA-256):**
   - Kiểm chứng 5 tướng Lô 0 (`ahri`, `fiora`, `leesin`, `jinx`, `thresh`): đủ 5 tệp `public/data/champions/<id>.json`, đủ mọi mục WR-Meta (spells, start, core, boots, full 6 items, runes 5 viên, lưới 1–15 thật, 5 chiêu 4 cấp, counter items thật, bản vá thật có ngày/số liệu), đủ 100% nguyên văn `#guide` từ `wrchina.gg/vi/guida/` (0 cắt ngang câu, 0 `...`, 0 chữ Trung), 0 banner `PRO UNLOCK`, 0 câu mẫu bịa, UI ẩn khối bảng rank CN/Top 30 CN (`Q1=A`) và có `<InlineSkillText />`.
   - Bảo toàn **100% 23 tệp kiểm thử cũ (`tests/01..27`)** — không sửa bất kỳ tệp test đã khóa nào.
2. **Triển khai Lô 0 (`ahri`, `fiora`, `leesin`, `jinx`, `thresh`) trước (`Q3 = A`) → đẩy bản cập nhật để bạn soi từng dòng đối chiếu trực tiếp với `wr-meta.com` và `wrchina.gg/vi/guida/`.**
3. **Sau khi bạn duyệt chất lượng Lô 0 → chạy cuốn chiếu 7 lô tiếp theo (`--batch=1..7`) cho đủ 144/144 tướng!**
