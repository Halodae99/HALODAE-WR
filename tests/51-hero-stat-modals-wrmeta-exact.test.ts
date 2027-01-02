import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('51 — Đồng Bộ 100% 6 Hộp Biểu Đồ 7 Ngày & Điểm Tướng Theo Ảnh Đối Chiếu WR-Meta (Spec 037)', () => {
  const src = fs.readFileSync(
    path.join(ROOT, 'src/features/champion-guide/ChampionDetailPage.tsx'),
    'utf8',
  );

  it('C37.1: Biểu đồ 7 ngày có đầy đủ trục Y (5 mốc + lưới ngang), trục X (ngày đầu/cuối), tooltip nổi tại điểm và hỗ trợ phím ←/→', () => {
    expect(src).toContain('ArrowLeft');
    expect(src).toContain('ArrowRight');
    expect(src).toContain('Di chuột lên biểu đồ, chạm một điểm hoặc dùng phím ←/→ để xem từng ngày');
    expect(src).toContain('strokeDasharray="2 3"');
  });

  it('C37.2: Biểu đồ HẠNG (Tier) vẽ đúng 4 bậc S+/S/A/B trên trục Y và dùng icon lục giác SP/S/A/B.svg cho từng điểm ngày', () => {
    expect(src).toContain("['S+', 'S', 'A', 'B']");
    expect(src).toContain('assets/tiers/');
    expect(src).toContain('SP.svg');
  });

  it('C37.3: Hộp Giải thích Điểm Tướng (Champion Score) trình bày gọn 2 dòng Độ tin cậy + Lý do giống hệt WR-Meta', () => {
    expect(src).toContain('Lý do:');
    expect(src).toContain('Độ tin cậy:');
    expect(src).toContain('Độ tin cậy phản ánh tỉ lệ chọn tương đối, không phải số lượng trận trong mẫu.');
  });

  it('C37.4: Màu đường line từng chỉ số khớp WR-Meta (WR xanh #1cfb8c, PR trắng #ffffff, BR hồng #ff3b6b, Trend trắng #ffffff)', () => {
    expect(src).toContain("winRate: { title: 'TỈ LỆ THẮNG', color: '#1cfb8c'");
    expect(src).toContain("pickRate: { title: 'TỈ LỆ CHỌN', color: '#ffffff'");
    expect(src).toContain("banRate: { title: 'TỈ LỆ CẤM', color: '#ff3b6b'");
    expect(src).toContain("trend: { title: 'XU HƯỚNG', color: '#ffffff'");
  });
});
