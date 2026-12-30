# PLAN 015 — Thiết Kế Kỹ Thuật Chi Tiết: Bê Nguyên Bản 100% Trang `https://wr-meta.com/1-ahri.html` (Bước 3/9 — Cổng duyệt 3/5)

- **Dựa trên:** [Spec 015](../specs/015-full-verbatim-wrmeta-ahri-master-template.md) (Đã duyệt Cổng 1–2/5 với **`Q1 = B`** và **`Q2 = A`**).
- **Quyết định đã chốt:**
  - **`Q1 = B`:** Hiển thị đầy đủ **10/10 khu vực thật của `https://wr-meta.com/1-ahri.html`**, đồng thời giữ nguyên văn hướng dẫn `wrchina.gg/vi/guida/ahri/` trong ngăn gập phụ ở cuối Tab 2 để tham khảo thêm.
  - **`Q2 = A`:** Dịch chuẩn **100% tiếng Việt Tốc Chiến** toàn bộ mọi đoạn TIPS lên đồ, công dụng & chỉ số từng món đồ + đồ thay thế `⇄`, công dụng 3 tầng từng viên ngọc + ngọc thay thế `⇄`, mô tả 5 chiêu cơ chế Tốc Chiến thật + Mẹo 5 chiêu + Video MP4, Combo, Tips 3 mục, Điểm mạnh/Điểm yếu, Đồ khắc chế và 8 bản vá thật (giữ nguyên 100% số liệu gốc, 0 bịa đặt, 0 dịch máy sai tên tướng).

---

## 1. Mở Rộng Schema `src/core/types/champion-detail-file.ts` (Tương Thích Ngược 100% `tests/28`)

Bổ sung các trường tùy chọn vào `ChampionDetailFile` để chứa trọn vẹn 10/10 khu vực của `wr-meta.com`:

1. **`ChampionDetailItemRef`** bổ sung:
   - `cost?: number`, `shortEffectVi?: string`, `statsVi?: string[]`, `passiveVi?: string`, `tipsVi?: string`
   - `alternatives?: ChampionDetailItemRef[]` (danh sách đồ thay thế `⇄` từ `.wrm2-legacy-item-choices`)
2. **`ChampionDetailSpellRef`** bổ sung:
   - `cooldownText?: string`, `descriptionVi?: string`
3. **`ChampionDetailRuneRef`** bổ sung:
   - `shortTagVi?: string` (VD *Dồn Sát Thương*, *Tăng Năng Lượng*)
   - `shortDescVi?: string` (mô tả tóm gọn 1 dòng y hệt Ảnh 3)
   - `detailDescVi?: string` (chỉ số & công thức chi tiết từng viên ngọc)
   - `tipsVi?: string`
   - `alternatives?: ChampionDetailRuneRef[]` (danh sách ngọc thay thế `⇄` từ `.champ-rune-switch-tray`)
4. **`ChampionDetailAbilityWr`** bổ sung:
   - `descriptionVi`: dùng **100% mô tả cơ chế Tốc Chiến thật từ `wr-meta.com`** (thay thế hoàn toàn mô tả LMHT PC cũ!)
   - `tipsVi?: string[]` (từ `.wrm2-guide-ability-tips`)
   - `posterUrl?: string` (`https://wr-meta.com/uploads/skill-cadr/AHRI-*.avif`)
   - `videoUrl?: string` (`https://wr-meta.com/uploads/skills-video/AHRI-*.mp4`)
5. **`ChampionDetailCounterItemGroup`** bổ sung:
   - `groupDescVi?: string` (mô tả công dụng nhóm đồ khắc chế)
