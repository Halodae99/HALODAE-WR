# TEST LOCK MANIFEST — SPEC 021 (31/31 TỆP TEST KHÓA SHA-256)

**Trạng thái TDD RED đã xác nhận:** `tests/35-full-wrmeta-multi-roles-upcoming-runes-gameplay.test.ts` — **4/4 FAILED** trước khi sửa mã nguồn & dữ liệu (`C21.1` chỉ có `1` tướng 2 vai trò, `C21.2` thiếu `upcoming-champions.json`, `C21.3` thiếu `RuneTreeIconSvg` & màu động nhánh ngọc, `C21.4` thiếu `<video` combo & kiếm `aa.png`).  
**Quy tắc bất biến:** Sau khi duyệt khóa (Gate 2/2), **TUYỆT ĐỐI KHÔNG SỬA BẤT KỲ TỆP NÀO** trong 31 tệp test đã khóa; mọi lỗi đều sửa trực tiếp trong `src/`, `scripts/`, hoặc `public/data/`.

| # | Tệp Test | SHA-256 Khóa |
|---|---|---|
| 1–30 | `tests/01..34` (giữ nguyên 100% theo `020-test-lock-manifest.md`) | Đã xác minh nguyên vẹn |
| 31 | `tests/35-full-wrmeta-multi-roles-upcoming-runes-gameplay.test.ts` | `E57EFA25FF0C6FCC830CC30190ED5F4458720653B0EE46B424E8CCE6BE3F7FA8` |
