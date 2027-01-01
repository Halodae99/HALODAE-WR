import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';
import type { InlineEntityRef } from '../src/shared/InlineEntityText.tsx';
import { RichSkillText, type InlineSkillRef } from '../src/shared/InlineSkillText.tsx';

const ROOT_DIR = process.cwd();
const CHAMPIONS_DIR = path.resolve(ROOT_DIR, 'public/data/champions');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

function loadSkills(champId: string): { detail: ChampionDetailFile; skills: InlineSkillRef[] } {
  const detail = JSON.parse(
    fs.readFileSync(path.join(CHAMPIONS_DIR, `${champId}.json`), 'utf-8'),
  ) as ChampionDetailFile;
  const skills: InlineSkillRef[] = detail.wrmeta.abilities.map((ab) => ({
    keyLabel: ab.keyLabel,
    nameVi: ab.nameVi,
    nameEn: ab.nameEn,
    iconUrl: ab.iconUrl,
  }));
  return { detail, skills };
}

describe('41 — Vá Triệt Để Icon Kỹ Năng & Nội Tại (HTML Render Thật) Trên Đủ 8/8 Tab Nhỏ (Spec 027)', () => {
  it('C27.1: RichSkillText khớp KHÔNG phân biệt HOA/thường nameEn (PYROMANIA/DISINTEGRATE/STEEL TEMPEST) -> render đúng <img> ảnh chiêu + tên tiếng Việt, không sót tên tiếng Anh', () => {
    const annie = loadSkills('annie');
    const annieSample =
      'Chơi lối quấy rối: Disintegrate có tầm bắn tốt, còn khi Pyromania đã nạp đầy thì tung Summon: Tibbers hoặc Tibbers để làm choáng.';
    const annieHtml = renderToStaticMarkup(
      React.createElement(RichSkillText, { text: annieSample, skills: annie.skills }),
    );

    const annieP = annie.skills.find((s) => s.keyLabel === 'P')!;
    const annieQ = annie.skills.find((s) => s.keyLabel === 'Q')!;
    const annieR = annie.skills.find((s) => s.keyLabel === 'R')!;

    expect(annieHtml, 'Disintegrate phải gắn ảnh chiêu Q của Annie').toContain(annieQ.iconUrl);
    expect(annieHtml, 'Disintegrate phải hiển thị tên tiếng Việt Hỏa Cầu').toContain('Hỏa Cầu');
    expect(annieHtml, 'Pyromania phải gắn ảnh Nội tại P của Annie').toContain(annieP.iconUrl);
    expect(annieHtml, 'Pyromania phải hiển thị tên tiếng Việt Hỏa Cuồng').toContain('Hỏa Cuồng');
    expect(annieHtml, 'Summon: Tibbers / Tibbers phải gắn ảnh Chiêu cuối R của Annie').toContain(
      annieR.iconUrl,
    );
    expect(annieHtml, 'Không còn sót chuỗi tiếng Anh thô Disintegrate/Pyromania').not.toMatch(
      /\b(?:Disintegrate|Pyromania)\b/,
    );

    const yasuo = loadSkills('yasuo');
    const yasuoHtml = renderToStaticMarkup(
      React.createElement(RichSkillText, {
        text: 'Steel Tempest nối Steel Tempest rồi Last Breath kết liễu mục tiêu.',
        skills: yasuo.skills,
      }),
    );
    expect(yasuoHtml).toContain(yasuo.skills.find((s) => s.keyLabel === 'Q')!.iconUrl);
    expect(yasuoHtml).toContain('Bão Kiếm');
    expect(yasuoHtml).toContain(yasuo.skills.find((s) => s.keyLabel === 'R')!.iconUrl);
    expect(yasuoHtml).toContain('Trăn Trối');
  });

  it('C27.2: Gắn đúng <img> cho cụm tiếng Việt Nội tại, Chiêu cuối, Chiêu 1/2/3 và KHÔNG lặp đôi 2 ảnh liền nhau', () => {
    const fiora = loadSkills('fiora');
    const fioraP = fiora.skills.find((s) => s.keyLabel === 'P')!;
    const fioraQ = fiora.skills.find((s) => s.keyLabel === 'Q')!;
    const fioraW = fiora.skills.find((s) => s.keyLabel === 'W')!;
    const fioraE = fiora.skills.find((s) => s.keyLabel === 'E')!;
    const fioraR = fiora.skills.find((s) => s.keyLabel === 'R')!;

    const viPhrasesHtml = renderToStaticMarkup(
      React.createElement(RichSkillText, {
        text: 'Tận dụng nội tại cấu rỉa bằng chiêu 1, dùng chiêu 2 chặn khống chế, kích chiêu 3 đánh nhanh rồi mở chiêu cuối.',
        skills: fiora.skills,
      }),
    );
    expect(viPhrasesHtml, '"nội tại" phải hiện ảnh Nội tại P').toContain(fioraP.iconUrl);
    expect(viPhrasesHtml, '"chiêu 1" phải hiện ảnh chiêu Q').toContain(fioraQ.iconUrl);
    expect(viPhrasesHtml, '"chiêu 2" phải hiện ảnh chiêu W').toContain(fioraW.iconUrl);
    expect(viPhrasesHtml, '"chiêu 3" phải hiện ảnh chiêu E').toContain(fioraE.iconUrl);
    expect(viPhrasesHtml, '"chiêu cuối" phải hiện ảnh chiêu R').toContain(fioraR.iconUrl);

    // Chống lặp đôi icon: "Nội tại (P) Vũ Điệu Kiếm Sư" chỉ được có ĐÚNG 1 thẻ <img> ảnh Nội tại!
    const dedupHtml = renderToStaticMarkup(
      React.createElement(RichSkillText, {
        text: 'Nội tại (P) Vũ Điệu Kiếm Sư kết hợp với Chiêu cuối (R) Đại Thử Thách.',
        skills: fiora.skills,
      }),
    );
    const pIconMatches = dedupHtml.match(new RegExp(fioraP.iconUrl!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) ?? [];
    const rIconMatches = dedupHtml.match(new RegExp(fioraR.iconUrl!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) ?? [];
    expect(pIconMatches.length, 'Nội tại (P) Vũ Điệu Kiếm Sư bị lặp đôi ảnh P').toBe(1);
    expect(rIconMatches.length, 'Chiêu cuối (R) Đại Thử Thách bị lặp đôi ảnh R').toBe(1);
  });

  it('C27.3: Kết hợp đủ 3 lớp trong cùng 1 câu thật (Recast Q3 + eAA kiếm phát sáng + AA kiếm thường + Trang bị/Phép + Chỉ số/Hiệu ứng)', () => {
    const yasuo = loadSkills('yasuo');
    const entities: InlineEntityRef[] = [
      {
        nameVi: 'Đồng Hồ Cát Zhonya',
        iconUrl: 'https://wr-meta.com/uploads/posts/2025-07/1753389628_stasis-enchant.avif',
        tone: 'item',
      },
      {
        nameVi: 'Tốc Biến',
        iconUrl: 'https://wr-meta.com/uploads/posts/2023-08/1691694210_flash.avif',
        tone: 'spell',
      },
    ];
    const html = renderToStaticMarkup(
      React.createElement(RichSkillText, {
        text: 'Lướt (Q3) kèm Tốc Biến, xen đánh thường (AA) và đòn cường hóa (eAA) gây 85% SMPT làm choáng rồi bật Đồng Hồ Cát Zhonya.',
        skills: yasuo.skills,
        entities,
      }),
    );

    expect(html).toContain(yasuo.skills.find((s) => s.keyLabel === 'Q')!.iconUrl);
    expect(html).toContain('Q3');
    expect(html).toContain('https://wr-meta.com/uploads/eaa.webp');
    expect(html).toContain('https://wr-meta.com/uploads/aa.png');
    expect(html).toContain('1753389628_stasis-enchant.avif');
    expect(html).toContain('1691694210_flash.avif');
    expect(html).toContain('ap.webp');
    expect(html).toContain('làm choáng');
  });

  it('C27.4: Đủ 8/8 tab nhỏ trong trang tướng (bao gồm Tab Đồ Khắc Chế, Tab Khắc Chế, Phép bổ trợ Tab 1 & ngăn WRChina Tab 7) đều dùng RichSkillText truyền đủ inlineSkills & guideEntities', () => {
    const counterSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionCounterAndSynergySection.tsx'),
      'utf-8',
    );
    expect(counterSrc, 'ChampionCounterAndSynergySection phải import RichSkillText').toContain(
      'RichSkillText',
    );
    expect(counterSrc, 'ChampionCounterAndSynergySection phải nhận inlineSkills').toContain(
      'inlineSkills',
    );
    expect(counterSrc, 'ChampionCounterAndSynergySection phải nhận guideEntities').toContain(
      'guideEntities',
    );

    const detailSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionDetailPage.tsx'),
      'utf-8',
    );
    expect(detailSrc).toMatch(/<ChampionCounterAndSynergySection[\s\S]*?inlineSkills=\{inlineSkills\}/);
    expect(detailSrc).toMatch(/<ChampionCounterAndSynergySection[\s\S]*?guideEntities=\{guideEntities\}/);

    const gameplaySrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx'),
      'utf-8',
    );
    // Ngăn đọc thêm WRChina ở Tab 7 phải dùng RichSkillText với guideEntities (không còn chỉ InlineSkillText)
    expect(gameplaySrc).toMatch(/wrchinaGuide\.introVi[\s\S]*?entities=\{guideEntities\}/);
  });
});
