# SPEC & PLAN 003 — Server Web Trung Tâm Supabase (0 Token Cho iPad & Bạn Bè)

- **Trạng thái:** Hoàn tất & đã kiểm định bảo mật RLS (`get_advisors` = 0 cảnh báo ✓)
- **Dự án Supabase:** `halodae-wr-server` (`cthdbebaafbdugqqbiad`, vùng `ap-southeast-1` Singapore, gói miễn phí $0)
- **Mục tiêu:** Mọi thiết bị (iPad của chủ dự án + iPhone/Android/PC của bạn bè test web) tự động gửi dữ liệu quét ảnh trận đấu, khung căn chỉnh, thao tác sửa tay và góp ý cuối trận thẳng về **Server Web Supabase 24/7** mà **KHÔNG AI phải tạo hay dán bất kỳ Token nào**. Antigravity truy vấn thẳng Supabase bằng MCP để tổng hợp sửa lỗi và nâng cấp HALODAE WR.

## Kiến Trúc Bảo Mật (Insert-Only RLS)
- Hai bảng: `public.match_telemetry_events` và `public.post_match_feedback` (có ràng buộc `CHECK` giới hạn dung lượng & kiểu dữ liệu).
- Vai trò `anon` / `authenticated` **chỉ được cấp quyền `INSERT`** với chính sách RLS kiểm định nội dung hợp lệ; `SELECT`, `UPDATE`, `DELETE` bị thu hồi hoàn toàn (đã kiểm chứng thực tế `ANON SELECT` trả `HTTP 401 permission denied`, `ANON INSERT` trả `HTTP 201`).
- Antigravity đọc tổng hợp trực tiếp qua kết nối quản trị `supabase_mcp` (`execute_sql`).
