# PLAN 007 — Kế Hoạch Kỹ Thuật & Đường Ống Đồng Bộ 144/144 Tướng + Tách Đồ Chế Độ (Bước 3/9 — PLAN)

- **Dựa trên:** [007-full-real-data-and-mode-items.md](../specs/007-full-real-data-and-mode-items.md) (đã chốt `A1–A4`, 0 điểm chưa rõ) & [constitution.md](../constitution.md).
- **Trạng thái:** **CHỜ TECH LEAD / CHỦ DỰ ÁN DUYỆT (Cổng duyệt 3/5)**. Chưa sửa bất kỳ dòng mã nguồn nào.

---

## 1. Tổng Quan Kiến Trúc & Ảnh Hưởng Hệ Thống

Tất cả dữ liệu thật được đồng bộ trước ở bước `npm run sync` (và chạy tự động hằng ngày qua GitHub Actions) xuất ra JSON tĩnh trong `public/data/` → trang web chạy **0% AI, tốc độ phản hồi `< 50ms`, không gọi mạng chéo khi mở trên iPad**:

```text
scripts/sync/
├── adapters/
│   ├── wrmeta-adapter.ts              # ★ Nâng cấp: gỡ giới hạn 24 → 144/144 tướng + parser wrm2 threats/synergies
│   ├── wiki-adapter.ts                # ★ Nâng cấp: gỡ giới hạn 16 → 144/144 tướng dùng MediaWiki batch API (12 requests)
│   └── ddragon-detail-adapter.ts      # ★ MỚI: kéo vi_VN/champion/<Key>.json cho 143 tướng (mô tả 5 chiêu + allytips + enemytips)
├── normalizer/
│   ├── item-mode-catalog.ts           # ★ MỚI: phân loại chính xác Xếp Hạng vs ARAM/AAA ARAM + từ điển Việt hóa 100% đồ 34xx & 27xx-29xx
│   ├── item-fingerprint-builder.ts    # ★ Nâng cấp: gắn gameModes[] + dựng vân tay cho cả đồ Xếp Hạng & đồ ARAM độc quyền
│   └── encyclopedia-builder.ts        # ★ Nâng cấp: xuất đủ đồ Xếp Hạng & ARAM/AAA ARAM (kèm gameModes[], aramExclusive)
└── cli.ts                             # Gỡ giới hạn 24/16, nối ddragon-detail-adapter vào guide-engine

src/
├── core/
│   ├── types/
│   │   ├── index.ts                   # Thêm synergyIds? trên WrMetaBuild, gameModes? trên Item
│   │   ├── encyclopedia.ts            # Thêm gameModes: ('ranked'|'aram')[], aramExclusive?: boolean
│   │   └── scanner.ts                 # Thêm gameModes: ('ranked'|'aram')[] trên ItemVisualFingerprint
│   └── guide-engine/index.ts          # ★ Nâng cấp: dựng Cẩm nang 30s từ mô tả 5 chiêu thật + allytips/enemytips + kèo thật (0 câu chung chung!)
└── features/
    ├── encyclopedia/EncyclopediaPage.tsx        # ★ Nâng cấp: 2 tab Chế độ Xếp Hạng (mặc định) | ARAM / AAA ARAM (+ lọc Đồ độc quyền ARAM)
    └── match-assistant/
        ├── ScreenshotScannerPanel.tsx           # ★ Nâng cấp: công tắc Xếp Hạng (mặc định) / ARAM lọc tập vân tay đồ khi quét ảnh
        └── MatchAssistantPage.tsx               # Truyền chế độ Xếp Hạng/ARAM cho bộ quét ảnh & gợi ý đồ
```

---

## 2. Thiết Kế Kỹ Thuật Chi Tiết Từng Hạng Mục

