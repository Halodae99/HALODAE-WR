import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DICT_PATH = path.join(ROOT, 'public/data/dictionary.json');
const OUT_PATH = path.join(ROOT, 'public/data/wrmeta-ranked.json');
const HIST_PATH = path.join(ROOT, 'public/data/wrmeta-history-30d.json');
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' };

const dict = JSON.parse(fs.readFileSync(DICT_PATH, 'utf8'));
const slugByNorm = new Map();
const champById = new Map();
for (const c of dict.champions) {
  champById.set(c.id, c);
  const norm = (s) => String(s || '').toLowerCase().replace(/&amp;/g, 'and').replace(/[^a-z0-9]/g, '');
  slugByNorm.set(norm(c.id), c.id);
  slugByNorm.set(norm(c.nameEn), c.id);
  slugByNorm.set(norm(c.nameVi), c.id);
}
slugByNorm.set('nunuwillump', 'nunu');
slugByNorm.set('nunuandwillump', 'nunu');
slugByNorm.set('wukong', 'monkeyking');
slugByNorm.set('drmundo', 'drmundo');
slugByNorm.set('aurelionsol', 'aurelionsol');
slugByNorm.set('jarvaniv', 'jarvaniv');
slugByNorm.set('leesin', 'leesin');
slugByNorm.set('masteryi', 'masteryi');
slugByNorm.set('missfortune', 'missfortune');
slugByNorm.set('tahmkench', 'tahmkench');
slugByNorm.set('twistedfate', 'twistedfate');
slugByNorm.set('xinzhao', 'xinzhao');

function toChampId(name) {
  const norm = String(name || '').toLowerCase().replace(/&amp;/g, 'and').replace(/[^a-z0-9]/g, '');
  return slugByNorm.get(norm) || norm;
}

function toFullIcon(icon, champId) {
  if (icon && icon.startsWith('http')) return icon;
  if (icon && icon.startsWith('/')) return `https://wr-meta.com${icon}`;
  const c = champById.get(champId);
  return c?.avatarUrl || '';
}

function mapLane(lane) {
  const l = String(lane || '').toLowerCase();
  if (l === 'solo' || l === 'baron' || l === 'top' || l === '2') return 'baron';
  if (l === 'jungle' || l === 'jg' || l === '5') return 'jungle';
  if (l === 'mid' || l === '1') return 'mid';
  if (l === 'duo' || l === 'dragon' || l === 'adc' || l === '3') return 'dragon';
  if (l === 'support' || l === 'sup' || l === '4') return 'support';
  return 'all';
}

function extractJsonScript(html, id) {
  const re = new RegExp(`<script[^>]*id=["']${id}["'][^>]*>([\\s\\S]*?)<\\/script>`, 'i');
  const m = html.match(re);
  if (!m) throw new Error(`Missing <script id="${id}">`);
  return JSON.parse(m[1]);
}

