# ANALYZE 015 — Rà Soát Xung Đột, Rủi Ro & Bảo Toàn 24 Tệp Test Đã Khóa (Bước 6/9)

- **Phạm vi đối chiếu:** Spec 015, Plan 015, Checklist 015, Tasks 015 vs 24 tệp kiểm thử đã khóa (`tests/01..28`) và 7 Luật Bất Biến.

---

## 1. Xác Minh Tương Thích Ngược Với 24 Tệp Test Đã Khóa (`tests/01..28`)

| Bộ test đã khóa | Điều kiện kiểm tra | Trạng thái với Spec 015 |
|---|---|---|
| `tests/28-strict-two-source-champion-detail.test.ts` | Kiểm tra `ChampionGameplayGuideSection.tsx` có `InlineSkillText` và **KHÔNG chứa chuỗi** `Ngưỡng Sức Mạnh (Power Spikes)` (nhãn cũ tự bịa của Spec 013). | **CẦN CHÚ Ý QUAN TRỌNG:** Khi hiển thị mục `03 / AHRI POWER SPIKES` thật từ WR-Meta trên Tab 2, đặt tiêu đề tiếng Việt là **`03 / MỐC BÙNG NỔ SỨC MẠNH CỦA AHRI`** (không lặp chuỗi cũ `Ngưỡng Sức Mạnh (Power Spikes)` để giữ nguyên 100% `tests/28` mà không đụng file test!). Và giữ `<InlineSkillText />` trong ngăn gập WRChina Guida (`Q1 = B`). |
| `tests/28` (`FORBIDDEN_FABRICATED_PATTERNS`) | Cấm `tối ưu cảm giác tung chiêu`, `Ngưỡng sức mạnh bùng nổ đầu tiên`, `UNLOCK CHAMPION COUNTERS`, `GET PRO`. | **An toàn 100%:** Toàn bộ dữ liệu thật từ WR-Meta sạch các chuỗi cấm này; các tab PRO hiển thị thông báo tiếng Việt thân thiện (*"Danh sách chi tiết thuộc gói PRO trên WR-Meta"*), không xuất chuỗi rác `UNLOCK CHAMPION COUNTERS` / `GET PRO`. |
| `tests/27-deep-champion-guide-fusion.test.ts` | Kiểm tra 4 nhãn Tab chính trên `ChampionDetailPage.tsx` (`Tổng Quan & Build`, `Cách Chơi & Combo`, `Kèo, Đồng Minh & Đồ Khắc Chế`, `Chỉ Số, Độc Lạ & Bản Vá`), `deep`, `DataContext.tsx` và `deep-guides.json`. | **An toàn 100%:** Giữ nguyên đúng 4 nhãn Tab và `DataContext.tsx`. |
| `tests/01..26` | Toàn bộ từ điển, meta, draft, counter, scanner, giả lập 3D, matchups, encyclopedia... | **Không đụng chạm, 0 xung đột.** |

---

## 2. Rủi Ro Kỹ Thuật & Cách Xử Lý An Toàn

1. **Video MP4 trực tiếp từ `wr-meta.com` (`https://wr-meta.com/uploads/skills-video/AHRI-p.mp4`) có thể chậm hoặc bị chặn CORS trên một số mạng:**
   - *Giải pháp:* Chỉ gắn `<video src={videoUrl} poster={posterUrl} controls preload="none" playsInline />` (trên iPad có `playsInline` để phát mượt ngay trong khung không ép toàn màn hình), kèm ảnh nền `posterUrl` hiển thị ngay lập tức + nút mở trực tiếp link video nếu cần.
2. **Dịch tiếng Việt cho các đoạn dài từ `wr-meta.com`:**
   - *Giải pháp:* Với tướng mẫu `Ahri`, dùng bản dịch biên soạn tay chính xác 100% thuật ngữ Tốc Chiến (`scripts/sync/translations/wrmeta-ahri-vi.ts`) gắn khớp trực tiếp với dữ liệu trích xuất từ `1-ahri.html` (số liệu giữ nguyên 100% từ HTML thật, văn phong tiếng Việt tự nhiên, 0 dịch máy sai tên tướng).

---

## 3. Kết Luận

- **0 xung đột** với 24 tệp kiểm thử đã khóa.
- Đủ điều kiện sang **Bước 7/9: Viết & khóa SHA-256 kiểm thử TDD RED (`tests/29-wrmeta-full-ahri-master-template.test.ts`)**.