### P7.1 — Phân Loại Chuẩn 266 Trang Bị Tencent + WR Wiki (`item-mode-catalog.ts`)
- **Phân loại theo nguồn & mã `equipId` đã kiểm chứng trực tiếp từ `equip.js`:**
  1. **Nhóm Xếp Hạng & Dùng Chung (`gameModes: ['ranked', 'aram']`):**
     - Trang bị công/phép/thủ/hỗ trợ/phù phép tiêu chuẩn (`21xx`, `22xx`, `23xx`), 7 đôi Giày bậc 2 chuẩn Rank (`2403–2410`: `1000–1200g`), Giày Thường (`2601`: `400g`), và các mảnh WR Wiki chính thức (*Kiếm Chích, Áo Choàng Tím...*).
     - Lọc bỏ các vật phẩm không phải trang bị (`type === 'Recommend'` như Thẻ Ngọc 3000/6000/9000, thuốc tiêu hao `type === 'Medicine'`, đồ trùng lặp thử nghiệm).
  2. **Nhóm Độc Quyền ARAM / AAA ARAM (`gameModes: ['aram'], aramExclusive: true`):**
     - **7 đôi Giày nâng cấp (`2412–2418`, `2000–2200g`):** *Giày Đồng Pháo, Giày Xích Nghiền, Giày Chiến Giáp, Giày Đỏ Ionia, Giày Bất Tử, Giày Tâm Linh, Giày Phá Giáp*.
     - **Đồ đặc biệt (`2611`, `27xx`, `28xx`, `29xx` có `type` thuộc `Attack / Spell / Defence / Support`):** *Đao Bóng Ma, Kiếm Nhọn Durand, Rìu Mãng Xà, Rìu Tà Ác, Giáp Tài Phiệt, Linh Thống* cùng toàn bộ các món còn lại trong dải này được Việt hóa đầy đủ.
     - **Toàn bộ `48` trang bị đặc biệt AAA ARAM / Võ Đài (`34xx`):** Đối chiếu tên tiếng Trung với Data Dragon `vi_VN/item.json` (bắt tự động các món chung như *Giáp Gia Tốc Hóa Kỹ, Kiếm Của Thánh, Móng Vuốt...*) + bảng ánh xạ tiếng Việt chuẩn Tốc Chiến đầy đủ cho tất cả món độc quyền còn lại (VD: *Vương Miện Quỷ Vương, Áo Choàng Đêm Sao, Lôi Đình Bùng Nổ, Quyền Năng Hỗn Mang, Lễ Vật Huyết Sắc...*), kèm chỉ số thật đọc trực tiếp từ `equip.js` và mô tả nội tại tiếng Việt tự nhiên.
- **Kiểm định cứng:** Cổng lọc Luật 2 chạy trên toàn bộ `game-encyclopedia.json` & `item-fingerprints.json` đảm bảo **0 ký tự tiếng Trung** và **0 món `aramExclusive` lọt vào tab Xếp Hạng**.

### P7.2 — Nâng Cấp `wrmeta-adapter.ts` Cào Thật 144/144 Tướng (Kèm Kèo Khắc Chế & Phối Hợp)
- **Gỡ giới hạn `maxLivePages = 24` → mặc định `200` (phủ hết 100% tướng khớp URL trên `wr-meta.com`).**
- Chạy song song `CONCURRENCY = 6`, có retry 1 lần nếu lỗi mạng tạm thời, bảo toàn dữ liệu cũ (`previous.builds[id]`) nếu 1 trang lẻ lỗi HTTP để không bao giờ bị tụt về build mặc định!
- **Sửa parser DOM `wrm2` đã kiểm chứng thực tế trên `wr-meta.com/1-ahri.html`:**
  - `section[data-wrm2-matchups-type="threats"]`:
    - Panel `data-wrm2-matchups-panel="minor"` → lấy tối đa 6 tướng vào `strongAgainstIds` (những kèo tướng này dễ đè/khắc chế).
    - Panel `data-wrm2-matchups-panel="major"` & `"extreme"` (khi có link mở không bị khóa) → lấy vào `weakAgainstIds`.
  - `section[data-wrm2-matchups-type="synergies"]`:
    - Panel `ideal` & `strong` (fallback `ok`) → lấy tối đa 5 đồng minh hợp rơ nhất vào `synergyIds`.
  - **Đảo chiều đối xứng toàn cục trên đủ 144 tướng:** Nếu tướng B liệt kê tướng A trong `strongAgainstIds` (panel `minor` của B), hệ thống tự động ghi B vào `weakAgainstIds` của A → nhờ cào đủ 144/144 trang, **cả `strongAgainstIds` lẫn `weakAgainstIds` đều đầy dữ liệu thật**!
  - **Thứ tự nâng chiêu (`skillOrder`):** Parse đúng khối thứ tự nâng tối đa kỹ năng trên `wrm2` thay vì luôn cố định `['1', '2', '3']`.

