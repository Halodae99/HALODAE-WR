# SPEC 020 — Sửa Sạch 23 Tướng AD Về Đường Rồng & Chốt Phân Vai Nguồn Dữ Liệu

> **Trạng thái:** Cổng 1/2 — Chờ chủ dự án duyệt Spec + Plan + Checklist.  
> **Phạm vi:** `scripts/sync/adapters/cn-adapter.ts`, `scripts/sync/adapters/wrmeta-adapter.ts`, `scripts/sync/run-sync.ts`, `public/data/dictionary.json`, `public/data/builds-wrmeta.json`, `public/data/quick-guides.json`.  
> **Giữ nguyên 100%:** Toàn bộ 29 tệp test đã khóa (`tests/01..33`), dữ liệu 5 bậc rank của `public/data/meta-cn.json`, `0% AI` trong app, `0` ký tự Trung Quốc và `0` URL ảnh `game.gtimg.cn`.

---

## 1. Bối Cảnh & Lỗi Cần Sửa Triệt Để
- Trước Spec 020, `scripts/sync/adapters/cn-adapter.ts` khai báo bảng dịch `CN_LANE_MAP` thiếu khóa `'射手': 'dragon'` (nhãn đường Xạ Thủ thực tế trong `hero_list.js`).
- Hậu quả: Toàn bộ **23 tướng Xạ Thủ (AD)** không khớp bảng dịch, trong đó:
  - **21 tướng AD thuần** rơi vào nhánh dự phòng `['baron']` (Đường Baron / Top), làm bộ lọc **Đường Rồng** trên `#/tuong` trống rỗng (`0` tướng).
  - **2 tướng 2 đường** (`Corki`, `Senna`) mất làn `'dragon'`.
  - `public/data/builds-wrmeta.json` cũng bị kéo theo `lane: 'baron'` cho 21 tướng AD vì kế thừa `champion.primaryLanes[0]`.

## 2. Yêu Cầu Nghiệp Vụ Đã Chốt Với Chủ Dự Án
1. **Phân tách vai trò 2 nguồn dữ liệu rõ ràng:**
   - **Thông tin tướng & Đường đi chuẩn (`dictionary.json`, `builds-wrmeta.json`, `#/tuong`):** Đối chiếu chuẩn theo **`wr-meta.com`** (`wr-meta.com/meta/` `data-lane="duo|solo|jungle|mid|support"`), kết hợp vá triệt để bảng dịch đường trong `cn-adapter.ts`.
   - **Bảng Meta & Xếp Hạng (`meta-cn.json`, `#/meta`):** **Giữ nguyên đủ 5 bậc rank thật** (*Kim Cương+, Cao Thủ+, Thách Đấu+, Tối Cao, Huyền Thoại*) từ nguồn `wrchina.gg` / API rank Tốc Chiến CN.
2. **Sửa sạch toàn bộ 23 tướng AD về đúng Đường Rồng (`dragon`):**
   - **19 tướng AD thuần (`['dragon']`, xóa sạch `'baron'`):** Ashe, Caitlyn, Draven, Ezreal, Jhin, Jinx, Kai'Sa, Kog'Maw, Lucian, Miss Fortune, Samira, Sivir, Smolder, Tristana, Twitch, Varus, Xayah, Yunara, Zeri.
   - **2 tướng Xạ Thủ đánh mạnh cả Đường Rồng & Đường Baron (`['dragon', 'baron']`):** Kalista, Vayne *(Đường Rồng đứng đầu, giữ thêm Đường Baron khớp meta `wr-meta.com` + `meta-cn.json`)*.
   - **2 tướng đa đường khôi phục Đường Rồng:** Corki → `['dragon', 'mid']`; Senna → `['support', 'dragon']`.
3. **Đồng bộ nhất quán `builds-wrmeta.json` & `quick-guides.json`:**
   - Toàn bộ 22 tướng có `primaryLanes[0] === 'dragon'` được cập nhật `lane: 'dragon'` trong `public/data/builds-wrmeta.json` (xóa sạch `lane: 'baron'` sai cũ).
   - `wrmeta-adapter.ts` bổ sung bước lấy làn đường thật từ `wr-meta.com/meta/` (`solo→baron`, `jungle→jungle`, `mid→mid`, `duo→dragon`, `support→support`) và trang chi tiết từng tướng để không bao giờ giữ nhầm `lane` cũ từ cache khi chạy đồng bộ về sau.
4. **Không làm sai lệch các bộ dữ liệu khác:**
   - `public/data/meta-cn.json` giữ đủ 5 bậc rank & đủ 5 đường (`baron`, `jungle`, `mid`, `dragon`, `support`).
   - Toàn bộ URL ảnh sạch (`wr-meta.com`, Riot Data Dragon, LoL Wiki) giữ nguyên `0` link `game.gtimg.cn`, `0` chữ Trung Quốc.
