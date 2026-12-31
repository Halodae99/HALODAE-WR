# SPEC 021 — Đủ 174 Tướng (144 + 30 Sắp Ra Mắt), Đa Vai Trò, Bảng Ngọc & Combo/Mẹo/Mạnh-Yếu Chuẩn 100% WR-Meta

> **Trạng thái:** Cổng 1/2 — Chờ chủ dự án duyệt Spec + Plan + Checklist.  
> **Phạm vi:** `scripts/sync/adapters/wrmeta-adapter.ts`, `scripts/sync/adapters/wrmeta-detail-adapter.ts`, `scripts/sync/translations/wrmeta-ahri-vi.ts`, `scripts/sync/cli.ts`, `src/core/types/index.ts`, `src/core/types/champion-detail-file.ts`, `src/shared/DataContext.tsx`, `src/shared/WrMetaIcons.tsx`, `src/features/champion-guide/ChampionCatalogPage.tsx`, `src/features/champion-guide/ChampionDetailPage.tsx`, `src/features/champion-guide/ChampionWrMetaBuildSection.tsx`, `src/features/champion-guide/ChampionGameplayGuideSection.tsx`, `public/data/dictionary.json`, `public/data/upcoming-champions.json`, `public/data/champions/*.json`.  
> **Giữ nguyên 100%:** Toàn bộ 30 tệp test đã khóa (`tests/01..34`), 23 tướng AD Đường Rồng (`Spec 020`), `meta-cn.json` 5 bậc rank, `0` ảnh `game.gtimg.cn`, `0` chữ Trung Quốc, `0% AI`.

---

## 1. Phần A — Đa Vai Trò WR-Meta (144/144 Tướng Đang Chơi) & Sửa Kẹt Bộ Lọc
- Đồng bộ đủ 6 danh mục vai trò từ `wr-meta.com` (`/assassins/`, `/fighters/`, `/mages/`, `/marksmans/`, `/supports/`, `/tanks/`) vào `dictionary.json` → **98/144 tướng có ≥ 2 vai trò** (`Ahri` đủ `Sát Thủ + Pháp Sư`, `Hỗ Trợ` lên `39`, `Sát Thủ` lên `30`, `Pháp Sư` `61`, `Đỡ Đòn` `36`, `Đấu Sĩ` `46`, `Xạ Thủ` `31`).
- Sửa kẹt bộ lọc Đường ở `ChampionCatalogPage.tsx`: bấm vai trò từ Sidebar tự reset `lane` về `'all'`, hiển thị bộ đếm số lượng tướng và nhãn đủ 2 vai trò trên thẻ tướng.

## 2. Phần B — Tích Hợp Đủ 30 Tướng `SẮP RA MẮT (COMING SOON)` Từ `wr-meta.com` (Tổng 174/174 Tướng)
- Lưu đủ 30 tướng `COMING SOON` (`Anivia, Aphelios, Azir, Bel'Veth, Briar, Cassiopeia, Elise, Gangplank, Illaoi, Ivern, Karthus, Kled, LeBlanc, Locke, Malzahar, Naafiri, Neeko, Qiyana, Quinn, Renata Glasc, Sejuani, Shaco, Tahm Kench, Taric, Trundle, Udyr, Xerath, Yorick, Zaahen, Zac`) vào `public/data/upcoming-champions.json` (ảnh gốc `wr-meta.com/uploads/`, tên/danh hiệu & 5 kỹ năng tiếng Việt Riot Data Dragon `vi_VN`, link `wr-meta.com`).
- Hiển thị liền mạch trong `Hướng Dẫn Tướng` (`#/tuong`) với nhãn **`SẮP RA MẮT`** → khớp **100% số lượng 6 tab vai trò trên `wr-meta.com`** (`Sát Thủ 36`, `Đấu Sĩ 55`, `Pháp Sư 70`, `Xạ Thủ 33`, `Hỗ Trợ 43`, `Đỡ Đòn 38`, **tổng 174 tướng**). Bấm vào từng tướng mở được trang `/tuong/<id>` xem Hero + 5 kỹ năng tiếng Việt + link `wr-meta.com`.

