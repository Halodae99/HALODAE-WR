import { describe, expect, it } from 'vitest';
import { detectPresetFromImageDimensions } from '../src/core/scanner-engine/layout-presets.ts';

describe('13 — Tự động nhận diện loại thiết bị & khung tỷ lệ từ kích thước ảnh gửi lên', () => {
  it('tự nhận diện đúng ảnh chụp màn hình iPad (4:3, 10:7, 3:2)', () => {
    expect(detectPresetFromImageDimensions(2048, 1536)).toBe('ipad_landscape'); // iPad 4:3
    expect(detectPresetFromImageDimensions(2360, 1640)).toBe('ipad_landscape'); // iPad Air 10.9"
    expect(detectPresetFromImageDimensions(2388, 1668)).toBe('ipad_landscape'); // iPad Pro 11"
    expect(detectPresetFromImageDimensions(2266, 1488)).toBe('ipad_landscape'); // iPad Mini 3:2
  });

  it('tự nhận diện đúng ảnh màn hình 16:9 / PC / Giả lập', () => {
    expect(detectPresetFromImageDimensions(1920, 1080)).toBe('wide_16_9');
    expect(detectPresetFromImageDimensions(2560, 1440)).toBe('wide_16_9');
  });

  it('tự nhận diện đúng ảnh điện thoại màn hình dài (iPhone 19.5:9 / Android 20:9)', () => {
    expect(detectPresetFromImageDimensions(2556, 1179)).toBe('phone_tall'); // iPhone 15 Pro
    expect(detectPresetFromImageDimensions(2400, 1080)).toBe('phone_tall'); // Android 20:9
  });
});
