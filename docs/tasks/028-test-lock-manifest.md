# TEST LOCK MANIFEST 028 — Thuần 100% WR-Meta 144/144 Tướng & Tách Sạch WRChina Khỏi Hướng Dẫn Tướng

- **Ngày khóa:** 2027-01-01
- **Spec:** `docs/specs/028-pure-wrmeta-144-guides-no-wrchina-ui.md`
- **File test bị khóa (IMMUTABLE):** `tests/42-pure-wrmeta-144-guides-no-wrchina-ui.test.ts`
- **SHA-256:** `3B16F231180C1D80832C48D7144799877BA3CA11DE3C4220ABF0665FAB55FC5C`
- **Lệnh chạy TDD RED:** `npx vitest run tests/42-pure-wrmeta-144-guides-no-wrchina-ui.test.ts --pool=forks`
- **Kết quả TDD RED xác thực (`4 failed | 0 passed`):**
  - `C28.1` **RED:** Phát hiện **2.226 lỗi** (139 tướng còn tiêu đề & đoạn văn WRChina trong `tipsSections` & `strengthsVi`/`weaknessesVi`).
  - `C28.2` **RED:** Phát hiện **206 lỗi** (103 combo công khai còn câu mẫu tự ghép + chèn ghi chú WRChina).
  - `C28.3` **RED:** Phát hiện **1.308 lỗi** (`abilities[].tipsVi` lấy câu từ `wrchinaGuide`).
  - `C28.4` **RED:** `ChampionDetailPage.tsx` vẫn truyền `wrchinaGuide={championDetail.wrchinaGuide}` lên UI & Tab `Mẹo Chơi` chưa có lưới `lg:grid-cols-2` + `lg:col-span-2`.

## Cam Kết Bất Biến
Tuyệt đối **KHÔNG sửa** `tests/42-pure-wrmeta-144-guides-no-wrchina-ui.test.ts` hay bất kỳ file khóa `tests/01..41` nào trong suốt Bước 8–9. Sau Bước 8, SHA-256 của `tests/42` phải khớp 100%, toàn bộ **42/42 suites PASS**, và toàn bộ quy tắc mới được ghi vào skill **`wr`** (đồng bộ 3 thư mục + rebuild dashboard).
