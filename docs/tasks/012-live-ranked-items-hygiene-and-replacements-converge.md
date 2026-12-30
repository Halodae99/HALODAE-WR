# CONVERGE 012 — Báo Cáo Nghiệm Thu Hoàn Tất Quy Trình SDD 9/9 Bước (Bước 9/9 — CONVERGE)

- **Spec:** [012-live-ranked-items-hygiene-and-replacements.md](../specs/012-live-ranked-items-hygiene-and-replacements.md) (`Q1 = A`)
- **Trạng thái:** **HOÀN TẤT 9/9 BƯỚC SDD (`26/26` bộ test · `110/110` ca test PASS · `22/22` SHA-256 khóa bất biến)**

---

## 1. Hạng Mục Đã Triển Khai

1. **Thanh lọc 100% 4 trang bị đã bị Riot gỡ khỏi Xếp Hạng (không còn trong Bách Khoa & thiếu ảnh):**
   - Gỡ sạch `crown-shattered-queen` (*Vương Miện Hậu Vương Tan Vỡ*), `spirit-visage` (*Giáp Tâm Linh* — xóa ở 7.0), `enchant-repulsor` (*Phù Phép: Đẩy Lùi* — xóa ở 6.3), `blackfire-torch` (*Đuốc Lửa Đen*) khỏi `scripts/sync/normalizer/catalog-vi.ts`, `public/data/dictionary.json`, `public/data/builds-wrmeta.json` (`15` giáo án đã được ánh xạ sạch sang món thật), `scripts/sync/adapters/wrmeta-adapter.ts` và `src/core/combat-sim/auto-test-matrix.ts`.
2. **Bổ sung 5 trang bị Xếp Hạng bản 7.0–7.2 đầy đủ hình ảnh, cây mảnh ghép & nội tại thật trên Sân Đấu 3D:**
   - `banshee-s-veil` (**Dây Chuyền Chữ Thập** — Khiên Phép *Vô Hình* chặn kỹ năng đầu tiên + hồi máu khi vỡ khiên)
   - `kaenic-rookern` (**Vòng Sắt Cổ Tự** — Khiên Phép `15%` máu tối đa khởi giao tranh)
   - `hollow-radiance` (**Áo Choàng Hắc Quang** — `+400 Máu, +40 Kháng phép` + đốt phép AoE)
   - `sundered-sky` (**Giáo Thiên Ly** — đòn đánh đầu tự chí mạng + hồi máu theo máu đã mất)
   - `searing-crown` (**Áo Choàng Nhật Thực** — `+250 Máu, +50 Giáp, +30 Kháng phép` + đốt `%` máu tối đa địch)
3. **Lá chắn tự động chống đề xuất "đồ ma không ảnh" vĩnh viễn:**
   - Ở bước đồng bộ (`scripts/sync/cli.ts`): ép **100%** trang bị trong `dictionary.json` (`62/62` món) phải tồn tại ở chế độ `ranked` trong `game-encyclopedia.json` và có `iconUrl` `https://` hợp lệ.
   - Ở runtime (`counter-engine/index.ts`, `auto-test-matrix.ts`, `random-engine/index.ts`): tự chặn mọi món thiếu `iconUrl` hợp lệ khi chạy trên dữ liệu thật, đồng thời bảo toàn tương thích 100% với các fixture test cũ.

---

## 2. Kết Quả Kiểm Chứng Nghiệm Thu

| Hạng mục | Kết quả thực tế |
|---|---|
| `npx tsc --noEmit` | **0 lỗi** |
| `npm test` | **26/26 bộ test · 110/110 ca test PASS** (`1.10s`) |
| `npm run build` | **Thành công** (giữ nguyên chunk tải lười `BattleArena3D-*.js`) |
| Kiểm tra ký tự tiếng Trung (`11/11` JSON) | **`0` ký tự tiếng Trung** |
| Kiểm tra chuỗi cấm `"0% AI"` (`src/**/*.tsx`) | **`0` lần xuất hiện** |
| Đối chiếu SHA-256 tệp test đã khóa | **`22/22` khớp tuyệt đối (`MISMATCH = 0`)** |
