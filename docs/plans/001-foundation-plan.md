# PLAN 001 — Kế Hoạch Kỹ Thuật & Kiến Trúc Nền Móng HALODAE WR

- **Trạng thái quy trình:** Bước 3/9 — PLAN *(Chờ Tech Lead duyệt — Cổng 3/5)*
- **Bám sát:** [constitution.md](../constitution.md) · [001-foundation-spec.md](../specs/001-foundation-spec.md)
- **Tài khoản GitHub triển khai:** `Halodae99` → dự kiến URL: `https://halodae99.github.io/HALODAE-WR/`

---

## 1. Kết Quả Kiểm Chứng Thực Tế 3 Nguồn Dữ Liệu (Đã Chạy Thử Thành Công)

Trước khi chọn công nghệ, hệ thống đã kiểm tra kết nối trực tiếp tới cả 3 nguồn dữ liệu và môi trường máy cá nhân (`Node v24.22`, `npm 11.19`, `Git 2.56`, tài khoản GitHub `Halodae99`):

| Nguồn dữ liệu | Endpoint đã kiểm chứng | Kết quả thực tế | Dữ liệu khai thác |
| :--- | :--- | :--- | :--- |
| **1. wrchina.gg / Nguồn CN chính chủ** | `game.gtimg.cn/.../hero_list.js`, `equip.js`, `rune.js`, `skill.js` và `mlol.qt.qq.com/.../hero_rank_list_v2` | **HTTP 200 JSON** (không chặn, dữ liệu cập nhật ngày gần nhất) | **144 tướng WR**, ảnh HD, toàn bộ trang bị/ngọc/phép, tỉ lệ thắng–chọn–cấm & biến động theo **5 bậc rank × 5 đường** |
| **2. wr-meta.com** | `https://wr-meta.com/` và `https://wr-meta.com/<id>-<slug>.html` | **HTTP 200 HTML** trực tiếp (không cần trình duyệt ảo nặng nề) | Build chuẩn, trang bị tình huống, giày/phù phép, bảng ngọc, thứ tự nâng chiêu, danh sách khắc chế |
| **3. LoL Wiki (WR)** | `https://wiki.leagueoflegends.com/en-us/api.php` (kèm User-Agent chuẩn MediaWiki) | **HTTP 200 JSON** | `Module:WRItemData/data` (chỉ số & nội tại duy nhất trang bị WR), trang `WR:<Tướng>` & `WR:<Tướng>/Patch history` |
| **Từ điển Việt hóa gốc** | Riot Data Dragon `vi_VN` + bảng chuẩn hóa thuật ngữ Tốc Chiến nội bộ | **HTTP 200 JSON** | Tên tiếng Việt chuẩn game + bảng ánh xạ độc quyền Tốc Chiến (đảm bảo 100% tiếng Việt) |

---

## 2. So Sánh 3 Phương Án Kiến Trúc & Đề Xuất

### Phương án A *(Khuyên dùng — Recommended)*: Kiến Trúc Web Tĩnh PWA + Đường Ống Đồng Bộ Tự Động Trên GitHub
- **Công nghệ:** `React 19 + TypeScript + Vite + Tailwind CSS + PWA` (giao diện) + `Node.js/TypeScript` (động cơ đồng bộ 3 nguồn) + `GitHub Actions` (tự động đồng bộ mỗi ngày & nút "Đồng bộ ngay") + `GitHub Pages` (xuất bản miễn phí).
- **Lý do phù hợp nhất:**
  - Khớp tuyệt đối yêu cầu **"tạo thành 1 trang web nhờ GitHub, dùng cả máy tính lẫn điện thoại"**.
  - **Miễn phí 100% vĩnh viễn**, không phải thuê hay bảo trì server ngoài.
  - **Siêu nhanh lúc đang vào trận (< 50ms):** Toàn bộ dữ liệu 3 nguồn sau khi chuẩn hóa được đóng gói thành JSON tĩnh siêu nhẹ tải về trình duyệt và lưu đệm PWA — kể cả mạng điện thoại chập chờn vẫn tra cứu Cấm/Chọn, Trong trận, Cẩm nang 30 giây tức thì.
  - **An toàn tuyệt đối cho dữ liệu cá nhân:** Sổ tay giáo án & chỉnh sửa cẩm nang lưu trong `IndexedDB/localStorage` + hỗ trợ **Xuất/Nhập file JSON** (và sẵn điểm nối để mở rộng đồng bộ máy tính ↔ điện thoại qua GitHub Gist riêng tư ở bản nâng cấp sau).