## 3. Phần C — Chuẩn Hóa 100% Bảng Ngọc Theo `wr-meta.com` (Ảnh đối chiếu Fiora)
- **Màu động theo Nhánh Ngọc & Ngọc Siêu Cấp** (cả Bảng Ngọc chính lẫn 5 vòng tròn Build Cộng Đồng): `Kiên Định` xanh lá `#2bff65`, `Áp Đảo` đỏ hồng `#ff1c5c`, `Chuẩn Xác` vàng `#ffbc00`, `Pháp Thuật` xanh lam `#6093ff`, `Cảm Hứng` xanh ngọc `#47d7ff`; `Chinh Phục / Nhịp Độ / Bước Chân / Sẵn Sàng Tấn Công` vàng `#ffbc00`; `Sốc Điện` đỏ hồng `#ff1c5c`; `Quyền Năng / Dư Chấn` xanh lá `#2bff65`; `Aery / Tăng Tốc Pha / Thiên Thạch` xanh lam `#6093ff`; `Nâng Cấp Băng Giá / Đòn Phủ Đầu` xanh ngọc `#47d7ff`.
- **5 biểu tượng SVG nhánh ngọc thật (`RuneTreeIconSvg`) + viền vòng tròn đôi** thay cho `<Shield>`/`<Sparkles>`.
- Phủ **100% `shortTagVi` & mô tả tiếng Việt bản 7.3i** cho toàn bộ ngọc (Việt hóa `Battle Zeal` → `Nhiệt Huyết Chiến Đấu`, cập nhật `Tác Động Bất Chợt` sang **sát thương chuẩn 7.3i**, không còn viên ngọc nào trống `shortTagVi`/`shortDescVi` trong `public/data/champions/*.json`).

## 4. Phần D — Chuẩn Hóa 100% Combo, Mẹo Chơi & Điểm Mạnh/Điểm Yếu Theo `wr-meta.com` (Ảnh đối chiếu Ahri Combo)
1. **Tab `Combo` (`ChampionGameplayGuideSection.tsx` + `wrmeta-detail-adapter.ts`):**
   - Bổ sung `videoUrl` & `posterUrl` thật từ `wr-meta.com` cho từng combo (`Ahri Standard All-In.mp4`, `Fiora Standard All-In.mp4`, `Jinx Flash All-In.mp4`, `Lee Sin Protobelt Chinese Insec.mp4`, `Thresh Flash Engage.mp4`...) và **sửa lỗi lặp đôi bước combo (`E>E>R>R`)** trong parser `.wrm2-combo-step`.
   - Thiết kế **bố cục 2 cột chuẩn `wr-meta.com` (`lg:grid-cols-12`)**:
     - **Trái (`5/12`):** Trình phát `<video controls poster={...}>` kèm khung nút Play viền xanh neon (`▶`).
     - **Phải (`7/12`):** Dãy **ô ảnh kỹ năng lớn (`56×56px`)** lấy trực tiếp ảnh chiêu `Q/W/E/R` của tướng + **ảnh thanh kiếm `AA` (`https://wr-meta.com/uploads/aa.png`)** + **ảnh Tốc Biến `F`**, nối bằng dấu `>` mảnh, gắn **nhãn phím viền màu nằm giữa cạnh dưới** (`Q` vàng, `W` xanh lá, `E` xanh lam, `R1/R2/R3` đỏ hồng, `AA` vàng).
     - **Bên dưới:** Đoạn dẫn nhập + lời giải thích chi tiết bằng font monospace có icon kỹ năng lồng ngay trong câu (`InlineSkillText`).
2. **Tab `Mẹo Chơi` (`view === 'tips'`):**
   - Chuyển từ 3 cột hẹp chật sang **bố cục thẻ editorial xếp dọc rộng thoáng chuẩn `.wrm2-legacy-editorial` của `wr-meta.com`**: header có icon đường + tiêu đề xanh neon, mỗi phần là 1 thẻ tối `#0c0f10` viền `#263036` có thanh đầu mục (`01 / LỜI KHUYÊN CHIẾN THUẬT` + tiêu đề lớn + nhãn phải `HƯỚNG DẪN`) và các đoạn văn đọc thoáng kèm icon kỹ năng màu trong dòng.
   - Sửa parser `#wrm2-guide-panel-tips` để trích đủ `tipsSections` tiếng Việt cho toàn bộ 5 tướng mẫu (`ahri`, `fiora`, `jinx`, `leesin`, `thresh`), xóa tình trạng `tipsSections: []` rỗng ở 4 tướng ngoài Ahri.
   - Giữ ngăn gập `<details>` kín đáo ở cuối (bảo toàn khóa test `tests/29`).
3. **Tab `Mạnh & Yếu` (`view === 'con'`):**
   - Chuyển từ nền nhuộm xanh/hồng sang **2 thẻ tối sắc nét chuẩn `#wrm2-guide-panel-con` của `wr-meta.com`** (`bg-[#0c0f10] border border-[#263036]`): thanh đầu mục `01 / PHÂN TÍCH KÈO ĐẤU` · **`ĐIỂM MẠNH`** (`#1cfb8c`) + nhãn **`LỢI THẾ`**; `02 / PHÂN TÍCH KÈO ĐẤU` · **`ĐIỂM YẾU`** (`#ff1c5c`) + nhãn **`RỦI RO`**, tách rõ từng đoạn phân tích đầy đủ cho cả 5 tướng mẫu (`ahri`, `fiora`, `jinx`, `leesin`, `thresh`).
