# Test Lock Manifest — Spec 024

- **Ngày khóa:** 2027-01-01
- **Tệp test khóa:** `tests/38-empowered-aa-glow-and-all-144-champions-rollout.test.ts`
- **SHA-256:** `8D5B41963E524AF0E027DD4581370702CB410C2B12DD000A96768A1B58153AE7`
- **Trạng thái TDD RED (trước khi implement):** **4/4 FAILED** (`exit code 1`, 29ms)
  - `C24.1` FAILED: `ChampionDetailComboEntry` chưa có `stepIcons?: string[]` và `ChampionGameplayGuideSection.tsx` chưa dùng `eaa.webp`.
  - `C24.2` FAILED: `index.json` mới có `5/144` tướng.
  - `C24.3` FAILED: Thiếu 139 tệp JSON tướng (`aatrox` .. `zyra`).
  - `C24.4` FAILED: Thiếu 139 tệp JSON tướng & `ChampionDetailPage.tsx` còn chuỗi Lô 0 cũ.
- **Cam kết khóa bất biến:** Tuyệt đối KHÔNG chỉnh sửa `tests/38-empowered-aa-glow-and-all-144-champions-rollout.test.ts` cũng như 33 tệp test khóa trước đó (`tests/01..37`) sau Gate 2.