- **Đánh đổi:** Nút **"Đồng bộ ngay"** khi bấm trên điện thoại sẽ kích hoạt GitHub Actions mất khoảng 1–2 phút để kéo mới dữ liệu và tự cập nhật web (với dữ liệu meta cập nhật theo ngày/patch thì hoàn toàn hợp lý).

### Phương án B: Web Full-Stack có Server & Database Cloud (`Next.js + Supabase + Vercel`)
- **Ưu điểm:** Đồng bộ ghi chú cá nhân thời gian thực giữa máy tính & điện thoại qua database cloud.
- **Đánh đổi:** Phải quản lý thêm nhiều dịch vụ ngoài GitHub, giới hạn thời gian chạy cào 3 nguồn trên gói miễn phí, phụ thuộc độ trễ mạng server mỗi lần thao tác trong trận.

### Phương án C: HTML/JS Thuần Không Có TypeScript & Bộ Test Hiện Đại
- **Ưu điểm:** Dựng file ban đầu nhanh.
- **Đánh đổi:** Rất dễ biến thành "Vibe Coding", rối cấu trúc khi dự án mở rộng 4 trụ cột + 144 tướng + thuật toán Cấm/Chọn và khó khóa bộ kiểm thử chặt chẽ ở Bước 7.

> **Đề xuất của Tech Lead AI:** Chọn **Phương án A** làm nền móng vĩnh viễn cho **HALODAE WR**.

---

## 3. Kiến Trúc Module & Cấu Trúc Thư Mục Nền Móng

Thiết kế chia rõ **3 Tầng Độc Lập** để sau này thêm tính năng mới, thêm nguồn dữ liệu thứ 4, hay đổi giao diện đều không đụng vào lõi:

```text
HALODAE-WR/
├── .github/workflows/
│   ├── sync-data.yml                # Tự động đồng bộ 3 nguồn mỗi ngày (cron) + nút Đồng bộ ngay
│   └── deploy-pages.yml             # Chạy bộ Test đã khóa → Build → Deploy GitHub Pages
├── docs/                            # Bộ hồ sơ SDD (Constitution, Spec, Plan, Checklist, Tasks)
├── scripts/sync/                    # TẦNG 1: ĐƯỜNG ỐNG ĐỒNG BỘ 3 NGUỒN (Node 24 + TS)
│   ├── adapters/
│   │   ├── cn-adapter.ts            # Nguồn 1: Tencent CN (144 tướng, rank 5×5, đồ, ngọc, phép)
│   │   ├── wrmeta-adapter.ts        # Nguồn 2: wr-meta.com (build chuẩn, ngọc, khắc chế)
│   │   └── wiki-adapter.ts          # Nguồn 3: LoL Wiki WR (chỉ số gốc, nội tại duy nhất, patch)
│   ├── normalizer/
│   │   ├── dictionary-vi.ts         # Từ điển Canonical ID ↔ CN ↔ EN ↔ 100% Tiếng Việt chuẩn
│   │   ├── guide-builder-vi.ts      # Bộ sinh Cẩm nang dạy chơi 30 giây phủ 100% tướng
│   │   └── snapshot-history.ts      # Lưu ảnh chụp meta theo ngày & tính biến động trend
│   └── run-sync.ts                  # Điều phối chống sập cục bộ (1 nguồn lỗi không sập 2 nguồn kia)
├── public/data/                     # TẦNG 2: KHO TRI THỨC HỢP NHẤT TĨNH (JSON siêu nhẹ)
│   ├── sync-status.json             # Trạng thái từng nguồn, bản ghi, patch, thời điểm cập nhật
│   ├── dictionary.json              # Toàn bộ Tướng (~144), Trang bị, Ngọc, Phép (100% Tiếng Việt)
│   ├── meta-cn.json                 # Bảng xếp hạng CN 5 bậc × 5 đường + lịch sử biến động
│   ├── builds-wrmeta.json           # Build chuẩn, ngọc, khắc chế từ WR-Meta
│   ├── mechanics-wiki.json          # Thông số kỹ năng gốc & lịch sử bản vá từ LoL Wiki
│   └── quick-guides.json            # Cẩm nang 30 giây tiếng Việt phủ 100% tướng
├── src/
│   ├── core/                        # LÕI NGHIỆP VỤ THUẦN (Pure Functions — dễ khóa Test 100%)
│   │   ├── types/                   # Kiểu dữ liệu chuẩn toàn dự án (Canonical Schemas)
│   │   ├── search/                  # Tìm nhanh tiếng Việt có dấu & không dấu (< 50ms)
│   │   ├── meta-engine/             # Lọc Meta, Ngọc thô ẩn giấu, Đi trái đường, Trend mới
│   │   ├── draft-engine/            # Chấm điểm Cấm/Chọn (Khắc chế + Bù khuyết đội hình + Meta)
│   │   ├── counter-engine/          # Khắc chế Trong trận (Lối đánh/đồ địch → Đồ counter đúng hệ)
│   │   ├── guide-engine/            # Trộn Cẩm nang 30 giây + Ghi chú cá nhân không ghi đè
│   │   ├── random-engine/           # Quay Random 2 chế độ (Tấu hài 100% / Độc lạ chơi được)
│   │   └── storage/                 # TẦNG 3: Personal Lab (Lưu cục bộ + Xuất/Nhập JSON + Gist)
│   ├── features/                    # 4 KHÔNG GIAN GIAO DIỆN ĐỘC LẬP (Responsive PC + Mobile)
│   │   ├── match-assistant/         # Trụ cột 2: Vào Trận (Cấm/Chọn & Khắc Chế Trong Trận)
│   │   ├── meta-lab/                # Trụ cột 1: Nghiên Cứu Meta, Kèo Dị & Sổ Tay Giáo Án
│   │   ├── champion-guide/          # Trụ cột 3: Kho Tướng, Cẩm Nang 30 Giây & Tầng Chuyên Sâu
│   │   ├── fun-random/              # Trụ cột 4: Góc Giải Trí Random 2 Chế Độ
│   │   └── sync-center/             # Bảng Trạng Thái 3 Nguồn + Nút "Đồng bộ ngay" + Sao lưu
│   ├── shared/                      # Thanh điều hướng PC/Mobile, Tìm nhanh toàn cục, Thẻ Tướng/Đồ
│   └── App.tsx
└── tests/                           # BƯỚC 7: BỘ KIỂM THỬ TỰ ĐỘNG KHÓA CHẶT (Vitest + RTL)
```

---

## 4. Thiết Kế Chi Tiết Các Động Cơ Lõi (Core Engines)

### 4.1 Chuẩn Hóa 3 Nguồn & Bảo Toàn 100% Tiếng Việt (`dictionary-vi` & `run-sync`)
- **Canonical ID:** Dùng chuỗi chữ thường không dấu thống nhất (VD: `ahri`, `leesin`, `mortal-reminder`, `conqueror`), kèm bảng ánh xạ `cnId` (`10001`, ...) và `enSlug` (`aatrox`, `reksai`, ...).
- **Quy tắc chống sập cục bộ:** `run-sync.ts` gọi 3 adapter trong khối cô lập riêng biệt. Trước khi ghi đè file JSON trong `public/data/`, hệ thống kiểm tra tính hợp lệ (schema validation + số lượng bản ghi tối thiểu > 0). Nếu nguồn nào lỗi, giữ nguyên file JSON cũ của nguồn đó và ghi thông báo lỗi tiếng Việt vào `sync-status.json`.
- **Lịch sử Meta (`snapshot-history.ts`):** Giữ chuỗi lịch sử 30 ngày gần nhất trong `meta-cn.json` để tính chính xác `deltaWinRate` và `deltaPickRate` cho bộ lọc **Đang bùng nổ**.
- **Nút "Đồng bộ ngay" trên Web GitHub Pages:**
  - Khi chạy local trên máy tính: chạy lệnh `npm run sync` hoặc nút đồng bộ cục bộ.
  - Khi mở trên web GitHub Pages (máy tính/điện thoại): Màn hình *Trung Tâm Đồng Bộ* có 2 lối bấm cực tiện:
    1. Bấm **Kích hoạt Đồng bộ ngay trên GitHub** (gọi thẳng API `workflow_dispatch` nếu bạn đã dán Personal Access Token lưu cục bộ riêng trong trình duyệt của bạn — tuyệt đối không lưu token trong mã nguồn).
    2. Hoặc bấm nút mở thẳng trang kích hoạt workflow 1 chạm trên GitHub (không cần nhập token).

