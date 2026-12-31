# PLAN 020 — Kế Hoạch Kỹ Thuật Sửa 23 Tướng AD Về Đường Rồng & Đồng Bộ Đường Từ WR-Meta

## 1. Kiến Trúc & Điểm Sửa Đổi
1. **[`scripts/sync/adapters/cn-adapter.ts`](../../scripts/sync/adapters/cn-adapter.ts):**
   - Mở rộng `CN_LANE_MAP` bổ sung đầy đủ các nhãn đường Xạ Thủ / Đường Rồng:
     - `'射手': 'dragon'`
     - `'双人路': 'dragon'`
     - `'下路': 'dragon'`
     - `'发育路': 'dragon'`
   - Đảm bảo không còn tướng Xạ Thủ nào rơi vào nhánh dự phòng `['baron']`.
2. **[`scripts/sync/adapters/wrmeta-adapter.ts`](../../scripts/sync/adapters/wrmeta-adapter.ts):**
   - Thêm hàm `fetchWrMetaLaneDirectory()` đọc `https://wr-meta.com/meta/` (`a.wrm2-meta-card[data-lane]`), ánh xạ `solo → baron`, `jungle → jungle`, `mid → mid`, `duo → dragon`, `support → support`.
   - Thêm hàm `reconcileChampionLanesWithWrMeta(dictionary, wrMetaLanes, metaCn)` giúp chuẩn hóa đường ưu tiên của `dictionary.champions` theo đúng `wr-meta.com` (ưu tiên đường chính từ `wr-meta.com/meta/`, giữ đường phụ thật từ `hero_list.js` / `meta-cn.json`, và loại bỏ `'baron'` nhầm khỏi nhóm AD thuần).
   - Cập nhật `parseWrMetaChampionPage(...)` và `fetchWrMetaBuilds(...)` luôn ưu tiên `lane` đúng từ `wr-meta.com` / `champ.primaryLanes[0]` thay vì kế thừa mù `previousBuild.lane` bị sai cũ.
3. **[`scripts/sync/run-sync.ts`](../../scripts/sync/run-sync.ts):**
   - Giữ nguyên luồng đồng bộ `metaCn` (5 bậc rank thật) không đổi.
   - Khi đồng bộ xong `builds` từ `wr-meta.com`, đảm bảo `dictionary.champions[*].primaryLanes` và `builds[*].lane` nhất quán với nhau (không bao giờ còn tướng AD thuần nằm ở `baron`).
4. **Cập nhật dữ liệu thực thi (`public/data/dictionary.json`, `public/data/builds-wrmeta.json`, `public/data/quick-guides.json`):**
   - Chạy script chuẩn hóa 1 lần dùng đúng hàm `fetchWrMetaLaneDirectory()` + bảng 23 tướng AD từ `wr-meta.com/meta/` & `meta-cn.json` (không chạm tới `avatarUrl`/`iconUrl` sạch và không làm mất dữ liệu 5 bậc rank của `meta-cn.json`).
   - Tái sinh `quick-guides.json` đồng bộ với `dictionary.json` & `builds-wrmeta.json`.

## 2. Thứ Tự Triển Khai & Kiểm Chứng
1. **Bước 7 (Test Lock):** Tạo `tests/34-dragon-lane-adc-and-source-split.test.ts`, xác minh chạy **TDD RED** trước khi sửa code/data, khóa SHA-256 vào `docs/tasks/020-test-lock-manifest.md`.
2. **Bước 8 (Implement):** Sửa `cn-adapter.ts`, `wrmeta-adapter.ts`, `run-sync.ts`, cập nhật `dictionary.json`, `builds-wrmeta.json`, `quick-guides.json`.
3. **Bước 9 (Converge & Deploy Live):**
   - Chạy `npx tsc --noEmit`, `npx vitest run --fileParallelism=false` (**34/34 file PASS**), `npm run build` PWA xanh, kiểm chứng **30/30 tệp test khóa SHA-256 nguyên vẹn**.
   - Đẩy `origin main`, xác minh GitHub Actions `conclusion=success`, `build-version.json` HTTP 200, và kiểm tra trực tiếp bộ lọc **Đường Rồng (`23` tướng)** & **Đường Baron** trên live `#/tuong`.
