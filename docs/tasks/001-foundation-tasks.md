# TASKS 001 — Phân Rã Đầu Việc Thực Thi HALODAE WR (Bước 5)

- **Trạng thái quy trình:** Bước 5/9 — TASKS *(AI tự làm — Hoàn tất)*
- **Nguồn đối chiếu:** [constitution.md](../constitution.md) · [001-foundation-spec.md](../specs/001-foundation-spec.md) · [001-foundation-plan.md](../plans/001-foundation-plan.md) · [001-foundation-checklist.md](../checklists/001-foundation-checklist.md)

---

## Danh Sách Đầu Việc Nguyên Tử (`T01` – `T15`)

| Mã việc | Tên đầu việc | Phạm vi & Tệp mục tiêu | Liên kết Spec / Checklist |
| :---: | :--- | :--- | :--- |
| **T01** | Khởi tạo khung dự án Web + PWA + Test | `package.json`, `tsconfig.json`, `vite.config.ts` (`base: '/HALODAE-WR/'`), `vitest.config.ts`, `index.html`, cấu hình Tailwind CSS & PWA manifest | `F0.3`, `F1`, Plan §2–3 |
| **T02** | Thiết kế hợp đồng kiểu dữ liệu Canonical | `src/core/types/index.ts` (Canonical Champion, Item, Rune, Spell, MetaEntry, Build, WikiMechanics, QuickGuide, PersonalPlaybook, SyncStatus, Draft, Counter, Random) | `F0.1`, Luật 2 & 3 |
| **T03** | Bộ Từ Điển 100% Tiếng Việt & Tìm Kiếm Thông Minh | `src/core/search/index.ts` (bỏ dấu tiếng Việt, khớp từng phần, 0 ký tự Trung rò rỉ), `scripts/sync/normalizer/dictionary-vi.ts` + bảng Việt hóa chuẩn Tốc Chiến | `F0.1`, `A6`, Luật 2 |
| **T04** | Đường Ống Đồng Bộ 3 Nguồn Chống Sập & Lịch Sử Snapshot | `scripts/sync/adapters/{cn,wrmeta,wiki}-adapter.ts`, `scripts/sync/normalizer/snapshot-history.ts`, `scripts/sync/run-sync.ts` (cô lập lỗi từng nguồn, giữ dữ liệu cũ, hỗ trợ tướng mới ở CN, fallback biến động ngày) | `F0.2`, `A1`, `A2`, `A3`, Luật 3 |
| **T05** | Động Cơ Cẩm Nang Dạy Chơi 30 Giây Phủ 100% Tướng | `scripts/sync/normalizer/guide-builder-vi.ts` + gói cẩm nang biên soạn sâu, `src/core/guide-engine/index.ts` (7 khối dễ hiểu 100% tiếng Việt, trộn chỉnh sửa cá nhân, khôi phục bản gốc) | `M3`, `A2`, `A6`, `D1`, `D2`, Luật 4 |
| **T06** | Động Cơ Nghiên Cứu 2 Nhánh: Chuẩn Meta & Hay Nhưng Độc Lạ | `src/core/meta-engine/index.ts` (phân tách `standard_meta` vs `off_meta_viable`, lọc 5 đường × 5 bậc rank, Ngọc thô ẩn giấu tùy chỉnh ngưỡng, Đi trái đường hiệu quả, Đang bùng nổ, gợi mở cơ chế Wiki khi chưa có giáo án dị) | `M1.1`, `M1.2`, `M1.3`, `B1`, `B2`, `B3` |
| **T07** | Động Cơ Cấm/Chọn (Counter + Synergy + Blind Pick theo Lane) | `src/core/draft-engine/index.ts` (cấm chọn trùng, chế độ First Pick / Blind Pick theo từng Đường, phát hiện khuyết điểm đội hình ta, công thức `45% Counter + 35% Synergy + 20% Meta`, sinh lý do tiếng Việt rõ ràng) | `M2.1`, `C1`, `C2` |
| **T08** | Động Cơ Khắc Chế Trong Trận (Đồ & Lối Đánh Địch → Đồ Counter) | `src/core/counter-engine/index.ts` (ánh xạ đồ địch → mối đe dọa, xếp hạng ưu tiên trang bị giải quyết đa mối đe dọa, lọc cứng đúng hệ sát thương chất tướng đang cầm, phù phép giày & mẹo xử lý 2–3 dòng) | `M2.2`, `C3`, `C4` |
| **T09** | Động Cơ Random Giải Trí 2 Chế Độ | `src/core/random-engine/index.ts` (*Tấu hài 100%* và *Độc lạ chơi được*, khóa từng thành phần, cảnh báo khi khóa tất cả, kiểm tra `uniquePassiveGroup` cả với đồ đã khóa, Đi Rừng có Trừng Phạt & cảnh báo khóa tay) | `M4`, `E1`, `E2`, `E3` |
| **T10** | Lớp Dữ Liệu Cá Nhân & Sao Lưu JSON | `src/core/storage/index.ts` (lưu Sổ tay giáo án 2 nhánh & chỉnh sửa cẩm nang tách biệt ở `localStorage`, xuất JSON, nhập JSON có kiểm định báo lỗi an toàn & gộp thông minh merge theo ID) | `F0.3`, `M1.4`, `A5`, `D1`, `D2`, Luật 3 |
| **T11** | **Bước 7 — Viết & Khóa Bộ Kiểm Thử Tự Động** | `tests/01..08-*.test.ts` + `docs/tasks/001-test-lock-manifest.md` (mã băm SHA-256 khóa cứng mọi file test trước Bước 8) | Luật 6, Toàn bộ Spec & Checklist |
| **T12** | Chạy Đồng Bộ Thực Tế 3 Nguồn Tạo Dữ Liệu `public/data/` | Chạy `scripts/sync/run-sync.ts` kéo dữ liệu sống từ Tencent CN (144 tướng + 5×5 rank + đồ/ngọc/phép), `wr-meta.com`, `LoL Wiki`, sinh toàn bộ JSON chuẩn 100% tiếng Việt vào `public/data/` | `F0.1`, `F0.2`, `M1`–`M4` |
| **T13** | Xây Dựng Giao Diện Đa Thiết Bị (PC & Mobile PWA) 100% Tiếng Việt | `src/shared/` (Nav PC + Bottom Bar Mobile, Tìm nhanh toàn cục, Thẻ Tướng/Đồ), `src/features/match-assistant/`, `meta-lab/`, `champion-guide/`, `fun-random/`, `sync-center/` (nút Đồng bộ ngay có khóa chống bấm đè) | `F0.3`, `A4`, `M1`–`M4`, Luật 2 & 4 |
| **T14** | Thiết Lập Tự Động Hóa GitHub Actions & GitHub Pages | `.github/workflows/sync-data.yml` (cron mỗi ngày + `workflow_dispatch` + `concurrency`), `.github/workflows/deploy-pages.yml` (chạy bộ Test khóa → build → xuất bản GitHub Pages) | `F0.2`, `A4`, `F1` |
| **T15** | **Bước 9 — Đối Chiếu Hội Tụ (CONVERGE) & Xuất Bản Lên GitHub** | Xác minh SHA-256 bộ test chưa đổi, 100% test xanh, build sạch, kiểm tra giao diện thật trên PC & Mobile viewport, đối chiếu từng gạch đầu dòng Spec, tạo & đẩy kho `Halodae99/HALODAE-WR` + bật GitHub Pages | Luật 6, Toàn bộ Spec |