### 4.2 Thuật Toán Phân Tách 2 Nhánh: Chuẩn Meta & Hay Nhưng Độc Lạ (`meta-engine`)
- Mọi mục phân tích và giáo án đều gắn rõ nhánh `playstyleTrack: 'standard_meta' | 'off_meta_viable'` để phân biệt dứt khoát lối đánh chuẩn leo rank với lối đánh dị nhưng hiệu quả (và tách hẳn khỏi mục Random giải trí thuần túy):
- **Nhánh Chuẩn Meta (Chơi Hay):** Xếp hạng theo sức mạnh tổng hợp server CN (Tier S+/S/A, win rate + pick rate + ban rate ổn định) kết hợp build chuẩn từ `wr-meta.com`.
- **Nhánh Hay Nhưng Độc Lạ (Off-Meta Hiệu Quả):**
  - **Ngọc thô ẩn giấu (Hidden OP):** Mặc định lọc các tướng có `tỉ lệ thắng >= 51.5%` và `tỉ lệ chọn <= 4.0%` (cho phép bạn tự kéo thanh chỉnh ngưỡng ngay trên giao diện!).
  - **Đi trái đường hiệu quả (Off-role):** So sánh đường xuất hiện trong `meta-cn` với đường chính thống của tướng; nổi bật các trường hợp đi trái đường có `tỉ lệ thắng >= 50.0%`.
  - **Đang bùng nổ (Rising Trend):** Sắp xếp giảm dần theo mức tăng tỉ lệ thắng so với ảnh chụp trước đó (dùng kết hợp `win_rate_float` từ nguồn CN và lịch sử snapshot lưu riêng).
  - **Đối chiếu Chuẩn Meta vs Hay Nhưng Độc Lạ trên trang tướng:** Hiển thị 2 khối song song để thấy ngay build chuẩn khác gì hướng build dị và cơ sở tỉ lệ sát thương/hồi chiêu từ LoL Wiki chứng minh hướng dị vẫn mạnh.

### 4.3 Thuật Toán Cấm/Chọn & Khắc Chế Trong Trận (`draft-engine` & `counter-engine`)
- **Cấm/Chọn (`draft-engine`):**
  - Mỗi tướng có bộ thẻ chiến thuật chuẩn hóa: `damageType` (*Vật lý / Phép / Hỗn hợp*), `hasHardCC` (*Khống chế cứng*), `hasEngage` (*Mở giao tranh*), `isFrontline` (*Chống chịu*), `hasHealOrShield` (*Hồi phục/Lá chắn*), `isMobile` (*Cơ động*), `isBurst` (*Sốc sát thương*), `isScaling` (*Mạnh cuối trận*).
  - **Phân tích điểm khuyết đội hình ta:** Tự động kiểm tra các tướng đồng minh đã chọn để phát hiện khuyết điểm (*Toàn STVL*, *Thiếu chống chịu*, *Thiếu khống chế cứng*, *Thiếu mở giao tranh*, *Thiếu sát thương chủ lực*).
  - **Chế độ Chọn Đầu Theo Đường (Blind Pick by Lane):** Khi `allyIds.length === 0 && enemyIds.length === 0`, chuyển sang công thức Blind Pick theo đúng `lane` đã chọn (`55% Meta CN đúng đường + 30% độ an toàn ít kèo khắc chế cứng + 15% tính đa dụng ghép đội hình`), hỗ trợ chuyển nhanh 5 tab đường (*Baron / Rừng / Giữa / Rồng / Hỗ Trợ*).
  - **Công thức chấm điểm minh bạch (thang 0–100):**
    $$\text{Điểm tổng} = 0.45 \times \text{Khắc chế địch} + 0.35 \times \text{Hợp đội hình ta} + 0.20 \times \text{Meta CN}$$
  - Xuất kèm mảng `reasons: string[]` bằng **tiếng Việt dễ hiểu** giải thích cụ thể từng lý do cho mỗi tướng được đề xuất.
