# CHECKLIST 020 — Rà Soát Trường Hợp Biên Trước Khi Khóa Test

- [ ] **E20.1 — Không còn tướng AD thuần nào ở Đường Baron (Top):** Kiểm tra cả 19 tướng AD thuần (`ashe`, `caitlyn`, `draven`, `ezreal`, `jhin`, `jinx`, `kaisa`, `kogmaw`, `lucian`, `missfortune`, `samira`, `sivir`, `smolder`, `tristana`, `twitch`, `varus`, `xayah`, `yunara`, `zeri`) có `primaryLanes` chứa `'dragon'` và **không** chứa `'baron'`.
- [ ] **E20.2 — Tướng Xạ Thủ đa đường không bị xóa nhầm đường phụ thật:**
  - `kalista`, `vayne`: `['dragon', 'baron']` (đi chính Đường Rồng, phụ Đường Baron).
  - `corki`: `['dragon', 'mid']` (đi chính Đường Rồng, phụ Đường Giữa).
  - `senna`: `['support', 'dragon']` (đi chính Hỗ Trợ, phụ Đường Rồng).
  - `akshan` (`mid`), `kindred` (`jungle`), `nilah` (`jungle`): giữ đúng đường đặc thù, không ép nhầm sang `baron` hay làm hỏng vai trò rừng/mid.
- [ ] **E20.3 — Không còn `lane: 'baron'` dư thừa trong `builds-wrmeta.json`:** Toàn bộ 22 tướng có `primaryLanes[0] === 'dragon'` phải có `builds[id].lane === 'dragon'`.
- [ ] **E20.4 — Bảo toàn 100% dữ liệu 5 bậc rank của `#/meta`:** `public/data/meta-cn.json` vẫn giữ đủ 5 bậc (`diamond_plus`, `master_plus`, `challenger_plus`, `sovereign`, `legendary`) và đủ 5 đường (`baron`, `jungle`, `mid`, `dragon`, `support`).
- [ ] **E20.5 — Bảo toàn ảnh sạch & không có ký tự Trung Quốc:** Sau cập nhật `dictionary.json`, `builds-wrmeta.json`, `quick-guides.json`, vẫn đảm bảo `0` URL `game.gtimg.cn` và `0` ký tự `\u4E00-\u9FFF`.
- [ ] **E20.6 — Khả năng tự chống tái diễn khi chạy `npm run sync`:** `cn-adapter.ts` đã có đủ `射手` / `双人路` / `下路` → `'dragon'`, và `wrmeta-adapter.ts` đối chiếu trực tiếp `wr-meta.com/meta/` (`duo → dragon`) để lần sync sau không bao giờ bị đẩy ngược AD về Top nữa.
- [ ] **E20.7 — Không vi phạm bất kỳ tệp test khóa nào (`tests/01..33`):** Chạy trọn 34/34 test suite xanh 100%.
