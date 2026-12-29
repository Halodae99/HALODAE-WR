# CONVERGE 001 — Đối Chiếu Hội Tụ Mã Nguồn Với Spec (Bước 9)

- **Trạng thái quy trình:** Bước 9/9 — CONVERGE *(Khớp 100% Spec → Hoàn tất Đợt 1 ✓)*
- **Ngày hoàn tất kiểm định:** `2026-12-29`
- **Đối chiếu gốc:** [constitution.md](../constitution.md) · [001-foundation-spec.md](../specs/001-foundation-spec.md) · [001-test-lock-manifest.md](001-test-lock-manifest.md)

---

## 1. Xác Minh Toàn Vẹn Kỹ Thuật & Khóa Kiểm Thử

| Hạng mục kiểm định | Kết quả thực tế | Trạng thái |
| :--- | :--- | :---: |
| Kiểm tra kiểu TypeScript (`npx tsc --noEmit`) | `0 lỗi` | `[✓]` |
| Toàn bộ bộ Test đã khóa ở Bước 7 (`npm test`) | `8/8 tệp test · 32/32 bài test XANH` | `[✓]` |
| Toàn vẹn dấu vân tay SHA-256 của 9 tệp `tests/` | `0 sai lệch — không sửa bất kỳ byte nào của test` | `[✓]` |
| Luật 2 — Kiểm định 0 ký tự tiếng Trung trong 6 tệp `public/data/*.json` | `6/6 tệp CLEAN_VI (0 ký tự Trung rò rỉ)` | `[✓]` |
| Đồng bộ thực tế 3 nguồn Tốc Chiến (`npm run sync`) | `CN: 144 tướng & 929 dòng rank · WR-Meta: 141 tướng · LoL Wiki: 144 tướng (Bản 7.0c)` | `[✓]` |
| Build sản phẩm Web + PWA (`npm run build`) | `dist/` + `sw.js` + `manifest.webmanifest` (precache 19 tệp, build 2.54s) | `[✓]` |

---

## 2. Bảng Đối Chiếu Hội Tụ Từng Yêu Cầu Spec

| Mã Spec | Yêu cầu cốt lõi | Đã triển khai ở đâu | Trạng thái |
| :--- | :--- | :--- | :---: |
| **F0.1** | Bộ từ điển Canonical 100% Tiếng Việt + tìm có dấu & không dấu | `src/core/search/`, `scripts/sync/normalizer/catalog-vi.ts`, `public/data/dictionary.json` (144 tướng) | `[✓]` |
| **F0.2 / A1–A4** | Đồng bộ 3 nguồn độc lập chống sập + lưu snapshot + nút "Đồng bộ ngay" + tự động hàng ngày + `concurrency` | `scripts/sync/run-sync.ts`, `adapters/{cn,wrmeta,wiki}-adapter.ts`, `.github/workflows/sync-data.yml`, `SyncCenterPage.tsx` | `[✓]` |
| **F0.3 / F1** | Web GitHub Pages + PWA mượt PC & Điện thoại, thanh điều hướng 4 mục + tìm nhanh | `vite.config.ts`, `Layout.tsx`, `.github/workflows/deploy-pages.yml` | `[✓]` |
| **M1.1–M1.3 / B1–B3** | Phân tách 2 nhánh **Chuẩn Meta** & **Hay Nhưng Độc Lạ** (Ngọc thô tùy chỉnh ngưỡng + reset, Đi trái đường, Đang bùng nổ) + đối chiếu song song 2 nhánh trên trang tướng + gợi mở Wiki | `src/core/meta-engine/`, `MetaLabPage.tsx`, `ChampionDetailPage.tsx` | `[✓]` |
| **M1.4 / A5** | Sổ tay giáo án cá nhân 2 nhánh + Xuất/Nhập JSON kiểm định lỗi & gộp thông minh merge | `src/core/storage/`, `MetaLabPage.tsx`, `SyncCenterPage.tsx` | `[✓]` |
| **M2.1 / C1–C2** | Cấm/Chọn: cấm chọn trùng, **Chọn Đầu An Toàn (Blind Pick) theo từng Đường**, cảnh báo khuyết đội hình, chấm điểm `45% Counter + 35% Synergy + 20% Meta` kèm lý do tiếng Việt | `src/core/draft-engine/`, `MatchAssistantPage.tsx` | `[✓]` |
| **M2.2 / C3–C4** | Trong Trận: chạm lối đánh & đồ địch → xếp #1 đồ khắc chế đa mối đe dọa, lọc cứng đúng hệ sát thương, phù phép giày, mẹo xử lý, phân nhóm khi chưa chọn tướng | `src/core/counter-engine/`, `MatchAssistantPage.tsx` | `[✓]` |
| **M3 / A2 / D1–D2** | Dạy chơi 30 giây phủ **100% (144/144 tướng)** đủ 7 khối dễ hiểu, mở ngay từ mọi màn hình, sửa tay & khôi phục bản gốc, bất khả xâm phạm khi sync | `src/core/guide-engine/`, `curated-guides-vi.ts`, `ChampionCatalogPage.tsx`, `ChampionDetailPage.tsx` | `[✓]` |
| **M4 / E1–E3** | Random 2 chế độ (*Tấu hài 100%* / *Độc lạ chơi được*), khóa từng ô, báo khi khóa hết, tránh trùng nội tại duy nhất kể cả với đồ đã khóa, Đi Rừng có Trừng Phạt | `src/core/random-engine/`, `FunRandomPage.tsx` | `[✓]` |

---

## 3. Kết Luận Bước 9
- **Yêu cầu thiếu:** `0` ✓
- **Sai lệch với Spec:** `0` ✓
- **Trạng thái:** **Hội tụ 100% — Hoàn thành Đợt 1 (Foundation + 4 Trụ cột đầy đủ) theo quy trình Spec-Driven Development 9 bước.**