### P7.3 — Nâng Cấp `wiki-adapter.ts` Cào Thật 144/144 Tướng Bằng MediaWiki Batch API
- Gỡ giới hạn `maxLivePages = 16` → chạy cho **toàn bộ `dictionary.champions` (144/144 tướng)**.
- Thay 288 request rời bằng **MediaWiki Batch API (`action=query&prop=revisions&rvprop=content&rvslots=main&titles=...`, 20 tướng/batch)** → chỉ tốn **~16 request HTTP (chạy xong trong ~5–8 giây)**!
- Bóc tách thật cho cả 144 tướng:
  1. `baseStats` thật (`hp, ad, armor, mr, moveSpeed`) từ template thông số trên Wiki WR (fallback Data Dragon `stats` thật của đúng tướng đó nếu 1 trang Wiki đổi mẫu, không dùng 3 mẫu cố định `650/570/600` nữa!).
  2. `abilities` scalings (`% SMPT`, `% SMCK`, `% Máu`, `% Giáp`, `% Kháng phép`) và `cooldownText` thật từng kỹ năng.
  3. `patchHistory` lịch sử Buff/Nerf/Điều chỉnh thật từ `/Patch_history` (lấy 3–4 bản vá gần nhất của chính tướng đó).

### P7.4 — Kéo Mô Tả 5 Kỹ Năng & Mẹo Chơi Thật Tiếng Việt (`ddragon-detail-adapter.ts`) + Dựng Cẩm Nang Không Chung Chung (`guide-engine`)
- **Tạo `scripts/sync/adapters/ddragon-detail-adapter.ts`:**
  - Tải `https://ddragon.leagueoflegends.com/cdn/<ver>/data/vi_VN/champion/<Key>.json` (concurrency `12`, ~3 giây cho đủ 143 tướng có mặt trên Riot Data Dragon + gói biên soạn tiếng Việt riêng cho tướng độc quyền WR như **Norra**).
  - Bóc tách sạch (loại bỏ mọi thẻ HTML `<br>`, `<status>`, `<font>`, ký tự thừa):
    - `passive`: tên tiếng Việt + mô tả cơ chế thật.
    - `spells[0..3]` (`1, 2, 3, R`): tên tiếng Việt + mô tả cơ chế thật + hồi chiêu thật.
    - `allytips`: danh sách mẹo đánh thật của Riot cho chính tướng đó.
    - `enemytips`: danh sách cách địch khắc chế tướng đó (chuyển hóa thành phần *Lỗi cần tránh / Cảnh giác* cực thực chiến!).
    - `stats`: chỉ số gốc thật (`hp, attackdamage, armor, spellblock, movespeed`) làm nguồn dự phòng chính xác tuyệt đối cho Wiki!
- **Nâng cấp `src/core/guide-engine/index.ts`:**
  - **Cấm hoàn toàn các câu mô tả chung chung cũ** (*"Kỹ năng gây sát thương và dọn lính chủ lực..."*, *"Kích hoạt hiệu ứng đặc trưng..."*).
  - **Kỹ năng `P, 1, 2, 3, R`:** Hiển thị **mô tả thật bằng tiếng Việt** (rút gọn sắc nét dưới 220 ký tự cho dễ đọc 30 giây, giữ đủ tên kỹ năng & cơ chế thật).
  - **Tóm tắt 1 câu (`summaryVi`):** Ghép từ tên thật, đường thật, vai trò thật, tên Chiêu cuối/Chiêu khống chế thật và điểm mạnh thật (kèo đè mạnh nhất từ `wr-meta.com`).
  - **Combo thực chiến (`combos`):** Tự động xây **2 combo đặc thù bằng đúng tên chiêu thật của tướng đó**:
    - *Combo đi đường / cấu rỉa:* Ghép từ đúng tên chiêu mở/khống chế hoặc tăng tốc + chiêu sát thương chính + đánh thường.
    - *Combo giao tranh / dồn mục tiêu:* Ghép từ đúng phép bổ trợ thật (`Tốc Biến / Thiêu Đốt / Trừng Phạt`) + chiêu áp sát/khống chế thật + chiêu sát thương + **tên Chiêu cuối thật** của chính tướng đó!
  - **Kế hoạch Đầu / Giữa / Cuối trận:** Sinh cụ thể theo đúng **Đường chính, Thứ tự nâng chiêu thật (`Max Chiêu X → Y`), Món đồ cốt lõi đầu tiên thật từ `wr-meta.com` (`VD: mốc Vọng Âm Luden`), và Phép bổ trợ thật**.
  - **Lỗi hay mắc / Mẹo thực chiến (`commonMistakesVi`):** Dùng thẳng **`allytips` & `enemytips` thật bằng tiếng Việt của Riot** cho chính tướng đó!

