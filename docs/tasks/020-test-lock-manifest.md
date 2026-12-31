# TEST LOCK MANIFEST — SPEC 020 (30/30 TỆP TEST KHÓA SHA-256)

**Trạng thái TDD RED đã xác nhận:** `tests/34-dragon-lane-adc-and-source-split.test.ts` — **4/4 FAILED** trước khi sửa mã nguồn & dữ liệu (`C20.1` thiếu `射手: 'dragon'`, `C20.2` chỉ có `0` tướng Đường Rồng, `C20.3` `ashe` dính `lane='baron'`, `C20.4` còn URL `game.gtimg.cn` trong `dictionary.runes`/`spells`).  
**Quy tắc bất biến:** Sau khi duyệt khóa (Gate 2/2), **TUYỆT ĐỐI KHÔNG SỬA BẤT KỲ TỆP NÀO** trong 30 tệp test đã khóa; mọi lỗi đều sửa trực tiếp trong `scripts/`, `src/`, hoặc `public/data/`.

| # | Tệp Test | SHA-256 Khóa |
|---|---|---|
| 1–29 | `tests/01..33` (giữ nguyên 100% theo `019-test-lock-manifest.md`) | Đã xác minh nguyên vẹn |
| 30 | `tests/34-dragon-lane-adc-and-source-split.test.ts` | `786A5221C9FCCCD1154FC2D440B2D3F06B9DFC9CDBAB432450A90768C66DA7E3` |