6. **`ChampionDetailWrMetaBlock`** bổ sung:
   - `itemStartTipVi?: string` (từ `#wrm2-item-intro-1-start`)
   - `itemCoreTipVi?: string` (từ `#wrm2-item-intro-1-core`)
   - `runeIntroVi?: string` (từ `[id^="wrm2-rune-intro-"]`)
   - `publicMatchups.counts?: { minor: number; even: number; major: number; extreme: number; low: number; ok: number; strong: number; ideal: number }`
   - `combos?: Array<{ tierVi: string; titleVi: string; steps: string[]; introVi: string; detailVi: string }>` (từ `#wrm2-guide-panel-combo`)
   - `tipsSections?: Array<{ indexLabel: string; titleVi: string; bulletsVi: string[] }>` (từ `#wrm2-guide-panel-tips`: 01 Đi đường, 02 Chiến thuật, 03 Ngưỡng sức mạnh thật)
   - `strengthsVi?: string[]`, `weaknessesVi?: string[]` (từ `#wrm2-guide-panel-con`)
   - `dnaStats?: Array<{ keyEn: string; labelVi: string; baseVal: number; perLvl: number; suffix?: string }>` (10 chỉ số gốc + tăng mỗi cấp từ `#wrm2-guide-panel-dna [data-wrm2-dna-table]`).

---

## 2. Bộ Trích Xuất Đầy Đủ 10/10 Panel & Gói Việt Hóa Chuẩn (`Q2 = A`)

1. **`scripts/sync/adapters/wrmeta-detail-adapter.ts`:**
   - Trích xuất trực tiếp từ các bộ chọn DOM đã xác minh 100% trên `https://wr-meta.com/1-ahri.html`:
     - `#wrm2-item-intro-1-start`, `#wrm2-item-intro-1-core`, `[id^="wrm2-rune-intro-"]`
     - `.wrm2-game-icon__tooltip` (giá vàng, nhãn ngắn, chỉ số, nội tại/kích hoạt, TIPS cho mọi món đồ & phép bổ trợ)
     - `.wrm2-legacy-item-choices` (đồ thay thế `⇄` gắn đúng vào từng ô của `exampleFullBuild`)
     - `.champ-rune-switch-tray` (`aria-label="Alternatives for ..."` → `.champ-rune-switch-option` gắn đúng vào Keystone & Secondary)
     - `#wrm2-ability-panel-P/Q/W/E/R`: mô tả Tốc Chiến đầy đủ + `.wrm2-guide-ability-tips` + `img.wrm2-guide-ability-poster` + `source[type="video/mp4"]`
     - `#wrm2-guide-panel-counters [role="tab"]`: số đếm đủ 8 tab (`minor, even, major, extreme, low, ok, strong, ideal`)
     - `#wrm2-guide-panel-counter-items .wrm2-counter-row`: mô tả nhóm + chi tiết từng món đồ khắc chế
     - `#wrm2-guide-panel-combo`, `#wrm2-guide-panel-tips`, `#wrm2-guide-panel-con`
     - `#wrm2-guide-panel-dna [data-wrm2-dna-table] td`: 10 chỉ số gốc & cộng mỗi cấp
     - `#wrm2-guide-panel-patch-changes [data-wrm2-patch-source] > div`: đủ 8 bản vá thật.
2. **`scripts/sync/translations/wrmeta-ahri-vi.ts` (Mới):**
   - Chứa bản dịch tiếng Việt chuẩn xác 100% thuật ngữ Tốc Chiến cho toàn bộ các đoạn văn dài, mẹo đồ, mẹo ngọc, 5 kỹ năng + mẹo kỹ năng, combo, 3 mục tips, điểm mạnh/điểm yếu, đồ khắc chế và 8 bản vá thật của tướng mẫu **Ahri (`1-ahri.html`)** — giữ nguyên 100% từng con số gốc từ HTML vừa tải (kết hợp bộ từ điển chung cho đồ/ngọc dùng lại cho 143 tướng còn lại!).

---

## 3. Phong Cách Thiết Kế WR-Meta Tactical Dark & Giao Diện 4 Tab Đúng Chuẩn 5 Ảnh Mẫu