### P7.5 — Giao Diện Bách Khoa & Công Tắc Chế Độ Quét Ảnh (`A1`, `A2`, `A4`)
1. **`src/features/encyclopedia/EncyclopediaPage.tsx` (`A1`):**
   - Trong tab **Trang bị**, đặt **2 tab chế độ rõ ràng** ở hàng đầu:
     - **`Chế độ Xếp Hạng`** *(mặc định, đếm chính xác số món Rank)*
     - **`Chế độ ARAM / AAA ARAM`** *(kèm nút lọc nhanh: `Tất cả đồ ARAM` | `Chỉ đồ độc quyền ARAM / AAA ARAM` — nổi bật nhãn màu tím `Độc quyền ARAM / AAA` trên từng thẻ đồ đặc biệt!)*
2. **`src/features/match-assistant/ScreenshotScannerPanel.tsx` & `MatchAssistantPage.tsx` (`A2`):**
   - Thêm công tắc 2 chế độ gọn ngay thanh điều khiển quét ảnh: **`Chế độ: Xếp Hạng`** *(mặc định)* | **`ARAM / AAA ARAM`**.
   - Khi ở **Xếp Hạng**, truyền vào `scanScoreboardWithLocalOcr` chỉ các vân tay đồ có `gameModes.includes('ranked')` (chống tuyệt đối nhận nhầm sang đồ ARAM). Khi bật **ARAM / AAA ARAM**, mở khóa so khớp luôn cả đồ ARAM / AAA ARAM!
3. **Trang Meta & Dạy Chơi Tướng (`A4`):**
   - **Không thêm thanh nguồn dữ liệu** theo đúng lựa chọn `A4`; chỉ cập nhật số liệu thật `144/144` trong `sync-status.json` hiển thị ở trang Đồng bộ.

---

## 3. Chiến Lược Kiểm Thử & Khóa Test (Cho Bước 7)
- **Bảo toàn tuyệt đối 16 tệp test đã khóa từ Đợt 1–6** (`0` sửa đổi).
- Ở **Bước 7 (`TEST`)**, sẽ viết & trình bạn duyệt khóa **`tests/21-full-real-data-and-mode-items.test.ts`** kiểm chứng:
  1. Bách Khoa tách chuẩn 2 chế độ (`ranked` sạch 100% không chứa `aramExclusive` như *Giày Đồng Pháo / Vương Miện Quỷ Vương*; `aram` có đủ đồ độc quyền `2412–2418`, `27xx–29xx`, `34xx` ≥ 45 món, 0 chữ Trung Quốc).
  2. Bộ lọc chế độ cho Quét ảnh (`filterItemFingerprintsByMode`) chỉ giữ đồ `ranked` ở chế độ Xếp Hạng và mở đủ đồ `aram` ở chế độ ARAM.
  3. Dữ liệu thật **144/144 tướng** trong `builds-wrmeta.json`, `mechanics-wiki.json`, `quick-guides.json`:
     - Tỉ lệ tướng có kèo khắc chế thật (`strongAgainstIds` / `weakAgainstIds`) vượt trội (≥ 100 tướng thay vì `0`).
     - **0 tướng** còn mô tả kỹ năng chung chung kiểu *"Kỹ năng gây sát thương và dọn lính chủ lực"* hay *"Kích hoạt hiệu ứng đặc trưng giúp..."*.
     - Mỗi tướng trong `quick-guides.json` có đủ 5 tên + mô tả thật + ảnh kỹ năng thật, 2 combo chứa đúng tên chiêu thật, và `commonMistakesVi` đặc thù riêng.
     - `mechanics-wiki.json` có dữ liệu chỉ số/lịch sử thật phủ rộng (≥ 120/144 tướng).

---

> **Cổng duyệt 3/5 (`PLAN 007`):** Mời bạn xem kế hoạch kỹ thuật trên. Nếu đã ổn, nhắn **"duyệt"** để tôi chuyển sang **Bước 4/9 (`CHECKLIST` — rà soát trường hợp biên)** (vẫn chưa sửa code cho tới sau Cổng duyệt 5/5).