- **Khắc Chế Trong Trận (`counter-engine`):**
  - Bản đồ ánh xạ **Trang bị địch → Nhóm mối đe dọa** (VD: chọn *Huyết Kiếm / Giáp Tâm Linh / Búa Rìu Sát Thần* → tự kích hoạt thẻ `Địch hồi máu mạnh`; chọn *Giáp Gai / Tim Băng* → kích hoạt `Địch lên nhiều giáp`).
  - Lọc danh sách **Trang bị khắc chế** theo đúng **hệ sát thương / chất tướng bạn đang cầm** (VD: cùng mối đe dọa *Địch hồi máu mạnh*: Xạ thủ/Đấu sĩ STVL gợi ý *Lời Nhắc Tử Vong* / *Cưa Xích Hóa Kỹ*; Pháp sư gợi ý *Quỷ Thư Morello*; Đỡ đòn gợi ý *Giáp Gai*).
  - Luôn kèm **Phù phép giày khuyến nghị** + **Mẹo xử lý 2–3 dòng**.

### 4.4 Động Cơ Cẩm Nang Dạy Chơi 30 Giây Phủ 100% Tướng (`guide-engine`)
- Mỗi tướng trong ~144 tướng đều có bản ghi cẩm nang chuẩn hóa gồm đúng 7 khối theo Spec (`summary`, `difficulty`, `lanes`, `skills[5]`, `combos[2]`, `skillOrder & spells`, `gamePhases[3]`, `commonMistakes`).
- **Chiến lược phủ 100% tướng chất lượng cao:**
  - Bộ `guide-builder-vi.ts` tự động tổng hợp dữ liệu nền (vai trò, độ khó, 5 kỹ năng, thứ tự nâng chiêu, phép bổ trợ, khung lối đánh 3 giai đoạn & combo đặc trưng theo chất tướng) thành 100% tiếng Việt sạch sẽ cho toàn bộ 144 tướng ngay từ Đợt 1.
  - Kèm gói **Cẩm nang biên soạn sâu (Curated Overrides)** ngay trong kho dự án để các tướng phổ biến có nội dung cực sắc nét và dễ mở rộng dần cho mọi tướng.
  - Lớp **Chỉnh sửa cá nhân (`Personal Lab`)** trộn ưu tiên lên trên cùng: bất cứ câu chữ/combo nào bạn tự sửa cho tướng sẽ hiển thị thay thế ngay và không bao giờ bị mất khi đồng bộ lại.

### 4.5 Động Cơ Random 2 Chế Độ (`random-engine`)
- Nhận đầu vào: `mode` (`'fun'` — Tấu hài 100% | `'playable'` — Độc lạ chơi được) + `locks` (các phần người dùng khóa không quay lại: tướng, đường, phép, ngọc, giày, trang bị).
- **Chế độ Tấu hài 100%:** Chọn ngẫu nhiên đều trên toàn bộ danh sách, chỉ giữ điều kiện không trùng trang bị, không trùng phép bổ trợ, đủ 1 Ngọc Siêu Cấp + 3 Ngọc Chính khác hàng + 1 Ngọc Phụ khác nhánh, 1 Giày + 1 Phù phép + 5 Trang bị lớn.
- **Chế độ Độc lạ chơi được:** Thêm 3 luật kiểm soát chặt:
  1. Không bao giờ trùng **nhóm nội tại duy nhất** (`uniquePassiveGroup`, VD: không ra 2 món Kiếm Phép hay 2 món Xuyên Giáp %).
  2. Nếu vị trí là **Đi Rừng**, bắt buộc 1 trong 2 phép bổ trợ là **Trừng Phạt**.
  3. Loại bỏ các trang bị vô nghĩa hoàn toàn với tướng (VD: đồ thuần năng lượng cho tướng không dùng năng lượng).

---

## 5. Thiết Kế Giao Diện Thực Chiến (Máy Tính & Điện Thoại — PWA)