Áp dụng trực tiếp ngôn ngữ thiết kế của `wr-meta.com` (như 4 ảnh chụp mẫu người dùng gửi) cho trang chi tiết tướng:
- **Hệ màu & bề mặt WR-Meta:** Nền than đá đậm (`#0a0e13` / `#10161d`) kèm lưới viền mảnh sắc nét (`border-white/10`), tiêu đề lớn in hoa dứt khoát kèm nhãn kicker kỹ thuật dạng `font-mono` (`01 / LỘ TRÌNH TRANG BỊ`, `THÔNG TIN TƯỚNG / KỸ NĂNG`), màu điểm nhấn **Xanh Ngọc Bích (`#34f5a1`)** cho mục chính & Cộng hợp, **Đỏ Hồng (`#ff3b6b`)** cho Mối đe dọa, **Xanh Băng (`#38bdf8`)** cho Kèo cân bằng & Hồi chiêu, **Vàng Kim (`#f59e0b`)** cho Cốt lõi & Ngọc Siêu Cấp.
- **Sửa lỗi cắt tên đồ (`Giày Năng Lượ...`):** Cho phép tên trang bị xuống tối đa 2 dòng gọn căn giữa bên dưới khung icon (không dùng `truncate` cắt lửng tên đồ).

1. **Tab 1 — `Tổng Quan & Build` (`ChampionWrMetaBuildSection.tsx`):**
   - **Khối 1 — Lộ Trình Trang Bị & Phép Bổ Trợ (Ảnh 2):**
     - Hộp **TIPS Khởi đầu** nền tối viền mảnh ngay phía trên dải đồ.
     - Thanh ngang 4 cụm ngăn rõ: **PHÉP BỔ TRỢ** · **KHỞI ĐẦU** (`+`) · **CỐT LÕI** (`+`) · **GIÀY** (`→ T3`), mỗi ô khung vuông sắc cạnh, bấm/chạm xem đủ **Giá vàng · Công dụng ngắn · Chỉ số · Nội tại/Kích hoạt · TIPS thực chiến · Mảnh ghép**.
     - Hộp **TIPS Cốt lõi & Giày T3** ngay dưới thanh Core.
     - **Lộ trình 6 món hoàn chỉnh (`EXAMPLE BUILD`)** có dấu `+` / `⇄` ngăn giữa và **nút tròn `⇄` mở Đồ Thay Thế** ngay dưới ô 5 & ô 6 (hiển thị đủ các món thay thế kèm công dụng ngắn & TIPS chi tiết!).
   - **Khối 2 — Bảng Ngọc 5 Ô Kiểu Trục Dọc WR-Meta (Ảnh 3):**
     - Đoạn giải thích tổng thể 5 viên ngọc ngay dưới tiêu đề `BẢNG NGỌC`.
     - **Cột dọc nối tâm theo phong cách WR-Meta**: Biểu tượng tròn lớn (`56×56`, viền phát sáng theo màu nhánh) bên trái, nối dọc từ **Ngọc Siêu Cấp** → **Nhánh Chính (3 viên)** → **Nhánh Phụ (1 viên)**; bên phải là **3 tầng chữ chuẩn** (Tên in hoa · Nhãn công dụng có màu · Mô tả công dụng & con số chi tiết kiểu monospace) + **nút tròn `⇄` mở Ngọc Thay Thế** bên phải cùng!
   - **Khối 3 — Bộ Build Cộng Đồng WR-Meta**.
   - **Khối 4 — Ma Trận Nâng Kỹ Năng Cấp 1 → 15 Thật**.
   - **Khối 5 — Khả Năng & Mẹo Tương Tác (`[P] [Q] [W] [E] [R]` — Ảnh 4):**
     - Hàng 5 ô icon kỹ năng lớn (`56×56`) căn đều ở trên cùng với huy hiệu góc `P / Q / W / E / R` và viền xanh ngọc `#34f5a1` khi đang chọn.
     - Bố cục 2 cột bên dưới: **Cột trái** (Icon + Nhãn hiệu ứng viền xanh + Tên chiêu in hoa lớn + Hồi chiêu / Năng lượng + **Mô tả đầy đủ cơ chế Tốc Chiến thật** + đường kẻ chia + **MẸO VỀ KỸ NĂNG**); **Cột phải** (**VIDEO MINH HỌA** phát trực tiếp MP4 từ WR-Meta với ảnh poster & nút Play xanh ngọc!).
