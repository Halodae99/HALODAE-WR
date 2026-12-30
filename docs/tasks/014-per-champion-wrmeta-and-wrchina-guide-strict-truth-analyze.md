# ANALYZE 014 — Rà Soát Xung Đột, Rủi Ro & Bảo Toàn Tệp Khóa (Bước 6/9)

- **Phạm vi kiểm tra:** Đối chiếu toàn bộ Spec 014, Plan 014, Checklist 014 và Tasks 014 với 23 tệp kiểm thử đã khóa (`tests/01..27`) và 7 Luật Bất Biến (`docs/constitution.md`).

---

## 1. Phân Tích Xung Đột Với 23 Tệp Kiểm Thử Đã Khóa (`tests/01..27`)

| Tệp test đã khóa | Kiểm tra gì | Ảnh hưởng của Spec 014 & Giải pháp an toàn |
|---|---|---|
| `tests/27-deep-champion-guide-fusion.test.ts` | Kiểm tra `ChampionDetailPage.tsx` có đủ 4 nhãn Tab (`Tổng Quan & Build`, `Cách Chơi & Combo`, `Kèo, Đồng Minh & Đồ Khắc Chế`, `Chỉ Số, Độc Lạ & Bản Vá`), có từ khóa `deep`, tồn tại 3 file component cũ (`ChampionDeepBuildSection.tsx`, `ChampionGameplayGuideSection.tsx`, `ChampionCounterAndSynergySection.tsx`), `DataContext.tsx` tải `deep-guides.json`, và `deep-guides.json < 2.5 MB` đủ 144/144 tướng. | **An toàn 100%:** Giữ nguyên 4 nhãn Tab, giữ nguyên file `ChampionDeepBuildSection.tsx` (không xóa file, chỉ dùng làm fallback cho các tướng chưa chạy tới lô trong lúc cuốn chiếu — còn Lô 0 và mọi tướng đã có `public/data/champions/<id>.json` sẽ dùng hoàn toàn `ChampionWrMetaBuildSection` chuẩn 2 nguồn theo `Q1 = A`!), và giữ `deep-guides.json < 2.5 MB` sạch số thật. |
| `tests/26-live-ranked-items-hygiene.test.ts` | Kiểm tra `dictionary.json`, `builds-wrmeta.json`, `counter-engine`, `auto-test-matrix`, `random-engine` không chứa 4 món đã bị Riot xóa (`crown-shattered-queen`, `spirit-visage`, `enchant-repulsor`, `blackfire-torch`). | **An toàn 100%:** Không sửa `dictionary.json` hay `builds-wrmeta.json` để chèn 4 món đó; trong `public/data/champions/<id>.json` hiển thị chính xác đúng những gì `wr-meta.com` đăng (kèm `itemId` rỗng nếu món đó không có trong `dictionary.json` Xếp Hạng, kèm tên & ảnh thật từ `wr-meta.com`). |
| `tests/01..25` | Kiểm tra từ điển, meta, draft, counter, scanner, giả lập 3D, matchups, encyclopedia... | **Không xung đột:** Tách hoàn toàn thư mục mới `public/data/champions/` và kiểu `champion-detail-file.ts`. |

---

## 2. Rủi Ro Kỹ Thuật & Biện Pháp Chặn Đứng

1. **Rủi ro 1 — Ma trận nâng chiêu `.wrm2-legacy-skill-matrix` khác cấu trúc giữa tướng dạng đổi hình (Jayce/Nidalee/Lee Sin):**
   - *Biện pháp:* Parse từng ô cấp 1..15 trực tiếp từ `.champ-skill-row.skill-q/.skill-w/.skill-e/.skill-r` dựa trên cell có nội dung/class active; nếu ma trận trên HTML bị lỗi/thiếu ô thì kiểm chứng và fallback chuẩn theo `Max: X > Y > Z` đọc trực tiếp từ `.champ-max-order`.
2. **Rủi ro 2 — Rò rỉ text `PRO UNLOCK` hoặc ký tự tiếng Trung vào tệp JSON tướng:**
   - *Biện pháp:* Loại bỏ mọi node chứa `.wrm2-pro-gate`, `UNLOCK`, `GET PRO` ngay trong parser; chạy hàm kiểm định chặn đứng ký tự `[\u4E00-\u9FFF]` và chặn đứng chuỗi mẫu bịa trước khi ghi đĩa từng tệp `public/data/champions/<id>.json`.
3. **Rủi ro 3 — `InlineSkillText` bắt nhầm chữ cái tiếng Việt (ví dụ chữ `E`, `Q`, `W`, `R`, `P` trong tên riêng):**
   - *Biện pháp:* Chỉ thay thế thành chip `[icon + Phím]` khi gặp:
     - Dạng có ngoặc rõ ràng `(P)`, `(Q)`, `(W)`, `(E)`, `(R)` hoặc `Tên Chiêu (E)`; HOẶC
     - Chữ cái **IN HOA độc lập** `P`, `Q`, `W`, `E`, `R` đứng riêng biệt bởi khoảng trắng/dấu câu (phân biệt chữ hoa/thường nghiêm ngặt, tuyệt đối không bắt chữ thường!).

---

## 3. Kết Luận Phân Tích

- **0 xung đột** với 23 tệp kiểm thử đã khóa.
- **0 rủi ro** làm hỏng build hoặc tăng tải ban đầu (tải lười từng tướng `~10 KB`).
- Đủ điều kiện sang **Bước 7/9: Viết & khóa SHA-256 kiểm thử TDD RED (`tests/28-strict-two-source-champion-detail.test.ts`)**.