async function fetchText(url, opts) {
  const res = await fetch(url, { headers: HEADERS, ...opts });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

function normalizeStatRow(r) {
  const championId = toChampId(r.name);
  const c = champById.get(championId);
  return {
    championId,
    name: c?.nameVi || c?.nameEn || r.name,
    lane: mapLane(r.lane),
    tier: r.tier || 'A',
    winRate: Number(r.win ?? 50),
    pickRate: Number(r.pick ?? 0),
    banRate: Number(r.ban ?? 0),
    trend: Number(r.trend ?? 0),
    score: Number(Number(r.score ?? 50).toFixed(2)),
    icon: toFullIcon(r.icon, championId),
  };
}

function blendStatRows(rowsA, rowsB) {
  const mapB = new Map(rowsB.map((r) => [`${r.championId}::${r.lane}`, r]));
  return rowsA.map((a) => {
    const b = mapB.get(`${a.championId}::${a.lane}`);
    if (!b) return { ...a };
    const winRate = Number(((a.winRate + b.winRate) / 2).toFixed(2));
    const pickRate = Number(((a.pickRate + b.pickRate) / 2).toFixed(2));
    const banRate = Number(((a.banRate + b.banRate) / 2).toFixed(2));
    const trend = Number(((a.trend + b.trend) / 2).toFixed(2));
    const score = Number(((a.score + b.score) / 2).toFixed(2));
    return { ...a, winRate, pickRate, banRate, trend, score };
  });
}

function normalizeShiftItem(item) {
  const championId = toChampId(item.name);
  const c = champById.get(championId);
  return {
    championId,
    name: c?.nameVi || c?.nameEn || item.name,
    lane: mapLane(item.bestLane),
    tier: item.tier || 'A',
    previousTier: item.previousTier || '',
    position: item.position ?? null,
    previousPosition: item.previousPosition ?? null,
    positionDelta: item.positionDelta ?? null,
    tierDelta: item.tierDelta ?? null,
    winRate: Number(item.win ?? 50),
    pickRate: Number(item.pick ?? 0),
    banRate: Number(item.ban ?? 0),
    winDelta: item.winDelta ?? null,
    trend: Number(item.trend ?? 0),
    kind: item.kind || 'stable',
    icon: toFullIcon(item.icon, championId),
  };
}

function normalizeTopMetaItem(item, lane) {
  const championId = toChampId(item.name);
  const c = champById.get(championId);
  return {
    championId,
    name: c?.nameVi || c?.nameEn || item.name,
    lane,
    tier: item.tier || 'A',
    presence: Number(item.presence ?? 0),
    score: Number(Number(item.score ?? 50).toFixed(2)),
    vol: Number(Number(item.vol ?? 0).toFixed(2)),
    trend: Number(Number(item.trend ?? 0).toFixed(2)),
    icon: toFullIcon(item.icon, championId),
  };
}

async function run() {
  console.log('1. Fetching /statistic/, /meta/, /meta-shift/, /ranked-analysis/...');
  const [statHtml, metaHtml, shiftHtml, raHtml] = await Promise.all([
    fetchText('https://wr-meta.com/statistic/'),
    fetchText('https://wr-meta.com/meta/'),
    fetchText('https://wr-meta.com/meta-shift/'),
    fetchText('https://wr-meta.com/ranked-analysis/'),
  ]);

  const statJson = extractJsonScript(statHtml, 'wrm2-statistics-data');
  const metaJson = extractJsonScript(metaHtml, 'wrm2-meta-data');
  const shiftJson = extractJsonScript(shiftHtml, 'wrm2-shift-data');
  const raJson = extractJsonScript(raHtml, 'wrm2-ranked-data');

  // Statistics across 5 VN ranks
  const b1 = (statJson.buckets['1']?.rows || []).map(normalizeStatRow);
  const b2 = (statJson.buckets['2']?.rows || []).map(normalizeStatRow);
  const b3 = (statJson.buckets['3']?.rows || []).map(normalizeStatRow);
  const b4 = (statJson.buckets['4']?.rows || []).map(normalizeStatRow);
  const statistics = {
    diamond_plus: b1,
    master_plus: b2,
    challenger_plus: blendStatRows(b2, b3),
    sovereign: b3,
    legendary: b4,
  };

  // Tier List grid (S+, S, A, B) from /meta/
  const mapMetaBucket = (bucketObj) => {
    const out = {};
    for (const [rawLane, tiersObj] of Object.entries(bucketObj || {})) {
      const lane = rawLane === 'all' ? 'all' : mapLane(rawLane);
      const mapList = (arr) =>
        (arr || []).map((x) => {
          const championId = toChampId(x.name);
          const c = champById.get(championId);
          return {
            championId,
            name: c?.nameVi || c?.nameEn || x.name,
            lane: x.lane ? mapLane(x.lane) : lane,
            winRate: Number(x.win ?? 50),
            pickRate: Number(x.pick ?? 0),
            banRate: Number(x.ban ?? 0),
            trend: Number(x.trend ?? 0),
            score: Number(Number(x.score ?? 50).toFixed(2)),
            icon: toFullIcon(x.icon, championId),
          };
        });
      out[lane] = {
        'S+': mapList(tiersObj.sp),
        S: mapList(tiersObj.s),
        A: mapList(tiersObj.a),
        B: mapList(tiersObj.b),
      };
    }
    // Synthesize 'all' lane by merging all 5 lanes (deduplicated by championId, keeping best tier/score)
    const tierOrder = ['S+', 'S', 'A', 'B'];
    const bestByChamp = new Map();
    for (const laneKey of ['baron', 'jungle', 'mid', 'dragon', 'support']) {
      const b = out[laneKey];
      if (!b) continue;
      for (const tk of tierOrder) {
        for (const card of b[tk] || []) {
          const prev = bestByChamp.get(card.championId);
          if (!prev || card.score > prev.card.score) {
            bestByChamp.set(card.championId, { tier: tk, card });
          }
        }
      }
    }
    const allBucket = { 'S+': [], S: [], A: [], B: [] };
    for (const { tier, card } of bestByChamp.values()) {
      allBucket[tier].push(card);
    }
    for (const tk of tierOrder) {
      allBucket[tk].sort((a, b) => b.score - a.score);
    }
    out.all = allBucket;
    return out;
  };
  const m1 = mapMetaBucket(metaJson.current?.['1']);
  const m2 = mapMetaBucket(metaJson.current?.['2']);
  const m3 = mapMetaBucket(metaJson.current?.['3']);
  const m4 = mapMetaBucket(metaJson.current?.['4']);
  const metaGrid = {
    diamond_plus: m1,
    master_plus: m2,
    challenger_plus: m2,
    sovereign: m3,
    legendary: m4,
  };

  // Sync exact lane tier from metaGrid onto statistics rows so Analytics & Statistics match WR-Meta Tier List 1:1
  for (const rankKey of ['diamond_plus', 'master_plus', 'challenger_plus', 'sovereign', 'legendary']) {
    const grid = metaGrid[rankKey];
    const tierLookup = new Map();
    for (const laneKey of ['baron', 'jungle', 'mid', 'dragon', 'support']) {
      const b = grid?.[laneKey];
      if (!b) continue;
      for (const tk of ['S+', 'S', 'A', 'B']) {
        for (const card of b[tk] || []) {
          tierLookup.set(`${card.championId}::${laneKey}`, tk);
        }
      }
    }
    for (const row of statistics[rankKey]) {
      const exactTier = tierLookup.get(`${row.championId}::${row.lane}`);
      if (exactTier) row.tier = exactTier;
    }
  }

  // Meta Shift across 5 VN ranks
  const mapShiftBucket = (groupObj) => {
    const out = {};
    for (const [rawLane, data] of Object.entries(groupObj || {})) {
      const lane = rawLane === 'all' ? 'all' : mapLane(rawLane);
      out[lane] = {
        counts: data.counts || { up: 0, down: 0, stable: 0, new: 0, dropped: 0 },
        lists: {
          up: (data.lists?.up || []).map(normalizeShiftItem),
          down: (data.lists?.down || []).map(normalizeShiftItem),
          stable: (data.lists?.stable || []).map(normalizeShiftItem),
          new: (data.lists?.new || []).map(normalizeShiftItem),
          dropped: (data.lists?.dropped || []).map(normalizeShiftItem),
        },
      };
    }
    return out;
  };
  const s1 = mapShiftBucket(shiftJson.groups?.['1']);
  const s2 = mapShiftBucket(shiftJson.groups?.['2']);
  const s3 = mapShiftBucket(shiftJson.groups?.['3']);
  const s4 = mapShiftBucket(shiftJson.groups?.['4']);
  const metaShift = {
    latestDate: shiftJson.latestDate || '2027-01-01',
    previousDate: shiftJson.previousDate || '2026-12-25',
    byRank: {
      diamond_plus: s1,
      master_plus: s2,
      challenger_plus: s2,
      sovereign: s3,
      legendary: s4,
    },
  };

  // Top Meta (7d & 30d)
  const topMeta = { '7': {}, '30': {} };
  const laneNumMap = { '1': 'mid', '2': 'baron', '3': 'dragon', '4': 'support', '5': 'jungle' };
  const rankMap = {
    diamond_plus: '1',
    master_plus: '2',
    challenger_plus: '2',
    sovereign: '3',
    legendary: '4',
  };
  for (const period of ['7', '30']) {
    for (const [rankId, bKey] of Object.entries(rankMap)) {
      const bucket = raJson.data?.[period]?.[bKey] || {};
      topMeta[period][rankId] = {};
      for (const [laneNum, laneId] of Object.entries(laneNumMap)) {
        const entry = bucket[laneNum] || { top: [], out: [] };
        topMeta[period][rankId][laneId] = {
          top: (entry.top || []).map((x) => normalizeTopMetaItem(x, laneId)),
          out: (entry.out || []).map((x) => normalizeTopMetaItem(x, laneId)),
        };
      }
    }
  }

  // Build numeric WR-Meta ID -> champion meta map from statistics & catalog
  const wrIdMap = new Map();
  for (const bKey of ['1', '2', '3', '4']) {
    for (const r of statJson.buckets[bKey]?.rows || []) {
      if (!wrIdMap.has(String(r.id))) {
        const championId = toChampId(r.name);
        const c = champById.get(championId);
        wrIdMap.set(String(r.id), {
          championId,
          name: c?.nameVi || c?.nameEn || r.name,
          icon: toFullIcon(r.icon, championId),
        });
      }
    }
  }

  // Meta Trends (30d / 60d / 90d public history for all 5 lanes on Diamond+)
  console.log('2. Fetching 30/60/90-day public Meta Trends for 5 lanes...');
  const trendsByLane = {};
  const rolePairs = [
    ['solo', 'baron'],
    ['jungle', 'jungle'],
    ['mid', 'mid'],
    ['duo', 'dragon'],
    ['support', 'support'],
  ];
  const mapMover = (x) => {
    const championId = toChampId(x.name);
    const c = champById.get(championId);
    return {
      championId,
      name: c?.nameVi || c?.nameEn || x.name,
      icon: toFullIcon(x.icon, championId),
      current: Number(x.value ?? 0),
      delta: Number(x.change ?? 0),
    };
  };
  for (const [wrRole, laneId] of rolePairs) {
    trendsByLane[laneId] = {};
    for (const days of [30, 60, 90]) {
      const params = new URLSearchParams();
      params.set('wrm2_ranked_trends', '1');
      params.set('days', String(days));
      params.set('role', wrRole);
      params.set('bucket', '1');
      params.set('defaultSelection', '1');
      const html = await fetchText('https://wr-meta.com/meta-trends.html', {
        method: 'POST',
        body: params,
        headers: { ...HEADERS, 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      const m = html.match(/<script[^>]*id=["']wrm2-ranked-trends-response["'][^>]*>([\s\S]*?)<\/script>/i);
      if (m) {
        const d = JSON.parse(m[1]);
        const seriesList = [];
        const selectedIds = (d.selected || []).map(String);
        const seriesObj = d.series || {};
        for (const wid of Object.keys(seriesObj)) {
          const info = wrIdMap.get(wid) || { championId: wid, name: wid, icon: '' };
          const pts = (seriesObj[wid] || []).map((p) => ({
            day: p.day,
            win: Number(p.win ?? 50),
            pick: Number(p.pick ?? 0),
            ban: Number(p.ban ?? 0),
          }));
          seriesList.push({
            championId: info.championId,
            name: info.name,
            icon: info.icon,
            isDefault: selectedIds.includes(wid),
            points: pts,
          });
        }
        trendsByLane[laneId][String(days)] = {
          start: d.start || '',
          end: d.end || '',
          recordedDays: Number(d.recordedDays ?? days),
          markers: (d.markers || []).map((mk) => ({ date: mk.date, code: mk.code })),
          series: seriesList,
          gainers: (d.gainers || []).map(mapMover),
          drops: (d.drops || []).map(mapMover),
          pickRisers: (d.pickRisers || []).map(mapMover),
        };
      }
    }
    console.log(`  lane ${laneId}: 30d series=${trendsByLane[laneId]['30']?.series.length || 0}, 90d markers=${trendsByLane[laneId]['90']?.markers.length || 0}`);
  }

  const payload = {
    source: 'wr-meta.com',
    patch: '7.3I',
    updated: statJson.updated || shiftJson.updated || '2027-01-01T00:00:00Z',
    latestDate: shiftJson.latestDate || '2027-01-01',
    previousDate: shiftJson.previousDate || '2026-12-25',
    statistics,
    metaGrid,
    metaShift,
    topMeta,
    trendsByLane,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(payload));
  const kb = (fs.statSync(OUT_PATH).size / 1024).toFixed(1);
  console.log(`\nSaved ${OUT_PATH} (${kb} KB)`);

  // 3. Fetch REAL 30-day daily UTC history for ALL 187 champion-lane pairs (batched 6 heroes per POST)
  console.log('3. Fetching real 30-day daily UTC history for ALL champions across 5 lanes...');
  const laneToWrRoleNum = { mid: '1', baron: '2', dragon: '3', support: '4', jungle: '5' };
  const rowsByLane = { mid: [], baron: [], dragon: [], support: [], jungle: [] };
  for (const r of statJson.buckets['1']?.rows || []) {
    const ln = mapLane(r.lane);
    if (rowsByLane[ln]) rowsByLane[ln].push({ wid: String(r.id), championId: toChampId(r.name) });
  }
  const dateSet = new Set();
  const rawSeriesByKey = {};
  for (const [laneId, wrRoleNum] of Object.entries(laneToWrRoleNum)) {
    const list = rowsByLane[laneId];
    for (let i = 0; i < list.length; i += 6) {
      const batch = list.slice(i, i + 6);
      const params = new URLSearchParams({ wrm2_ranked_trends: '1', days: '30', role: wrRoleNum, bucket: '1' });
      batch.forEach((b) => params.append('heroes[]', b.wid));
      try {
        const html = await fetchText('https://wr-meta.com/meta-trends.html', {
          method: 'POST',
          body: params,
          headers: { ...HEADERS, 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        const m = html.match(/<script[^>]*id=["']wrm2-ranked-trends-response["'][^>]*>([\s\S]*?)<\/script>/i);
        if (m) {
          const d = JSON.parse(m[1]);
          for (const item of batch) {
            const pts = d.series?.[item.wid] || [];
            if (pts.length) {
              const mapByDay = {};
              for (const p of pts) {
                dateSet.add(p.day);
                mapByDay[p.day] = [Number(p.win ?? 50), Number(p.pick ?? 0), Number(p.ban ?? 0)];
              }
              rawSeriesByKey[`${item.championId}::${laneId}`] = mapByDay;
            }
          }
        }
      } catch (err) {
        console.warn(`  skip batch ${laneId}[${i}]:`, err.message);
      }
    }
    console.log(`  history ${laneId}: ${list.length} champions queried`);
  }
  const dates = [...dateSet].sort();
  const compactSeries = {};
  for (const [key, dayMap] of Object.entries(rawSeriesByKey)) {
    compactSeries[key] = dates.map((day) => dayMap[day] ?? null);
  }
  const histPayload = {
    patch: '7.3I',
    dates,
    markers: trendsByLane.mid?.['30']?.markers || [],
    series: compactSeries,
  };
  fs.writeFileSync(HIST_PATH, JSON.stringify(histPayload));
  const hkb = (fs.statSync(HIST_PATH).size / 1024).toFixed(1);
  console.log(`Saved ${HIST_PATH} (${hkb} KB, ${dates.length} dates, ${Object.keys(compactSeries).length} series)`);
  console.log('Diamond+ metaGrid.all S+ count:', metaGrid.diamond_plus.all['S+'].length);
  console.log('Diamond+ stats count:', statistics.diamond_plus.length, 'top3:', statistics.diamond_plus.slice(0, 3).map(x => `${x.name}(${x.lane}) ${x.tier} ${x.winRate}%`));
  console.log('Diamond+ shift counts:', metaShift.byRank.diamond_plus.all?.counts);
  console.log('Diamond+ TopMeta Mid 7d top3:', topMeta['7'].diamond_plus.mid.top.slice(0, 3).map(x => `${x.name} ${x.score}`));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