- **Chủ đề thị giác:** Dark Tactical Esports (nền tối xanh than sâu, điểm nhấn vàng đồng & xanh ngọc đặc trưng Tốc Chiến), dễ nhìn ban đêm, độ tương phản cao, icon tướng/đồ rõ nét.
- **Tối ưu Điện thoại (Mobile-First cho lúc vào trận):**
  - Thanh điều hướng cố định dưới đáy màn hình gồm 4 tab chính (*Vào Trận*, *Meta & Kèo Dị*, *Dạy Chơi*, *Random*) + nút Tìm nhanh/Đồng bộ trên thanh trên cùng.
  - Cài được như ứng dụng độc lập lên màn hình chính điện thoại (`manifest.webmanifest` + Service Worker caching).
- **Tối ưu Máy tính (Desktop Research Workstation):**
  - Bố cục nhiều cột giúp vừa xem Cấm/Chọn 2 bên vừa đọc bảng gợi ý ngay giữa; trang chi tiết tướng dễ chuyển giữa Cẩm nang 30 giây và Phân tích chuyên sâu 3 nguồn.

---

## 6. Chiến Lược Kiểm Thử Khóa Chặt (Chuẩn Bị Cho Bước 7)

Toàn bộ logic ở `src/core/` và `scripts/sync/` sẽ được khóa bằng bộ test tự động chạy bằng **Vitest** (không phụ thuộc mạng thật nhờ dữ liệu fixture mẫu từ 3 nguồn):
1. **Test 100% Tiếng Việt & Từ điển:** Mọi thực thể hợp lệ có tên tiếng Việt, tìm kiếm có dấu & không dấu chính xác, không rò rỉ ký tự tiếng Trung ra đầu ra hiển thị.
2. **Test Chống Sập 3 Nguồn:** Mô phỏng 1 hoặc 2 nguồn trả lỗi HTTP 500/timeout → xác nhận nguồn lỗi báo trạng thái tiếng Việt, giữ nguyên dữ liệu cũ, nguồn còn lại vẫn đồng bộ thành công.
3. **Test Bộ Lọc Meta & Kèo Dị:** Xác nhận lọc đúng Ngọc thô ẩn giấu, Đi trái đường, và Đang bùng nổ theo chênh lệch lịch sử.
4. **Test Động Cơ Cấm/Chọn & Trong Trận:** Xác nhận phát hiện đúng khuyết điểm đội hình, ưu tiên tướng vừa khắc chế địch vừa bù khuyết đồng minh, và tuyệt đối không gợi ý đồ sai hệ sát thương cho tướng bạn đang cầm.
5. **Test Cẩm Nang 30 Giây & Bảo Toàn Cá Nhân:** Xác nhận phủ đủ 100% danh sách tướng, đủ 7 khối nội dung, và ghi chú cá nhân không bao giờ bị ghi đè khi dữ liệu gốc đổi mới.
6. **Test Random 2 Chế Độ:** Xác nhận đủ thành phần, cơ chế Khóa từng phần giữ nguyên đúng phần đã khóa, chế độ *Độc lạ chơi được* không trùng nội tại duy nhất & Đi Rừng luôn có Trừng Phạt.

---

## 7. Đề Xuất Lộ Trình Sau Đợt 1 (Sẵn Sàng Mở Rộng Lâu Dài)

Nhờ kiến trúc 3 tầng & module tách rời ở trên, sau khi hoàn thành Đợt 1 chạy ổn định trên GitHub Pages, bạn có thể nâng cấp từng tính năng mà không sửa lõi:
- **Giai đoạn 2:** Đồng bộ 2 chiều Sổ tay giáo án cá nhân giữa máy tính & điện thoại tự động qua GitHub Gist riêng tư.
- **Giai đoạn 3:** Biểu đồ lịch sử biến động Meta 30 ngày trực quan + Công cụ so sánh sát thương trực diện giữa 2 bộ build (Build chuẩn vs Build độc lạ).
- **Giai đoạn 4:** Nâng cấp chất lượng chi tiết thủ công cho bộ Cẩm nang 30 giây theo từng bản cập nhật mới và thêm nguồn phân tích video/replay nếu cần.
