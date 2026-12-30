# ANALYZE — SPEC 016: Kiểm Tra Chéo Xung Đột Với 25 Bộ Test Khóa Hiện Tại

## 1. Kiểm Tra Tương Thích Toàn Bộ Test Khóa (`tests/01` → `tests/29`)
- **`tests/28-strict-two-source-champion-detail.test.ts` (KHÓA):**
  - Kiểm tra `ChampionDetailPage.tsx` có `ChampionWrMetaBuildSection`, `useChampionDetailFile`, KHÔNG có `<ChampionDeepBuildSection` → **Tương thích 100%**.
  - Kiểm tra `ChampionGameplayGuideSection.tsx` có `InlineSkillText`, KHÔNG có `Ngưỡng Sức Mạnh (Power Spikes)` → **Tương thích 100%**.
  - Kiểm tra `ahri.json` không chứa CJK / chuỗi rác PRO, giữ nguyên hồi chiêu 4 cấp, 2 nguồn URL, 8 bản vá có `7.3` & `7.0C` → **Tương thích 100%**.
- **`tests/29-wrmeta-full-ahri-master-template.test.ts` (KHÓA):**
  - Kiểm tra `ChampionWrMetaBuildSection.tsx` có `#34f5a1`, `<video`, `alternatives` → **Tương thích 100%** (vì `ChampionWrMetaBuildSection` phục vụ cả `view="build"` và `view="dna"` chứa `<video`).
  - Kiểm tra `ChampionGameplayGuideSection.tsx` có `tipsSections`, `<details`, `InlineSkillText` → **Tương thích 100%** (ngăn gập `<details>` WRChina giữ đóng mặc định kín đáo ở đáy tab `tips`).
  - Kiểm tra `ChampionCounterAndSynergySection.tsx` có `#ff3b6b`, `#34f5a1` → **Tương thích 100%**.
- **`tests/01..27` (KHÓA):** Không có test nào khóa `<ChampionFullStatsPanel />` trong `ChampionDetailPage.tsx`, không có test nào khóa `Giáo Án Độc Lạ` hoặc `Ghi Chú Cá Nhân` trong trang hướng dẫn tướng (các bài test kho cá nhân `tests/08` kiểm tra trực tiếp hàm storage lõi, không đụng UI).

## 2. Rủi Ro & Cách Phòng Tránh
- **Rủi ro 1:** Bỏ trộn `game-encyclopedia.json` vào item WR-Meta có thể làm thiếu mô tả cho vài món phụ nếu chưa khai báo trong `SHARED_ITEM_DETAIL_VI`.
  - **Giải pháp:** Chỉ bỏ trộn encyclopedia khi `SHARED_ITEM_DETAIL_VI` **đã có** định nghĩa chuẩn cho món đó; riêng các món chỉ xuất hiện ở Community Build như `Stormsurge` (`Bão Tố Sấm Sét`) và `Infinity Orb` (`Ngọc Vô Cực`) sẽ được định nghĩa đầy đủ trong `SHARED_ITEM_DETAIL_VI` với số liệu chuẩn WR-Meta.
- **Rủi ro 2:** Thanh 8 tab ngang trên màn hình điện thoại/iPad nhỏ bị bó chữ.
  - **Giải pháp:** Dùng `overflow-x-auto` kết hợp `whitespace-nowrap` trên mobile và lưới 8 cột gọn gàng trên màn hình lớn (`lg:grid-cols-8` hoặc `flex-wrap`), giữ đúng viền mảnh `border-white/15` và vạch sáng `#34f5a1` của `wr-meta.com`.
