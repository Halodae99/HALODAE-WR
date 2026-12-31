# CONVERGE 020 — Biên Bản Hội Tụ Spec 020 (23 Tướng AD Đường Rồng & Phân Vai Nguồn)

## 1. Đối Chiếu Từng Yêu Cầu Spec 020 Với Mã Nguồn & Dữ Liệu Thực Tế
| Hạng mục | Yêu cầu Spec 020 | Tệp đã triển khai | Kết quả xác minh |
|---|---|---|---|
| **C20.1 — Vá bảng dịch CN + Đồng bộ đường WR-Meta** | Bổ sung `射手`/`双人路`/`下路` → `dragon` trong `cn-adapter.ts`; thêm `fetchWrMetaLaneDirectory` (`duo → dragon`) & `reconcileChampionLanesWithWrMeta` trong `wrmeta-adapter.ts`, gắn vào `run-sync.ts` & `cli.ts` | `scripts/sync/adapters/cn-adapter.ts`, `scripts/sync/adapters/wrmeta-adapter.ts`, `scripts/sync/run-sync.ts`, `scripts/sync/cli.ts` | **PASS** (`tests/34` C20.1) |
| **C20.2 — 23 Tướng AD về Đường Rồng** | 19 AD thuần = `['dragon']` (`0` baron); `kalista`, `vayne` = `['dragon', 'baron']`; `corki` = `['dragon', 'mid']`; `senna` = `['support', 'dragon']`; `akshan`/`kindred`/`nilah` giữ nguyên đường đặc thù | `public/data/dictionary.json` | **PASS** (`23` tướng Đường Rồng, `0` AD thuần ở Baron) |
| **C20.3 — Đồng bộ `builds-wrmeta.json`** | 22 tướng Đường Rồng chủ lực có `builds[id].lane === 'dragon'` | `public/data/builds-wrmeta.json` | **PASS** (`tests/34` C20.3) |
| **C20.4 — Bảo toàn 5 bậc rank `#/meta` + 0 `gtimg` + 0 chữ Trung** | Giữ đủ 5 bậc rank & 5 đường trong `meta-cn.json`; dọn sạch 100% URL `game.gtimg.cn` còn sót trong `dictionary.json` (`posterUrl`, `runes`, `spells`) và `quick-guides.json` (`skills`) | `scripts/sync/adapters/wrmeta-media-catalog.ts`, `public/data/dictionary.json`, `public/data/quick-guides.json`, `public/data/meta-cn.json` | **PASS** (`0` `gtimg`, `0` chữ Trung, `5/5` bậc rank & `5/5` đường trong `meta-cn.json`) |

## 2. Kết Quả Kiểm Định Trước Khi Deploy
- `npx tsc --noEmit`: **0 lỗi**.
- `npx vitest run --fileParallelism=false`: **34/34 file test · 137/137 test PASS** (`8.36s`).
- `npm run build`: **Xanh** (`PWA v1.3.0`).
- **30/30 tệp test khóa SHA-256 (`tests/01..34`):** Nguyên vẹn (`tests/34` khớp `786A5221C9FCCCD1154FC2D440B2D3F06B9DFC9CDBAB432450A90768C66DA7E3`, `0` sửa đổi trên `tests/01..33`).
