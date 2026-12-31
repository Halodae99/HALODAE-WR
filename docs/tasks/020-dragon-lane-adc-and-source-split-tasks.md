# TASKS 020 — Danh Sách Đầu Việc Chi Tiết

| Mã | Đầu việc | Tệp đích | Tiêu chí xong |
|---|---|---|---|
| **T20.1** | Tạo & khóa bộ kiểm thử hợp đồng `tests/34`, xác nhận TDD RED trước khi sửa code | `tests/34-dragon-lane-adc-and-source-split.test.ts`, `docs/tasks/020-test-lock-manifest.md` | 4/4 test FAIL đúng nguyên nhân, chốt SHA-256 |
| **T20.2** | Vá bảng dịch đường `CN_LANE_MAP` bổ sung `射手`, `双人路`, `下路` → `'dragon'` | `scripts/sync/adapters/cn-adapter.ts` | Không còn tướng `射手` nào rơi về mặc định `'baron'` |
| **T20.3** | Bổ sung `fetchWrMetaLaneDirectory()` & `reconcileChampionLanesWithWrMeta()` đối chiếu đường từ `wr-meta.com/meta/` và cập nhật `lane` sạch cho `builds-wrmeta` | `scripts/sync/adapters/wrmeta-adapter.ts`, `scripts/sync/run-sync.ts` | Làn đường của tướng & build khớp `wr-meta.com` (`duo → dragon`), không kế thừa `lane` cũ bị sai |
| **T20.4** | Cập nhật dữ liệu live cho 23 tướng AD về Đường Rồng, giữ nguyên 100% 5 bậc rank `meta-cn.json` và `0` ảnh `gtimg` | `public/data/dictionary.json`, `public/data/builds-wrmeta.json`, `public/data/quick-guides.json` | 19 AD thuần = `['dragon']`, Kalista/Vayne = `['dragon','baron']`, Corki = `['dragon','mid']`, Senna = `['support','dragon']`, 22 AD build `lane='dragon'` |
| **T20.5** | Chạy toàn bộ 34/34 test suite, `tsc --noEmit`, `npm run build`, đối chiếu 30/30 SHA-256, push & xác minh CI + live `#/tuong` | `docs/tasks/020-dragon-lane-adc-and-source-split-converge.md` | 34/34 PASS, 30/30 lock nguyên vẹn, CI `success`, live lọc Đường Rồng đủ 23 tướng |