2. **Tab 2 — `Cách Chơi & Combo` (`ChampionGameplayGuideSection.tsx` — `Q1 = B`):**
   - **Phần chính (100% từ `wr-meta.com` — phong cách thẻ kỹ thuật viền mảnh + số mục `01 /`, `02 /`, `03 /`):**
     - **Combo Kỹ Năng WR-Meta**: chuỗi phím `Q → W → R1 → E → AA → AA → R2 → AA → R3 → AA → Q` + hướng dẫn từng nhịp.
     - **Điểm Mạnh & Điểm Yếu WR-Meta**: 2 cột xanh ngọc / đỏ hồng đầy đủ.
     - **Mẹo Thực Chiến 3 Phần WR-Meta**: *01 / Đi đường gặp Ahri* · *02 / Chiến thuật đối đầu Ahri* · *03 / Ngưỡng sức mạnh thật của Ahri*.
   - **Ngăn gập phụ cuối Tab 2 (`Q1 = B`):** `<details>` **"Tham khảo thêm: Hướng dẫn nguyên văn từ WRChina Guida"** (kèm `<InlineSkillText />` gắn icon chiêu trong dòng!).
3. **Tab 3 — `Kèo, Đồng Minh & Đồ Khắc Chế` (`ChampionCounterAndSynergySection.tsx` — Ảnh 5):**
   - **2 cột lưới thẻ ảnh chân dung tướng lớn y hệt Ảnh 5:**
     - Trái **MỐI ĐE DỌA** (tiêu đề đỏ hồng `#ff3b6b` · thanh 4 tab viền vuông có ô đếm: `NHẸ [7]` · `CÂN BẰNG [15]` · `LỚN [14]` · `CỰC KHÓ [3]`).
     - Phải **SỰ CỘNG HỢP** (tiêu đề xanh ngọc `#34f5a1` · thanh 4 tab viền vuông có ô đếm: `THẤP [3]` · `ỔN [3]` · `MẠNH [7]` · `LÝ TƯỞNG [7]`).
     - Tab công khai hiện **lưới thẻ chân dung tướng lớn** kèm tên tiếng Việt chuẩn + mũi tên `↗` bấm sang thẳng trang tướng; tab khóa PRO ghi rõ trạng thái khóa PRO của WR-Meta.
   - **Đồ Khắc Chế Ahri**: đủ 3 nhóm kèm **mô tả nhóm** + bấm/chạm từng món xem **đủ giá vàng, chỉ số, nội tại & TIPS công dụng**.
4. **Tab 4 — `Chỉ Số, Độc Lạ & Bản Vá` (`ChampionDetailPage.tsx`):**
   - Bảng 10 chỉ số gốc WR-Meta tương tác theo Cấp `1 → 15` (chọn nhanh `LV 1 | LV 5 | LV 10 | LV 15` + thanh kéo 1–15 y hệt WR-Meta!) + bảng Wiki chi tiết.
   - **Đủ 8 bản vá thật (`7.3 → 4.3C`) dịch 100% tiếng Việt** (0 câu tiếng Anh sót!).
   - Giáo án Độc Lạ cá nhân.

---

## 4. Kiểm Thử Khóa Mới & Bảo Toàn Toàn Hệ Thống

- Thêm & khóa SHA-256 **`tests/29-wrmeta-full-ahri-master-template.test.ts`** (tổng **25 tệp khóa**): kiểm chứng 10/10 khu vực của `ahri.json` (đồ thay thế, ngọc 3 tầng + ngọc thay thế, 5 chiêu cơ chế Tốc Chiến thật không còn *"hạ 9 lính"* + mẹo + video, lưới kèo/đồng minh đủ bộ đếm 8 tab, đồ khắc chế có mô tả & tips, Combo, Tips 3 phần, Điểm mạnh/Điểm yếu, 10 chỉ số DNA, 8 bản vá sạch tiếng Việt) + kiểm chứng `Q1 = B` trên UI.
- Bảo toàn **100% 24 tệp kiểm thử cũ (`tests/01..28`)** — không chỉnh sửa bất kỳ tệp test nào đã khóa.
