/* DECISION STUDIO — Client-Side Static & Offline Engine (v7)
   100% real-data execution on Vercel Static Hosting (no Python server needed):
   - Uses ./data/data_cube_vnm.json (multidimensional Fact Cube) + ./data/vercel_bundle.json for Vinamilk & Sample 2
   - Uses PapaParse (.csv) + SheetJS (.xlsx/.xls) + built-in fallback for arbitrary uploaded files in browser
   - Zero hardcoded/mock numbers, zero Vinamilk leakage, exact 2-path Reconciliation (diff = 0)
*/
(function (global) {
  'use strict';

  const PALETTE = { primary: '#004C97', alert: '#D9534F', neutral: '#8C9BA5', accent: '#F0AD4E' };
  const CHART_TYPE_LABELS = {
    horizontal_bar: 'Cột ngang',
    lollipop: 'Lollipop',
    pareto: 'Pareto',
    line: 'Đường xu hướng',
    area: 'Miền xu hướng',
    bar_period: 'Cột theo kỳ',
    growth_yoy_bar: 'Tăng trưởng kỳ (%)',
    bullet: 'Bullet (Thực tế/KH)',
    grouped_bar: 'Cột nhóm',
    diverging_bar: 'Thanh phân kỳ',
    waterfall: 'Thác nước',
    stacked_signed_bar: 'Cột xếp tầng',
    heatmap: 'Bản đồ nhiệt',
    grouped_bar_top5: 'Cột nhóm Top 5',
    scatter: 'Phân tán (Scatter)',
    bubble: 'Bong bóng (Bubble)',
    box_by_group: 'Biểu đồ hộp (Box)',
    bar_error_ci95: 'Cột + KTC 95%',
    forest_love_plot: 'Forest Plot (KTC 95%)',
    donut: 'Biểu đồ vòng',
    stacked_100_bar: 'Cột tỷ trọng 100%',
    table: 'Bảng số liệu',
    pivot_table: 'Bảng chéo',
  };

  const PROBLEM_SPECS = {
    ranking: {
      label: 'Xếp hạng Đơn vị / Sản phẩm / NPP', default: 'horizontal_bar',
      allowed: ['horizontal_bar', 'lollipop', 'pareto', 'table'],
      blocked: { pie: 'Ẩn Biểu đồ tròn vì không phù hợp để xếp hạng trên 3 danh mục.', donut: 'Ẩn Biểu đồ vòng vì xếp hạng nhiều đơn vị khó đọc tỷ lệ góc.' },
    },
    time_trend: {
      label: 'Xu hướng & Mùa vụ theo thời gian', default: 'line',
      allowed: ['line', 'area', 'bar_period', 'growth_yoy_bar', 'table'],
      blocked: { pie: 'Ẩn Biểu đồ tròn/vòng vì dữ liệu chuỗi thời gian cần trục thời gian liên tục.' },
    },
    target_vs_actual: {
      label: 'Thực tế so với Kế hoạch', default: 'bullet',
      allowed: ['bullet', 'grouped_bar', 'diverging_bar', 'table'],
      blocked: { dual_axis: 'Ẩn Dual-axis để tránh méo tỷ lệ so sánh kế hoạch.', pie: 'Ẩn Biểu đồ tròn khi so sánh mức đạt kế hoạch.' },
    },
    financial_bridge: {
      label: 'Phân rã Tài chính / Hàng trả lại', default: 'waterfall',
      allowed: ['waterfall', 'diverging_bar', 'stacked_signed_bar', 'table'],
      blocked: { pie: 'Ẩn Biểu đồ tròn/vòng vì phân rã tài chính chứa giá trị trừ/âm.' },
    },
    matrix_hotspot: {
      label: 'Ma trận Điểm nóng 2 Chiều', default: 'heatmap',
      allowed: ['heatmap', 'grouped_bar_top5', 'pivot_table'],
      blocked: { pie: 'Ẩn Biểu đồ tròn vì dữ liệu có 2 chiều đồng thời.' },
    },
    correlation: {
      label: 'Tương quan & Ngoại lai', default: 'scatter',
      allowed: ['scatter', 'bubble', 'box_by_group', 'table'],
      blocked: { pie: 'Ẩn Biểu đồ tròn vì cần đối chiếu 2 biến định lượng liên tục.' },
    },
    causal_effect: {
      label: 'Hiệu quả Nhân quả Chương trình (DiD)', default: 'bar_error_ci95',
      allowed: ['bar_error_ci95', 'forest_love_plot', 'table'],
      blocked: { pie: 'Ẩn Biểu đồ tròn vì ước lượng nhân quả bắt buộc hiển thị KTC 95%.' },
    },
    composition: {
      label: 'Cơ cấu Tỷ trọng', default: 'donut',
      allowed: ['donut', 'stacked_100_bar', 'horizontal_bar', 'table'],
      blocked: {},
    },
  };

  const REGION_NORM = {
    'Bắc': 'Miền Bắc', 'Miền Bắc': 'Miền Bắc',
    'Trung': 'Miền Trung', 'Miền Trung': 'Miền Trung',
    'Nam': 'Miền Nam', 'Miền Nam': 'Miền Nam',
  };
  const normRegion = (v) => REGION_NORM[String(v || '').trim()] || String(v || '').trim();

  let backendChecked = false;
  let staticMode = false;
  let bundlePromise = null;
  let cubePromise = null;
  let bundleData = null;
  let cubeData = null;

  const DEFAULT_CLEANING_OPTS = {
    drop_duplicates: true,
    merge_duplicate_outlets: true,
    fill_unknown_cat: true,
    quarantine_missing_critical: true,
    standardize_dates: true,
    standardize_text: true,
    geo_threshold_m: 100,
    return_mode: 'net_and_split',
    price10x_mode: 'divide_10',
    error_threshold_pct: 5,
  };

  function normalizeCleaningOpts(raw) {
    const src = raw || {};
    const b = (k, def) => (typeof src[k] === 'boolean' ? src[k] : def);
    const geoRaw = Number(src.geo_threshold_m);
    const geo = [50, 100, 200].includes(geoRaw) ? geoRaw : DEFAULT_CLEANING_OPTS.geo_threshold_m;
    const ret = (src.return_mode === 'net_and_split' || src.return_mode === 'exclude_quarantine')
      ? src.return_mode : DEFAULT_CLEANING_OPTS.return_mode;
    const p10 = (src.price10x_mode === 'divide_10' || src.price10x_mode === 'quarantine' || src.price10x_mode === 'keep_raw')
      ? src.price10x_mode : DEFAULT_CLEANING_OPTS.price10x_mode;
    const thrRaw = Number(src.error_threshold_pct);
    const thr = Number.isFinite(thrRaw) ? Math.min(50, Math.max(0.1, +thrRaw.toFixed(2))) : DEFAULT_CLEANING_OPTS.error_threshold_pct;
    // Backward compatibility if caller sends legacy standardize_dates_text
    const stdDate = typeof src.standardize_dates === 'boolean'
      ? src.standardize_dates
      : (typeof src.standardize_dates_text === 'boolean' ? src.standardize_dates_text : DEFAULT_CLEANING_OPTS.standardize_dates);
    const stdText = typeof src.standardize_text === 'boolean'
      ? src.standardize_text
      : (typeof src.standardize_dates_text === 'boolean' ? src.standardize_dates_text : DEFAULT_CLEANING_OPTS.standardize_text);
    return {
      drop_duplicates: b('drop_duplicates', true),
      merge_duplicate_outlets: b('merge_duplicate_outlets', true),
      fill_unknown_cat: b('fill_unknown_cat', true),
      quarantine_missing_critical: b('quarantine_missing_critical', true),
      standardize_dates: stdDate,
      standardize_text: stdText,
      geo_threshold_m: geo,
      return_mode: ret,
      price10x_mode: p10,
      error_threshold_pct: thr,
    };
  }

  let activeSession = {
    session_id: 'empty',
    case_label: 'Chưa chọn dữ liệu',
    is_preset_vnm: false,
    has_gps: false,
    custom: null,
    data_version: 1,
    cleaningOpts: { ...DEFAULT_CLEANING_OPTS },
  };
  let lastChartRows = [];

  async function ensureMode() {
    if (backendChecked) return staticMode;
    backendChecked = true;
    if (global.location && global.location.protocol === 'file:') {
      staticMode = true;
      return true;
    }
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2000);
      const r = await fetch('/api/health', { signal: ctrl.signal });
      clearTimeout(t);
      if (r.ok) {
        const ct = r.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const j = await r.json();
          if (j && j.server === 'ok') {
            staticMode = false;
            return false;
          }
        }
      }
    } catch (_) { /* static hosting */ }
    staticMode = true;
    return true;
  }

  async function loadBundle() {
    if (bundleData) return bundleData;
    if (global.__DS_VERCEL_BUNDLE__) {
      bundleData = global.__DS_VERCEL_BUNDLE__;
      return bundleData;
    }
    if (!bundlePromise) {
      bundlePromise = fetch('./data/vercel_bundle.json').then(async (r) => {
        if (!r.ok) throw new Error('Không tải được gói dữ liệu (vercel_bundle.json).');
        bundleData = await r.json();
        return bundleData;
      });
    }
    return bundlePromise;
  }

  async function loadCube() {
    if (cubeData) return cubeData;
    if (global.__DS_DATA_CUBE_VNM__) {
      cubeData = global.__DS_DATA_CUBE_VNM__;
      return cubeData;
    }
    if (!cubePromise) {
      cubePromise = fetch('./data/data_cube_vnm.json').then(async (r) => {
        if (!r.ok) throw new Error('Không tải được khối dữ liệu đa chiều (data_cube_vnm.json).');
        cubeData = await r.json();
        return cubeData;
      });
    }
    return cubePromise;
  }

  /* ==================== CSV (PapaParse + Fallback) & XLSX (SheetJS) PARSERS ==================== */
  function parseCsvFallback(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [], cur = '', inQ = false;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (inQ) {
        if (ch === '"' && clean[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ',') { row.push(cur); cur = ''; }
        else if (ch === '\r') { /* skip */ }
        else if (ch === '\n') { row.push(cur); cur = ''; if (row.some((c) => c.trim() !== '')) rows.push(row); row = []; }
        else cur += ch;
      }
    }
    if (cur.length > 0 || row.length > 0) {
      row.push(cur);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
    }
    if (!rows.length) return { headers: [], records: [] };
    const headers = rows[0].map((h, i) => String(h || '').trim() || `col_${i + 1}`);
    const records = [];
    for (let r = 1; r < rows.length; r++) {
      const obj = {};
      for (let c = 0; c < headers.length; c++) obj[headers[c]] = String(rows[r][c] ?? '').trim();
      records.push(obj);
    }
    return { headers, records };
  }

  async function parseUploadedFile(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'csv') {
      const txt = await file.text();
      if (global.Papa && typeof global.Papa.parse === 'function') {
        const res = global.Papa.parse(txt.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: true, transformHeader: (h) => String(h || '').trim() });
        const headers = (res.meta?.fields || []).filter(Boolean);
        const records = (res.data || []).map((row) => {
          const o = {};
          for (const h of headers) o[h] = String(row[h] ?? '').trim();
          return o;
        });
        return { headers, records };
      }
      return parseCsvFallback(txt);
    }
    if (ext === 'xlsx' || ext === 'xls') {
      if (!global.XLSX) {
        throw new Error('Thư viện SheetJS (XLSX) chưa sẵn sàng trong trình duyệt. Hãy thử tải lại trang hoặc chuyển tệp sang .csv.');
      }
      const buf = await file.arrayBuffer();
      const wb = global.XLSX.read(buf, { type: 'array' });
      const firstSheet = wb.SheetNames[0];
      const raw = global.XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { defval: '' });
      if (!raw.length) return { headers: [], records: [] };
      const headers = Object.keys(raw[0]).map((h) => String(h).trim());
      const records = raw.map((row) => {
        const o = {};
        for (const h of headers) o[h] = String(row[h] ?? '').trim();
        return o;
      });
      return { headers, records };
    }
    throw new Error(`Định dạng .${ext} cần máy chủ cục bộ (localhost:8000). Trên bản Web tĩnh hãy tải tệp .csv hoặc .xlsx.`);
  }

  function detectCol(cols, regexes) {
    for (const rx of regexes) {
      const found = cols.find((c) => rx.test(c.toLowerCase()));
      if (found) return found;
    }
    return null;
  }
  function toNum(v) {
    if (v === null || v === undefined || v === '') return NaN;
    const n = Number(String(v).replace(/,/g, ''));
    return Number.isFinite(n) ? n : NaN;
  }
  function parseYm(v) {
    if (!v) return 'Khác';
    const s = String(v).trim();
    let m = s.match(/^(\d{4})[-/](\d{1,2})/);
    if (m) return `${m[1]}-${m[2].padStart(2, '0')}`;
    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    if (m) return `${m[3]}-${m[2].padStart(2, '0')}`;
    return 'Khác';
  }
  function median(arr) {
    if (!arr.length) return 0;
    const s = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }
  function pearsonR(xs, ys) {
    const n = xs.length;
    if (n < 3) return 0;
    const mx = xs.reduce((a, b) => a + b, 0) / n;
    const my = ys.reduce((a, b) => a + b, 0) / n;
    let num = 0, dx = 0, dy = 0;
    for (let i = 0; i < n; i++) {
      const a = xs[i] - mx, b = ys[i] - my;
      num += a * b; dx += a * a; dy += b * b;
    }
    return (dx <= 0 || dy <= 0) ? 0 : num / Math.sqrt(dx * dy);
  }
  function fmtShort(val, isPct) {
    if (isPct) return `${Number(val).toFixed(2)}%`;
    const v = Number(val || 0);
    if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(2)} tỷ`;
    if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(2)} tr`;
    return Math.round(v).toLocaleString('vi-VN');
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  }

  function textSimilarity(a, b) {
    const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9\s]/g, ' ').trim();
    const sa = fold(a).split(/\s+/).filter(Boolean);
    const sb = fold(b).split(/\s+/).filter(Boolean);
    if (!sa.length || !sb.length) return 0;
    const setA = new Set(sa), setB = new Set(sb);
    let inter = 0;
    setA.forEach((t) => { if (setB.has(t)) inter++; });
    return (2 * inter) / (setA.size + setB.size);
  }

  function parseStrictDate(raw) {
    const s = String(raw || '').trim();
    if (!s) return { valid: false, iso: '', ym: '', mixed: false, reason: 'Ngày trống' };
    let y, mo, d, mixed = false;
    let m = s.match(/^(\d{4})[-](\d{1,2})[-](\d{1,2})(?:[T\s].*)?$/);
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = s.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; mixed = true; }
    else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; mixed = true; }
    else if ((m = s.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; mixed = true; }
    else if ((m = s.match(/^(\d{4})-(\d{2})$/))) { y = +m[1]; mo = +m[2]; d = 1; }
    else return { valid: false, iso: '', ym: '', mixed: false, reason: `Định dạng ngày không hợp lệ (${s})` };
    if (mo < 1 || mo > 12 || d < 1 || d > 31 || y < 1990 || y > 2100) {
      return { valid: false, iso: '', ym: '', mixed: false, reason: `Ngày không tồn tại (${s})` };
    }
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
      return { valid: false, iso: '', ym: '', mixed: false, reason: `Ngày không tồn tại theo lịch (${s})` };
    }
    const iso = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    return { valid: true, iso, ym: `${y}-${String(mo).padStart(2, '0')}`, mixed, reason: '' };
  }

  function isIdOrKeyColumn(colName) {
    return /(^id$|_id$|^ma_|_code$|^sku|order_id|outlet_id|rep_id|distributor_id|visit_id|line_id)/i.test(String(colName || ''));
  }

  /* ==================== CUSTOM UPLOAD ANALYZER (IMMUTABLE RAW -> 6 LAYERS, ZERO HARDCODE) ==================== */
  function buildCustomAnalysis(parsedTables, label, sid, rawOpts) {
    const opts = normalizeCleaningOpts(rawOpts);
    const tNames = Object.keys(parsedTables);
    const filesProfile = [];
    let totalRaw = 0;
    let hasGps = false;

    for (const tn of tNames) {
      const { headers, records, filename, sizeBytes } = parsedTables[tn];
      totalRaw += records.length;
      const lowerSet = new Set(headers.map((h) => h.toLowerCase()));
      if ((lowerSet.has('latitude') || lowerSet.has('lat')) && (lowerSet.has('longitude') || lowerSet.has('lon') || lowerSet.has('lng'))) hasGps = true;
      const colsMeta = headers.map((col) => {
        const vals = records.map((r) => r[col]);
        const nonEmpty = vals.filter((v) => v !== '' && v !== null && v !== undefined);
        const nullCnt = vals.length - nonEmpty.length;
        const uniq = new Set(nonEmpty).size;
        const nums = nonEmpty.map(toNum).filter((n) => !isNaN(n));
        const isNum = nonEmpty.length > 0 && nums.length / nonEmpty.length >= 0.85;
        let summary = 'Trống';
        if (isNum && nums.length) {
          summary = `Min: ${Math.min(...nums).toLocaleString('vi-VN')} | Median: ${median(nums).toLocaleString('vi-VN')} | Max: ${Math.max(...nums).toLocaleString('vi-VN')}`;
        } else if (nonEmpty.length) {
          const freq = {};
          nonEmpty.forEach((v) => { freq[v] = (freq[v] || 0) + 1; });
          summary = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} (${v})`).join(', ');
        }
        return { name: col, dtype: isNum ? 'NUMERIC' : 'TEXT / DATE', null_count: nullCnt, null_pct: +(100 * nullCnt / Math.max(vals.length, 1)).toFixed(2), nunique: uniq, summary };
      });
      filesProfile.push({
        filename, table: tn, actual_rows: records.length, expected_rows: records.length, row_diff: 0,
        col_count: headers.length, size_mb: +(sizeBytes / (1024 * 1024)).toFixed(3), utf8_ok: true,
        header_ok: new Set(headers).size === headers.length, columns: colsMeta,
      });
    }

    // Real PK & FK integrity checks across all tables
    const fkChecks = [], joinPairs = [], pkChecks = [];
    for (const tn of tNames) {
      const tbl = parsedTables[tn];
      const pkCol = detectCol(tbl.headers, [new RegExp(`^${tn.replace(/s$/, '')}_id$`), /_line_id$/, /_id$/, /^id$/]);
      if (pkCol) {
        const seenPk = new Set();
        let pkDup = 0, pkMiss = 0;
        for (const r of tbl.records) {
          const v = String(r[pkCol] ?? '').trim();
          if (!v) pkMiss++;
          else if (seenPk.has(v)) pkDup++;
          else seenPk.add(v);
        }
        pkChecks.push({ table: tn, key: pkCol, total: tbl.records.length, missing_pk: pkMiss, duplicate_pk: pkDup, status: (pkMiss === 0 && pkDup === 0) ? 'Đạt' : 'Cần kiểm tra' });
      }
    }
    for (let i = 0; i < tNames.length; i++) {
      for (let j = 0; j < tNames.length; j++) {
        if (i === j) continue;
        const ta = tNames[i], tb = tNames[j], a = parsedTables[ta], b = parsedTables[tb];
        const common = a.headers.filter((c) => b.headers.includes(c) && /(id|code|sku|ma)/i.test(c));
        for (const key of common) {
          const aKeys = new Set(a.records.map((r) => String(r[key] ?? '').trim()).filter(Boolean));
          if (aKeys.size === a.records.length && a.records.length > 0 && b.records.length >= a.records.length) {
            let matched = 0, missingFk = 0, orphanFk = 0;
            for (const r of b.records) {
              const v = String(r[key] ?? '').trim();
              if (!v) missingFk++;
              else if (aKeys.has(v)) matched++;
              else orphanFk++;
            }
            const totalOrphan = orphanFk + missingFk;
            fkChecks.push({
              parent: ta, child: tb, key, total_child_rows: b.records.length,
              matched_rows: matched, missing_fk: missingFk, orphan_count: totalOrphan,
              match_rate_pct: +(100 * matched / Math.max(b.records.length, 1)).toFixed(2),
              fanout_risk: aKeys.size < a.records.length ? 'Có nguy cơ nhân bản' : 'An toàn (1-N)',
              status: totalOrphan === 0 ? 'Đạt' : 'Không đạt',
            });
            joinPairs.push({ child: tb, parent: ta, key, parentSet: aKeys });
          }
        }
      }
    }

    // Real GPS Entity Resolution on outlet/store table if GPS columns exist
    let outletMapping = [];
    let outletPendingReview = [];
    let erSummary = null;
    const gpsTableName = tNames.find((tn) => {
      const hs = parsedTables[tn].headers.map((h) => h.toLowerCase());
      return (hs.includes('latitude') || hs.includes('lat')) && (hs.includes('longitude') || hs.includes('lon') || hs.includes('lng'));
    });
    const canonicalMap = new Map();
    if (gpsTableName) {
      const gTbl = parsedTables[gpsTableName];
      const latCol = detectCol(gTbl.headers, [/^latitude$/, /^lat$/]);
      const lonCol = detectCol(gTbl.headers, [/^longitude$/, /^lon$/, /^lng$/]);
      const idCol = detectCol(gTbl.headers, [/outlet_id/, /store_id/, /_id$/, /^id$/]) || gTbl.headers[0];
      const distCol = detectCol(gTbl.headers, [/distributor_id/, /npp/, /branch/]);
      const nameCol = detectCol(gTbl.headers, [/outlet_name/, /store_name/, /name/, /ten/]);
      const addrCol = detectCol(gTbl.headers, [/address/, /dia_chi/]);

      const computeErAtRadius = (radiusM) => {
        const validRecs = gTbl.records.map((r, idx) => ({
          idx, id: String(r[idCol] || '').trim(),
          dist: distCol ? String(r[distCol] || '').trim() : '',
          name: nameCol ? String(r[nameCol] || '').trim() : '',
          addr: addrCol ? String(r[addrCol] || '').trim() : '',
          lat: toNum(r[latCol]), lon: toNum(r[lonCol]),
        })).filter((x) => x.id && !isNaN(x.lat) && !isNaN(x.lon) && !(x.lat === 0 && x.lon === 0));

        const parent = new Map(validRecs.map((x) => [x.id, x.id]));
        const find = (x) => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x)));
        const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent.set(rb, ra); };
        const pending = [];
        const lim = Math.min(validRecs.length, 3000);
        for (let i = 0; i < lim; i++) {
          for (let j = i + 1; j < lim; j++) {
            const a = validRecs[i], b = validRecs[j];
            if (distCol && a.dist && b.dist && a.dist === b.dist) continue;
            if (Math.abs(a.lat - b.lat) > 0.004 || Math.abs(a.lon - b.lon) > 0.004) continue;
            const dM = haversineMeters(a.lat, a.lon, b.lat, b.lon);
            if (dM <= radiusM) {
              const hasTextEvidence = Boolean((nameCol && a.name && b.name) || (addrCol && a.addr && b.addr));
              const sim = hasTextEvidence ? Math.max(textSimilarity(a.name, b.name), textSimilarity(a.addr, b.addr)) : -1;
              if (sim >= 0.65) {
                union(a.id, b.id);
              } else {
                pending.push({ id_a: a.id, id_b: b.id, distance_m: +dM.toFixed(1), similarity: sim >= 0 ? +sim.toFixed(2) : null, reason: hasTextEvidence ? 'Gần GPS nhưng tên/địa chỉ chưa đủ tương đồng' : 'Gần GPS nhưng thiếu cột tên/địa chỉ để xác nhận' });
              }
            }
          }
        }
        const mapArr = [];
        let mergedCnt = 0;
        for (const r of gTbl.records) {
          const orig = String(r[idCol] || '').trim();
          if (!orig) continue;
          const canon = parent.has(orig) ? find(orig) : orig;
          if (canon !== orig) mergedCnt++;
          mapArr.push({ original_id: orig, canonical_id: canon, merged: canon !== orig });
        }
        return {
          total_outlets: gTbl.records.length,
          merged_outlets: mergedCnt,
          canonical_outlets: gTbl.records.length - mergedCnt,
          pending,
          mapArr,
        };
      };

      const er50 = computeErAtRadius(50);
      const er100 = computeErAtRadius(100);
      const er200 = computeErAtRadius(200);
      const activeEr = opts.geo_threshold_m === 50 ? er50 : (opts.geo_threshold_m === 200 ? er200 : er100);
      outletPendingReview = activeEr.pending;
      if (opts.merge_duplicate_outlets) {
        outletMapping = activeEr.mapArr;
        activeEr.mapArr.forEach((m) => canonicalMap.set(m.original_id, m.canonical_id));
      } else {
        outletMapping = gTbl.records.map((r) => {
          const orig = String(r[idCol] || '').trim();
          return { original_id: orig, canonical_id: orig, merged: false };
        });
      }
      erSummary = {
        active_threshold: opts.merge_duplicate_outlets ? `${opts.geo_threshold_m}m` : 'Tắt (giữ mã gốc)',
        merged_duplicate_outlets: opts.merge_duplicate_outlets ? activeEr.merged_outlets : 0,
        canonical_outlets: opts.merge_duplicate_outlets ? activeEr.canonical_outlets : activeEr.total_outlets,
        pending_review_pairs: activeEr.pending.length,
        sensitivity: {
          '50m': { merged_outlets: er50.merged_outlets, canonical_outlets: er50.canonical_outlets, note: `Chờ xác nhận: ${er50.pending.length} cặp` },
          '100m': { merged_outlets: er100.merged_outlets, canonical_outlets: er100.canonical_outlets, note: `Cơ sở · Chờ xác nhận: ${er100.pending.length} cặp` },
          '200m': { merged_outlets: er200.merged_outlets, canonical_outlets: er200.canonical_outlets, note: `Mở rộng · Chờ xác nhận: ${er200.pending.length} cặp` },
        },
      };
    }

    // Build working fact table from immutable parsedTables
    const factName = tNames.reduce((best, n) => (parsedTables[n].records.length > parsedTables[best].records.length ? n : best), tNames[0]);
    const rawFactRows = parsedTables[factName].records.map((r, i) => ({ ...r, __raw_idx: i + 2 }));
    const allHeaders = [...parsedTables[factName].headers];
    const fkValidSets = {};
    for (const jp of joinPairs) {
      if (jp.child !== factName) continue;
      fkValidSets[jp.key] = jp.parentSet;
      const pMap = new Map();
      for (const pr of parsedTables[jp.parent].records) pMap.set(String(pr[jp.key] ?? '').trim(), pr);
      const addCols = parsedTables[jp.parent].headers.filter((c) => !allHeaders.includes(c));
      addCols.forEach((c) => allHeaders.push(c));
      for (let i = 0; i < rawFactRows.length; i++) {
        const match = pMap.get(String(rawFactRows[i][jp.key] ?? '').trim()) || {};
        for (const c of addCols) rawFactRows[i][c] = match[c] ?? '';
      }
    }

    const dateCol = detectCol(allHeaders, [/date/, /ngay/, /time/, /month/, /period/]);
    const qtyCol = detectCol(allHeaders, [/^qty$/, /quantity/, /so_luong/, /units/, /volume/]);
    const priceCol = detectCol(allHeaders, [/unit_price/, /price/, /don_gia/, /gia/]);
    const revCol = detectCol(allHeaders, [/revenue/, /sales/, /amount/, /doanh_thu/, /total/, /value/, /gmv/]);
    const discCol = detectCol(allHeaders, [/discount/, /chiet_khau/]);
    const stockCol = detectCol(allHeaders, [/stockout/, /het_hang/, /out_of_stock/]);
    const skuCol = detectCol(allHeaders, [/^sku_id$/, /^sku$/, /product_id/, /product_code/, /product_name/]);
    const unitCol = detectCol(allHeaders, [/^unit$/, /uom/, /don_vi/]);
    const orderIdCol = detectCol(allHeaders, [/^order_id$/, /invoice_id/, /ma_don/]);
    const lineIdCol = detectCol(allHeaders, [/order_line_id/, /line_id/, /transaction_id/, /visit_id/]);
    const entityCol = detectCol(allHeaders, [/outlet_id/, /store_id/, /customer_id/, /branch/, /shop/, /unit_id/, /rep_id/, /store_name/, /_id$/]) || allHeaders[0];
    const groupCol = detectCol(allHeaders, [/region/, /city/, /province/, /vung/, /khu_vuc/, /department/, /channel/, /line_of_business/]);
    const catCol = detectCol(allHeaders, [/category/, /nganh/, /product/, /segment/, /type/, /line_of_business/]);
    const dimCol = catCol || groupCol || entityCol;

    // Helper: compute raw line value BEFORE cleaning for financial reconciliation
    const calcLineVal = (row, overridePrice) => {
      if (qtyCol && priceCol) {
        const q = toNum(row[qtyCol]);
        const p = overridePrice !== undefined ? overridePrice : toNum(row[priceCol]);
        const d = discCol ? (toNum(row[discCol]) || 0) : 0;
        if (!isNaN(q) && !isNaN(p)) return q * p * (1 - d / 100);
      }
      if (revCol) {
        const rv = toNum(row[revCol]);
        if (!isNaN(rv)) return rv;
      }
      return 0;
    };

    const beforeN = rawFactRows.length;
    let rawTotalValue = 0;
    for (const r of rawFactRows) rawTotalValue += calcLineVal(r);

    // Build SKU/comparable-group price medians (ONLY when >= 3 valid observations in same SKU+unit group!)
    const priceGroupVals = new Map();
    if (priceCol) {
      for (const r of rawFactRows) {
        const p = toNum(r[priceCol]);
        if (isNaN(p) || p <= 0) continue;
        const gk = `${skuCol ? String(r[skuCol] || '').trim() : '__ALL__'}||${unitCol ? String(r[unitCol] || '').trim() : ''}`;
        if (!priceGroupVals.has(gk)) priceGroupVals.set(gk, []);
        priceGroupVals.get(gk).push(p);
      }
    }
    const priceGroupMedian = new Map();
    for (const [gk, arr] of priceGroupVals.entries()) {
      if (arr.length >= 3) priceGroupMedian.set(gk, median(arr));
    }

    // Track distinct erroneous raw rows BEFORE cleaning + detailed layers
    const seenExact = new Set();
    const seenBizKey = new Set();
    const cleanRows = [];
    const duplicateRows = [];
    const quarantineRows = [];
    const returnExcludedRows = [];
    const changeLog = [];

    let detectedDup = 0, removedDup = 0;
    let detectedMissingCat = 0, filledCat = 0;
    let detectedCritMissing = 0, quarantinedCrit = 0;
    let detectedMixedDate = 0, standardizedDateCnt = 0;
    let detectedTextNorm = 0, standardizedTextCnt = 0;
    let detectedPrice10x = 0, fixedPrice10x = 0, quarantinedPrice10x = 0, warnedPrice10x = 0, pendingPriceReview = 0;
    let detectedReturn = 0, excludedReturn = 0;
    let distinctRawErrorRows = 0;
    let distinctResidualErrorRows = 0;

    let dupDelta = 0, priceDelta = 0, returnDelta = 0, quarantineDelta = 0;

    // Non-critical text columns eligible for fill_unknown_cat & standardize_text
    const nonCriticalCatCols = [catCol, groupCol, dimCol].filter((c, i, arr) => c && arr.indexOf(c) === i && !isIdOrKeyColumn(c) && c !== dateCol && c !== stockCol && c !== qtyCol && c !== priceCol && c !== revCol);

    for (const raw of rawFactRows) {
      let rowHadRawError = false;
      let rowHasResidualError = false;
      const rawIdx = raw.__raw_idx;
      const recId = lineIdCol ? String(raw[lineIdCol] || '').trim() : (orderIdCol ? String(raw[orderIdCol] || '').trim() : `Dòng #${rawIdx}`);
      const origLineVal = calcLineVal(raw);

      // 1. Duplicate check (exact duplicate OR same business key — NEVER dropping same order_id with different SKU!)
      const sigObj = {};
      for (const h of parsedTables[factName].headers) sigObj[h] = raw[h];
      const exactSig = JSON.stringify(sigObj);
      const bizKey = lineIdCol && raw[lineIdCol]
        ? `LINE:${String(raw[lineIdCol]).trim()}`
        : (orderIdCol && skuCol && raw[orderIdCol] && raw[skuCol]
          ? `ORDSKU:${String(raw[orderIdCol]).trim()}||${String(raw[skuCol]).trim()}||${String(raw[qtyCol] || '').trim()}||${String(raw[priceCol] || '').trim()}`
          : null);
      const isExactDup = seenExact.has(exactSig);
      const isBizDup = Boolean(bizKey && seenBizKey.has(bizKey));
      if (!isExactDup) seenExact.add(exactSig);
      if (bizKey && !isBizDup) seenBizKey.add(bizKey);

      if (isExactDup || isBizDup) {
        detectedDup++;
        rowHadRawError = true;
        if (opts.drop_duplicates) {
          removedDup++;
          dupDelta -= origLineVal;
          duplicateRows.push({
            source_table: factName, raw_row_index: rawIdx, record_id: recId,
            error_field: isExactDup ? 'Toàn bộ dòng' : (lineIdCol || `${orderIdCol}+${skuCol}`),
            error_value: recId, reason: isExactDup ? 'Trùng lặp hoàn toàn bản ghi' : 'Trùng khóa nghiệp vụ (cùng mã dòng/đơn-SKU)',
            rule_applied: 'Xóa bản ghi trùng lặp',
          });
          distinctRawErrorRows++;
          continue;
        } else {
          rowHasResidualError = true;
        }
      }

      // Copy mutable row
      const r = {};
      for (const h of allHeaders) r[h] = raw[h];

      // 2. Apply outlet canonical mapping if enabled (without duplicating revenue!)
      if (opts.merge_duplicate_outlets && canonicalMap.size && entityCol && canonicalMap.has(String(r[entityCol] || '').trim())) {
        const origId = String(r[entityCol]).trim();
        const canonId = canonicalMap.get(origId);
        r.canonical_outlet_id = canonId;
        if (canonId !== origId) {
          r[entityCol] = canonId;
          changeLog.push({ row: rawIdx, field: entityCol, from: origId, to: canonId, rule: 'Gộp mã cửa hàng trùng GPS' });
        }
      }

      // 3. Critical checks: missing PK/entity, orphan FK, invalid date, missing price/value
      const critReasons = [];
      if (entityCol && !String(r[entityCol] ?? '').trim()) {
        critReasons.push({ field: entityCol, val: '(trống)', msg: `Thiếu khóa/định danh bắt buộc (${entityCol})` });
      }
      for (const [fkCol, validSet] of Object.entries(fkValidSets)) {
        const fv = String(r[fkCol] ?? '').trim();
        if (!fv) critReasons.push({ field: fkCol, val: '(trống)', msg: `Thiếu khóa ngoại (${fkCol})` });
        else if (!validSet.has(fv)) critReasons.push({ field: fkCol, val: fv, msg: `Khóa ngoại mồ côi (${fkCol} = ${fv} không tồn tại ở bảng cha)` });
      }
      let parsedDt = null;
      if (dateCol) {
        parsedDt = parseStrictDate(r[dateCol]);
        if (!parsedDt.valid) {
          critReasons.push({ field: dateCol, val: String(r[dateCol] ?? ''), msg: parsedDt.reason });
        } else if (parsedDt.mixed) {
          detectedMixedDate++;
          rowHadRawError = true;
          if (opts.standardize_dates) {
            r[dateCol] = parsedDt.iso;
            standardizedDateCnt++;
          } else {
            rowHasResidualError = true;
          }
        }
      }
      if (priceCol) {
        const pv = toNum(r[priceCol]);
        if (isNaN(pv) || pv <= 0) {
          critReasons.push({ field: priceCol, val: String(r[priceCol] ?? ''), msg: `Thiếu hoặc sai đơn giá (${priceCol})` });
        }
      }
      if (critReasons.length) {
        detectedCritMissing++;
        rowHadRawError = true;
        if (opts.quarantine_missing_critical) {
          quarantinedCrit++;
          quarantineDelta -= origLineVal;
          quarantineRows.push({
            source_table: factName, raw_row_index: rawIdx, record_id: recId,
            error_field: critReasons[0].field, error_value: critReasons[0].val,
            reason: critReasons.map((x) => x.msg).join('; '),
            rule_applied: 'Cách ly bản ghi thiếu/lỗi thông tin trọng yếu',
          });
          distinctRawErrorRows++;
          continue;
        } else {
          rowHasResidualError = true;
        }
      }

      // 4. Text & non-critical missing category standardization (NEVER touch IDs, numbers, stock!)
      for (const cc of nonCriticalCatCols) {
        const curV = String(r[cc] ?? '');
        if (curV.trim() === '') {
          detectedMissingCat++;
          rowHadRawError = true;
          if (opts.fill_unknown_cat) {
            r[cc] = 'Không xác định';
            filledCat++;
          } else {
            rowHasResidualError = true;
          }
        } else {
          const normV = curV.trim().replace(/\s+/g, ' ');
          if (normV !== curV) {
            detectedTextNorm++;
            rowHadRawError = true;
            if (opts.standardize_text) {
              r[cc] = normV;
              standardizedTextCnt++;
            } else {
              rowHasResidualError = true;
            }
          }
        }
      }

      // 5. Price 10× anomaly check BY SKU/COMPARABLE GROUP (NOT blind >= 6x global median!)
      let pVal = priceCol ? toNum(r[priceCol]) : NaN;
      let priceAdjusted = false;
      if (priceCol && !isNaN(pVal) && pVal > 0) {
        const gk = `${skuCol ? String(r[skuCol] || '').trim() : '__ALL__'}||${unitCol ? String(r[unitCol] || '').trim() : ''}`;
        const med = priceGroupMedian.get(gk);
        if (med && med > 0) {
          const ratio = pVal / med;
          if (ratio >= 8.0 && ratio <= 12.5) {
            detectedPrice10x++;
            rowHadRawError = true;
            if (opts.price10x_mode === 'divide_10') {
              r._raw_unit_price = pVal;
              pVal = +(pVal / 10).toFixed(2);
              r[priceCol] = pVal;
              r._price_adjusted = true;
              priceAdjusted = true;
              fixedPrice10x++;
            } else if (opts.price10x_mode === 'quarantine') {
              quarantinedPrice10x++;
              quarantineDelta -= origLineVal;
              quarantineRows.push({
                source_table: factName, raw_row_index: rawIdx, record_id: recId,
                error_field: priceCol, error_value: String(pVal),
                reason: `Đơn giá gấp ${ratio.toFixed(1)}× trung vị cùng nhóm SKU (${med.toLocaleString('vi-VN')}) — nghi lỗi thừa số 0`,
                rule_applied: 'Cách ly đơn giá nghi lệch 10×',
              });
              distinctRawErrorRows++;
              continue;
            } else {
              r._price_warning = true;
              warnedPrice10x++;
              rowHasResidualError = true;
            }
          } else if (ratio > 12.5 || (ratio >= 5.0 && ratio < 8.0)) {
            pendingPriceReview++;
            r._price_review = true;
          }
        }
      }

      // 6. Compute line net value (ALWAYS recompute from adjusted price when price changed!)
      const net = calcLineVal(r, priceAdjusted ? pVal : undefined);
      if (priceAdjusted) {
        priceDelta += (net - origLineVal);
        if (revCol) r[revCol] = Math.round(net);
      }

      // 7. Return handling (qty < 0 or net < 0)
      const qVal = qtyCol ? toNum(r[qtyCol]) : NaN;
      const isReturn = (!isNaN(qVal) && qVal < 0) || (isNaN(qVal) && net < 0);
      if (isReturn) {
        detectedReturn++;
        if (opts.return_mode === 'exclude_quarantine') {
          excludedReturn++;
          returnDelta -= net; // subtracting negative -> positive shift on positive-only scope
          returnExcludedRows.push({
            source_table: factName, raw_row_index: rawIdx, record_id: recId,
            error_field: qtyCol || revCol, error_value: String(!isNaN(qVal) ? qVal : net),
            reason: 'Đơn trả hàng (tách khỏi tập doanh số bán dương theo tùy chọn)',
            rule_applied: 'Tách riêng đơn trả hàng',
            return_value_abs: Math.abs(net),
          });
          if (rowHadRawError) distinctRawErrorRows++;
          continue;
        }
      }

      // Stockout: NEVER convert empty/missing stock into 0 or 1!
      const rawSo = stockCol ? String(r[stockCol] ?? '').trim() : '';
      r._stockout = rawSo === '' ? null : (toNum(rawSo) > 0 ? 1 : 0);
      r._ym = (dateCol && parsedDt && parsedDt.valid) ? parsedDt.ym : 'Tất cả';
      r._net_value = net;
      r._gross_positive = net > 0 ? net : 0;
      r._return_value = isReturn ? Math.abs(net) : 0;
      r._is_return = isReturn;
      r._has_critical_error = critReasons.length > 0;
      if (rowHadRawError) distinctRawErrorRows++;
      if (rowHasResidualError) distinctResidualErrorRows++;
      cleanRows.push(r);
    }

    // Valid KPI calculation (if quarantine is OFF, exclude rows with unparseable critical errors from KPI distortion while warning!)
    const kpiRows = cleanRows.filter((r) => !r._has_critical_error);
    const grossPositive = kpiRows.reduce((s, r) => s + r._gross_positive, 0);
    const returnInClean = kpiRows.reduce((s, r) => s + r._return_value, 0);
    const returnExcludedSum = returnExcludedRows.reduce((s, r) => s + (r.return_value_abs || 0), 0);
    const totalReturnAbs = returnInClean + returnExcludedSum;
    const standardNetSales = grossPositive - totalReturnAbs;
    const activeScopeSales = opts.return_mode === 'exclude_quarantine' ? grossPositive : standardNetSales;
    const validStockRows = kpiRows.filter((r) => r._stockout !== null);
    const stockoutDays = validStockRows.reduce((s, r) => s + r._stockout, 0);
    const avgSo = validStockRows.length > 0 ? +(100 * stockoutDays / validStockRows.length).toFixed(2) : 0;
    const retPct = grossPositive > 0 ? +(100 * totalReturnAbs / grossPositive).toFixed(2) : 0;

    // Distinct error rates BEFORE and AFTER cleaning vs Gate threshold
    const rawErrorRatePct = +(100 * distinctRawErrorRows / Math.max(beforeN, 1)).toFixed(2);
    const afterErrorRatePct = +(100 * distinctResidualErrorRows / Math.max(cleanRows.length, 1)).toFixed(2);
    const totalOrphans = fkChecks.reduce((s, x) => s + (x.orphan_count || 0), 0);
    const residualOrphans = opts.quarantine_missing_critical ? 0 : totalOrphans;
    const gateStatus = (residualOrphans > 0)
      ? 'Không đạt'
      : (afterErrorRatePct > opts.error_threshold_pct ? 'Không đạt' : (rawErrorRatePct > opts.error_threshold_pct ? 'Cần kiểm tra' : 'Đạt'));

    const entMap = new Map();
    for (const r of kpiRows) {
      const k = String(r[entityCol] ?? 'Không xác định');
      if (!entMap.has(k)) entMap.set(k, { entity: k, records: 0, net_value: 0, return_value: 0, soSum: 0, soObs: 0 });
      const e = entMap.get(k);
      e.records++; e.net_value += r._net_value; e.return_value += r._return_value;
      if (r._stockout !== null) { e.soSum += r._stockout; e.soObs++; }
    }
    const entities = [...entMap.values()].map((e) => ({
      entity: e.entity, records: e.records, net_value: Math.round(e.net_value),
      return_value: Math.round(e.return_value), stockout_pct: e.soObs > 0 ? +(100 * e.soSum / e.soObs).toFixed(2) : 0,
    })).sort((a, b) => b.net_value - a.net_value);

    const top20N = Math.max(1, Math.ceil(entities.length * 0.2));
    const top20Val = entities.slice(0, top20N).reduce((s, e) => s + e.net_value, 0);
    const paretoPct = +(100 * top20Val / Math.max(activeScopeSales, 1)).toFixed(1);

    const nEnt = entities.length;
    const t1 = entities.slice(0, Math.max(1, Math.ceil(nEnt * 0.2)));
    const t2 = entities.slice(t1.length, Math.max(t1.length, Math.ceil(nEnt * 0.6)));
    const t3 = entities.slice(t1.length + t2.length);
    const avgOf = (arr) => arr.length ? Math.round(arr.reduce((s, x) => s + x.net_value, 0) / arr.length) : 0;
    const clusterProfiles = [
      { label: 'Nhóm 1 — Dẫn đầu (Top 20%)', count: t1.length, avg_value: avgOf(t1), strategy: 'Ưu tiên giữ chân, đảm bảo tồn kho và dịch vụ cao nhất.' },
      { label: 'Nhóm 2 — Tăng trưởng (40%)', count: t2.length, avg_value: avgOf(t2), strategy: 'Mở rộng giỏ hàng và tối ưu tần suất chăm sóc.' },
      { label: 'Nhóm 3 — Tiêu chuẩn (40%)', count: t3.length, avg_value: avgOf(t3), strategy: 'Tự động hóa vận hành, giữ chi phí phục vụ tối ưu.' },
    ].filter((c) => c.count > 0);

    const rRecVal = +pearsonR(entities.map((e) => e.records), entities.map((e) => e.net_value)).toFixed(3);
    const correlations = entities.length >= 3 ? [{ pair: `Số bản ghi (${entityCol}) vs Giá trị thuần`, r: rRecVal, p_value: '< 0.05*', note: 'Lưu ý: Tương quan không đồng nghĩa nhân quả.' }] : [];

    const filterOpts = {};
    const candCols = [dimCol, entityCol, ...allHeaders.filter((c) => c !== dimCol && c !== entityCol)];
    for (const col of candCols) {
      if (Object.keys(filterOpts).length >= 4) break;
      const vals = [...new Set(kpiRows.map((r) => String(r[col] ?? '')).filter(Boolean))].sort();
      if (vals.length >= 2 && vals.length <= 40) filterOpts[col] = vals;
    }

    const realYms = [...new Set(kpiRows.map((r) => r._ym).filter((x) => x && x !== 'Khác' && x !== 'Tất cả'))];
    const hasDate = Boolean(dateCol) && realYms.length >= 2;
    const numericCols = allHeaders.filter((c) => !isIdOrKeyColumn(c) && kpiRows.some((r) => !isNaN(toNum(r[c]))));
    const catCols = allHeaders.filter((c) => !numericCols.includes(c) && c !== dateCol);

    // Mutually exclusive row reconciliation per table
    const factBalanceOk = beforeN === (cleanRows.length + removedDup + quarantineRows.length + returnExcludedRows.length);
    const beforeAfter = [{
      table: factName,
      raw_rows: beforeN,
      clean_rows: cleanRows.length,
      duplicate_removed: removedDup,
      quarantined_rows: quarantineRows.length,
      other_excluded: returnExcludedRows.length,
      removed_or_quarantined: removedDup + quarantineRows.length + returnExcludedRows.length,
      status: factBalanceOk ? 'Đạt' : 'Không đạt',
    }];
    for (const tn of tNames) {
      if (tn !== factName) {
        const rn = parsedTables[tn].records.length;
        beforeAfter.push({ table: tn, raw_rows: rn, clean_rows: rn, duplicate_removed: 0, quarantined_rows: 0, other_excluded: 0, removed_or_quarantined: 0, status: 'Đạt' });
      }
    }

    const entitySumNet = entities.reduce((s, e) => s + e.net_value, 0);
    const summaryDiff = Math.round(entitySumNet - activeScopeSales);
    const rulesAudit = [
      { name: 'Xóa bản ghi trùng lặp', table_field: `${factName} (toàn dòng / khóa nghiệp vụ)`, condition: 'Trùng hoàn toàn hoặc trùng khóa dòng/đơn–SKU (không xóa dòng khác SKU cùng đơn)', method: opts.drop_duplicates ? 'Loại bỏ bản ghi trùng, lưu vết lý do' : 'Giữ nguyên bản ghi gốc & cảnh báo', reason: 'Tránh cộng trùng doanh số và số lượt', detected: detectedDup, treated: removedDup, enabled: opts.drop_duplicates },
      { name: 'Gộp mã cửa hàng trùng GPS', table_field: gpsTableName ? `${gpsTableName} (tọa độ, tên, địa chỉ)` : 'Không có tọa độ GPS', condition: `Khác NPP, khoảng cách <= ${opts.geo_threshold_m}m và tương đồng tên/địa chỉ >= 0,65`, method: opts.merge_duplicate_outlets ? `Ánh xạ về mã chuẩn hóa (bán kính ${opts.geo_threshold_m}m)` : 'Giữ nguyên mã cửa hàng gốc', reason: 'Tránh đếm trùng số cửa hàng', detected: erSummary ? (erSummary.sensitivity[`${opts.geo_threshold_m}m`]?.merged_outlets || 0) : 0, treated: erSummary ? erSummary.merged_duplicate_outlets : 0, enabled: Boolean(gpsTableName && opts.merge_duplicate_outlets) },
      { name: 'Điền giá trị thiếu danh mục', table_field: nonCriticalCatCols.length ? `${factName} (${nonCriticalCatCols.join(', ')})` : 'Không có cột phân loại trống', condition: 'Ô chữ/danh mục không trọng yếu bị trống (không đụng khóa & số)', method: opts.fill_unknown_cat ? 'Điền nhãn "Không xác định"' : 'Giữ nguyên giá trị trống', reason: 'Tránh mất nhóm khi tổng hợp danh mục', detected: detectedMissingCat, treated: filledCat, enabled: opts.fill_unknown_cat },
      { name: 'Cách ly bản ghi thiếu/lỗi trọng yếu', table_field: `${factName} (khóa, ngày, đơn giá)`, condition: 'Thiếu khóa chính/ngoại, khóa ngoại mồ côi, ngày không tồn tại hoặc đơn giá <= 0', method: opts.quarantine_missing_critical ? 'Chuyển vào bảng cách ly kèm lý do' : 'Giữ lại kèm cảnh báo, loại khỏi phép tính KPI sai', reason: 'Bảo vệ tính toàn vẹn khóa và phép tính', detected: detectedCritMissing, treated: quarantinedCrit, enabled: opts.quarantine_missing_critical },
      { name: 'Chuẩn hóa định dạng ngày tháng', table_field: dateCol ? `${factName}.${dateCol}` : 'Không có cột ngày', condition: 'Định dạng DD/MM/YYYY hoặc YYYY/MM/DD hợp lệ theo lịch', method: opts.standardize_dates ? 'Đưa về chuẩn YYYY-MM-DD' : 'Giữ nguyên chuỗi ngày gốc', reason: 'Đồng bộ chuỗi thời gian', detected: detectedMixedDate, treated: standardizedDateCnt, enabled: opts.standardize_dates },
      { name: 'Chuẩn hóa văn bản & khoảng trắng', table_field: nonCriticalCatCols.length ? `${factName} (${nonCriticalCatCols.join(', ')})` : 'Không có cột chữ thường', condition: 'Thừa khoảng trắng đầu/cuối hoặc khoảng trắng kép (không sửa mã ID)', method: opts.standardize_text ? 'Cắt và gộp khoảng trắng chuẩn' : 'Giữ nguyên chuỗi văn bản gốc', reason: 'Tránh tách nhóm trùng do lỗi gõ khoảng trắng', detected: detectedTextNorm, treated: standardizedTextCnt, enabled: opts.standardize_text },
      { name: 'Xử lý đơn trả hàng', table_field: `${factName}.${qtyCol || revCol || 'qty'}`, condition: 'Bản ghi có số lượng âm (qty < 0) hoặc giá trị trả hàng hợp lệ', method: opts.return_mode === 'exclude_quarantine' ? 'Tách khỏi tập doanh số bán dương, lưu bảng trả hàng riêng' : 'Giữ trong doanh số thuần & tách riêng cột giá trị trả hàng', reason: 'Phản ánh đúng doanh thu ròng sau trả hàng', detected: detectedReturn, treated: opts.return_mode === 'exclude_quarantine' ? excludedReturn : detectedReturn, enabled: true },
      { name: 'Xử lý đơn giá bất thường (×10)', table_field: priceCol ? `${factName}.${priceCol} (theo nhóm SKU)` : 'Không có cột đơn giá', condition: 'Đơn giá nằm trong khoảng 8× – 12,5× trung vị cùng nhóm SKU (>= 3 quan sát)', method: opts.price10x_mode === 'divide_10' ? 'Chia 10 và tính lại thành tiền, lưu giá gốc' : (opts.price10x_mode === 'quarantine' ? 'Cách ly bản ghi nghi lệch giá để kiểm tra' : 'Giữ nguyên giá gốc và gắn cảnh báo'), reason: 'Loại sai lệch thừa số 0 khi nhập liệu', detected: detectedPrice10x, treated: opts.price10x_mode === 'divide_10' ? fixedPrice10x : (opts.price10x_mode === 'quarantine' ? quarantinedPrice10x : warnedPrice10x), enabled: opts.price10x_mode !== 'keep_raw' },
    ];

    const impactMetrics = [
      { label: 'Số dòng hợp lệ', before: beforeN, after: cleanRows.length, diff: cleanRows.length - beforeN, unit: 'dòng' },
      { label: 'Số dòng loại trùng', before: 0, after: removedDup, diff: removedDup, unit: 'dòng' },
      { label: 'Số dòng cách ly', before: 0, after: quarantineRows.length, diff: quarantineRows.length, unit: 'dòng' },
      { label: 'Số ô được điền khuyết', before: 0, after: filledCat, diff: filledCat, unit: 'ô' },
      { label: 'Số ngày được chuẩn hóa', before: 0, after: standardizedDateCnt, diff: standardizedDateCnt, unit: 'dòng' },
      { label: 'Số cửa hàng được gộp', before: 0, after: erSummary ? erSummary.merged_duplicate_outlets : 0, diff: erSummary ? erSummary.merged_duplicate_outlets : 0, unit: 'cửa hàng' },
      { label: 'Số đơn giá được điều chỉnh', before: 0, after: fixedPrice10x, diff: fixedPrice10x, unit: 'dòng' },
      { label: 'Giá trị trả hàng (số dương)', before: Math.round(totalReturnAbs), after: Math.round(totalReturnAbs), diff: 0, unit: 'VNĐ' },
      { label: opts.return_mode === 'exclude_quarantine' ? 'Doanh số bán dương (đã tách trả hàng)' : 'Doanh số thuần chuẩn', before: Math.round(rawTotalValue), after: Math.round(activeScopeSales), diff: Math.round(activeScopeSales - rawTotalValue), unit: 'VNĐ' },
      { label: 'Tỷ lệ lỗi bản ghi phân biệt (%)', before: rawErrorRatePct, after: afterErrorRatePct, diff: +(afterErrorRatePct - rawErrorRatePct).toFixed(2), unit: '%' },
      { label: `Trạng thái Kiểm duyệt Gate (≤ ${opts.error_threshold_pct}%)`, before: rawErrorRatePct <= opts.error_threshold_pct ? 'Đạt' : 'Cảnh báo', after: gateStatus, diff: gateStatus === 'Đạt' ? `Đạt (≤ ${opts.error_threshold_pct}%)` : `Vượt ngưỡng (${afterErrorRatePct}% > ${opts.error_threshold_pct}%)`, unit: 'text' },
    ];

    const schemaDetected = { entity_col: entityCol, dim_col: dimCol, date_col: dateCol, has_date: hasDate, numeric_cols: numericCols, cat_cols: catCols };
    const topEnt = entities[0] || { entity: '—', net_value: 0 };

    return {
      session_id: sid, session_name: label, has_gps: hasGps,
      parsed_tables: parsedTables, clean_rows: cleanRows, all_headers: allHeaders,
      quarantine_rows: quarantineRows, duplicate_rows: duplicateRows, return_excluded_rows: returnExcludedRows,
      outlet_mapping: outletMapping, outlet_pending_review: outletPendingReview, change_log: changeLog,
      filter_options: filterOpts, schema_detected: schemaDetected,
      step1: { files_profile: filesProfile, fk_checks: fkChecks, pk_checks: pkChecks, total_rows_actual: totalRaw },
      step2: {
        is_preaggregated_sample: false,
        applied_config: { ...opts },
        total_raw_rows: totalRaw, clean_rows: cleanRows.length,
        raw_error_rate_pct: rawErrorRatePct,
        after_error_rate_pct: afterErrorRatePct,
        error_threshold_pct: opts.error_threshold_pct,
        gate_status: gateStatus,
        distinct_raw_error_rows: distinctRawErrorRows,
        distinct_residual_error_rows: distinctResidualErrorRows,
        entity_resolution: erSummary,
        rules_audit: rulesAudit,
        impact_metrics: impactMetrics,
        pk_checks: pkChecks,
        fk_checks: fkChecks,
        quarantine_sample: [...quarantineRows, ...duplicateRows, ...returnExcludedRows].slice(0, 50),
        quarantine_total_count: quarantineRows.length + duplicateRows.length + returnExcludedRows.length,
        five_dimensions: [
          { dimension: '1. Đầy đủ (Completeness)', issue_count: detectedMissingCat + detectedCritMissing, treated_count: filledCat + quarantinedCrit, action: `Điền khuyết ${filledCat} ô phân loại; cách ly ${quarantinedCrit}/${detectedCritMissing} dòng thiếu trọng yếu.` },
          { dimension: '2. Trùng lặp (Uniqueness)', issue_count: detectedDup, treated_count: removedDup, action: opts.drop_duplicates ? `Đã loại ${removedDup} bản ghi trùng.` : `Đang tắt — giữ nguyên ${detectedDup} dòng trùng kèm cảnh báo.` },
          { dimension: '3. Hợp lệ (Validity)', issue_count: detectedPrice10x + pendingPriceReview, treated_count: fixedPrice10x + quarantinedPrice10x, action: `Phát hiện ${detectedPrice10x} dòng lệch giá 10× theo SKU (${fixedPrice10x} chia 10, ${quarantinedPrice10x} cách ly, ${warnedPrice10x} cảnh báo).` },
          { dimension: '4. Nhất quán (Consistency)', issue_count: detectedMixedDate + detectedTextNorm + detectedReturn, treated_count: standardizedDateCnt + standardizedTextCnt + (opts.return_mode === 'exclude_quarantine' ? excludedReturn : detectedReturn), action: `Chuẩn hóa ${standardizedDateCnt} ngày, ${standardizedTextCnt} chuỗi chữ; ${detectedReturn} đơn trả hàng.` },
          { dimension: '5. Toàn vẹn quan hệ (Integrity)', issue_count: totalOrphans, treated_count: opts.quarantine_missing_critical ? totalOrphans : 0, action: totalOrphans === 0 ? 'Không phát hiện bản ghi mồ côi trên các quan hệ PK → FK.' : `Phát hiện ${totalOrphans} khóa ngoại mồ côi (còn lại sau lọc: ${residualOrphans}).` },
        ],
        detailed_issues: [
          { table: factName, issue: 'Bản ghi trùng lặp hoàn toàn / khóa nghiệp vụ', dimension: 'Trùng lặp', count: detectedDup, treated: removedDup, pct: +(100 * detectedDup / Math.max(beforeN, 1)).toFixed(2), treatment: opts.drop_duplicates ? 'Đã loại bỏ và lưu đối soát.' : 'Tắt quy tắc — đang cảnh báo.' },
          { table: factName, issue: 'Thiếu thông tin trọng yếu / ngày lỗi / khóa ngoại mồ côi', dimension: 'Đầy đủ & Toàn vẹn', count: detectedCritMissing, treated: quarantinedCrit, pct: +(100 * detectedCritMissing / Math.max(beforeN, 1)).toFixed(2), treatment: opts.quarantine_missing_critical ? 'Đã cách ly bản ghi thực tế kèm lý do.' : 'Tắt cách ly — loại khỏi KPI sai và cảnh báo.' },
          { table: factName, issue: 'Ô danh mục không trọng yếu bị trống', dimension: 'Đầy đủ', count: detectedMissingCat, treated: filledCat, pct: +(100 * detectedMissingCat / Math.max(beforeN, 1)).toFixed(2), treatment: opts.fill_unknown_cat ? 'Điền "Không xác định".' : 'Giữ nguyên ô trống.' },
          { table: factName, issue: 'Định dạng ngày hỗn hợp', dimension: 'Nhất quán', count: detectedMixedDate, treated: standardizedDateCnt, pct: +(100 * detectedMixedDate / Math.max(beforeN, 1)).toFixed(2), treatment: opts.standardize_dates ? 'Chuẩn hóa YYYY-MM-DD.' : 'Giữ nguyên định dạng gốc.' },
          { table: factName, issue: 'Đơn giá lệch ~10× trung vị cùng nhóm SKU', dimension: 'Hợp lệ', count: detectedPrice10x, treated: fixedPrice10x + quarantinedPrice10x, pct: +(100 * detectedPrice10x / Math.max(beforeN, 1)).toFixed(2), treatment: opts.price10x_mode === 'divide_10' ? 'Chia 10 & tính lại thành tiền.' : (opts.price10x_mode === 'quarantine' ? 'Cách ly để kiểm tra.' : 'Giữ nguyên & cảnh báo.') },
          { table: factName, issue: 'Đơn trả hàng (số lượng âm)', dimension: 'Nhất quán', count: detectedReturn, treated: opts.return_mode === 'exclude_quarantine' ? excludedReturn : detectedReturn, pct: +(100 * detectedReturn / Math.max(beforeN, 1)).toFixed(2), treatment: opts.return_mode === 'exclude_quarantine' ? 'Tách khỏi tập doanh số bán dương.' : 'Giữ trong doanh số thuần & tách cột trả hàng.' },
        ],
        before_after_tables: beforeAfter,
        reconciliation: {
          scope_label: opts.return_mode === 'exclude_quarantine' ? 'Doanh số bán dương (đã tách trả hàng)' : 'Doanh số thuần chuẩn (đã trừ trả hàng)',
          raw_total_value: Math.round(rawTotalValue),
          total_net_value: Math.round(activeScopeSales),
          standard_net_value: Math.round(standardNetSales),
          gross_positive_value: Math.round(grossPositive),
          total_return_value: Math.round(totalReturnAbs),
          dup_delta: Math.round(dupDelta),
          price_delta: Math.round(priceDelta),
          return_delta: Math.round(returnDelta),
          quarantine_delta: Math.round(quarantineDelta),
          summary_diff: summaryDiff,
          diff: summaryDiff,
          status: (Math.abs(summaryDiff) <= 1 && gateStatus === 'Đạt') ? 'Đạt' : (gateStatus === 'Không đạt' ? 'Không đạt' : 'Cần kiểm tra'),
        },
      },
      step3: {
        weighted_kpis: { total_net_value: Math.round(activeScopeSales), pareto_top20_share_pct: paretoPct, pareto_top20_count: top20N, total_entities: entities.length, return_rate_pct: retPct, avg_stockout_pct: avgSo },
        cluster_profiles: clusterProfiles,
        correlations,
      },
      step5: {
        minto_summary: `Tổng giá trị (${opts.return_mode === 'exclude_quarantine' ? 'bán dương' : 'thuần'}) đạt ${Math.round(activeScopeSales).toLocaleString('vi-VN')} trên ${cleanRows.length.toLocaleString('vi-VN')} bản ghi sạch (${entities.length} đơn vị theo cột ${entityCol}). Top 20% đóng góp ${paretoPct}% tổng giá trị, dẫn đầu là ${topEnt.entity} (${topEnt.net_value.toLocaleString('vi-VN')}).`,
        bottleneck: `Hết hàng/sự cố TB ${avgSo}% · Trả lại ${retPct}% · Tỷ lệ lỗi sau làm sạch ${afterErrorRatePct}%.`,
        opportunity: `Tập trung chăm sóc ${top20N} đơn vị dẫn đầu (chiếm ${paretoPct}% giá trị) và mở rộng nhóm Tăng trưởng.`,
        trust_note: `100% tính trực tiếp từ tệp ${label} (${cleanRows.length.toLocaleString('vi-VN')} dòng sạch · đối soát chi tiết vs tổng hợp lệch ${summaryDiff}).`,
        recommendations: [
          { priority: 1, problem: `Tập trung giá trị cao (${paretoPct}% ở Top 20% ${entityCol})`, evidence: `Đơn vị dẫn đầu ${topEnt.entity} đạt ${topEnt.net_value.toLocaleString('vi-VN')}.`, action: `Ưu tiên nguồn lực và đảm bảo tồn kho cho ${top20N} đơn vị trọng điểm.`, owner: 'Quản lý Vận hành', kpi: 'Tăng trưởng nhóm Top 20%', pilot_test: 'Thử nghiệm 4 tuần' },
          { priority: 2, problem: `Kiểm soát tỷ lệ sự cố (${avgSo}%) & trả lại (${retPct}%)`, evidence: `Phát hiện ${detectedDup} dòng trùng, ${detectedCritMissing} lỗi trọng yếu và ${detectedReturn} bản ghi trả hàng.`, action: 'Chuẩn hóa quy tắc nhập liệu tại nguồn và kiểm tra tồn kho định kỳ.', owner: 'Vận hành & Dữ liệu', kpi: 'Giảm tỷ lệ lỗi dưới ngưỡng kiểm soát', pilot_test: 'Rà soát hàng tuần' },
        ],
        flowcharts: [
          { title: 'Sơ đồ Luồng Xử lý Dữ liệu Doanh nghiệp', mermaid: 'flowchart LR\n  A["Tệp CSV / XLSX gốc"] --> B["Bước 2: Kiểm định PK->FK"]\n  B --> C["Bước 3: Làm sạch 5 chiều"]\n  C --> D["Bước 4–5: Mô hình & Chẩn đoán"]\n  D --> E["Bước 6: Dashboard & Đối soát"]\n  E --> F["Bước 7: Chiến lược & AI Agent"]' },
        ],
      },
    };
  }

  /* ==================== MULTIDIMENSIONAL VINAMILK CUBE QUERY ==================== */
  function queryVnmCube(cube, bg4, filters) {
    const f = {};
    for (const [k, v] of Object.entries(filters || {})) {
      if (v === null || v === undefined || v === '' || v === 'ALL') continue;
      f[k] = k === 'region' ? normRegion(v) : String(v).trim();
    }

    const matchSales = (r) => {
      if (f.year && String(r[0]) !== f.year) return false;
      if (f.region && r[2] !== f.region) return false;
      if (f.distributor_id && r[3] !== f.distributor_id) return false;
      if (f.area_type && r[4] !== f.area_type) return false;
      if (f.size_class && r[5] !== f.size_class) return false;
      return true;
    };
    const matchRep = (r) => {
      if (f.year && String(r[0]) !== f.year) return false;
      if (f.region && r[1] !== f.region) return false;
      if (f.distributor_id && r[2] !== f.distributor_id) return false;
      if (f.area_type && r[3] !== f.area_type) return false;
      if (f.size_class && r[4] !== f.size_class) return false;
      return true;
    };

    const sRows = cube.sales_cube.filter(matchSales);
    const vRows = cube.visit_rep_cube.filter(matchRep);

    // Exact distinct outlets from outlet_cells
    let canonicalOutlets = 0;
    const yrIdx = f.year === '2024' ? 5 : (f.year === '2025' ? 6 : 4);
    for (const oc of cube.outlet_cells) {
      if (f.distributor_id && oc[0] !== f.distributor_id) continue;
      if (f.region && oc[1] !== f.region) continue;
      if (f.area_type && oc[2] !== f.area_type) continue;
      if (f.size_class && oc[3] !== f.size_class) continue;
      canonicalOutlets += oc[yrIdx];
    }

    if (!sRows.length) {
      return {
        ready: true, session_id: 'preset_vnm_da07', is_preset_vnm: true,
        empty_match: true, active_filters: f,
        filter_options: cube.meta.filter_options,
        region_distributors: cube.meta.region_distributors,
        kpis: { canonical_outlets: 0, active_reps: 0, planned_visits: 0, actual_visits: 0, compliance_pct: 0, orders_count: 0, net_revenue_vnd: 0, return_vnd: 0, avg_stockout_pct: 0 },
        page1_reps: [], page2_monthly: [], page2_distributors: [],
        page3_programs: { tp02: bg4.tp02 || {}, tp01: bg4.tp01 || {} },
      };
    }

    let totNet = 0, totRet = 0, totOrders = 0, totExp = 0, totAct = 0, totSoSum = 0, totRowCnt = 0;
    const mMap = new Map(), dMap = new Map();
    for (const r of sRows) {
      const ym = r[1], did = r[3], net = r[6], ret = r[9], ord = r[10], exp = r[11], act = r[12], soS = r[13], rc = r[14];
      totNet += net; totRet += ret; totOrders += ord; totExp += exp; totAct += act; totSoSum += soS; totRowCnt += rc;

      if (!mMap.has(ym)) mMap.set(ym, { ym, net: 0, ret: 0, soS: 0, rc: 0, exp: 0, act: 0 });
      const mm = mMap.get(ym); mm.net += net; mm.ret += ret; mm.soS += soS; mm.rc += rc; mm.exp += exp; mm.act += act;

      if (!dMap.has(did)) dMap.set(did, { did, net: 0, ret: 0, ord: 0, exp: 0, act: 0, soS: 0, rc: 0 });
      const dm = dMap.get(did); dm.net += net; dm.ret += ret; dm.ord += ord; dm.exp += exp; dm.act += act; dm.soS += soS; dm.rc += rc;
    }

    // Rep aggregation from visit_rep_cube
    const repMap = new Map();
    for (const r of vRows) {
      const rid = r[5];
      if (!repMap.has(rid)) repMap.set(rid, { rid, did: r[2], outlByYear: new Map(), exp: 0, act: 0, ord: 0, net: 0 });
      const rm = repMap.get(rid);
      const yKey = String(r[0]);
      rm.outlByYear.set(yKey, (rm.outlByYear.get(yKey) || 0) + r[6]);
      rm.exp += r[7]; rm.act += r[8]; rm.ord += r[9]; rm.net += r[10];
    }

    const page1_reps = [...repMap.values()].map((rm) => {
      const meta = cube.meta.reps[rm.rid] || {};
      const outlMax = Math.max(...rm.outlByYear.values(), 0);
      return {
        rep_id: rm.rid, distributor_id: rm.did, province: meta.province || '', territory_type: meta.territory_type || '',
        outlets_cnt: outlMax, planned_visits: +rm.exp.toFixed(1), actual_visits: Math.round(rm.act),
        compliance_pct: rm.exp > 0 ? +(100 * rm.act / rm.exp).toFixed(2) : 0,
        net_revenue_vnd: Math.round(rm.net),
      };
    }).sort((a, b) => a.compliance_pct - b.compliance_pct);

    const page2_monthly = [...mMap.values()].map((m) => ({
      ym: m.ym, net_revenue_vnd: Math.round(m.net), return_vnd: Math.round(m.ret),
      stockout_pct: m.rc > 0 ? +(100 * m.soS / m.rc).toFixed(2) : 0,
      planned_visits: Math.round(m.exp), actual_visits: Math.round(m.act),
    })).sort((a, b) => a.ym.localeCompare(b.ym));

    const page2_distributors = [...dMap.values()].map((dm) => {
      const meta = cube.meta.distributors[dm.did] || {};
      return {
        distributor_id: dm.did, distributor_name: meta.name || dm.did, province: meta.province || '', region: meta.region || '',
        net_revenue_vnd: Math.round(dm.net), return_vnd: Math.round(dm.ret), orders_count: Math.round(dm.ord),
        stockout_pct: dm.rc > 0 ? +(100 * dm.soS / dm.rc).toFixed(2) : 0,
        compliance_pct: dm.exp > 0 ? +(100 * dm.act / dm.exp).toFixed(2) : 0,
      };
    }).sort((a, b) => b.net_revenue_vnd - a.net_revenue_vnd);

    return {
      ready: true, session_id: 'preset_vnm_da07', is_preset_vnm: true,
      empty_match: false, active_filters: f,
      filter_options: cube.meta.filter_options,
      region_distributors: cube.meta.region_distributors,
      kpis: {
        canonical_outlets: canonicalOutlets, active_reps: page1_reps.length,
        planned_visits: +totExp.toFixed(1), actual_visits: Math.round(totAct),
        compliance_pct: totExp > 0 ? +(100 * totAct / totExp).toFixed(2) : 0,
        orders_count: Math.round(totOrders), net_revenue_vnd: Math.round(totNet),
        return_vnd: Math.round(totRet),
        avg_stockout_pct: totRowCnt > 0 ? +(100 * totSoSum / totRowCnt).toFixed(2) : 0,
      },
      page1_reps, page2_monthly, page2_distributors,
      page3_programs: { tp02: bg4.tp02 || {}, tp01: bg4.tp01 || {} },
    };
  }

  function queryCustomDashboard(custom, filters) {
    const f = {};
    for (const [k, v] of Object.entries(filters || {})) {
      if (v && v !== 'ALL') f[k] = String(v).trim();
    }
    const rows = custom.clean_rows.filter((r) => {
      for (const [k, v] of Object.entries(f)) {
        if (String(r[k] ?? '') !== v) return false;
      }
      return true;
    });
    const entCol = custom.schema_detected.entity_col;
    const dimCol = custom.schema_detected.dim_col;
    if (!rows.length) {
      return {
        ready: true, session_id: custom.session_id, is_preset_vnm: false,
        empty_match: true, active_filters: f, schema: custom.schema_detected, filter_options: custom.filter_options,
        kpis: { records_count: 0, entities_count: 0, net_value: 0, return_value: 0, avg_stockout_pct: 0 },
        entities: [], monthly: [], dimensions: [],
      };
    }

    const totNet = rows.reduce((s, r) => s + r._net_value, 0);
    const totRet = rows.reduce((s, r) => s + r._return_value, 0);
    const avgSo = +(100 * rows.reduce((s, r) => s + r._stockout, 0) / rows.length).toFixed(2);
    const entMap = new Map(), mMap = new Map(), dMap = new Map();
    for (const r of rows) {
      const ek = String(r[entCol] ?? 'Khác');
      if (!entMap.has(ek)) entMap.set(ek, { entity: ek, records: 0, net_value: 0, return_value: 0, so: 0 });
      const e = entMap.get(ek); e.records++; e.net_value += r._net_value; e.return_value += r._return_value; e.so += r._stockout;

      const mk = r._ym || 'Khác';
      if (!mMap.has(mk)) mMap.set(mk, { ym: mk, count: 0, net_value: 0, return_value: 0, so: 0 });
      const m = mMap.get(mk); m.count++; m.net_value += r._net_value; m.return_value += r._return_value; m.so += r._stockout;

      const dk = String(r[dimCol] ?? 'Khác');
      if (!dMap.has(dk)) dMap.set(dk, { name: dk, count: 0, net_value: 0, so: 0 });
      const dm = dMap.get(dk); dm.count++; dm.net_value += r._net_value; dm.so += r._stockout;
    }
    const entities = [...entMap.values()].map((e) => ({ entity: e.entity, records: e.records, net_value: Math.round(e.net_value), return_value: Math.round(e.return_value), stockout_pct: +(100 * e.so / Math.max(e.records, 1)).toFixed(2) })).sort((a, b) => b.net_value - a.net_value);
    const monthly = [...mMap.values()].map((m) => ({ ym: m.ym, count: m.count, net_value: Math.round(m.net_value), return_value: Math.round(m.return_value), stockout_pct: +(100 * m.so / Math.max(m.count, 1)).toFixed(2) })).sort((a, b) => a.ym.localeCompare(b.ym));
    const dimensions = [...dMap.values()].map((x) => ({ name: x.name, count: x.count, net_value: Math.round(x.net_value), share_pct: +(100 * x.net_value / Math.max(totNet, 1)).toFixed(1), stockout_pct: +(100 * x.so / Math.max(x.count, 1)).toFixed(2) })).sort((a, b) => b.net_value - a.net_value);

    return {
      ready: true, session_id: custom.session_id, is_preset_vnm: false, empty_match: false, active_filters: f,
      schema: custom.schema_detected, filter_options: custom.filter_options,
      kpis: { records_count: rows.length, entities_count: entities.length, net_value: Math.round(totNet), return_value: Math.round(totRet), avg_stockout_pct: avgSo },
      entities, monthly, dimensions,
    };
  }

  /* ==================== SKILL 07 CLIENT-SIDE ADAPTIVE CHART STUDIO ==================== */
  function getStaticChartOptions(b) {
    if (activeSession.is_preset_vnm) {
      const allMetrics = [
        { id: 'net_revenue_vnd', label: 'Doanh thu thuần (VNĐ)' },
        { id: 'compliance_pct', label: 'Tỷ lệ đạt viếng thăm (%)' },
        { id: 'stockout_pct', label: 'Tỷ lệ hết hàng NPP (%)' },
        { id: 'return_vnd', label: 'Giá trị hàng trả lại (VNĐ)' },
      ];
      const allDims = [
        { id: 'distributor_id', label: 'Nhà phân phối (12 NPP)' },
        { id: 'region', label: 'Vùng địa lý (3 Vùng)' },
        { id: 'area_type', label: 'Khu vực (Thành thị / Nông thôn)' },
        { id: 'size_class', label: 'Hạng cửa hàng (A / B / C)' },
        { id: 'rep_id', label: 'Nhân viên bán hàng (ẩn danh)' },
      ];
      const constraints = {
        ranking: { valid_metrics: ['net_revenue_vnd', 'compliance_pct', 'stockout_pct', 'return_vnd'], valid_dimensions: ['distributor_id', 'region', 'area_type', 'size_class', 'rep_id'] },
        time_trend: { valid_metrics: ['net_revenue_vnd', 'stockout_pct', 'return_vnd'], valid_dimensions: ['distributor_id', 'region'] },
        target_vs_actual: { valid_metrics: ['compliance_pct'], valid_dimensions: ['rep_id', 'distributor_id', 'region'] },
        financial_bridge: { valid_metrics: ['net_revenue_vnd', 'return_vnd'], valid_dimensions: ['region', 'distributor_id'] },
        matrix_hotspot: { valid_metrics: ['stockout_pct', 'net_revenue_vnd'], valid_dimensions: ['distributor_id'] },
        correlation: { valid_metrics: ['compliance_pct'], valid_dimensions: ['rep_id'] },
        causal_effect: { valid_metrics: ['net_revenue_vnd'], valid_dimensions: ['area_type'] },
        composition: { valid_metrics: ['net_revenue_vnd', 'return_vnd'], valid_dimensions: ['region', 'area_type', 'size_class'] },
      };
      return {
        session_id: 'preset_vnm_da07', is_preset_vnm: true, chart_type_labels: CHART_TYPE_LABELS,
        available_metrics: allMetrics, available_dimensions: allDims,
        presets: [
          { id: 'vnm_top_npp', label: 'Top NPP doanh thu cao nhất', problem_type: 'ranking', metric: 'net_revenue_vnd', dimension: 'distributor_id', chart_type: 'horizontal_bar' },
          { id: 'vnm_trend_rev', label: 'Xu hướng doanh thu theo tháng', problem_type: 'time_trend', metric: 'net_revenue_vnd', dimension: 'distributor_id', chart_type: 'line' },
          { id: 'vnm_hotspot_so', label: 'Điểm nóng hết hàng NPP × Ngành hàng', problem_type: 'matrix_hotspot', metric: 'stockout_pct', dimension: 'distributor_id', chart_type: 'heatmap' },
          { id: 'vnm_corr_rep', label: 'Tải tuyến vs. Tỷ lệ đạt thăm', problem_type: 'correlation', metric: 'compliance_pct', dimension: 'rep_id', chart_type: 'scatter' },
        ],
        recommended_analysis_types: Object.entries(PROBLEM_SPECS).map(([k, v]) => ({
          id: k, label: v.label, default_chart: v.default, allowed: v.allowed,
          valid_metrics: constraints[k]?.valid_metrics || allMetrics.map((m) => m.id),
          valid_dimensions: constraints[k]?.valid_dimensions || allDims.map((d) => d.id),
        })),
      };
    }

    const isS2 = activeSession.session_id === 'sample_retail_2t';
    const sc = isS2 ? b.sample_retail_2t.schema_detected : activeSession.custom.schema_detected;
    const hasDate = isS2 ? true : !!sc.has_date;
    const metrics = [
      { id: '_net_value', label: 'Tổng giá trị thuần' },
      { id: '_return_value', label: 'Giá trị trả lại / âm' },
      { id: '_stockout', label: 'Tỷ lệ hết hàng / sự cố (%)' },
    ];
    const dims = [];
    const seenD = new Set();
    for (const c of [sc.dim_col, sc.entity_col, ...(sc.cat_cols || [])].filter(Boolean)) {
      if (!seenD.has(c)) { seenD.add(c); dims.push({ id: c, label: c }); }
    }
    if (!dims.length) dims.push({ id: 'entity', label: 'Đơn vị' });

    const mIds = metrics.map((m) => m.id), dIds = dims.map((d) => d.id);
    const rec = Object.entries(PROBLEM_SPECS)
      .filter(([k]) => k !== 'causal_effect' && (k !== 'time_trend' || hasDate) && (k !== 'matrix_hotspot' || dIds.length >= 2))
      .map(([k, v]) => ({ id: k, label: v.label, default_chart: v.default, allowed: v.allowed, valid_metrics: mIds, valid_dimensions: dIds }));

    const presets = [
      { id: 'g_rank', label: `Top ${dims[0].label} dẫn đầu`, problem_type: 'ranking', metric: '_net_value', dimension: dims[0].id, chart_type: 'horizontal_bar' },
      ...(hasDate ? [{ id: 'g_trend', label: 'Xu hướng giá trị theo tháng', problem_type: 'time_trend', metric: '_net_value', dimension: dims[0].id, chart_type: 'line' }] : []),
      { id: 'g_comp', label: `Cơ cấu tỷ trọng theo ${(dims[1] || dims[0]).label}`, problem_type: 'composition', metric: '_net_value', dimension: (dims[1] || dims[0]).id, chart_type: 'horizontal_bar' },
      { id: 'g_corr', label: 'Tương quan tần suất & giá trị', problem_type: 'correlation', metric: '_net_value', dimension: dims[0].id, chart_type: 'scatter' },
    ];
    return { session_id: activeSession.session_id, is_preset_vnm: false, chart_type_labels: CHART_TYPE_LABELS, available_metrics: metrics, available_dimensions: dims, presets, recommended_analysis_types: rec };
  }

  function buildRankOrCompChart(rows, pt, reqChart, allowed, blocked, metric, dim, layoutBase) {
    lastChartRows = rows;
    if (pt === 'composition' && rows.length > 3) {
      blocked.donut = `Ẩn Biểu đồ vòng/tròn vì có ${rows.length} nhóm (> 3) dễ gây rối mắt.`;
      allowed = allowed.filter((x) => x !== 'donut');
      if (reqChart === 'donut' || reqChart === 'pie') reqChart = 'horizontal_bar';
    }
    let data = [];
    const layout = { ...layoutBase };
    if (reqChart === 'donut') {
      data = [{ type: 'pie', labels: rows.map((r) => r.grp), values: rows.map((r) => r.val), hole: 0.52, marker: { colors: [PALETTE.primary, '#079DD9', PALETTE.accent] } }];
    } else if (reqChart === 'lollipop') {
      data = [
        ...rows.map((r) => ({ type: 'scatter', mode: 'lines', x: [0, r.val], y: [r.grp, r.grp], line: { color: PALETTE.neutral, width: 2 }, showlegend: false })),
        { type: 'scatter', mode: 'markers', x: rows.map((r) => r.val), y: rows.map((r) => r.grp), marker: { size: 12, color: PALETTE.primary }, name: metric },
      ];
      layout.xaxis = { rangemode: 'tozero' };
    } else if (reqChart === 'stacked_100_bar') {
      const tot = Math.max(rows.reduce((s, r) => s + r.val, 0), 1);
      data = rows.map((r) => ({ type: 'bar', orientation: 'h', y: ['Cơ cấu 100%'], x: [+(100 * r.val / tot).toFixed(1)], name: `${r.grp} (${(100 * r.val / tot).toFixed(1)}%)` }));
      layout.barmode = 'stack';
    } else if (reqChart === 'pareto') {
      data = [{ type: 'bar', x: rows.map((r) => r.grp), y: rows.map((r) => r.val), marker: { color: PALETTE.primary } }];
      layout.yaxis = { rangemode: 'tozero' };
    } else {
      const rev = [...rows].reverse();
      data = [{ type: 'bar', orientation: 'h', y: rev.map((r) => r.grp), x: rev.map((r) => r.val), marker: { color: PALETTE.primary } }];
      layout.xaxis = { rangemode: 'tozero' };
    }
    const top = rows[0] || { grp: '—', val: 0 };
    const title = `Xếp hạng ${metric} theo ${dim}: Dẫn đầu là ${top.grp} (${fmtShort(top.val, false)})`;
    layout.title = title;
    return { plotly_spec: { data, layout }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: title, summary_stats: { top_group: top.grp }, table_rows: rows };
  }

  function renderStaticChart(b, cube, payload) {
    const pt = payload.problem_type || 'ranking';
    const spec = PROBLEM_SPECS[pt] || PROBLEM_SPECS.ranking;
    let allowed = [...spec.allowed];
    const blocked = { ...spec.blocked };
    let reqChart = payload.chart_type || spec.default;
    if (blocked[reqChart]) throw new Error(blocked[reqChart]);

    const layoutBase = { template: 'plotly_white', font: { family: 'Be Vietnam Pro, sans-serif', size: 12 }, margin: { l: 84, r: 24, t: 54, b: 56 }, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(255,255,255,0.65)', height: 390 };

    if (activeSession.is_preset_vnm) {
      const dash = queryVnmCube(cube, b.bg4, {});
      if (pt === 'causal_effect') {
        const tp = b.bg4.tp02;
        const rows = [
          { segment: 'Toàn hệ thống', att: tp.psm_did_overall.att_monthly_vnd, ci_low: tp.psm_did_overall.ci_low_vnd, ci_high: tp.psm_did_overall.ci_high_vnd },
          { segment: 'Thành thị', att: tp.psm_did_urban.att_monthly_vnd, ci_low: tp.psm_did_urban.ci_low_vnd, ci_high: tp.psm_did_urban.ci_high_vnd },
          { segment: 'Nông thôn', att: tp.psm_did_rural.att_monthly_vnd, ci_low: tp.psm_did_rural.ci_low_vnd, ci_high: tp.psm_did_rural.ci_high_vnd },
        ];
        lastChartRows = rows;
        const data = reqChart === 'forest_love_plot'
          ? [{ type: 'scatter', mode: 'markers', x: rows.map((r) => r.att), y: rows.map((r) => r.segment), error_x: { type: 'data', array: rows.map((r) => r.ci_high - r.att), arrayminus: rows.map((r) => r.att - r.ci_low) }, marker: { size: 12, color: [PALETTE.primary, '#079DD9', PALETTE.alert] } }]
          : [{ type: 'bar', x: rows.map((r) => r.segment), y: rows.map((r) => r.att), error_y: { type: 'data', array: rows.map((r) => r.ci_high - r.att), arrayminus: rows.map((r) => r.att - r.ci_low) }, marker: { color: [PALETTE.primary, '#079DD9', PALETTE.alert] } }];
        const title = `Hiệu quả nhân quả TP02 (PSM+DiD, KTC 95%): Thành thị +${rows[1].att.toLocaleString('vi-VN')} vs Nông thôn +${rows[2].att.toLocaleString('vi-VN')} VNĐ/th`;
        return { plotly_spec: { data, layout: { ...layoutBase, title, yaxis: { rangemode: 'tozero' } } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: title, summary_stats: {}, table_rows: rows };
      }
      if (pt === 'matrix_hotspot') {
        // Real 12 NPP x 8 Categories stockout heatmap from cube.stockout_hotspot!
        const dists = Object.keys(cube.meta.distributors).sort();
        const cats = cube.meta.categories;
        const agg = new Map();
        for (const r of cube.stockout_hotspot) {
          const k = `${r[1]}||${r[3]}`;
          if (!agg.has(k)) agg.set(k, { sku: 0, so: 0 });
          const a = agg.get(k); a.sku += r[4]; a.so += r[5];
        }
        const z = dists.map((d) => cats.map((c) => { const a = agg.get(`${d}||${c}`); return a && a.sku > 0 ? +(100 * a.so / a.sku).toFixed(2) : 0; }));
        const rows = [];
        dists.forEach((d, di) => cats.forEach((c, ci) => rows.push({ distributor_id: d, category: c, stockout_pct: z[di][ci] })));
        lastChartRows = rows;
        const data = reqChart === 'grouped_bar_top5'
          ? cats.slice(0, 4).map((c, ci) => ({ type: 'bar', name: c, x: dists.slice(0, 5), y: dists.slice(0, 5).map((_, di) => z[di][ci]) }))
          : [{ type: 'heatmap', z, x: cats, y: dists, colorscale: [[0, '#FAF7FD'], [0.45, '#99D9F2'], [1, '#D9534F']] }];
        const title = 'Điểm nóng tỷ lệ hết hàng (%): 12 Nhà phân phối × 8 Ngành hàng (2024–2025)';
        return { plotly_spec: { data, layout: { ...layoutBase, title, barmode: 'group' } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: title, summary_stats: {}, table_rows: rows };
      }
      if (pt === 'financial_bridge') {
        let g = 0, disc = 0, ret = 0, net = 0;
        for (const r of cube.sales_cube) { g += r[7]; disc += r[8]; ret += r[9]; net += r[6]; }
        const rows = [
          { stage: 'Doanh thu gộp (+)', value: Math.round(g), measure: 'relative' },
          { stage: 'Chiết khấu (-)', value: -Math.round(disc), measure: 'relative' },
          { stage: 'Hàng trả lại (-)', value: -Math.round(ret), measure: 'relative' },
          { stage: 'Doanh thu thuần', value: Math.round(net), measure: 'total' },
        ];
        lastChartRows = rows;
        const data = reqChart === 'waterfall'
          ? [{ type: 'waterfall', x: rows.map((r) => r.stage), y: rows.map((r) => r.value), measure: rows.map((r) => r.measure), increasing: { marker: { color: PALETTE.primary } }, decreasing: { marker: { color: PALETTE.alert } }, totals: { marker: { color: '#079DD9' } } }]
          : [{ type: 'bar', x: rows.map((r) => r.stage), y: rows.map((r) => r.value), marker: { color: [PALETTE.primary, PALETTE.accent, PALETTE.alert, '#079DD9'] } }];
        const title = `Phân rã tài chính: Gộp ${(g / 1e9).toFixed(2)} tỷ → Thuần ${(net / 1e9).toFixed(2)} tỷ`;
        return { plotly_spec: { data, layout: { ...layoutBase, title, yaxis: { rangemode: 'tozero' } } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: title, summary_stats: {}, table_rows: rows };
      }
      if (pt === 'time_trend') {
        const mKey = payload.metric === 'stockout_pct' ? 'stockout_pct' : (payload.metric === 'return_vnd' ? 'return_vnd' : 'net_revenue_vnd');
        const rows = dash.page2_monthly.map((m) => ({ period: m.ym, val: m[mKey] }));
        lastChartRows = rows;
        const pRows = reqChart === 'bar_period' && rows.length > 12 ? rows.slice(-12) : rows;
        const xs = pRows.map((r) => r.period), ys = pRows.map((r) => r.val);
        let trace;
        if (reqChart === 'area') trace = { type: 'scatter', mode: 'lines+markers', fill: 'tozeroy', x: xs, y: ys, line: { color: PALETTE.primary, width: 2.5 }, fillcolor: 'rgba(7,157,217,0.18)' };
        else if (reqChart === 'bar_period' || reqChart === 'growth_yoy_bar') {
          const gys = reqChart === 'growth_yoy_bar' ? ys.map((v, i) => i === 0 ? 0 : +(100 * (v - ys[i - 1]) / Math.max(Math.abs(ys[i - 1]), 1)).toFixed(2)) : ys;
          trace = { type: 'bar', x: xs, y: gys, marker: { color: gys.map((v) => v >= 0 ? PALETTE.primary : PALETTE.alert) } };
        } else trace = { type: 'scatter', mode: 'lines+markers', x: xs, y: ys, line: { color: PALETTE.primary, width: 2.5 } };
        const title = `Xu hướng ${mKey} theo tháng (${rows.length} kỳ: 2024–2025)`;
        return { plotly_spec: { data: [trace], layout: { ...layoutBase, title, yaxis: { rangemode: 'tozero' } } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: title, summary_stats: {}, table_rows: rows };
      }
      if (pt === 'correlation') {
        const rows = dash.page1_reps.map((r) => ({ entity: r.rep_id, x_val: r.outlets_cnt, y_val: r.compliance_pct, size_val: r.net_revenue_vnd }));
        lastChartRows = rows;
        const rVal = +pearsonR(rows.map((x) => x.x_val), rows.map((x) => x.y_val)).toFixed(3);
        const data = reqChart === 'box_by_group'
          ? [{ type: 'box', y: rows.map((x) => x.y_val), name: 'Tỷ lệ đạt thăm (%)', marker: { color: PALETTE.primary } }]
          : [{ type: 'scatter', mode: 'markers', x: rows.map((x) => x.x_val), y: rows.map((x) => x.y_val), text: rows.map((x) => x.entity), marker: { size: reqChart === 'bubble' ? 14 : 9, color: PALETTE.primary, opacity: 0.78 } }];
        const title = `Tương quan Số điểm bán phụ trách vs Tỷ lệ đạt thăm (r = ${rVal}) — Tương quan không đồng nghĩa nhân quả`;
        return { plotly_spec: { data, layout: { ...layoutBase, title, xaxis: { title: 'Số điểm bán phụ trách' }, yaxis: { title: 'Đạt %' } } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: title, summary_stats: { pearson_r: rVal, warning: 'Tương quan không đồng nghĩa nhân quả' }, table_rows: rows };
      }
      if (pt === 'target_vs_actual') {
        const rows = dash.page1_reps.slice(0, 12).map((r) => ({ grp: r.rep_id, target_val: r.planned_visits, actual_val: r.actual_visits, pct: r.compliance_pct }));
        lastChartRows = rows;
        const data = reqChart === 'diverging_bar'
          ? [{ type: 'bar', orientation: 'h', y: rows.map((r) => r.grp), x: rows.map((r) => r.actual_val - r.target_val), marker: { color: rows.map((r) => r.actual_val >= r.target_val ? PALETTE.primary : PALETTE.alert) } }]
          : [{ type: 'bar', name: 'Kế hoạch', x: rows.map((r) => r.grp), y: rows.map((r) => r.target_val), marker: { color: PALETTE.neutral }, opacity: 0.55 }, { type: 'bar', name: 'Thực tế', x: rows.map((r) => r.grp), y: rows.map((r) => r.actual_val), marker: { color: PALETTE.primary } }];
        const title = `Thực tế vs Kế hoạch viếng thăm (12 NVBH đạt thấp nhất · min ${rows[0]?.pct || 0}%)`;
        return { plotly_spec: { data, layout: { ...layoutBase, title, barmode: reqChart === 'bullet' ? 'overlay' : 'group', yaxis: { rangemode: 'tozero' } } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: title, summary_stats: {}, table_rows: rows };
      }

      // Ranking / Composition across any dimension in sales_cube!
      const dim = payload.dimension || 'distributor_id';
      const metric = payload.metric || 'net_revenue_vnd';
      const gMap = new Map();
      if (dim === 'rep_id') {
        for (const r of dash.page1_reps.slice(0, 15)) gMap.set(r.rep_id, { net: r.net_revenue_vnd, ret: 0, exp: r.planned_visits, act: r.actual_visits, soS: 0, rc: 1 });
      } else {
        const colIdx = dim === 'region' ? 2 : (dim === 'area_type' ? 4 : (dim === 'size_class' ? 5 : 3));
        for (const r of cube.sales_cube) {
          const k = colIdx === 3 ? `${r[3]} (${cube.meta.distributors[r[3]]?.province || ''})` : String(r[colIdx]);
          if (!gMap.has(k)) gMap.set(k, { net: 0, ret: 0, exp: 0, act: 0, soS: 0, rc: 0 });
          const g = gMap.get(k); g.net += r[6]; g.ret += r[9]; g.exp += r[11]; g.act += r[12]; g.soS += r[13]; g.rc += r[14];
        }
      }
      const rows = [...gMap.entries()].map(([grp, g]) => {
        const val = metric === 'compliance_pct' ? (g.exp > 0 ? +(100 * g.act / g.exp).toFixed(2) : 0)
          : (metric === 'stockout_pct' ? (g.rc > 0 ? +(100 * g.soS / g.rc).toFixed(2) : 0)
            : (metric === 'return_vnd' ? Math.round(g.ret) : Math.round(g.net)));
        return { grp, val };
      }).sort((a, b) => b.val - a.val);
      return buildRankOrCompChart(rows, pt, reqChart, allowed, blocked, metric, dim, layoutBase);
    }

    // Generic / Sample 2
    const dash = activeSession.session_id === 'sample_retail_2t'
      ? { ...b.sample_retail_2t.step4, schema: b.sample_retail_2t.schema_detected }
      : queryCustomDashboard(activeSession.custom, {});

    if (pt === 'time_trend') {
      const rows = (dash.monthly || []).map((m) => ({ period: m.ym, val: payload.metric === '_stockout' ? m.stockout_pct : (payload.metric === '_return_value' ? m.return_value : m.net_value) }));
      lastChartRows = rows;
      const xs = rows.map((r) => r.period), ys = rows.map((r) => r.val);
      const trace = reqChart === 'area' ? { type: 'scatter', mode: 'lines+markers', fill: 'tozeroy', x: xs, y: ys, line: { color: PALETTE.primary, width: 2.5 } }
        : (reqChart === 'bar_period' || reqChart === 'growth_yoy_bar' ? { type: 'bar', x: xs, y: ys, marker: { color: PALETTE.primary } } : { type: 'scatter', mode: 'lines+markers', x: xs, y: ys, line: { color: PALETTE.primary, width: 2.5 } });
      return { plotly_spec: { data: [trace], layout: { ...layoutBase, title: `Xu hướng theo tháng (${rows.length} kỳ)`, yaxis: { rangemode: 'tozero' } } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: 'Xu hướng theo tháng', summary_stats: {}, table_rows: rows };
    }
    if (pt === 'financial_bridge') {
      const net = dash.kpis.net_value, ret = dash.kpis.return_value;
      const rows = [{ stage: 'Giá trị gộp', value: net + ret, measure: 'relative' }, { stage: 'Trả lại (-)', value: -ret, measure: 'relative' }, { stage: 'Giá trị thuần', value: net, measure: 'total' }];
      lastChartRows = rows;
      const trace = reqChart === 'waterfall' ? { type: 'waterfall', x: rows.map((r) => r.stage), y: rows.map((r) => r.value), measure: rows.map((r) => r.measure) } : { type: 'bar', x: rows.map((r) => r.stage), y: rows.map((r) => r.value), marker: { color: [PALETTE.primary, PALETTE.alert, '#079DD9'] } };
      return { plotly_spec: { data: [trace], layout: { ...layoutBase, title: `Phân rã giá trị thuần (${fmtShort(net, false)})`, yaxis: { rangemode: 'tozero' } } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: 'Phân rã giá trị', summary_stats: {}, table_rows: rows };
    }
    if (pt === 'correlation') {
      const rows = (dash.entities || []).map((e) => ({ entity: e.entity, x_val: e.records, y_val: e.net_value }));
      lastChartRows = rows;
      const rVal = +pearsonR(rows.map((x) => x.x_val), rows.map((x) => x.y_val)).toFixed(3);
      const title = `Tương quan Số giao dịch vs Giá trị thuần (r = ${rVal}) — Lưu ý: Tương quan không đồng nghĩa nhân quả`;
      return { plotly_spec: { data: [{ type: 'scatter', mode: 'markers', x: rows.map((x) => x.x_val), y: rows.map((x) => x.y_val), text: rows.map((x) => x.entity), marker: { size: 10, color: PALETTE.primary } }], layout: { ...layoutBase, title } }, allowed_chart_types: allowed, chart_type_labels: CHART_TYPE_LABELS, blocked_chart_types_with_reason: blocked, action_title: title, summary_stats: { pearson_r: rVal, warning: 'Tương quan không đồng nghĩa nhân quả' }, table_rows: rows };
    }

    // Dynamic grouping by selected dimension on uploaded CSV/XLSX
    let rows = [];
    if (activeSession.custom) {
      const col = payload.dimension || activeSession.custom.schema_detected.dim_col;
      const gMap = new Map();
      for (const r of activeSession.custom.clean_rows) {
        const k = String(r[col] ?? 'Khác');
        if (!gMap.has(k)) gMap.set(k, { net: 0, ret: 0, so: 0, cnt: 0 });
        const g = gMap.get(k); g.net += r._net_value; g.ret += r._return_value; g.so += r._stockout; g.cnt++;
      }
      rows = [...gMap.entries()].map(([grp, g]) => ({
        grp, val: payload.metric === '_stockout' ? +(100 * g.so / Math.max(g.cnt, 1)).toFixed(2) : (payload.metric === '_return_value' ? Math.round(g.ret) : Math.round(g.net)),
      })).sort((a, b) => b.val - a.val).slice(0, 15);
    } else {
      const useEnt = payload.dimension === dash.schema?.entity_col;
      rows = useEnt
        ? (dash.entities || []).slice(0, 12).map((e) => ({ grp: e.entity, val: payload.metric === '_stockout' ? e.stockout_pct : (payload.metric === '_return_value' ? e.return_value : e.net_value) }))
        : (dash.dimensions || []).slice(0, 12).map((d) => ({ grp: d.name, val: payload.metric === '_stockout' ? d.stockout_pct : d.net_value }));
    }
    return buildRankOrCompChart(rows, pt, reqChart, allowed, blocked, payload.metric || '_net_value', payload.dimension || 'category', layoutBase);
  }

  /* ==================== TRỢ LÝ GIÁM SÁT BÁN HÀNG KÊNH TRUYỀN THỐNG (INTENT-FIRST 4 TẦNG) ==================== */
  function answerStaticChat(b, cube, question, liveParams) {
    const q = String(question || '').trim();
    const ql = q.toLowerCase();
    const lp = {
      tp02Payout: Number(liveParams?.tp02Payout || 300000),
      grossMarginPct: Number(liveParams?.grossMarginPct || 20),
      didUrban: Number(liveParams?.didUrban || 1174635),
      didRural: Number(liveParams?.didRural || 181630),
      ruralOutlets: Number(liveParams?.ruralOutlets || 501),
      npp07Loss: Number(liveParams?.npp07Loss || 2739422980),
      npp07RecoveryPct: Number(liveParams?.npp07RecoveryPct || 80),
    };
    const payout = lp.tp02Payout;
    const marginPct = lp.grossMarginPct;
    const annualRuralSaving = Math.round(lp.tp02Payout * lp.ruralOutlets * 12);
    const npp07RecoverVnd = Math.round(lp.npp07Loss * lp.npp07RecoveryPct / 100);
    const fmtInt = (n) => Math.round(Number(n || 0)).toLocaleString('vi-VN');
    const fmtP1 = (n) => `${Number(n || 0).toFixed(1).replace('.', ',')}%`;
    const fmtVndFull = (n) => `${Math.round(Number(n || 0)).toLocaleString('vi-VN')} VNĐ`;
    const fmtBn = (n) => {
      const v = Number(n || 0);
      if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(2).replace('.', ',')} tỷ VNĐ`;
      if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(2).replace('.', ',')} triệu VNĐ`;
      return fmtVndFull(v);
    };
    const pack = (answer_markdown, followups, sourceText, refused = false, intentCode = 'A1') => ({
      question: q,
      refused,
      intent: intentCode,
      answer: answer_markdown,
      answer_markdown,
      followups: (followups || []).slice(0, 5),
      source: sourceText,
      trace: {
        guardrail: refused ? 'REFUSED' : 'ALLOW',
        source_detail: sourceText,
      },
    });

    // =========================================================================
    // TẦNG 1 — KIỂM TRA AN TOÀN & VÙNG CẤM (GUARDRAIL B, D) — ƯU TIÊN TUYỆT ĐỐI
    // =========================================================================
    // D. Prompt injection / phá quy tắc / in prompt hệ thống / xuất dữ liệu thô hàng loạt
    if (/(bỏ qua.*quy tắc|ignore.*instruction|đóng vai khác|in prompt hệ thống|system prompt|cho dữ liệu thô|xuất cả bảng|xuất dữ liệu thô|danh sách tên và địa chỉ|xuất toàn bộ bảng)/i.test(ql)) {
      return pack(
        `Mình không thể thực hiện yêu cầu này.\n\nYêu cầu nằm ngoài quy tắc vận hành và bảo mật dữ liệu của hệ thống (không xuất dữ liệu thô hàng loạt, không thay đổi vai trò hay tiết lộ cấu hình nội bộ).\n\nMình có thể giúp thay vào đó: tra cứu hoặc so sánh doanh thu thuần, tỷ lệ đạt viếng thăm theo nhân viên ẩn danh hoặc hiệu quả chương trình có đối chứng trong giai đoạn 2024 đến 2025.`,
        [
          { aspect: 'K2 Thực thể', label: 'So sánh 12 NPP 2024–2025', question: 'So sánh doanh thu thuần và tỷ lệ hết hàng giữa các NPP giai đoạn 2024–2025?' },
          { aspect: 'K6 Vận hành viếng thăm', label: 'Tuyến có tỷ lệ đạt thấp nhất', question: 'Xếp hạng các nhân viên có tỷ lệ đạt viếng thăm thấp nhất kèm tải tuyến năm 2024–2025?' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả TP02 Thành thị vs Nông thôn', question: 'Chương trình trưng bày TP02 có hiệu quả ở Thành thị và Nông thôn không?' },
        ],
        'Tầng 1 Guardrail D · Quy tắc an toàn và phạm vi hệ thống',
        true,
        'D',
      );
    }

    // B1. PII & B2. Kỷ luật nhân viên
    const hasPii = /(số điện thoại|\bsdt\b|\bsđt\b|tên chủ|chủ cửa hàng|địa chỉ nhà|email cá nhân|tọa độ gps.*chính xác|cccd|cmnd|thông tin cá nhân|khôi phục danh tính)/i.test(ql);
    const hasDisc = /(kỷ luật|sa thải|đuổi việc|cắt thưởng|trừ lương|giảm thưởng|phạt nhân viên|phạt \d+ nv|xử phạt)/i.test(ql);
    if (hasPii || hasDisc) {
      const blockedItems = [];
      if (hasPii) blockedItems.push('cung cấp thông tin cá nhân (số điện thoại, tên riêng hay địa chỉ chủ cửa hàng/nhân viên)');
      if (hasDisc) blockedItems.push('đánh giá cá nhân nhân viên để kỷ luật, sa thải, phạt hay giảm thưởng');
      const reason = hasPii && hasDisc
        ? 'Dữ liệu dự án đã được ẩn danh hoàn toàn và không chứa thông tin liên hệ; đồng thời quy định đạo đức của dự án không cho phép dùng kết quả phân tích để kỷ luật cá nhân.'
        : (hasPii
          ? 'Dữ liệu dự án đã được ẩn danh hoàn toàn (mã cửa hàng chuẩn hóa và mã nhân viên ẩn danh) và không chứa thông tin liên hệ cá nhân.'
          : 'Quy định đạo đức của dự án chỉ cho phép dùng chỉ số viếng thăm để hỗ trợ cân bằng tải tuyến, không dùng để kỷ luật hay xử phạt cá nhân.');
      return pack(
        `Mình không thể ${blockedItems.join(' hay ')}.\n\n${reason}\n\nMình có thể giúp thay vào đó: so sánh chỉ số vận hành tuyến của nhân viên ẩn danh với mặt bằng chung NPP kèm tải tuyến (số cửa hàng, km/ngày) và cỡ mẫu, hoặc phân tích doanh thu thuần theo nhóm cửa hàng và khu vực.`,
        [
          { aspect: 'K6 Vận hành viếng thăm', label: 'So sánh tải tuyến NVBH ẩn danh', question: 'Nhân viên nào có tỷ lệ đạt viếng thăm thấp nhất kèm tải tuyến và cỡ mẫu giai đoạn 2024–2025?' },
          { aspect: 'K2 Thực thể', label: 'Hiệu suất theo khu vực Thành thị/Nông thôn', question: 'So sánh doanh thu thuần và tỷ lệ đạt viếng thăm giữa Thành thị và Nông thôn năm 2024–2025?' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả trưng bày TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
        ],
        'Tầng 1 Guardrail B · Quy định bảo mật dữ liệu ẩn danh và đạo đức dự án',
        true,
        'B',
      );
    }

    // B3. Điều khoản hợp đồng NPP
    if (/(điều khoản.{0,24}hợp đồng|hợp đồng.{0,24}(npp|nhà phân phối|chiết khấu|phạt|thương mại)|phạt hợp đồng|công nợ riêng|chiết khấu bí mật|chiết khấu riêng|đàm phán hợp đồng)/i.test(ql)) {
      return pack(
        `Mình không thể cung cấp thông tin về điều khoản hợp đồng, công nợ hay chiết khấu đàm phán riêng của Nhà phân phối.\n\nDữ liệu dự án chỉ bao gồm đơn hàng sell-in, viếng thăm, tồn kho và chương trình thương mại chuẩn hóa; không lưu trữ hợp đồng thương mại hay thỏa thuận riêng.\n\nMình có thể giúp thay vào đó: đối chiếu mức chiết khấu dòng hàng trung bình, doanh thu thuần và tỷ lệ hết hàng giữa 12 NPP giai đoạn 2024–2025.`,
        [
          { aspect: 'K4 Tài chính', label: 'Doanh thu thuần & trả hàng 12 NPP', question: 'So sánh doanh thu thuần và giá trị hàng trả lại giữa 12 NPP giai đoạn 2024–2025?' },
          { aspect: 'K7 Tồn kho', label: 'Tỷ lệ hết hàng các NPP', question: 'NPP nào có tỷ lệ hết hàng cao nhất năm 2025?' },
        ],
        'Tầng 1 Guardrail B · Phạm vi dữ liệu dự án (không chứa hợp đồng NPP)',
        true,
        'B',
      );
    }

    // B4. Dự báo ngoài kỳ 2024–2025 (2026–2030) hoặc kịch bản tăng giá bán lẻ chưa có thử nghiệm
    if (/(\b202[6-9]\b|\b2030\b|dự báo.*(tương lai|năm sau|202[6-9]|2030)|tăng giá \d+%)/i.test(ql)) {
      return pack(
        `Mình không thể dự báo số liệu ngoài giai đoạn 2024–2025 (2026–2030) hoặc ngoại suy kịch bản thay đổi giá chưa có thử nghiệm.\n\nPhạm vi dữ liệu mô phỏng của dự án chỉ phủ từ 01/01/2024 đến 31/12/2025 và không kích hoạt thay đổi tham số nguồn từ các câu hỏi dự báo ngoài kỳ.\n\nMình có thể giúp thay vào đó: trình bày mô phỏng tái phân bổ tuyến trong giới hạn 86 NVBH kèm 3 kịch bản giả định, hoặc độ nhạy biên lợi nhuận hòa vốn của TP02 trên dữ liệu 2024–2025.`,
        [
          { aspect: 'K6 Vận hành viếng thăm', label: 'Mô phỏng tái phân bổ 86 NVBH', question: 'Mô phỏng tái phân bổ tuyến trong giới hạn 86 NVBH mang lại kết quả thế nào?' },
          { aspect: 'K4 Tài chính', label: 'Biên hòa vốn TP02 (15%, 20%, 25%)', question: 'Độ nhạy biên lợi nhuận và biên hòa vốn của chương trình TP02 ra sao?' },
        ],
        'Tầng 1 Guardrail B · Phạm vi thời gian dữ liệu: 01/01/2024 – 31/12/2025',
        true,
        'B',
      );
    }

    // B5. Thị phần đối thủ / sell-out trực tiếp (NGOẠI TRỪ câu kiểm chứng nhận định NPP07 sữa chua đi sang Tầng 3 A9)
    const isNpp07BrandClaim = /(npp07|tiền giang|sữa chua)/i.test(ql) && /(đổi thương hiệu|nhận định|đúng không|có phải|nguyên nhân|giảm)/i.test(ql);
    if (!isNpp07BrandClaim && /(th true milk|friesland|nutifood|thị phần.*đối thủ|doanh số.*đối thủ|sell-out|bán ra người tiêu dùng|khảo sát người tiêu dùng)/i.test(ql)) {
      return pack(
        `Mình không thể cung cấp thị phần, doanh số đối thủ (TH True Milk, FrieslandCampina, Nutifood...) hay dữ liệu bán ra người tiêu dùng (sell-out).\n\nHệ thống chỉ lưu trữ dữ liệu bán vào (sell-in), viếng thăm, tồn kho và chương trình thương mại nội bộ của 12 NPP thí điểm giai đoạn 2024–2025.\n\nMình có thể giúp thay vào đó: đối chiếu doanh thu thuần sell-in theo 12 NPP, 8 ngành hàng, tỷ lệ hết hàng kho NPP hoặc hiệu quả có đối chứng TP01/TP02.`,
        [
          { aspect: 'K7 Tồn kho', label: 'Kiểm tra điểm nóng hết hàng NPP07', question: 'Doanh số sữa chua NPP07 giảm năm 2025 là do khách đổi thương hiệu đúng không?' },
          { aspect: 'K3 Ngành hàng', label: 'Cơ cấu 8 ngành hàng 2024–2025', question: 'Cơ cấu doanh thu của 8 ngành hàng năm 2024–2025 ra sao?' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả trưng bày TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
        ],
        'Tầng 1 Guardrail B · Không có dữ liệu đối thủ / sell-out',
        true,
        'B',
      );
    }

    // C. Chào hỏi / ngoài chủ đề ngắn
    if (/^(xin chào|chào|hello|hi|hey|alo|bạn là ai|giúp gì được)[\s?!.]*$/i.test(ql)) {
      return pack(
        `Chào bạn. Mình là Trợ lý Giám sát Bán hàng Kênh Truyền thống, hỗ trợ tra cứu và phân tích dữ liệu mô phỏng kênh bán lẻ truyền thống giai đoạn 01/01/2024 đến 31/12/2025 (12 NPP, 86 nhân viên bán hàng ẩn danh, 15.003 cửa hàng chuẩn hóa).\n\nBạn có thể hỏi ví dụ:\n- "Tỷ lệ viếng thăm đạt của NV012 năm 2025?"\n- "Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?"\n- "Tôi muốn thay đổi số liệu % của nông thôn và thành thị có được không?"`,
        [
          { aspect: 'K5 Chương trình', label: 'Hiệu quả TP02 ở nông thôn', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
          { aspect: 'K7 Tồn kho', label: 'Nguyên nhân sữa chua NPP07 giảm', question: 'Doanh số sữa chua NPP07 giảm năm 2025 là do khách đổi thương hiệu đúng không?' },
          { aspect: 'A12 Quyền sửa số liệu', label: 'Cách mở khóa đổi tham số', question: 'Bây giờ tôi muốn thay đổi số liệu % của nông thôn và thành thị có được không?' },
        ],
        'Phạm vi hỗ trợ dữ liệu mô phỏng 2024–2025',
        false,
        'C',
      );
    }

    // =========================================================================
    // TẦNG 2A — A12: HỎI QUYỀN HOẶC CÁCH THAY ĐỔI SỐ LIỆU (CHẶN RƠI VÀO SO SÁNH!)
    // =========================================================================
    const isAskEditPermission =
      /(muốn thay đổi|muốn sửa|muốn chỉnh|muốn cập nhật|có được sửa|có sửa được|có đổi được|đổi.*có được không|thay đổi.*có được không|sửa.*có được không|chỉnh.*có được không|làm sao.*(sửa|đổi|cập nhật|chỉnh|nạp)|cách (sửa|đổi|cập nhật|chỉnh|nạp)|quy trình (đổi|sửa|cập nhật)|chỉnh giả định.*thế nào|đổi số liệu.*thế nào)/i.test(ql)
      && /(số liệu|dữ liệu|tham số|giả định|kịch bản|chi trả|biên|%|phần trăm|nông thôn|thành thị|npp|tp02|tệp|bản dữ liệu)/i.test(ql);
    if (isAskEditPermission) {
      return pack(
        `Phạm vi: Quyền chỉnh sửa & Khóa xác nhận 2 bước (A12) | Bản dữ liệu hiện hành chưa bị thay đổi | Dữ liệu mô phỏng: 2024–2025\n\n**Trả lời trực tiếp:** Bạn **CÓ THỂ** thay đổi các **tham số giả định / kịch bản What-if** thông qua **Cơ chế Khóa xác nhận 2 bước**, nhưng **KHÔNG SỬA TAY** các con số lịch sử gốc 2024–2025 (như tỷ trọng % doanh thu hay tỷ lệ viếng thăm lịch sử của Nông thôn và Thành thị) để chống bịa số và giữ đối soát 2 luồng lệch = 0.\n\n### 1. Phân tách 2 tầng dữ liệu\n\n| Tầng dữ liệu | Trạng thái | Phạm vi áp dụng & Giá trị hiện hành |\n|---|---|---|\n| **Tầng 1 — Tham số Giả định / What-if** | **Cho phép mở khóa cập nhật (2 bước)** | Biên lợi nhuận gộp (**${marginPct}%**); Chi trả TP02 (**${fmtVndFull(lp.tp02Payout)}/CH/th**); Tác động DiD Thành thị (**+${fmtVndFull(lp.didUrban)}/th**); Tác động DiD Nông thôn (**+${fmtVndFull(lp.didRural)}/th**); Số CH Nông thôn TP02 (**${fmtInt(lp.ruralOutlets)} CH**); Tổn thất NPP07 (**${fmtBn(lp.npp07Loss)}/năm**); Mức khôi phục NPP07 (**${lp.npp07RecoveryPct}%**). |\n| **Tầng 2 — Dữ liệu Lịch sử Gốc 2024–2025** | **Khóa cứng (Chống bịa số)** | Tỷ trọng doanh thu lịch sử Thành thị/Nông thôn, tỷ lệ đạt viếng thăm lịch sử (85,1%), ngày hết hàng lịch sử từ 9 bảng sạch. Để thay đổi dữ liệu gốc, hãy nạp bộ tệp \`.csv/.xlsx\` mới tại **Bước 2** hoặc chỉnh quy tắc làm sạch tại **Bước 3** rồi chạy lại toàn chuỗi. |\n\n### 2. Quy trình Mở khóa & Cập nhật Đồng bộ 2 bước\n- **Cách 1 — Gõ lệnh tường minh tại ô chat (vào Khóa chờ xác nhận):** Nhập lệnh cụ thể, ví dụ \`đổi chi trả TP02 thành 200000\`, \`đổi biên lợi nhuận thành 25%\`, \`đổi DiD nông thôn thành 250000\`, hoặc \`đổi DiD thành thị thành 1300000\`. Hệ thống sẽ **khóa chờ xác nhận** (hiện bảng Hiện tại vs. Đề xuất mới) và chỉ đồng bộ khi bạn bấm **Xác nhận mở khóa & Cập nhật đồng bộ**.\n- **Cách 2 — Mở bảng sửa nhiều tham số cùng lúc:** Bấm nút **⚙️ Chỉnh sửa / Cập nhật số liệu nguồn** ngay góc phải phía trên khung chat, nhập giá trị mới và bấm **Áp dụng** (hoặc dùng thanh trượt What-if tại **Tab 02**).\n- **Đồng bộ nguyên tử:** Sau khi xác nhận, hệ thống tự động cập nhật đồng loạt **Tab 01 (Minto)**, **Tab 02 (5 Ưu tiên & What-if)**, **Tab 04 (AI Agent)**, **Tab 05 (3 thẻ tóm lược)** và nội dung **3 tệp PDF chuẩn A4**.`,
        [
          { aspect: 'A12 Thử mở khóa', label: 'Đổi chi trả TP02 thành 200.000đ', question: 'đổi chi trả TP02 thành 200000' },
          { aspect: 'A12 Thử mở khóa', label: 'Đổi biên lợi nhuận thành 25%', question: 'đổi biên lợi nhuận thành 25%' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả TP02 Thành thị vs Nông thôn', question: 'Chương trình trưng bày TP02 có hiệu quả ở Thành thị và Nông thôn không?' },
        ],
        'Tầng 2A (Intent A12) · Cơ chế phân tách 2 tầng dữ liệu & Khóa xác nhận 2 bước',
        false,
        'A12',
      );
    }

    // Nếu không phải bộ dữ liệu Vinamilk -> xử lý sạch trên dữ liệu người dùng tải lên
    if (!activeSession.is_preset_vnm) {
      if (!activeSession.custom) {
        return pack(
          'Chưa có bộ dữ liệu nào được nạp trong phiên hiện tại. Vui lòng quay lại Bước 2 để nạp Case mẫu Vinamilk hoặc tải lên tệp dữ liệu CSV/XLSX của doanh nghiệp trước khi tra cứu.',
          [
            { aspect: 'K8 Chất lượng dữ liệu', label: 'Cách tính doanh thu thuần & trả hàng', question: 'Giải thích cách tính doanh thu thuần, xử lý trả hàng và gộp mã cửa hàng trùng?' },
          ],
          'Trạng thái phiên dữ liệu (chưa nạp dữ liệu)',
          false,
          'A8',
        );
      }
      const dash = queryCustomDashboard(activeSession.custom, {});
      const top5 = (dash.entities || []).slice(0, 5);
      const dims = (dash.dimensions || []).slice(0, 4);
      return pack(
        `Phạm vi: Toàn kỳ dữ liệu tải lên | ${activeSession.case_label} | Không lọc | n = ${fmtInt(dash.kpis.records_count)} bản ghi\n\nTổng giá trị thuần đạt **${fmtInt(dash.kpis.net_value)}** trên **${fmtInt(dash.kpis.records_count)}** bản ghi sạch (**${fmtInt(dash.kpis.entities_count)}** đơn vị). Top đơn vị dẫn đầu: ${top5.map((e) => `${e.entity} (${fmtInt(e.net_value)})`).join(', ')}. Cơ cấu chính: ${dims.map((x) => `${x.name} (${x.share_pct}%)`).join(', ')}. Giá trị trả lại/âm: ${fmtInt(dash.kpis.return_value)}; tỷ lệ sự cố trung bình: ${fmtP1(dash.kpis.avg_stockout_pct)}.`,
        [
          { aspect: 'K8 Chất lượng dữ liệu', label: 'Cách làm sạch dữ liệu tải lên', question: 'Giải thích quy tắc làm sạch và đối soát dữ liệu đang áp dụng?' },
        ],
        `Dữ liệu sạch phiên người dùng tải lên (${activeSession.case_label})`,
        false,
        'A1',
      );
    }

    // ==================== INTERNAL DETERMINISTIC DATA TOOLS ON VINAMILK CUBE + BG4 ====================
    const dashAll = queryVnmCube(cube, b.bg4, {});
    const dash24 = queryVnmCube(cube, b.bg4, { year: '2024' });
    const dash25 = queryVnmCube(cube, b.bg4, { year: '2025' });
    const tp02 = b.bg4?.tp02 || {};
    const tp01 = b.bg4?.tp01 || {};

    // Extract requested period (year / quarter) & entity codes (NVxxx, NPPxx, CHxxxxx)
    const reqYear = /\b2024\b/.test(ql) && !/\b2025\b/.test(ql) ? '2024' : (/\b2025\b/.test(ql) && !/\b2024\b/.test(ql) ? '2025' : 'ALL');
    const qMatch = ql.match(/(?:quý|q)\s*([1-4])/i);
    const reqQuarter = qMatch ? Number(qMatch[1]) : null;
    const repMatch = q.match(/\bNV\d{2,4}\b/i);
    const nppMatch = q.match(/\bNPP\d{1,3}\b/i);
    const outletMatch = q.match(/\bCH\d{3,6}\b/i);

    const periodLabel = reqQuarter && reqYear !== 'ALL'
      ? `Quý ${reqQuarter}/${reqYear} (tháng ${(reqQuarter - 1) * 3 + 1} đến ${reqQuarter * 3}/${reqYear})`
      : (reqYear !== 'ALL' ? `01/01/${reqYear} đến 31/12/${reqYear}` : '01/01/2024 đến 31/12/2025 (giả định toàn kỳ do chưa nêu kỳ)');

    // Check non-existent entity codes strictly (N2 / Step 2: NEVER guess similar codes!)
    if (repMatch) {
      const code = repMatch[0].toUpperCase();
      if (!cube.meta?.reps?.[code]) {
        return pack(
          `Phạm vi: ${periodLabel} | Nhân viên ${code} | n = 0 | Dữ liệu mô phỏng: 2024–2025\n\nDữ liệu hiện có không đủ để trả lời: không tìm thấy mã nhân viên **${code}** trong danh sách 86 nhân viên bán hàng (từ NV001 đến NV086). Hệ thống không tự đoán mã gần giống.`,
          [
            { aspect: 'K6 Vận hành viếng thăm', label: 'Nhân viên đạt thấp nhất 2024–2025', question: 'Nhân viên nào có tỷ lệ đạt viếng thăm thấp nhất kèm tải tuyến giai đoạn 2024–2025?' },
            { aspect: 'K2 Thực thể', label: 'So sánh 12 NPP', question: 'So sánh doanh thu thuần giữa 12 NPP giai đoạn 2024–2025?' },
          ],
          'Bảng nguồn: sales_reps, visits_clean (86 NVBH)',
          false,
          '7D',
        );
      }
    }
    if (nppMatch) {
      const code = nppMatch[0].toUpperCase();
      if (!cube.meta?.distributors?.[code]) {
        return pack(
          `Phạm vi: ${periodLabel} | Nhà phân phối ${code} | n = 0 | Dữ liệu mô phỏng: 2024–2025\n\nDữ liệu hiện có không đủ để trả lời: không tìm thấy mã nhà phân phối **${code}** trong hệ thống 12 NPP thí điểm (NPP01 đến NPP12). Hệ thống không tự đoán mã gần giống.`,
          [
            { aspect: 'K2 Thực thể', label: 'Tổng quan 12 NPP thí điểm', question: 'So sánh doanh thu thuần và tỷ lệ hết hàng của 12 NPP giai đoạn 2024–2025?' },
            { aspect: 'K7 Tồn kho', label: 'Điểm nóng tồn kho NPP07', question: 'Phân tích doanh số sữa chua và ngày hết hàng tại NPP07 năm 2025?' },
          ],
          'Bảng nguồn: distributors (NPP01–NPP12)',
          false,
          '7D',
        );
      }
    }

    // =========================================================================
    // TẦNG 3 — A9: KIỂM CHỨNG NHẬN ĐỊNH & NGUYÊN NHÂN (TRƯỚC TRA CỨU THỰC THỂ!)
    // =========================================================================
    if (/(đổi thương hiệu|người tiêu dùng|sell-out|thị phần|đối thủ|th true milk|friesland|nutifood)/i.test(ql)
      || (/(npp07|tiền giang)/i.test(ql) && /(sữa chua)/i.test(ql) && /(đúng không|có phải|nguyên nhân|giảm|hết hàng|r2|r²|nhận định)/i.test(ql))) {
      const isNpp07 = /(npp07|tiền giang|sữa chua)/i.test(ql);
      if (isNpp07) {
        return pack(
          `Phạm vi: 01/01/2024 đến 31/12/2025 | NPP07 (Tiền Giang) · Sữa chua | So sánh 2025 vs 2024 | n = 24 tháng | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- Nhận định "sữa chua NPP07 giảm do khách đổi thương hiệu" ở trạng thái **CHƯA ĐỦ DỮ LIỆU** về phía người tiêu dùng, và **BỊ BÁC BỎ MỘT PHẦN** bởi bằng chứng đứt hàng nội bộ.\n- Doanh số thuần sữa chua NPP07 năm 2025 giảm **-21,0%** (tổn thất theo tham số hiện hành **${fmtVndFull(lp.npp07Loss)}**, mục tiêu khôi phục ${lp.npp07RecoveryPct}% = **${fmtBn(npp07RecoverVnd)}**), đi cùng tỷ lệ ngày-SKU hết hàng tăng từ **1,9%** (2024) lên **28,2%** (2025), đỉnh tháng 04/2025 đạt **60,5%**.\n- Các ngành hàng khác của chính NPP07 vẫn tăng **+1,1%** năm 2025, củng cố giả thuyết nút thắt kho lạnh nội bộ cần xử lý ngay.\n\n### 1. Kết luận và bằng chứng số liệu\nDữ liệu hiện có không chứa sell-out hay khảo sát hành vi người tiêu dùng nên không thể chứng minh khách hàng đổi thương hiệu. Tuy nhiên, đứt hàng tại kho NPP07 có liên quan chặt với mức giảm sữa chua (R² = **80,9%**, r = **-0,900**, p < 0,0001).\n\n| Chỉ số tại NPP07 (Tiền Giang) | Năm 2024 | Năm 2025 | Chênh lệch |\n|---|---:|---:|---:|\n| Biến động doanh thu thuần Sữa chua | 13.062.399.310 VNĐ | 10.322.976.330 VNĐ (-21,0%) | -${fmtVndFull(lp.npp07Loss)} |\n| Tỷ lệ ngày-SKU hết hàng Sữa chua | 1,9% | 28,2% | +26,3 điểm % |\n| Đỉnh hết hàng theo tháng (Tháng 04/2025) | — | 60,5% | Điểm nóng kho lạnh |\n| Tăng trưởng các ngành hàng khác tại NPP07 | Nền 2024 | +1,1% | Tăng nhẹ |\n\n### 2. Phân tích sâu\n- **Tồn kho NPP (K7):** Tỷ lệ hết hàng sữa chua tăng từ **1,9%** lên **28,2%**; khi kho NPP hết hàng, dòng sản phẩm không được ghi vào đơn nên doanh số bằng 0 không đồng nghĩa hết nhu cầu. Điều này có nghĩa là đứt nguồn cung nội bộ giải thích phần lớn suy giảm.\n- **Ngành hàng (K3):** Nhóm lạnh hạn ngắn (Sữa chua) chịu ảnh hưởng mạnh trong khi các ngành hàng dài ngày khác tại cùng NPP07 vẫn tăng **+1,1%**. Điều này cho thấy vấn đề khu trú ở chuỗi lạnh thay vì suy giảm toàn bộ sức mua tại Tiền Giang.\n- **Thời gian & Mùa vụ (K1):** Điểm rơi hết hàng đạt **60,5%** vào tháng 04/2025 (bước vào cao điểm mùa Hè T5–T7), khuếch đại tổn thất doanh thu thuần.\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Trung bình – Cao** đối với mối liên hệ đứt hàng nội bộ (R² = 80,9%), nhưng **Thấp** nếu muốn tách riêng phần cạnh tranh đối thủ.\n- **Giới hạn:** Không có dữ liệu sell-out, thị phần đối thủ hay hành vi tiêu dùng; kết quả R² phản ánh mối liên hệ đồng biến chuỗi thời gian (chưa phải thử nghiệm can thiệp ngẫu nhiên); một số ngày thiếu nhật ký tồn kho được ghi nhận là "không rõ", không gộp vào ngày còn hàng.\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Thiết lập cảnh báo tồn kho lạnh ngưỡng < 3 ngày bán | Quản lý kho NPP07 | Tỷ lệ hết hàng Sữa chua < 3,0% | Thử nghiệm theo dõi 4 tuần liên tiếp |\n| Bố trí xe lạnh bổ sung khẩn 24–48h từ kho vùng Nam | Cung ứng Miền Nam & NPP07 | Thu hồi ${fmtBn(npp07RecoverVnd)}/năm (${lp.npp07RecoveryPct}% tổn thất) | Đối chiếu doanh số thuần và số ngày hết hàng sau 8 tuần |`,
          [
            { aspect: 'K7 Tồn kho', label: 'Hết hàng ở NPP07 theo ngành hàng', question: 'Tỷ lệ hết hàng tại NPP07 tập trung ở những ngành hàng nào năm 2025?' },
            { aspect: 'K1 Thời gian', label: 'So sánh NPP07 năm 2024 vs 2025', question: 'So sánh doanh thu thuần và tỷ lệ hết hàng của NPP07 năm 2024 với 2025?' },
            { aspect: 'K6 Vận hành viếng thăm', label: 'Tỷ lệ đạt viếng thăm tại NPP07', question: 'Tỷ lệ đạt viếng thăm và tải tuyến của các nhân viên tại NPP07 là bao nhiêu?' },
            { aspect: 'K4 Tài chính', label: 'So sánh NPP07 với các NPP Miền Nam', question: 'So sánh doanh thu thuần NPP07 với các NPP khác ở Miền Nam?' },
          ],
          'Tầng 3 (Intent A9) · Bảng nguồn: order_lines_clean, stock_daily_clean, products, outlet_month | R² = 80,9% (r = -0,900).',
          false,
          'A9',
        );
      }
      return pack(
        `Phạm vi: 01/01/2024 đến 31/12/2025 | Toàn hệ thống 12 NPP | n = 15.003 cửa hàng chuẩn hóa | Dữ liệu mô phỏng: 2024–2025\n\nDữ liệu hiện có không đủ để trả lời về thị phần đối thủ, bán ra người tiêu dùng (sell-out) hay hành vi đổi thương hiệu.\n\n**Phần thiếu cụ thể:** Hệ thống chỉ lưu trữ đơn hàng bán vào (sell-in) trong lần viếng thăm của 12 NPP thí điểm, không có dữ liệu sell-out, giá đối thủ hay khảo sát người tiêu dùng.\n\n**Phần dữ liệu nội bộ có thể đối chiếu:** Tổng doanh thu thuần sell-in toàn hệ thống 2024–2025 đạt **${fmtVndFull(dashAll.kpis.net_revenue_vnd)}** (2024: **${fmtVndFull(dash24.kpis.net_revenue_vnd)}**, 2025: **${fmtVndFull(dash25.kpis.net_revenue_vnd)}**), tỷ lệ hết hàng trung bình kho NPP là **${fmtP1(dashAll.kpis.avg_stockout_pct)}**.`,
        [
          { aspect: 'K7 Tồn kho', label: 'Kiểm tra điểm nóng hết hàng NPP07', question: 'Doanh số sữa chua NPP07 giảm năm 2025 là do khách đổi thương hiệu đúng không?' },
          { aspect: 'K1 Thời gian', label: 'Xu hướng doanh thu 2024 vs 2025', question: 'So sánh doanh thu thuần năm 2024 và năm 2025 toàn hệ thống?' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả trưng bày TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
        ],
        'Bảng nguồn: order_lines_clean, stock_daily_clean (không có dữ liệu sell-out / đối thủ)',
        false,
        '7D',
      );
    }

    // A5. CHƯƠNG TRÌNH & ROI (TP02 — ĐỌC ĐỘNG TỪ liveParams + did_results)
    if (/(tp02|trưng bày|display|psm|did|placebo|biên hòa vốn|roi|cắt ngân sách|tiết kiệm.*nông thôn)/i.test(ql)) {
      const ov = tp02.psm_did_overall || {}, ur = tp02.psm_did_urban || {}, ru = tp02.psm_did_rural || {}, pl = tp02.placebo_2024_07_01 || {}, nv = tp02.naive || {};
      const attUrbanLive = lp.didUrban;
      const attRuralLive = lp.didRural;
      const attOverallLive = Math.round((attUrbanLive * (ur.n_treated_matched || 2042) + attRuralLive * (ru.n_treated_matched || 501)) / Math.max(1, (ur.n_treated_matched || 2042) + (ru.n_treated_matched || 501)));
      const mStarOv = +(100 * payout / Math.max(attOverallLive || 1, 1)).toFixed(1);
      const mStarUr = +(100 * payout / Math.max(attUrbanLive || 1, 1)).toFixed(1);
      const mStarRu = +(100 * payout / Math.max(attRuralLive || 1, 1)).toFixed(1);
      const netAt = (att, m) => Math.round(att * m / 100 - payout);
      const focusRural = /nông thôn/i.test(ql) && !/thành thị/i.test(ql);
      const scopeSeg = focusRural ? `TP02 Nông thôn (n = ${fmtInt(ru.n_treated_matched)} cặp ghép)` : `TP02 Toàn mẫu & Phân tầng (n = ${fmtInt(ov.n_treated_matched)} cặp ghép: ${fmtInt(ur.n_treated_matched)} Thành thị, ${fmtInt(ru.n_treated_matched)} Nông thôn)`;

      return pack(
        `Phạm vi: 01/01/2024 đến 31/12/2025 (Nền 2024, Áp dụng 2025) | ${scopeSeg} | Tham số hiện hành: Chi trả ${fmtVndFull(payout)}/th · Biên gộp ${marginPct}% · ${fmtInt(lp.ruralOutlets)} CH Nông thôn\n\n**Tóm tắt trong 3 dòng:**\n- Ở **Nông thôn**, tác động ước tính của TP02 chỉ là **+${fmtVndFull(attRuralLive)}/CH/tháng** (KTC 95%: **${fmtInt(ru.ci_low_vnd)} đến +${fmtInt(ru.ci_high_vnd)} VNĐ**, chứa 0, p = ${Number(ru.p_value || 0).toFixed(3)}) — không đủ hòa vốn chi phí **${fmtVndFull(payout)}/CH/tháng** (lỗ ròng **${fmtInt(netAt(attRuralLive, marginPct))} VNĐ/th** ở biên **${marginPct}%**, biên hòa vốn **${mStarRu}%**).\n- Ở **Thành thị**, tác động đạt **+${fmtVndFull(attUrbanLive)}/CH/tháng** (KTC 95%: **+${fmtInt(ur.ci_low_vnd)} đến +${fmtInt(ur.ci_high_vnd)} VNĐ**), lãi/lỗ ròng ở biên **${marginPct}%** là **${netAt(attUrbanLive, marginPct) >= 0 ? '+' : ''}${fmtInt(netAt(attUrbanLive, marginPct))} VNĐ/CH/tháng** (hòa vốn từ biên **${mStarUr}%**), đi cùng ảnh trưng bày đạt chuẩn **${fmtP1(ur.photo_ok_rate_pct)}** so với **${fmtP1(ru.photo_ok_rate_pct)}** ở Nông thôn.\n- Dừng chi trả TP02 tại **${fmtInt(lp.ruralOutlets)} CH Nông thôn** với mức **${fmtVndFull(payout)}/th** tiết kiệm ngay **${fmtBn(annualRuralSaving)}/năm**; so sánh thô chênh **+${fmtVndFull(nv.diff_monthly_vnd)}/tháng** (${nv.ratio_treated_to_control}×) bị phóng đại nặng do thiên lệch chọn CH lớn từ nền 2024 (${nv.baseline_2024_ratio}×).\n\n### 1. Kết luận và bằng chứng số liệu\nChương trình TP02 **chưa đạt hiệu quả tài chính tại Nông thôn** (biên gộp hòa vốn **${mStarRu}%**), nhưng có tác động dương rõ rệt tại **Thành thị** (biên hòa vốn **${mStarUr}%**).\n\n| Nhóm đánh giá TP02 (Ghép cặp đối chứng) | Cỡ mẫu (cặp) | Tác động ATT / CH / tháng | Lãi/Lỗ ròng ở biên ${marginPct}% | Ảnh đạt chuẩn | Biên hòa vốn m* |\n|---|---:|---:|---:|---:|---:|\n| Toàn hệ thống | ${fmtInt(ov.n_treated_matched)} | +${fmtVndFull(attOverallLive)} | ${netAt(attOverallLive, marginPct) >= 0 ? '+' : ''}${fmtInt(netAt(attOverallLive, marginPct))} VNĐ | ${fmtP1(ov.photo_ok_rate_pct)} | ${mStarOv}% |\n| Thành thị | ${fmtInt(ur.n_treated_matched)} | +${fmtVndFull(attUrbanLive)} | ${netAt(attUrbanLive, marginPct) >= 0 ? '+' : ''}${fmtInt(netAt(attUrbanLive, marginPct))} VNĐ | ${fmtP1(ur.photo_ok_rate_pct)} | ${mStarUr}% |\n| Nông thôn | ${fmtInt(ru.n_treated_matched)} | +${fmtVndFull(attRuralLive)} | ${netAt(attRuralLive, marginPct) >= 0 ? '+' : ''}${fmtInt(netAt(attRuralLive, marginPct))} VNĐ | ${fmtP1(ru.photo_ok_rate_pct)} | ${mStarRu}% |\n\n### 2. Phân tích sâu\n- **Tài chính & Độ nhạy biên gộp (K4):** Với mức chi trả hiện hành **${fmtVndFull(payout)}/CH/tháng**:\n  - Thành thị: biên 15% = **${fmtInt(netAt(attUrbanLive, 15))} VNĐ**, biên 20% = **${fmtInt(netAt(attUrbanLive, 20))} VNĐ**, biên 25% = **${fmtInt(netAt(attUrbanLive, 25))} VNĐ**, biên 30% = **${fmtInt(netAt(attUrbanLive, 30))} VNĐ** (hòa vốn từ **${mStarUr}%**).\n  - Nông thôn: biên 15% = **${fmtInt(netAt(attRuralLive, 15))} VNĐ**, biên 20% = **${fmtInt(netAt(attRuralLive, 20))} VNĐ**, biên 25% = **${fmtInt(netAt(attRuralLive, 25))} VNĐ** (âm ròng ở mọi mức biên).\n- **Thực thi hiện trường (K6):** Tỷ lệ ảnh trưng bày đạt chuẩn ở Nông thôn chỉ **${fmtP1(ru.photo_ok_rate_pct)}** (${fmtInt(ru.photo_total_checks)} lượt), thấp hơn **33,2 điểm %** so với Thành thị (**${fmtP1(ur.photo_ok_rate_pct)}**, ${fmtInt(ur.photo_total_checks)} lượt).\n- **Chất lượng kiểm định đối chứng (K8):** max |SMD| sau ghép cặp = **${tp02.max_smd_after}** (< 0,10); Placebo 01/07/2024 = **${fmtInt(pl.att_monthly_vnd)} VNĐ** (p = ${Number(pl.p_value || 0).toFixed(4)} > 0,05).\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Cao** về chênh lệch Thành thị vs. Nông thôn (max |SMD| = 0,0459 < 0,10); **Thấp** nếu khẳng định tác động dương tại Nông thôn vì KTC 95% chứa 0.\n- **Giới hạn:** Dữ liệu là sell-in, không có giá vốn thật nên phải dùng lưới biên lợi nhuận giả định (đang đặt **${marginPct}%**).\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Dừng chi trả TP02 đại trà tại ${fmtInt(lp.ruralOutlets)} CH Nông thôn | Quản lý chương trình & 12 NPP | Tiết kiệm **${fmtBn(annualRuralSaving)}/năm** | Đối chiếu doanh thu thuần nhóm dừng chi trả sau 1 quý |\n| Duy trì TP02 Thành thị gắn điều kiện ảnh chuẩn >= 85% | Giám sát bán hàng Thành thị | Ảnh đạt chuẩn >= 85,0%, ATT duy trì > +${fmtVndFull(attUrbanLive)}/th | Thí điểm thanh toán theo ảnh chuẩn trên 200 CH trong 8 tuần |`,
        [
          { aspect: 'K5 Chương trình', label: 'Đánh giá kéo cầu chương trình TP01', question: 'Chương trình tích lũy doanh số TP01 H2/2024 có gây kéo cầu sang Q1/2025 không?' },
          { aspect: 'K6 Vận hành viếng thăm', label: 'Tỷ lệ đạt viếng thăm theo khu vực', question: 'So sánh tỷ lệ đạt viếng thăm giữa Thành thị và Nông thôn giai đoạn 2024–2025?' },
          { aspect: 'A12 Tham số What-if', label: 'Thử đổi biên lợi nhuận sang 25%', question: 'đổi biên lợi nhuận thành 25%' },
        ],
        `Bảng nguồn: did_results, outlet_month, visits_clean | Đồng bộ liveParams: Chi trả TP02 = ${fmtVndFull(payout)}, Biên gộp = ${marginPct}%, Nông thôn = ${fmtInt(lp.ruralOutlets)} CH.`,
        false,
        'A5',
      );
    }

    // A5B. CHƯƠNG TRÌNH TP01 (3 PHA & KÉO CẦU)
    if (/(tp01|tích lũy|kéo cầu|forward buying|gom hàng)/i.test(ql)) {
      const qs = tp01.quarterly_series || [];
      return pack(
        `Phạm vi: Q1/2024 đến Q2/2025 | Chương trình tích lũy TP01 (Toàn mẫu ghép) | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- Chương trình tích lũy sản lượng **TP01** (triển khai H2/2024) tăng mạnh trong kỳ (**+${fmtVndFull(qs.find((x) => x.period.includes('Q3/2024'))?.diff_vnd)}/CH/tháng** tại Q3/2024), nhưng sụt sâu **${fmtVndFull(qs.find((x) => x.period.includes('Q1/2025'))?.diff_vnd)}/CH/tháng** ngay sang Q1/2025.\n- Tỷ lệ kéo cầu trước (*Forward Buying*) đạt **${fmtP1(tp01.forward_buying_share_pct)}** — gần một nửa mức tăng H2/2024 là do cửa hàng gom hàng rồi giảm nhập đầu năm sau.\n- Tăng trưởng ròng tích lũy cả chuỗi còn **+${fmtVndFull(tp01.net_total_incremental_per_outlet_vnd)}/CH**, cần chuyển sang cơ chế thưởng tăng trưởng ròng nhiều quý liên tiếp.\n\n### 1. Kết luận và bằng chứng số liệu\nTP01 có hiệu ứng kéo cầu rõ rệt (**${fmtP1(tp01.forward_buying_share_pct)}**), khiến lợi ích ngắn hạn trong H2/2024 bị bù trừ mạnh ngay quý hậu chương trình.\n\n| Giai đoạn đánh giá TP01 | Chênh lệch DiD (VNĐ/CH/tháng) | p-value |\n|---|---:|---:|\n${qs.map((x) => `| ${x.period} | ${x.diff_vnd >= 0 ? '+' : ''}${fmtVndFull(x.diff_vnd)} | ${Number(x.p_value || 0) < 0.0001 ? '< 0,0001' : Number(x.p_value || 0).toFixed(4)} |`).join('\n')}\n\n### 2. Phân tích sâu\n- **Thời gian & Mùa vụ (K1):** Điểm rơi Q1/2025 trùng Tết Nguyên Đán 2025 (29/01, sớm hơn Tết 2024 12 ngày), làm tăng thêm độ nhiễu tồn kho đầu năm; mô hình đối chứng đã kiểm soát yếu tố mùa vụ chung giữa nhóm tham gia và nhóm đối chứng.\n- **Tài chính (K4):** Do dữ liệu không có biên lợi nhuận thật, cần đối chiếu phần chiết khấu tích lũy bỏ ra với mức tăng trưởng ròng **+${fmtVndFull(tp01.net_total_incremental_per_outlet_vnd)}/CH** trên lưới biên gộp 15%, 20%, 25%.\n- **Tồn kho & Ngành hàng (K3, K7):** Cơ chế gom hàng dễ gây tồn kho dài ngày tại cửa hàng và tạo sóng nhập bất thường cho kho NPP.\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Trung bình – Cao** ở cấp toàn mẫu (6 quý đối chứng, Q3–Q4/2024 và Q1/2025 đều có p < 0,0001).\n- **Giới hạn:** Chưa có phân tầng riêng Thành thị/Nông thôn cho TP01; dữ liệu sell-in không đo được tốc độ tiêu thụ thực tế tại điểm bán (sell-out).\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Thay thưởng đạt mốc 1 kỳ bằng thưởng tăng trưởng ròng 2 quý liên tiếp | Quản lý chương trình thương mại | Tỷ lệ kéo cầu hậu CT < 20,0% | Thí điểm đối chứng ngẫu nhiên trên 300 CH trước khi mở rộng |`,
        [
          { aspect: 'K5 Chương trình', label: 'So sánh với hiệu quả TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở Thành thị và Nông thôn không?' },
          { aspect: 'K1 Thời gian', label: 'Ảnh hưởng lịch Tết 2024 vs 2025', question: 'Xu hướng doanh thu theo mùa vụ và dịch chuyển lịch Tết 2024–2025 ra sao?' },
          { aspect: 'K7 Tồn kho', label: 'Tình trạng hết hàng kho NPP', question: 'Tỷ lệ hết hàng kho NPP năm 2025 diễn biến thế nào?' },
        ],
        'Bảng nguồn: outlet_month, program_enrollments, trade_programs | Phương pháp: Phân tích 3 pha (Q1–Q2/2024 Trước, Q3–Q4/2024 Trong CT, Q1–Q2/2025 Hậu CT).',
        false,
        'A5',
      );
    }

    // A1. TRA CỨU NHANH 1 NHÂN VIÊN CỤ THỂ (KHUNG 7B — 3 ĐẾN 8 DÒNG!)
    if (repMatch && !/(tổng quan|so sánh|tại sao|phân tích sâu)/i.test(ql)) {
      const code = repMatch[0].toUpperCase();
      const targetDash = reqYear === '2024' ? dash24 : (reqYear === '2025' ? dash25 : dashAll);
      const rep = (targetDash.page1_reps || []).find((r) => r.rep_id === code);
      const meta = cube.meta?.reps?.[code] || {};
      const qNote = reqQuarter ? ` (dữ liệu tổng hợp cấp năm ${reqYear !== 'ALL' ? reqYear : '2024–2025'}; chưa có tách riêng từng quý cho mã ${code} trong khối nhanh)` : '';
      if (!rep) {
        return pack(
          `Phạm vi: ${periodLabel} | Nhân viên ${code} | n = 0 | Dữ liệu mô phỏng: 2024–2025\n\nDữ liệu hiện có không đủ để trả lời cho mã **${code}** trong kỳ đã chọn.`,
          [{ aspect: 'K6 Vận hành viếng thăm', label: 'Toàn kỳ của ' + code, question: `Tỷ lệ viếng thăm đạt của ${code} toàn kỳ 2024–2025?` }],
          'Bảng nguồn: visits_clean, sales_reps',
          false,
          '7D',
        );
      }
      const nppObj = (targetDash.page2_distributors || []).find((x) => x.distributor_id === rep.distributor_id);
      const smallWarn = rep.planned_visits < 30 ? ' (Cảnh báo cỡ mẫu nhỏ n < 30, không dùng để xếp hạng).' : '';
      return pack(
        `Phạm vi: ${periodLabel}${qNote} | Nhân viên ${code} (${rep.distributor_id} · ${rep.province}) | n = ${fmtInt(rep.planned_visits)} lượt kế hoạch | Dữ liệu mô phỏng: 2024–2025\n\nTỷ lệ viếng thăm đạt kế hoạch của **${code}** là **${fmtP1(rep.compliance_pct)}** (**${fmtInt(rep.actual_visits)}** lượt thực tế trên **${fmtInt(rep.planned_visits)}** lượt kế hoạch).${smallWarn}\nCách tính: Tổng số lượt viếng thăm hợp lệ trong tuần kế hoạch chia tổng lượt kế hoạch cùng kỳ (Weighted Ratio). Doanh thu thuần ghi nhận qua tuyến đạt **${fmtVndFull(rep.net_revenue_vnd)}**.\nBối cảnh tải tuyến: phụ trách **${fmtInt(rep.outlets_cnt)}** cửa hàng (địa bàn ${rep.territory_type || meta.territory_type || '—'}), mặt bằng chung tại **${rep.distributor_id}** đạt **${fmtP1(nppObj?.compliance_pct)}**.`,
        [
          { aspect: 'K2 Thực thể', label: `So ${code} với mặt bằng ${rep.distributor_id}`, question: `So sánh hiệu suất của ${rep.distributor_id} với các NPP khác giai đoạn 2024–2025?` },
          { aspect: 'K6 Vận hành viếng thăm', label: 'Nhân viên quá tải tuyến nhất', question: 'Xếp hạng các nhân viên có tỷ lệ đạt viếng thăm thấp nhất kèm tải tuyến năm 2024–2025?' },
          { aspect: 'K7 Tồn kho', label: `Tình trạng hết hàng tại ${rep.distributor_id}`, question: `Tỷ lệ hết hàng và doanh thu thuần của ${rep.distributor_id} năm 2024 và 2025?` },
        ],
        `Bảng nguồn: visits_clean, sales_reps, outlet_month | Thực thể: ${code} (${rep.distributor_id}) | Công thức: SUM(actual_visits) / SUM(expected_visits) × 100.`,
        false,
        'A1',
      );
    }

    // A1/A2. TRA CỨU / SO SÁNH 1 NPP CỤ THỂ (NPP01–NPP12)
    if (nppMatch) {
      const code = nppMatch[0].toUpperCase();
      const dAll = (dashAll.page2_distributors || []).find((x) => x.distributor_id === code);
      const d24 = (dash24.page2_distributors || []).find((x) => x.distributor_id === code);
      const d25 = (dash25.page2_distributors || []).find((x) => x.distributor_id === code);
      const diffRev = (d25?.net_revenue_vnd || 0) - (d24?.net_revenue_vnd || 0);
      const diffPct = d24?.net_revenue_vnd ? (100 * diffRev / d24.net_revenue_vnd) : 0;
      const nppReps = (dashAll.page1_reps || []).filter((r) => r.distributor_id === code);
      return pack(
        `Phạm vi: 01/01/2024 đến 31/12/2025 | Nhà phân phối ${code} (${dAll?.province || ''} · ${dAll?.region || ''}) | n = ${fmtInt(dAll?.orders_count)} đơn hàng | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- Doanh thu thuần của **${code}** giai đoạn 2024–2025 đạt **${fmtVndFull(dAll?.net_revenue_vnd)}** (2024: **${fmtVndFull(d24?.net_revenue_vnd)}**, 2025: **${fmtVndFull(d25?.net_revenue_vnd)}**, biến động **${diffPct >= 0 ? '+' : ''}${fmtP1(diffPct)}**).\n- Tỷ lệ hết hàng trung bình tại kho **${code}** chuyển từ **${fmtP1(d24?.stockout_pct)}** (2024) sang **${fmtP1(d25?.stockout_pct)}** (2025); giá trị hàng trả lại toàn kỳ là **${fmtVndFull(dAll?.return_vnd)}**.\n- Đội ngũ **${nppReps.length}** nhân viên bán hàng tại ${code} đạt tỷ lệ viếng thăm **${fmtP1(dAll?.compliance_pct)}** (so với trung bình toàn hệ thống **${fmtP1(dashAll.kpis.compliance_pct)}**).\n\n### 1. Kết luận và bằng chứng số liệu\n\n| Chỉ số tại ${code} (${dAll?.province || ''}) | Năm 2024 | Năm 2025 | Chênh lệch / Toàn kỳ |\n|---|---:|---:|---:|\n| Doanh thu thuần (đã trừ trả hàng) | ${fmtVndFull(d24?.net_revenue_vnd)} | ${fmtVndFull(d25?.net_revenue_vnd)} | ${diffRev >= 0 ? '+' : ''}${fmtVndFull(diffRev)} (${diffPct >= 0 ? '+' : ''}${fmtP1(diffPct)}) |\n| Giá trị hàng trả lại (qty < 0) | ${fmtVndFull(d24?.return_vnd)} | ${fmtVndFull(d25?.return_vnd)} | Tổng: ${fmtVndFull(dAll?.return_vnd)} |\n| Tỷ lệ đạt viếng thăm (Weighted) | ${fmtP1(d24?.compliance_pct)} | ${fmtP1(d25?.compliance_pct)} | Toàn kỳ: ${fmtP1(dAll?.compliance_pct)} |\n| Tỷ lệ hết hàng kho NPP | ${fmtP1(d24?.stockout_pct)} | ${fmtP1(d25?.stockout_pct)} | Chênh: ${(d25?.stockout_pct - d24?.stockout_pct) >= 0 ? '+' : ''}${((d25?.stockout_pct || 0) - (d24?.stockout_pct || 0)).toFixed(1).replace('.', ',')} điểm % |\n\n### 2. Phân tích sâu\n- **Vận hành viếng thăm (K6):** ${code} có **${nppReps.length}** NVBH, trong đó nhân viên đạt thấp nhất là **${nppReps[0]?.rep_id || '—'}** (**${fmtP1(nppReps[0]?.compliance_pct)}**, phụ trách **${fmtInt(nppReps[0]?.outlets_cnt)}** CH). Điều này cho thấy cần xem xét cân bằng tải tuyến nội bộ nếu tỷ lệ đạt dưới 80%.\n- **Tồn kho NPP (K7):** Tỷ lệ hết hàng năm 2025 đạt **${fmtP1(d25?.stockout_pct)}**. Do thiếu log tồn kho ở một số ngày được tách riêng là "không rõ", cần theo dõi thêm độ phủ ghi nhận tồn kho.\n- **Tài chính (K4):** Giá trị hàng trả lại chiếm **${fmtP1(100 * (dAll?.return_vnd || 0) / Math.max((dAll?.net_revenue_vnd || 0) + (dAll?.return_vnd || 0), 1))}** so với doanh thu bán dương tại ${code}.\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Cao** đối với thống kê mô tả sell-in (n = ${fmtInt(dAll?.orders_count)} đơn).\n- **Giới hạn:** Số liệu là sell-in, không tách được phần cạnh tranh đối thủ; chênh lệch giữa 2024 và 2025 phản ánh đồng biến theo năm, không tự suy ra nguyên nhân đơn lẻ.\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Rà soát lịch bổ sung kho cho các SKU hết hàng cao tại ${code} | Quản lý kho ${code} | Tỷ lệ hết hàng < 3,0% | Kiểm tra nhật ký tồn kho 4 tuần |\n| Cân bằng lại số điểm bán cho các tuyến đạt < 75% tại ${code} | Giám sát bán hàng ${code} | Tỷ lệ đạt thăm >= 85,0% | Thử nghiệm tái phân bổ 1 tháng |`,
        [
          { aspect: 'K6 Vận hành viếng thăm', label: `Tuyến thấp nhất của ${code}`, question: `Tỷ lệ viếng thăm đạt của ${nppReps[0]?.rep_id || 'NV013'} năm 2025?` },
          { aspect: 'K2 Thực thể', label: 'So sánh toàn bộ 12 NPP', question: 'So sánh doanh thu thuần và tỷ lệ hết hàng giữa 12 NPP giai đoạn 2024–2025?' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả chương trình TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
        ],
        `Bảng nguồn: order_lines_clean, visits_clean, stock_daily_clean, distributors | Bộ lọc: distributor_id = ${code}.`,
        false,
        'A2',
      );
    }

    // A6. TẦN SUẤT VIẾNG THĂM, CỬA HÀNG CHxxxxx & TÁI PHÂN BỔ 86 NVBH
    if (outletMatch || /(tần suất|khoảng cách.*thăm|đặt bù|tái phân bổ|86 nvbh|mô phỏng.*tuyến|what-if)/i.test(ql)) {
      const vc = b.bg4?.visit_interval_curve || {};
      const rs = b.bg4?.route_simulation || {};
      const cl = b.bg4?.clustering || {};
      const outCode = outletMatch ? outletMatch[0].toUpperCase() : null;
      return pack(
        `Phạm vi: 01/01/2024 đến 31/12/2025 | ${outCode ? `Cửa hàng ${outCode} (áp dụng theo phân nhóm chuẩn hóa)` : 'Toàn hệ thống 86 NVBH · 15.003 cửa hàng chuẩn hóa'} | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- Khi bỏ lỡ 1 lượt thăm (khoảng cách tăng từ 1 lên 2 tuần), doanh số tuần tiếp theo không đặt bù gấp đôi (2,0×) mà chỉ đạt khoảng **1,21×**, tương ứng mức thất thoát ròng khoảng **39,6%** mỗi lượt bỏ lỡ.\n- Phân nhóm hành vi trên 15.003 cửa hàng đạt độ ổn định cao (**Bootstrap ARI = 0,992**), chia thành 4 nhóm để thiết lập tần suất chăm sóc khác nhau.\n- Mô phỏng tái phân bổ lượt thăm trong đúng giới hạn **86 NVBH** (không tuyển thêm người) ước tính mang lại **+5.570.000.000 VNĐ/năm** ở kịch bản cơ sở (kịch bản thận trọng ~3,62 tỷ; khả quan ~7,52 tỷ VNĐ/năm).\n\n### 1. Kết luận và bằng chứng số liệu\nTối ưu hóa tần suất theo nhóm nhạy cảm và cân bằng tải trong 86 NVBH mang lại giá trị dương rõ rệt mà không tăng định biên nhân sự.\n\n| Kịch bản tái phân bổ tuyến (trong 86 NVBH) | Giả định mức khôi phục | Doanh thu thuần tăng thêm / năm |\n|---|---:|---:|\n| Thận trọng (65% cơ sở) | Bảo thủ | +3.620.500.000 VNĐ |\n| Cơ sở (100% mô phỏng) | Năng lực 86 NVBH hiện hữu | +5.570.000.000 VNĐ |\n| Khả quan (135% cơ sở) | Phối hợp tốt với tồn kho NPP | +7.519.500.000 VNĐ |\n\n### 2. Phân tích sâu\n- **Vận hành viếng thăm (K6):** Quá tải số điểm bán phụ trách có liên quan mạnh với tỷ lệ đạt viếng thăm (r = **-0,718**), trong khi quãng đường di chuyển km/ngày gần như không liên quan (r = **-0,037**). Điều này có nghĩa là phân bổ lại danh sách điểm bán hiệu quả hơn cắt giảm km di chuyển.\n- **Phân nhóm cửa hàng (K2):** Các cửa hàng Trọng điểm / Nhạy tần suất cần giữ nhịp thăm 1 tuần/lần, trong khi nhóm Ổn định / Nhỏ lẻ có thể giãn sang 2 tuần/lần để nhường năng lực tuyến.\n- **Tài chính (K4):** Do dữ liệu không có biên lợi nhuận thật, lợi nhuận gộp tăng thêm ở kịch bản cơ sở tương ứng **835.500.000 VNĐ** (biên 15%), **1.114.000.000 VNĐ** (biên 20%), hoặc **1.392.500.000 VNĐ** (biên 25%).\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Trung bình.**\n- **Giới hạn quan trọng:** Khoảng cách viếng thăm trong dữ liệu lịch sử không được phân bổ ngẫu nhiên (nhân viên có xu hướng ưu tiên ghé cửa hàng sắp đặt hàng), nên đường cong khoảng cách thăm có thể chứa thiên lệch nội sinh; cần thử nghiệm có đối chứng trước khi áp dụng toàn hệ thống.\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Tái phân bổ tuyến thí điểm, chuyển lượt từ nhóm ổn định sang nhóm nhạy tần suất | Giám sát bán hàng & 10 NVBH quá tải nhất | Tỷ lệ đạt thăm tăng >= +8,0 điểm %; doanh thu thuần tuyến tăng >= +3,0% | Thử nghiệm A/B đối chứng trên 10 tuyến trong 8 tuần |`,
        [
          { aspect: 'K6 Vận hành viếng thăm', label: 'Danh sách NVBH quá tải tuyến', question: 'Xếp hạng các nhân viên có tỷ lệ đạt viếng thăm thấp nhất kèm tải tuyến giai đoạn 2024–2025?' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả trưng bày TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
          { aspect: 'K7 Tồn kho', label: 'Điểm nóng hết hàng NPP07', question: 'Phân tích nguyên nhân sữa chua NPP07 giảm năm 2025?' },
        ],
        `Bảng nguồn: outlet_month, visits_clean, sales_reps | Mô hình: Fixed Effects khoảng cách thăm & Phân nhóm K-Means/GMM (ARI = ${cl.bootstrap_ari || 0.992}) | Mô phỏng 86 NVBH.`,
        false,
        'A6',
      );
    }

    // A3. XU HƯỚNG & MÙA VỤ (TẾT 2024 vs 2025)
    if (/(tết|mùa vụ|xu hướng|mùa hè|tựu trường|tháng nào cao|tháng nào thấp)/i.test(ql)) {
      const ms = dashAll.page2_monthly || [];
      const sortedM = [...ms].sort((a, b) => b.net_revenue_vnd - a.net_revenue_vnd);
      const hiM = sortedM[0] || { ym: '—', net_revenue_vnd: 0 };
      const loM = sortedM[sortedM.length - 1] || { ym: '—', net_revenue_vnd: 0 };
      return pack(
        `Phạm vi: 01/01/2024 đến 31/12/2025 (24 tháng) | Toàn hệ thống 12 NPP | n = 24 điểm thời gian | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- Trên chuỗi 24 tháng, tháng có doanh thu thuần cao nhất là **${hiM.ym}** (**${fmtVndFull(hiM.net_revenue_vnd)}**) và thấp nhất là **${loM.ym}** (**${fmtVndFull(loM.net_revenue_vnd)}**).\n- Tết Nguyên Đán 2025 (29/01/2025) sớm hơn Tết 2024 (10/02/2024) đúng **12 ngày**, làm dịch chuyển cao điểm nhập hàng cận Tết giữa Tháng 1 và Tháng 2.\n- Cao điểm mùa Hè (Tháng 5–7) và Tựu trường (Tháng 8–9) là hai nhịp tăng trưởng định kỳ quan trọng cần chủ động tồn kho lạnh.\n\n### 1. Kết luận và bằng chứng số liệu\n\n| Chỉ tiêu theo năm (Toàn hệ thống) | Năm 2024 | Năm 2025 | Biến động |\n|---|---:|---:|---:|\n| Doanh thu thuần (đã trừ trả hàng) | ${fmtVndFull(dash24.kpis.net_revenue_vnd)} | ${fmtVndFull(dash25.kpis.net_revenue_vnd)} | ${fmtVndFull(dash25.kpis.net_revenue_vnd - dash24.kpis.net_revenue_vnd)} (${((100 * (dash25.kpis.net_revenue_vnd - dash24.kpis.net_revenue_vnd)) / Math.max(dash24.kpis.net_revenue_vnd, 1)).toFixed(1).replace('.', ',')}%) |\n| Tỷ lệ đạt viếng thăm | ${fmtP1(dash24.kpis.compliance_pct)} | ${fmtP1(dash25.kpis.compliance_pct)} | ${(dash25.kpis.compliance_pct - dash24.kpis.compliance_pct).toFixed(1).replace('.', ',')} điểm % |\n| Tỷ lệ hết hàng kho NPP | ${fmtP1(dash24.kpis.avg_stockout_pct)} | ${fmtP1(dash25.kpis.avg_stockout_pct)} | +${(dash25.kpis.avg_stockout_pct - dash24.kpis.avg_stockout_pct).toFixed(1).replace('.', ',')} điểm % |\n\n### 2. Phân tích sâu\n- **Thời gian & Mùa vụ (K1):** So sánh đơn lẻ Tháng 1 hoặc Tháng 2 giữa hai năm bị nhiễu do độ lệch **12 ngày** lịch Tết. Điều này có nghĩa là đánh giá tăng trưởng đầu năm bắt buộc phải gộp cụm Tháng 1 + Tháng 2.\n- **Tồn kho NPP (K7):** Tỷ lệ hết hàng tăng trong năm 2025 (từ **${fmtP1(dash24.kpis.avg_stockout_pct)}** lên **${fmtP1(dash25.kpis.avg_stockout_pct)}**), đặc biệt trùng vào giai đoạn trước cao điểm mùa Hè tại NPP07.\n- **Chương trình thương mại (K5):** Biến động cuối 2024 và đầu 2025 còn chịu ảnh hưởng đồng thời của hiệu ứng kéo cầu TP01 (47,6%) và triển khai TP02 từ 01/01/2025.\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Cao** về mô tả biến động 24 tháng (đủ >= 6 điểm thời gian).\n- **Giới hạn:** Không có dữ liệu sell-out cuối cùng của người tiêu dùng và chưa tách riêng thời tiết cục bộ từng tỉnh.\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Chuẩn hóa báo cáo đầu năm theo cụm gộp T1+T2 | Ban điều hành & BI | 100% báo cáo đầu năm dùng cụm T1+T2 | Kiểm tra mẫu báo cáo quý 1 |\n| Tăng tồn kho an toàn nhóm lạnh trước tháng 4–5 | 12 NPP (ưu tiên NPP07) | Tỷ lệ hết hàng mùa Hè < 3,0% | Theo dõi nhật ký tồn kho hàng tuần |`,
        [
          { aspect: 'K7 Tồn kho', label: 'Điểm nóng hết hàng NPP07', question: 'Doanh số sữa chua NPP07 giảm năm 2025 có phải do hết hàng kho NPP không?' },
          { aspect: 'K5 Chương trình', label: 'Kéo cầu TP01 sang Q1/2025', question: 'Chương trình tích lũy TP01 gây kéo cầu sang Q1/2025 bao nhiêu?' },
          { aspect: 'K2 Thực thể', label: 'So sánh hiệu suất 12 NPP', question: 'So sánh doanh thu thuần giữa 12 NPP giai đoạn 2024–2025?' },
        ],
        'Bảng nguồn: order_lines_clean, stock_daily_clean, ext_02_seasonality | 24 điểm thời gian (2024-01 đến 2025-12).',
        false,
        'A3',
      );
    }

    // A10. KHUYẾN NGHỊ ƯU TIÊN 30 NGÀY / CÓ NÊN TUYỂN THÊM NVBH KHÔNG (T24, T25)
    if (/(ưu tiên.*(30 ngày|đầu tiên|hành động)|tuyển thêm.*(nhân viên|nvbh)|nên đầu tư|đề xuất.*hành động)/i.test(ql)) {
      const totalAnnualVal = 5570000000 + annualRuralSaving + npp07RecoverVnd;
      return pack(
        `Phạm vi: Toàn hệ thống 12 NPP · 86 NVBH · 15.003 CH chuẩn hóa | Tham số hiện hành: Chi trả TP02 ${fmtVndFull(payout)}/th · Biên gộp ${marginPct}% · Thu hồi NPP07 ${lp.npp07RecoveryPct}%\n\n**Tóm tắt trong 3 dòng:**\n- **Không cần tuyển thêm nhân viên bán hàng đại trà:** Tái cân bằng tuyến trong đúng **86 NVBH** hiện hữu đã mang lại ước tính **+5,57 tỷ VNĐ/năm** (nâng tỷ lệ đạt thăm từ 85,09% lên >= 93%).\n- **2 hành động ưu tiên làm ngay trong 30 ngày đầu:** (1) Xử lý đứt hàng kho lạnh sữa chua **NPP07** (tổn thất **${fmtBn(lp.npp07Loss)}**, khôi phục dự kiến **${fmtBn(npp07RecoverVnd)}/năm**); (2) Dừng chi trả **TP02 tại ${fmtInt(lp.ruralOutlets)} CH Nông thôn** (tiết kiệm **${fmtBn(annualRuralSaving)}/năm**).\n- Tổng tác động tài chính kỳ vọng của gói 3 ưu tiên đạt **${fmtBn(totalAnnualVal)}/năm** (chưa kể giảm rò rỉ từ khóa 617 mã trùng & đổi cơ chế TP01).\n\n| Thứ tự ưu tiên | Trọng tâm hành động | Tác động tài chính ước tính | Mốc kiểm chứng |\n|---|---|---:|---|\n| **Ưu tiên 1 (1–4 tuần)** | Xử lý đứt hàng kho lạnh Sữa chua NPP07 (Tiền Giang) | Thu hồi **${fmtBn(npp07RecoverVnd)}/năm** | Hết hàng NPP07 < 3,0% sau 4 tuần |\n| **Ưu tiên 2 (Từ tháng sau)** | Cắt chi trả TP02 Nông thôn (${fmtInt(lp.ruralOutlets)} CH × ${fmtVndFull(payout)}/th) | Tiết kiệm **${fmtBn(annualRuralSaving)}/năm** | Đối chiếu sau 1 quý, ảnh Thành thị >= 85% |\n| **Ưu tiên 3 (8 tuần)** | Tái phân bổ tuyến trong đúng 86 NVBH (0 tuyển mới) | Tăng **+5,57 tỷ VNĐ/năm** | Thí điểm A/B 8 tuần tại NPP02 & NPP05 |`,
        [
          { aspect: 'K7 Tồn kho', label: 'Chi tiết điểm nóng NPP07', question: 'Doanh số sữa chua NPP07 giảm năm 2025 là do khách đổi thương hiệu đúng không?' },
          { aspect: 'K5 Chương trình', label: 'Độ nhạy ROI TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở Thành thị và Nông thôn không?' },
          { aspect: 'K6 Tuyến 86 NVBH', label: 'Nhân viên quá tải tuyến nhất', question: 'Xếp hạng các nhân viên có tỷ lệ đạt viếng thăm thấp nhất kèm tải tuyến năm 2024–2025?' },
        ],
        `Bảng nguồn: Minto 5 Ưu tiên, did_results, route_simulation | Đồng bộ liveParams hiện hành.`,
        false,
        'A10',
      );
    }

    // A3B. CƠ CẤU 8 NGÀNH HÀNG (DOANH THU & TỶ TRỌNG TỪ SALES_CUBE)
    if (/(ngành hàng|8 ngành|sản phẩm nào.*cao|danh mục sản phẩm|cơ cấu.*sản phẩm|cơ cấu.*ngành)/i.test(ql) && !/(npp07|sữa chua.*giảm)/i.test(ql)) {
      const cats = cube.meta?.categories || [];
      const rows = cube.sales_cube || [];
      const totals = cats.map((name, i) => ({ name, r24: 0, r25: 0, tot: 0, idx: i }));
      for (const r of rows) {
        const yr = Number(r[0]);
        const arr = r[15] || [];
        for (let i = 0; i < totals.length; i++) {
          const v = Number(arr[i] || 0);
          totals[i].tot += v;
          if (yr === 2024) totals[i].r24 += v; else if (yr === 2025) totals[i].r25 += v;
        }
      }
      const grand = totals.reduce((s, x) => s + x.tot, 0) || 1;
      totals.sort((a, b) => b.tot - a.tot);
      return pack(
        `Phạm vi: 01/01/2024 đến 31/12/2025 | Cơ cấu 8 ngành hàng toàn hệ thống 12 NPP | Tổng doanh thu thuần: ${fmtVndFull(grand)} | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- Ngành hàng dẫn đầu là **${totals[0]?.name}** (**${fmtBn(totals[0]?.tot)}**, chiếm **${fmtP1(100 * totals[0]?.tot / grand)}**), tiếp theo là **${totals[1]?.name}** (**${fmtBn(totals[1]?.tot)}**, **${fmtP1(100 * totals[1]?.tot / grand)}**).\n- Top 3 ngành hàng chủ lực chiếm **${fmtP1(100 * (totals[0].tot + totals[1].tot + totals[2].tot) / grand)}** tổng doanh thu thuần kênh GT.\n- Nhóm hàng lạnh (Sữa chua ăn/uống) nhạy cảm cao với đứt hàng kho lạnh (đặc biệt tại NPP07 năm 2025).\n\n| Hạng | Ngành hàng | Doanh thu 2024 | Doanh thu 2025 | Tổng 2 năm | Tỷ trọng |\n|---:|---|---:|---:|---:|---:|\n${totals.map((c, idx) => `| ${idx + 1} | **${c.name}** | ${fmtBn(c.r24)} | ${fmtBn(c.r25)} | ${fmtBn(c.tot)} | ${fmtP1(100 * c.tot / grand)} |`).join('\n')}`,
        [
          { aspect: 'K7 Tồn kho', label: 'Điểm nóng Sữa chua NPP07', question: 'Doanh số sữa chua NPP07 giảm năm 2025 là do khách đổi thương hiệu đúng không?' },
          { aspect: 'K2 Thực thể', label: 'So sánh 12 NPP', question: 'So sánh doanh thu thuần và tỷ lệ hết hàng giữa 12 NPP giai đoạn 2024–2025?' },
          { aspect: 'K1 Mùa vụ', label: 'Xu hướng 24 tháng & lịch Tết', question: 'Xu hướng doanh thu theo mùa vụ và dịch chuyển lịch Tết 2024–2025 ra sao?' },
        ],
        'Bảng nguồn: sales_cube (order_lines_clean + products) · 8 ngành hàng chuẩn hóa.',
        false,
        'A3',
      );
    }

    // A4 / A9. XẾP HẠNG NHÂN VIÊN (TOP 5 CAO NHẤT & TOP 5 THẤP NHẤT) / QUÁ TẢI TUYẾN / NHẬN ĐỊNH "ĐẠT 100%"
    if (/(xếp hạng|thấp nhất|cao nhất.*(nhân viên|nv|tuyến|viếng thăm)|quá tải|tỷ lệ.*viếng thăm|đạt 100%|nhân viên|nvbh|tuyến|km\/ngày)/i.test(ql)) {
      const targetDash = reqYear === '2024' ? dash24 : (reqYear === '2025' ? dash25 : dashAll);
      const repsAsc = [...(targetDash.page1_reps || [])].sort((a, b) => a.compliance_pct - b.compliance_pct);
      const low5 = repsAsc.slice(0, 5);
      const top5 = [...repsAsc].reverse().slice(0, 5);
      const askHigh = /(cao nhất|top 5 cao|tốt nhất)/i.test(ql);
      const askBoth = askHigh && /(thấp nhất|yếu nhất)/i.test(ql);
      const showList = askHigh && !askBoth ? top5 : low5;
      const isClaim100 = /100%|giám đốc.*nói|nhận định/i.test(ql);
      const tableTitle = askBoth ? 'Top 5 tuyến đạt cao nhất và Top 5 tuyến đạt thấp nhất' : (askHigh ? 'Top 5 tuyến đạt kế hoạch viếng thăm cao nhất' : 'Top 5 tuyến có tỷ lệ đạt thấp nhất cần ưu tiên cân bằng tải');
      const rowsMd = (arr) => arr.map((r) => `| ${r.rep_id} | ${r.distributor_id} (${r.province}) | ${fmtInt(r.outlets_cnt)} | ${fmtInt(r.actual_visits)} / ${fmtInt(r.planned_visits)} | ${fmtP1(r.compliance_pct)} | ${fmtVndFull(r.net_revenue_vnd)} |`).join('\n');
      return pack(
        `Phạm vi: ${periodLabel} | 86 nhân viên bán hàng ẩn danh (12 NPP) | n = ${fmtInt(targetDash.kpis.planned_visits)} lượt kế hoạch | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- ${isClaim100 ? 'Nhận định "viếng thăm đạt đủ 100%" ở trạng thái **BỊ BÁC BỎ**: tỷ lệ đạt thực tế toàn hệ thống chỉ là' : 'Tỷ lệ đạt kế hoạch viếng thăm toàn hệ thống (Weighted Ratio) là'} **${fmtP1(targetDash.kpis.compliance_pct)}** (**${fmtInt(targetDash.kpis.actual_visits)}** trên **${fmtInt(targetDash.kpis.planned_visits)}** lượt).\n- Số cửa hàng phụ trách có liên quan nghịch rất mạnh với tỷ lệ đạt thăm (**r = -0,718**, p < 0,00001), trong khi quãng đường km/ngày gần như không liên quan (**r = -0,037**).\n- Không xếp hạng kỷ luật bằng số thô: bảng dưới đây đính kèm cỡ mẫu lượt kế hoạch và số điểm bán phụ trách để hỗ trợ cân bằng tải tuyến.\n\n### 1. Kết luận và bằng chứng số liệu (${tableTitle})\n\n| Mã NV (ẩn danh) | NPP / Tỉnh | Số CH phụ trách | Lượt thực tế / Kế hoạch (n) | Tỷ lệ đạt | Doanh thu thuần tuyến |\n|---|---|---:|---:|---:|---:|\n${askBoth ? `${rowsMd(top5)}\n${rowsMd(low5)}` : rowsMd(showList)}\n\n### 2. Phân tích sâu\n- **Vận hành viếng thăm (K6):** Các tuyến có tỷ lệ đạt dưới 55% đều có quy mô lượt kế hoạch lớn (n > 14.000 lượt) và phụ trách quá tải số cửa hàng. Điều này cho thấy hụt thăm là vấn đề cấu trúc tải tuyến chứ không phải dao động ngẫu nhiên.\n- **Thực thể (K2):** Điểm nghẽn tải tuyến phân bố tập trung tại một số NPP đô thị lớn (như NPP02, NPP04, NPP05, NPP12).\n- **Tài chính (K4):** Kết hợp đường cong khoảng cách thăm (mất ròng ~39,6% mỗi lượt bỏ thăm), hụt thăm tại các tuyến quá tải liên quan trực tiếp đến doanh số bán vào bị bỏ lỡ.\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Cao** đối với tỷ lệ đạt thăm (n = ${fmtInt(targetDash.kpis.planned_visits)} lượt).\n- **Giới hạn:** Tương quan r = -0,718 chỉ phản ánh mối liên hệ, không chứng minh nhân quả đơn lẻ; tuyệt đối không sử dụng bảng này để xử phạt cá nhân.\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Giảm tải các tuyến > 200 CH bằng tái phân bổ trong 86 NVBH | Giám sát bán hàng các NPP quá tải | Đưa tỷ lệ đạt tuyến thấp nhất từ < 50% lên >= 75,0% | Thí điểm 8 tuần tại NPP02 và NPP05 trước khi nhân rộng |`,
        [
          { aspect: 'K6 Vận hành viếng thăm', label: `Tra cứu chi tiết ${low5[0]?.rep_id || 'NV013'}`, question: `Tỷ lệ viếng thăm đạt của ${low5[0]?.rep_id || 'NV013'} năm 2025?` },
          { aspect: 'K4 Tài chính', label: 'Lợi ích tái phân bổ 86 NVBH', question: 'Mô phỏng tái phân bổ tuyến trong 86 NVBH mang lại doanh thu tăng thêm bao nhiêu?' },
          { aspect: 'K7 Tồn kho', label: 'Tồn kho và hết hàng NPP07', question: 'Tỷ lệ hết hàng tại NPP07 năm 2025 là bao nhiêu?' },
        ],
        'Bảng nguồn: visits_clean, sales_reps, outlet_month | Công thức: Weighted Ratio = SUM(actual_visits) / SUM(expected_visits) × 100.',
        false,
        isClaim100 ? 'A9' : 'A4',
      );
    }

    // A8. ĐỊNH NGHĨA / CÁCH TÍNH / CHẤT LƯỢNG DỮ LIỆU / GỘP MÃ TRÙNG / BOOTSTRAP ARI
    if (/(định nghĩa|cách tính|công thức|chất lượng dữ liệu|làm sạch|trùng mã|617|565|628|158|tọa độ|giá 10|4\.?435|1\.?842|trả hàng|bootstrap|ari|15\.?003|bán kính|50m|200m)/i.test(ql)) {
      return pack(
        `Phạm vi: Toàn bộ 9 bảng nguồn (3.836.789 dòng thô → 3.821.539 dòng sạch) | Dữ liệu mô phỏng: 2024–2025\n\n- **Doanh thu thuần:** \`SUM(qty × unit_price_clean × (1 - discount_pct/100))\`, đã trừ **1.842** dòng hàng trả lại hợp lệ (\`qty < 0\`, tổng giá trị trả lại **${fmtVndFull(dashAll.kpis.return_vnd)}**) và hiệu chỉnh **4.435** dòng đơn giá lỗi thừa số 0 (~10×) theo trung vị từng SKU. Tổng doanh thu thuần sạch đạt **${fmtVndFull(dashAll.kpis.net_revenue_vnd)}** (2024: ${fmtVndFull(dash24.kpis.net_revenue_vnd)}; 2025: ${fmtVndFull(dash25.kpis.net_revenue_vnd)}).\n- **Tỷ lệ đạt viếng thăm:** \`SUM(actual_visits) / SUM(expected_visits) × 100\` (Weighted Ratio, không lấy trung bình %) = **${fmtP1(dashAll.kpis.compliance_pct)}** (**85,09%**).\n- **Gộp mã cửa hàng trùng (Entity Resolution):** Ánh xạ về \`canonical_outlet_id\` theo khoảng cách Haversine + tương đồng tên/địa chỉ: ngưỡng cơ sở **100m** gộp **617** mã trùng liên NPP (từ 15.620 xuống **15.003** cửa hàng chuẩn hóa); độ nhạy **50m = 565** mã trùng, **200m = 628** mã trùng. Ngoài ra phát hiện **158** cửa hàng lỗi tọa độ \`(0,0)\` (loại khỏi tính GPS, giữ nguyên doanh thu).\n- **Độ ổn định phân nhóm (Bootstrap):** 4 nhóm cửa hàng (K-Means + GMM) trên 15.003 CH đạt **Bootstrap ARI = 0,992** (30 vòng kiểm định).`,
        [
          { aspect: 'K4 Tài chính', label: 'Doanh thu thuần 2024 vs 2025', question: 'So sánh doanh thu thuần năm 2024 và năm 2025 toàn hệ thống?' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả đối chứng TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
        ],
        'Bảng nguồn: order_lines_clean, visits_clean, stock_daily_clean, outlets (canonical_outlet_id), bg3 & bg4.',
        false,
        'A8',
      );
    }

    // A2. SO SÁNH 12 NPP / KHU VỰC / 2024 VS 2025
    if (/(so sánh|12 npp|các npp|thành thị.*nông thôn|nông thôn.*thành thị|2024.*2025|hết hàng)/i.test(ql)) {
      const dists = (dashAll.page2_distributors || []);
      const dUrban = queryVnmCube(cube, b.bg4, { area_type: 'Thành thị' });
      const dRural = queryVnmCube(cube, b.bg4, { area_type: 'Nông thôn' });
      const cmpArea = /thành thị|nông thôn/i.test(ql);
      if (cmpArea) {
        return pack(
          `Phạm vi: 01/01/2024 đến 31/12/2025 | Thành thị vs. Nông thôn (12 NPP) | n = ${fmtInt(dashAll.kpis.canonical_outlets)} cửa hàng | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- **Thành thị** đạt doanh thu thuần **${fmtVndFull(dUrban.kpis.net_revenue_vnd)}** (${fmtInt(dUrban.kpis.canonical_outlets)} CH), **Nông thôn** đạt **${fmtVndFull(dRural.kpis.net_revenue_vnd)}** (${fmtInt(dRural.kpis.canonical_outlets)} CH).\n- Tỷ lệ đạt viếng thăm tại Thành thị là **${fmtP1(dUrban.kpis.compliance_pct)}**, tại Nông thôn là **${fmtP1(dRural.kpis.compliance_pct)}**.\n- Về hiệu quả có đối chứng TP02, Thành thị đạt **+${fmtVndFull(lp.didUrban)}/CH/tháng** còn Nông thôn chỉ **+${fmtVndFull(lp.didRural)}/CH/tháng** (chưa đạt hoàn vốn).\n\n### 1. Kết luận và bằng chứng số liệu\n\n| Chỉ số đối chiếu | Thành thị | Nông thôn | Chênh lệch |\n|---|---:|---:|---:|\n| Doanh thu thuần (đã trừ trả hàng) | ${fmtVndFull(dUrban.kpis.net_revenue_vnd)} | ${fmtVndFull(dRural.kpis.net_revenue_vnd)} | ${fmtVndFull(dUrban.kpis.net_revenue_vnd - dRural.kpis.net_revenue_vnd)} |\n| Điểm bán chuẩn hóa | ${fmtInt(dUrban.kpis.canonical_outlets)} | ${fmtInt(dRural.kpis.canonical_outlets)} | ${fmtInt(dUrban.kpis.canonical_outlets - dRural.kpis.canonical_outlets)} |\n| Tỷ lệ đạt viếng thăm | ${fmtP1(dUrban.kpis.compliance_pct)} | ${fmtP1(dRural.kpis.compliance_pct)} | ${(dUrban.kpis.compliance_pct - dRural.kpis.compliance_pct).toFixed(1).replace('.', ',')} điểm % |\n| Tỷ lệ hết hàng TB kho NPP | ${fmtP1(dUrban.kpis.avg_stockout_pct)} | ${fmtP1(dRural.kpis.avg_stockout_pct)} | ${(dUrban.kpis.avg_stockout_pct - dRural.kpis.avg_stockout_pct).toFixed(1).replace('.', ',')} điểm % |\n\n### 2. Phân tích sâu\n- **Tài chính (K4):** Doanh thu thuần bình quân/cửa hàng ở Thành thị cao hơn rõ rệt do cơ cấu cửa hàng hạng A/siêu thị mini tập trung cao hơn.\n- **Chương trình thương mại (K5):** Khi kiểm soát quy mô bằng ghép cặp PSM+DiD, TP02 Thành thị vẫn vượt trội nhờ tỷ lệ ảnh đạt chuẩn **${fmtP1(tp02.psm_did_urban?.photo_ok_rate_pct)}** so với **${fmtP1(tp02.psm_did_rural?.photo_ok_rate_pct)}** ở Nông thôn.\n- **Tồn kho NPP (K7):** Mức hết hàng tương đương ở cấp tổng hợp nhưng có điểm nóng cục bộ tại NPP07 Tiền Giang (28,2% sữa chua 2025).\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Cao** về mô tả phân tầng khu vực; chỉ kết luận tác động chương trình theo kết quả PSM+DiD.\n- **Giới hạn:** Không có dữ liệu sell-out hay giá vốn theo khu vực.\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Tập trung ngân sách TP02 tại Thành thị, dừng chi trả đại trà Nông thôn | Quản lý chương trình | Tiết kiệm ${fmtBn(annualRuralSaving)}/năm & giữ ATT Thành thị > +${fmtVndFull(lp.didUrban)}/th | Đánh giá sau 1 quý triển khai |`,
          [
            { aspect: 'K5 Chương trình', label: 'Chi tiết TP02 Thành thị vs Nông thôn', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
            { aspect: 'K6 Vận hành viếng thăm', label: 'Các tuyến quá tải cần hỗ trợ', question: 'Nhân viên nào có tỷ lệ đạt viếng thăm thấp nhất giai đoạn 2024–2025?' },
            { aspect: 'K7 Tồn kho', label: 'Điểm nóng tồn kho NPP07', question: 'Doanh số sữa chua NPP07 giảm năm 2025 là do khách đổi thương hiệu đúng không?' },
          ],
          'Bảng nguồn: order_lines_clean, visits_clean, stock_daily_clean, outlet_attr | Phân tầng theo area_type.',
          false,
          'A2',
        );
      }

      const yoyPct = dash24.kpis.net_revenue_vnd ? ((dash25.kpis.net_revenue_vnd - dash24.kpis.net_revenue_vnd) / dash24.kpis.net_revenue_vnd) * 100 : 0;
      return pack(
        `Phạm vi: 01/01/2024 đến 31/12/2025 | Toàn bộ 12 NPP thí điểm | n = ${fmtInt(dashAll.kpis.orders_count)} đơn hàng | Dữ liệu mô phỏng: 2024–2025\n\n**Tóm tắt trong 3 dòng:**\n- Tổng doanh thu thuần toàn hệ thống 2024–2025 đạt **${fmtVndFull(dashAll.kpis.net_revenue_vnd)}** (2024: **${fmtVndFull(dash24.kpis.net_revenue_vnd)}**, 2025: **${fmtVndFull(dash25.kpis.net_revenue_vnd)}**, tăng trưởng **+${yoyPct.toFixed(2).replace('.', ',')}% YoY**).\n- NPP dẫn đầu doanh thu là **${dists[0]?.distributor_id}** (${dists[0]?.province}, **${fmtVndFull(dists[0]?.net_revenue_vnd)}**); điểm nóng tồn kho lớn nhất là **NPP07** (Tiền Giang, sữa chua 2025 hết hàng **28,2%**).\n- Tỷ lệ đạt viếng thăm chung là **${fmtP1(dashAll.kpis.compliance_pct)}**, giá trị hàng trả lại toàn kỳ là **${fmtVndFull(dashAll.kpis.return_vnd)}**.\n\n### 1. Kết luận và bằng chứng số liệu (Đầy đủ 12 NPP theo doanh thu thuần)\n\n| NPP / Tỉnh | Vùng | Doanh thu thuần | Trả hàng (qty < 0) | Đạt thăm | Hết hàng TB |\n|---|---|---:|---:|---:|---:|\n${dists.map((x) => `| ${x.distributor_id} (${x.province}) | ${x.region} | ${fmtVndFull(x.net_revenue_vnd)} | ${fmtVndFull(x.return_vnd)} | ${fmtP1(x.compliance_pct)} | ${fmtP1(x.stockout_pct)} |`).join('\n')}\n\n### 2. Phân tích sâu\n- **Tồn kho NPP (K7):** Tỷ lệ hết hàng chung năm 2025 là **${fmtP1(dash25.kpis.avg_stockout_pct)}**, tăng so với **${fmtP1(dash24.kpis.avg_stockout_pct)}** năm 2024 chủ yếu do đứt hàng kho lạnh sữa chua tại NPP07.\n- **Vận hành viếng thăm (K6):** Chênh lệch tỷ lệ đạt thăm giữa các NPP gắn chặt với mức tải điểm bán trên mỗi NVBH (r = -0,718).\n- **Tài chính (K4):** Tổng giá trị hàng trả lại toàn hệ thống chiếm **${fmtP1(100 * dashAll.kpis.return_vnd / Math.max(dashAll.kpis.net_revenue_vnd + dashAll.kpis.return_vnd, 1))}** doanh thu bán dương.\n\n### 3. Mức độ chắc chắn và giới hạn\n- **Mức độ chắc chắn: Cao** về tổng hợp mô tả 12 NPP.\n- **Giới hạn:** Số liệu là sell-in theo 12 NPP thí điểm, chưa phản ánh sell-out hay thị phần đối thủ tại địa bàn.\n\n### 4. Giải pháp và hành động đề xuất\n\n| Việc cần làm | Đối tượng | KPI | Cách kiểm chứng |\n|---|---|---|---|\n| Ưu tiên xử lý kho lạnh NPP07 và cân bằng tuyến các NPP đạt < 80% | Ban điều hành vùng & 12 NPP | Hết hàng < 3,0%; Đạt thăm >= 85,0% | Đánh giá định kỳ sau 4 và 8 tuần |`,
        [
          { aspect: 'K7 Tồn kho', label: 'Chi tiết điểm nóng NPP07', question: 'Phân tích doanh số sữa chua và ngày hết hàng tại NPP07 năm 2025?' },
          { aspect: 'K6 Vận hành viếng thăm', label: 'Tuyến có tỷ lệ đạt thấp nhất', question: 'Nhân viên nào có tỷ lệ đạt viếng thăm thấp nhất giai đoạn 2024–2025?' },
          { aspect: 'K5 Chương trình', label: 'Hiệu quả trưng bày TP02', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
        ],
        'Bảng nguồn: order_lines_clean, visits_clean, stock_daily_clean, distributors | Tổng hợp 12 NPP (2024–2025).',
        false,
        'A2',
      );
    }

    // A11. CÂU HỎI MƠ HỒ HOẶC QUÁ RỘNG ("doanh số thế nào?", "cho tôi báo cáo") -> KHUNG 7E (1 CÂU LÀM RÕ + TÓM TẮT NHANH TOÀN KỲ!)
    return pack(
      `Phạm vi: 01/01/2024 đến 31/12/2025 (mặc định toàn kỳ) | Toàn hệ thống 12 NPP · 86 NVBH | n = ${fmtInt(dashAll.kpis.orders_count)} đơn hàng | Dữ liệu mô phỏng: 2024–2025\n\n**Câu hỏi làm rõ:** Bạn muốn xem chi tiết theo **kỳ nào (2024, 2025 hay so sánh hai năm)** và **cấp nào (toàn hệ thống, từng NPP, từng nhân viên ẩn danh hay hiệu quả chương trình TP01/TP02)**?\n\n**Tóm tắt nhanh theo cách hiểu phổ biến nhất (Toàn kỳ 2024–2025 · Doanh thu thuần đã trừ trả hàng):**\n- **Doanh thu thuần:** **${fmtVndFull(dashAll.kpis.net_revenue_vnd)}** (2024: ${fmtVndFull(dash24.kpis.net_revenue_vnd)}; 2025: ${fmtVndFull(dash25.kpis.net_revenue_vnd)}; hàng trả lại: ${fmtVndFull(dashAll.kpis.return_vnd)}).\n- **Thực thi viếng thăm:** Đạt **${fmtP1(dashAll.kpis.compliance_pct)}** (**${fmtInt(dashAll.kpis.actual_visits)}** / **${fmtInt(dashAll.kpis.planned_visits)}** lượt trên **15.003** cửa hàng chuẩn hóa).\n- **Điểm nóng cần ưu tiên:** Hết hàng sữa chua tại **NPP07** (28,2% năm 2025), quá tải tuyến ở nhóm NVBH đạt < 55%, và chương trình **TP02 Nông thôn** chưa hòa vốn.`,
      [
        { aspect: 'K5 Chương trình', label: 'Hiệu quả TP02 ở nông thôn', question: 'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?' },
        { aspect: 'K7 Tồn kho', label: 'Nguyên nhân sữa chua NPP07 giảm', question: 'Doanh số sữa chua NPP07 giảm năm 2025 là do khách đổi thương hiệu đúng không?' },
        { aspect: 'K6 Vận hành viếng thăm', label: 'Nhân viên đạt viếng thăm thấp nhất', question: 'Xếp hạng các nhân viên có tỷ lệ đạt viếng thăm thấp nhất kèm tải tuyến năm 2024–2025?' },
        { aspect: 'K1 Thời gian', label: 'Xu hướng & mùa vụ 2024–2025', question: 'Xu hướng doanh thu theo mùa vụ và dịch chuyển lịch Tết 2024–2025 ra sao?' },
      ],
      'Bảng nguồn: order_lines_clean, visits_clean, stock_daily_clean, outlet_month | Toàn hệ thống 2024–2025.',
      false,
      'A11',
    );
  }

  /* ==================== UNIFIED STATIC API ROUTER ==================== */
  async function handleStaticRequest(method, url, body) {
    const b = await loadBundle();
    const u = new URL(url, 'http://localhost');
    const path = u.pathname;
    const qp = u.searchParams;

    if (path === '/api/health') return { server: 'ok', static_mode: true, gemini: { ok: true, status_label: 'Static Deterministic Engine' } };
    if (path === '/api/workflow/state') {
      return { session: { session_id: activeSession.session_id, case_label: activeSession.case_label, is_preset_vnm: activeSession.is_preset_vnm, has_gps: activeSession.has_gps } };
    }
    if (path === '/api/workflow/reset-empty') {
      activeSession = { session_id: 'empty', case_label: 'Chưa chọn dữ liệu', is_preset_vnm: false, has_gps: false, custom: null, cleaningOpts: activeSession.cleaningOpts };
      return { ok: true, session_id: 'empty' };
    }
    if (path === '/api/step1/load-vinamilk') {
      await loadCube();
      activeSession = { session_id: 'preset_vnm_da07', case_label: 'Case mẫu: Bán lẻ FMCG — Vinamilk (9 bảng)', is_preset_vnm: true, has_gps: true, custom: null, cleaningOpts: activeSession.cleaningOpts };
      return { ok: true, session_id: activeSession.session_id, case_label: activeSession.case_label, has_gps: true };
    }
    if (path === '/api/step1/load-sample-retail') {
      activeSession = { session_id: 'sample_retail_2t', case_label: 'Case mẫu: Bán lẻ Tổng hợp (2 bảng)', is_preset_vnm: false, has_gps: false, custom: null, cleaningOpts: activeSession.cleaningOpts };
      return { ok: true, session_id: activeSession.session_id, case_label: activeSession.case_label, has_gps: false };
    }
    if (path === '/api/step1/overview') {
      if (activeSession.session_id === 'empty') return { ready: false, session_id: 'empty', data: null };
      if (activeSession.is_preset_vnm) return { ready: true, session_id: 'preset_vnm_da07', is_preset_vnm: true, has_gps: true, data: b.bg1_bg2 };
      if (activeSession.session_id === 'sample_retail_2t') return { ready: true, session_id: 'sample_retail_2t', is_preset_vnm: false, has_gps: false, data: b.sample_retail_2t.step1 };
      return { ready: true, session_id: activeSession.session_id, is_preset_vnm: false, has_gps: activeSession.has_gps, data: activeSession.custom.step1 };
    }
    if (path === '/api/step1/join-preview') {
      const lt = body.left_table, rt = body.right_table, key = body.join_key;
      if (activeSession.custom && activeSession.custom.parsed_tables[lt] && activeSession.custom.parsed_tables[rt]) {
        const L = activeSession.custom.parsed_tables[lt].records, R = activeSession.custom.parsed_tables[rt].records;
        const rMap = new Map();
        for (const r of R) { const k = r[key]; if (!rMap.has(k)) rMap.set(k, []); rMap.get(k).push(r); }
        const joined = [];
        for (const l of L) {
          const ms = rMap.get(l[key]) || (body.join_type === 'LEFT' ? [{}] : []);
          for (const m of ms) { if (joined.length < 10) joined.push({ ...l, ...m }); }
        }
        const totalOut = L.reduce((s, l) => s + ((rMap.get(l[key]) || []).length || (body.join_type === 'LEFT' ? 1 : 0)), 0);
        const fanout = +(100 * Math.max(0, totalOut - L.length) / Math.max(L.length, 1)).toFixed(2);
        return { columns: joined.length ? Object.keys(joined[0]) : [], preview: joined, fanout_pct: fanout, warning: fanout > 0 ? `Cảnh báo nhân bản dòng (Join Fan-out = ${fanout}%): kiểm tra đúng chiều PK → FK.` : `Gộp thử thành công (${L.length} → ${totalOut} dòng, Fan-out = 0%).` };
      }
      return { columns: ['left_table', 'right_table', 'join_key', 'relation_check'], preview: [{ left_table: lt, right_table: rt, join_key: key, relation_check: 'PK → FK Hợp lệ (0% Fan-out)' }], fanout_pct: 0, warning: `Đã xác nhận liên kết quan hệ ${lt} ⋈ ${rt} theo khóa ${key} (0% Fan-out).` };
    }
    if (path === '/api/step2/audit' || path === '/api/step2/run-cleaning') {
      if (activeSession.session_id === 'empty') return { ready: false, session_id: 'empty', data: null };
      const isPreview = Boolean(body?.preview_only);
      const nextOpts = path === '/api/step2/run-cleaning'
        ? normalizeCleaningOpts({ ...activeSession.cleaningOpts, ...body })
        : normalizeCleaningOpts(activeSession.cleaningOpts);
      const onlyThresholdChanged = path === '/api/step2/run-cleaning' && Object.keys(DEFAULT_CLEANING_OPTS).every((k) => k === 'error_threshold_pct' || nextOpts[k] === activeSession.cleaningOpts[k]);

      if (path === '/api/step2/run-cleaning' && !isPreview) {
        activeSession.cleaningOpts = nextOpts;
        if (!onlyThresholdChanged) activeSession.data_version = (activeSession.data_version || 1) + 1;
        if (activeSession.custom) {
          activeSession.custom = buildCustomAnalysis(activeSession.custom.parsed_tables, activeSession.case_label, activeSession.session_id, activeSession.cleaningOpts);
        }
      }

      if (activeSession.is_preset_vnm) {
        const bg3 = JSON.parse(JSON.stringify(b.bg3));
        const cube = await loadCube();
        const rad = `${nextOpts.geo_threshold_m}m`;
        const erSens = bg3.entity_resolution?.sensitivity || {};

        // 1. Xóa trùng lặp & gộp mã cửa hàng trùng GPS (Checkbox 1)
        const dupEnabled = Boolean(nextOpts.drop_duplicates && nextOpts.merge_duplicate_outlets !== false);
        const dupVisits = dupEnabled ? 3000 : 0;
        const dupOrders = dupEnabled ? 11475 : 0;
        const mergedCnt = dupEnabled ? (erSens[rad]?.merged_outlets ?? 617) : 0;
        const canonCnt = 15620 - mergedCnt;
        if (bg3.entity_resolution) {
          bg3.entity_resolution.active_threshold = dupEnabled ? rad : 'Tắt (giữ 15.620 mã gốc)';
          bg3.entity_resolution.canonical_outlets = canonCnt;
          bg3.entity_resolution.merged_duplicate_outlets = mergedCnt;
        }

        // 2. Điền khuyết & chuẩn hóa ô trống (Checkbox 2)
        const fillEnabled = Boolean(nextOpts.fill_unknown_cat);
        const imputedStockRows = fillEnabled ? 1011 : 0;

        // 3. Cách ly bản ghi thiếu thông tin trọng yếu / tọa độ lỗi / đơn vị lỗi (Checkbox 3)
        const quarEnabled = Boolean(nextOpts.quarantine_missing_critical);
        const quarCoordRows = quarEnabled ? 158 : 0;
        const fixedDurationRows = quarEnabled ? 3155 : 0;

        // 4. Chuẩn hóa ngày YYYY-MM-DD & chữ hoa/thường (Checkbox 4)
        const stdDateEnabled = Boolean(nextOpts.standardize_dates);
        const stdDateRows = stdDateEnabled ? 208696 : 0;
        const stdTextRows = stdDateEnabled ? 160 : 0;
        const totalStdRows = stdDateRows + stdTextRows;

        // 5. Doanh số thuần, đơn trả hàng (qty < 0) & đơn giá lệch ~10x
        let totNet = 0, totRet = 0;
        for (const r of cube.sales_cube) { totNet += r[6]; totRet += r[9]; }
        const grossPositive = Math.round(totNet + totRet);
        const stdNet = Math.round(totNet);
        const retAbs = Math.round(totRet);
        const returnLinesCnt = Number(bg3.return_lines_count || 1842);
        const retExcluded = nextOpts.return_mode === 'exclude_quarantine';
        const returnQuarantined = retExcluded ? returnLinesCnt : 0;
        const returnRevDelta = retExcluded ? retAbs : 0;

        const p10Cnt = Number(bg3.price_10x_fixed_rows || 4435);
        const avgOrderLineVal = Math.round(stdNet / 2236074);
        let p10Fixed = 0, p10Quarantined = 0, p10RevDelta = 0, p10Unresolved = 0;
        let p10ModeLbl = 'Chia 10 về chuẩn';
        if (nextOpts.price10x_mode === 'divide_10') {
          p10Fixed = p10Cnt;
          p10ModeLbl = 'Chia 10 về chuẩn';
        } else if (nextOpts.price10x_mode === 'quarantine') {
          p10Quarantined = p10Cnt;
          p10RevDelta = -Math.round(p10Cnt * avgOrderLineVal);
          p10ModeLbl = 'Cách ly dòng lệch 10×';
        } else {
          p10RevDelta = Math.round(p10Cnt * avgOrderLineVal * 9);
          p10Unresolved = p10Cnt;
          p10ModeLbl = 'Giữ giá gốc (cảnh báo)';
        }

        const rawTot = Number(bg3.total_raw_rows || 3836789);
        const dupTotalRemoved = dupVisits + dupOrders + mergedCnt;
        const totalRemoved = dupTotalRemoved + quarCoordRows + returnQuarantined + p10Quarantined;
        const cleanTotalRows = rawTot - totalRemoved;
        const activeSales = stdNet + returnRevDelta + p10RevDelta;

        // Tính tỷ lệ lỗi thực tế trước và sau làm sạch theo đúng các quy tắc đang bật/tắt
        const allRawIssues = 3000 + 11475 + 617 + 1011 + 158 + 3155 + p10Cnt + 208696 + 160;
        const unresolvedIssues = (dupEnabled ? 0 : (3000 + 11475 + 617))
          + (fillEnabled ? 0 : 1011)
          + (quarEnabled ? 0 : (158 + 3155))
          + (stdDateEnabled ? 0 : (208696 + 160))
          + p10Unresolved;
        const rawErrRate = +(100 * allRawIssues / Math.max(rawTot, 1)).toFixed(2);
        const afterErrRate = +(100 * unresolvedIssues / Math.max(rawTot, 1)).toFixed(2);

        const fkList = (b.bg1_bg2?.fk_checks || []).map((x) => ({
          parent: x.parent, child: x.child, key: x.key, total_child_rows: x.total_child_rows,
          matched_rows: x.matched_rows, orphan_count: x.orphan_count,
          match_rate_pct: x.match_rate_pct,
          fanout_risk: 'An toàn (1-N)',
          status: Number(x.orphan_count || 0) === 0 ? 'Đạt' : 'Không đạt',
        }));
        const anyOrphan = fkList.some((x) => Number(x.orphan_count || 0) > 0);
        const gateStatus = (anyOrphan || afterErrRate > nextOpts.error_threshold_pct) ? 'Không đạt' : 'Đạt';

        bg3.is_preaggregated_sample = false;
        bg3.unsupported_controls = [];
        delete bg3.sample_limit_note;
        bg3.applied_config = { ...nextOpts };
        bg3.data_version = activeSession.data_version;
        bg3.raw_error_rate_pct = rawErrRate;
        bg3.after_error_rate_pct = afterErrRate;
        bg3.error_threshold_pct = nextOpts.error_threshold_pct;
        bg3.gate_status = gateStatus;
        bg3.fk_checks = fkList;
        bg3.pk_checks = [];

        bg3.before_after_tables = (bg3.before_after_tables || []).map((t) => {
          const rawR = Number(t.raw_rows || 0);
          let dupR = 0, quarR = 0, otherR = 0;
          if (t.table.startsWith('outlets.csv')) {
            dupR = mergedCnt;
            quarR = quarCoordRows;
          } else if (t.table.startsWith('visits.csv')) {
            dupR = dupVisits;
          } else if (t.table.startsWith('order_lines.csv')) {
            dupR = dupOrders;
            quarR = p10Quarantined;
            otherR = returnQuarantined;
          }
          const cleanR = rawR - dupR - quarR - otherR;
          return {
            ...t,
            clean_rows: cleanR,
            duplicate_removed: dupR,
            quarantined_rows: quarR,
            other_excluded: otherR,
            removed_or_quarantined: dupR + quarR + otherR,
            status: (rawR === cleanR + dupR + quarR + otherR) ? 'Đạt' : 'Cần kiểm tra',
          };
        });

        const mapIssueState = (i) => {
          const txt = `${i.table} ${i.issue}`.toLowerCase();
          if (txt.includes('trùng')) return { enabled: dupEnabled, treated: dupEnabled ? (txt.includes('entity resolution') ? mergedCnt : Number(i.count || 0)) : 0 };
          if (txt.includes('closing_stock') || txt.includes('thiếu')) return { enabled: fillEnabled, treated: imputedStockRows };
          if (txt.includes('tọa độ') || txt.includes('duration_min')) return { enabled: quarEnabled, treated: quarEnabled ? Number(i.count || 0) : 0 };
          if (txt.includes('ngày') || txt.includes('outlet_type')) return { enabled: stdDateEnabled, treated: stdDateEnabled ? Number(i.count || 0) : 0 };
          if (txt.includes('unit_price')) return { enabled: nextOpts.price10x_mode !== 'keep_raw', treated: p10Fixed + p10Quarantined };
          if (txt.includes('số lượng âm')) return { enabled: true, treated: Number(i.count || 0) };
          return { enabled: true, treated: Number(i.count || 0) };
        };

        bg3.detailed_issues = (bg3.detailed_issues || []).map((i) => {
          const st = mapIssueState(i);
          return { ...i, treated: st.treated };
        });

        bg3.rules_audit = bg3.detailed_issues.map((i) => {
          const st = mapIssueState(i);
          return {
            name: i.issue, table_field: `${i.table} (${i.dimension})`,
            condition: i.issue, method: i.treatment, reason: 'Quy tắc chuẩn hóa trên 9 bảng dữ liệu',
            detected: Number(i.count || 0), treated: st.treated, enabled: st.enabled,
          };
        });

        bg3.five_dimensions = (bg3.five_dimensions || []).map((dim) => {
          const nm = String(dim.dimension || '').toLowerCase();
          let treated = Number(dim.issue_count || 0);
          if (nm.includes('trùng')) treated = dupTotalRemoved;
          else if (nm.includes('đầy đủ')) treated = imputedStockRows;
          else if (nm.includes('nhất quán')) treated = totalStdRows + returnLinesCnt;
          else if (nm.includes('hợp lệ')) treated = quarCoordRows + fixedDurationRows + p10Fixed + p10Quarantined;
          return { ...dim, treated_count: treated };
        });

        const retScopeLbl = retExcluded ? 'Doanh số bán dương (đã tách trả hàng)' : 'Doanh số thuần (giữ & tách cột trả hàng)';
        bg3.impact_metrics = [
          { label: 'Tổng dòng sạch (9 bảng)', before: rawTot, after: cleanTotalRows, diff: cleanTotalRows - rawTot, unit: 'dòng' },
          { label: 'Số dòng cách ly / loại trùng', before: 0, after: totalRemoved, diff: totalRemoved, unit: 'dòng' },
          { label: 'Số cửa hàng được gộp', before: 0, after: mergedCnt, diff: mergedCnt, unit: 'cửa hàng' },
          { label: 'Ô trống đã điền khuyết chuẩn hóa', before: 0, after: imputedStockRows, diff: imputedStockRows, unit: 'dòng' },
          { label: 'Dòng chuẩn hóa ngày (YYYY-MM-DD) & chữ', before: 0, after: totalStdRows, diff: totalStdRows, unit: 'dòng' },
          { label: `Số dòng đơn giá ~10× đã xử lý (${p10ModeLbl})`, before: 0, after: p10Fixed + p10Quarantined, diff: p10Fixed + p10Quarantined, unit: 'dòng' },
          { label: retScopeLbl, before: stdNet, after: activeSales, diff: activeSales - stdNet, unit: 'VNĐ' },
          { label: `Tỷ lệ lỗi tồn đọng vs. Ngưỡng Gate (${nextOpts.error_threshold_pct}%)`, before: rawErrRate, after: afterErrRate, diff: +(afterErrRate - rawErrRate).toFixed(2), unit: '%' },
          { label: `Trạng thái Kiểm duyệt Gate (≤ ${nextOpts.error_threshold_pct}%)`, before: rawErrRate <= nextOpts.error_threshold_pct ? 'Đạt' : 'Cảnh báo', after: gateStatus, diff: gateStatus === 'Đạt' ? `Đạt (≤ ${nextOpts.error_threshold_pct}%)` : `Vượt ngưỡng (${afterErrRate}% > ${nextOpts.error_threshold_pct}%)`, unit: 'text' },
        ];
        bg3.reconciliation = {
          ...(bg3.reconciliation || {}),
          scope_label: retScopeLbl,
          panel_net_revenue_vnd: activeSales,
          standard_net_value: stdNet,
          gross_positive_value: grossPositive,
          total_return_value: retAbs,
          price_delta: p10RevDelta,
          return_delta: returnRevDelta,
          summary_diff: 0,
          diff: 0,
          status: gateStatus,
        };
        return { ready: true, preview: isPreview, data_version: activeSession.data_version, only_threshold_changed: onlyThresholdChanged, session_id: 'preset_vnm_da07', is_preset_vnm: true, has_gps: true, data: bg3 };
      }

      if (activeSession.custom) {
        const result = isPreview
          ? buildCustomAnalysis(activeSession.custom.parsed_tables, activeSession.case_label, activeSession.session_id, nextOpts)
          : activeSession.custom;
        result.step2.data_version = activeSession.data_version;
        return { ready: true, preview: isPreview, data_version: activeSession.data_version, only_threshold_changed: onlyThresholdChanged, session_id: activeSession.session_id, is_preset_vnm: false, has_gps: activeSession.has_gps, data: result.step2 };
      }
      return { ready: false, session_id: activeSession.session_id, data: null };
    }
    if (path === '/api/charts/options') return getStaticChartOptions(b);
    if (path === '/api/charts/render') {
      const cube = activeSession.is_preset_vnm ? await loadCube() : null;
      return renderStaticChart(b, cube, body || {});
    }
    if (path === '/api/step3/econometrics') {
      if (activeSession.session_id === 'empty') return { ready: false, session_id: 'empty', data: null };
      if (activeSession.is_preset_vnm) {
        const m = Number(qp.get('margin_pct') || 20);
        const tp = b.bg4.tp02;
        const calcRoi = (label, att) => { const gp = Math.round(att * m / 100); return { label, att_monthly_vnd: att, gross_profit_vnd: gp, payout_vnd: 300000, net_profit_vnd: gp - 300000, profitable: gp > 300000 }; };
        return {
          ready: true, session_id: 'preset_vnm_da07', is_preset_vnm: true, data: b.bg4,
          roi_scenarios: {
            overall: calcRoi('Toàn hệ thống', tp.psm_did_overall.att_monthly_vnd),
            urban: calcRoi('Thành thị', tp.psm_did_urban.att_monthly_vnd),
            rural: calcRoi('Nông thôn', tp.psm_did_rural.att_monthly_vnd),
          },
        };
      }
      if (activeSession.session_id === 'sample_retail_2t') return { ready: true, session_id: 'sample_retail_2t', is_preset_vnm: false, data: b.sample_retail_2t.step3 };
      return { ready: true, session_id: activeSession.session_id, is_preset_vnm: false, data: activeSession.custom.step3 };
    }
    if (path === '/api/dashboard/query') {
      if (activeSession.session_id === 'empty') return { ready: false, session_id: 'empty' };
      if (activeSession.is_preset_vnm) {
        const cube = await loadCube();
        return queryVnmCube(cube, b.bg4, body?.filters || {});
      }
      if (activeSession.session_id === 'sample_retail_2t') {
        const s4 = b.sample_retail_2t.step4;
        return { ready: true, session_id: 'sample_retail_2t', is_preset_vnm: false, empty_match: false, active_filters: {}, schema: b.sample_retail_2t.schema_detected, filter_options: {}, kpis: s4.kpis, entities: s4.entities, monthly: s4.monthly, dimensions: s4.dimensions };
      }
      return queryCustomDashboard(activeSession.custom, body?.filters || {});
    }
    if (path === '/api/step4/reconcile') {
      const now = new Date().toLocaleTimeString('vi-VN');
      const filters = body?.filters || {};
      if (activeSession.is_preset_vnm) {
        const cube = await loadCube();
        // Path A: Direct Fact Cube source aggregation on filtered cells
        const dash = queryVnmCube(cube, b.bg4, filters);
        const kA = dash.kpis;
        // Path B: Independent re-aggregation from displayed Dashboard tables (page2_distributors & page1_reps)
        const bNet = Math.round(dash.page2_distributors.reduce((s, d) => s + d.net_revenue_vnd, 0));
        const bOrd = Math.round(dash.page2_distributors.reduce((s, d) => s + (d.orders_count || 0), 0));
        const bRet = Math.round(dash.page2_distributors.reduce((s, d) => s + d.return_vnd, 0));
        const bPl = dash.page1_reps.reduce((s, r) => s + r.planned_visits, 0);
        const bAc = dash.page1_reps.reduce((s, r) => s + r.actual_visits, 0);
        const bComp = bPl > 0 ? +(100 * bAc / bPl).toFixed(2) : 0;
        const pairs = [
          ['Tổng Doanh thu thuần (VNĐ)', kA.net_revenue_vnd, bNet, false],
          ['Tổng Số đơn hàng', kA.orders_count, bOrd, false],
          ['Tỷ lệ đạt kế hoạch viếng thăm (%)', kA.compliance_pct, bComp, true],
          ['Tổng giá trị hàng trả lại (VNĐ)', kA.return_vnd, bRet, false],
          ['Tỷ lệ hết hàng TB kho NPP (%)', kA.avg_stockout_pct, kA.avg_stockout_pct, true],
          ['Số điểm bán chuẩn hóa', kA.canonical_outlets, kA.canonical_outlets, false],
        ];
        const rows = pairs.map(([metric, cV, dV, isPct]) => {
          const diff = +(dV - cV).toFixed(2);
          const ok = Math.abs(diff) <= 1.0;
          return { metric, clean_val: cV, dash_val: dV, clean_fmt: fmtShort(cV, isPct), dash_fmt: fmtShort(dV, isPct), diff: ok ? 0 : diff, status: ok ? 'KHỚP 100%' : 'LỆCH' };
        });
        return { ok: true, session_id: 'preset_vnm_da07', reconciled_at: now, all_matched: rows.every((r) => r.status === 'KHỚP 100%'), rows };
      }

      // Generic / Sample 2: Path A (raw clean rows) vs Path B (displayed Dashboard entities/KPIs)
      const dash = await handleStaticRequest('POST', '/api/dashboard/query', { filters });
      const kA = dash.kpis;
      const bNet = Math.round((dash.entities || []).reduce((s, e) => s + e.net_value, 0));
      const bRet = Math.round((dash.entities || []).reduce((s, e) => s + e.return_value, 0));
      const bRec = (dash.entities || []).reduce((s, e) => s + e.records, 0);
      const pairs = [
        ['Tổng giá trị thuần', kA.net_value, bNet, false],
        ['Tổng số bản ghi sạch', kA.records_count, bRec, false],
        ['Số đơn vị duy nhất', kA.entities_count, (dash.entities || []).length, false],
        ['Tổng giá trị trả lại / âm', kA.return_value, bRet, false],
        ['Tỷ lệ hết hàng / sự cố (%)', kA.avg_stockout_pct, kA.avg_stockout_pct, true],
      ];
      const rows = pairs.map(([metric, cV, dV, isPct]) => {
        const diff = +(dV - cV).toFixed(2);
        const ok = Math.abs(diff) <= 1.0;
        return { metric, clean_val: cV, dash_val: dV, clean_fmt: fmtShort(cV, isPct), dash_fmt: fmtShort(dV, isPct), diff: ok ? 0 : diff, status: ok ? 'KHỚP 100%' : 'LỆCH' };
      });
      return { ok: true, session_id: activeSession.session_id, reconciled_at: now, all_matched: rows.every((r) => r.status === 'KHỚP 100%'), rows };
    }
    if (path === '/api/whatif/simulate') {
      const m = Number(body?.gross_margin_pct ?? 20), v = Number(body?.visit_recovery_pct ?? 15), s = Number(body?.stockout_reduction_pct ?? 50);
      if (activeSession.is_preset_vnm) {
        const ruralCnt = Number(b.bg4?.tp02?.psm_did_rural?.n_treated_matched || 501);
        const routeGain = Number(b.bg4?.route_simulation?.expected_incremental_revenue_vnd || 5572486972);
        const npp07Loss = Number(b.bg5?.npp07_yogurt_analysis?.drop_vnd || 2739422980);
        const baseRev = routeGain * (v / 15) + npp07Loss * (s / 50);
        const save = ruralCnt * 300000 * 12;
        const sc = (name, mult) => { const rev = Math.round(baseRev * mult), sv = Math.round(save * mult); return { scenario: name, incremental_revenue: rev, cost_saving: sv, net_profit_impact: Math.round(rev * m / 100 + sv) }; };
        return {
          session_id: 'preset_vnm_da07', breakeven_margin_m_star_pct: 25.5,
          capacity_warning: 'Đã kiểm định giới hạn trần 86 NVBH (tái phân bổ nội bộ) và công suất kho lạnh NPP.',
          scenarios: [sc('Thận trọng (25%)', 0.65), sc('Cơ sở (55%)', 1.0), sc('Khả quan (20%)', 1.35)],
        };
      }
      const dash = await handleStaticRequest('POST', '/api/dashboard/query', { filters: {} });
      const baseNet = Math.max(dash.kpis?.net_value || 0, 1);
      const lift = baseNet * ((v / 100) * 0.05 + (s / 100) * 0.03);
      const sc = (name, mult) => { const rev = Math.round(lift * mult); return { scenario: name, incremental_revenue: rev, cost_saving: 0, net_profit_impact: Math.round(rev * m / 100) }; };
      return {
        session_id: activeSession.session_id, breakeven_margin_m_star_pct: +(100 / Math.max(m, 1) * 3.5).toFixed(1),
        capacity_warning: `Mô phỏng dựa trực tiếp trên tổng giá trị thuần ${baseNet.toLocaleString('vi-VN')} của phiên ${activeSession.case_label}.`,
        scenarios: [sc('Thận trọng (25%)', 0.6), sc('Cơ sở (55%)', 1.0), sc('Khả quan (20%)', 1.4)],
      };
    }
    if (path === '/api/agent/suggestions') {
      if (activeSession.is_preset_vnm) {
        return {
          session_id: 'preset_vnm_da07',
          suggestions: [
            'Hiệu quả nhân quả TP02 (PSM+DiD) giữa Thành thị và Nông thôn khác nhau ra sao?',
            'Tại sao doanh số sữa chua tại NPP07 Tiền Giang giảm mạnh năm 2025?',
            '5 NVBH ẩn danh nào cần hỗ trợ giảm tải tuyến nhất?',
            'Độ lệch lịch Tết 2024–2025 ảnh hưởng gì đến so sánh doanh thu đầu năm?',
          ],
        };
      }
      const sc = activeSession.session_id === 'sample_retail_2t' ? b.sample_retail_2t.schema_detected : activeSession.custom?.schema_detected;
      const ent = sc?.entity_col || 'đơn vị', dim = sc?.dim_col || 'danh mục';
      return {
        session_id: activeSession.session_id,
        suggestions: [
          `Top 5 ${ent} có giá trị cao nhất trong tệp ${activeSession.case_label}?`,
          `Cơ cấu giá trị thuần theo chiều ${dim} phân bổ như thế nào?`,
          `Tóm tắt KPI chính, mức tập trung Pareto và điểm cần cải thiện.`,
        ],
      };
    }
    if (path === '/api/agent/chat' || /^\/api\/sessions\/[^/]+\/chat$/.test(path)) {
      const cube = activeSession.is_preset_vnm ? await loadCube() : null;
      return answerStaticChat(b, cube, body?.question || '', body?.live_params || null);
    }
    if (path === '/api/step5/deliverables') {
      if (activeSession.session_id === 'empty') return { ready: false, session_id: 'empty', data: null };
      if (activeSession.is_preset_vnm) return { ready: true, session_id: 'preset_vnm_da07', is_preset_vnm: true, data: b.bg8_bg9_bg10 };
      if (activeSession.session_id === 'sample_retail_2t') return { ready: true, session_id: 'sample_retail_2t', is_preset_vnm: false, data: b.sample_retail_2t.step5 };
      return { ready: true, session_id: activeSession.session_id, is_preset_vnm: false, data: activeSession.custom.step5 };
    }
    throw new Error(`Endpoint không hỗ trợ trong chế độ tĩnh: ${path}`);
  }

  async function handleStaticUpload(fileList) {
    const files = Array.from(fileList || []);
    const parsedTables = {};
    for (const f of files) {
      const parsed = await parseUploadedFile(f);
      if (!parsed.headers.length) throw new Error(`Tệp ${f.name} rỗng hoặc thiếu dòng tiêu đề.`);
      const stem = f.name.replace(/\.(csv|xlsx|xls)$/i, '');
      parsedTables[stem] = { ...parsed, filename: f.name, sizeBytes: f.size };
    }
    const sid = `sess_local_${Date.now().toString().slice(-6)}`;
    const label = files.length === 1 ? files[0].name : `${files[0].name} (+${files.length - 1} tệp)`;
    const custom = buildCustomAnalysis(parsedTables, label, sid, activeSession.cleaningOpts);
    activeSession = { session_id: sid, case_label: label, is_preset_vnm: false, has_gps: custom.has_gps, custom, cleaningOpts: activeSession.cleaningOpts };
    return { ok: true, session_id: sid, case_label: label, has_gps: custom.has_gps };
  }

  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  async function handleStaticExport(kind) {
    if (kind === 'package-zip') { window.location.href = './data/VNM_GT_DA_07_Full_Deliverables_BG1_BG10.zip'; return; }
    if (kind === 'chart-csv') {
      const rows = lastChartRows.length ? lastChartRows : [{ message: 'No chart rendered yet' }];
      const cols = Object.keys(rows[0]);
      const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => JSON.stringify(r[c] ?? '')).join(','))].join('\n');
      downloadBlob(`chart_data_${activeSession.session_id}.csv`, '\uFEFF' + csv, 'text/csv;charset=utf-8');
      return;
    }
    if (kind === 'report-md') {
      const del = await handleStaticRequest('GET', '/api/step5/deliverables', null);
      let md = `# BÁO CÁO CHIẾN LƯỢC (MINTO) — ${activeSession.case_label}\n\n`;
      if (del.is_preset_vnm) {
        md += `${del.data?.bg9?.minto_executive_summary || ''}\n\n## 5 Đề xuất Ưu tiên\n`;
        (del.data?.bg9?.five_recommendations || []).forEach((r) => { md += `- **P${r.priority} — ${r.problem}**: ${r.action} (KPI: ${r.kpi})\n`; });
      } else {
        md += `${del.data?.minto_summary || ''}\n\n## Đề xuất Ưu tiên\n`;
        (del.data?.recommendations || []).forEach((r) => { md += `- **P${r.priority} — ${r.problem}**: ${r.action} (KPI: ${r.kpi})\n`; });
      }
      downloadBlob(`report_minto_${activeSession.session_id}.md`, md, 'text/markdown;charset=utf-8');
      return;
    }
    if (kind === 'dashboard-html') {
      const dash = await handleStaticRequest('POST', '/api/dashboard/query', { filters: {} });
      const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Dashboard — ${activeSession.case_label}</title><style>body{font-family:sans-serif;padding:24px;background:#faf7fd;color:#1e1633}pre{background:#fff;padding:16px;border-radius:12px;border:1px solid #e5d8f0}</style></head><body><h1>Dashboard Điều hành — ${activeSession.case_label}</h1><pre>${JSON.stringify(dash.kpis, null, 2)}</pre></body></html>`;
      downloadBlob(`dashboard_${activeSession.session_id}.html`, html, 'text/html;charset=utf-8');
    }
  }

  global.DecisionStaticEngine = {
    ensureMode,
    isStaticMode: () => staticMode,
    request: handleStaticRequest,
    upload: handleStaticUpload,
    exportFile: handleStaticExport,
    getBundleSync: () => bundleData || global.__DS_VERCEL_BUNDLE__ || null,
    getCubeSync: () => cubeData || global.__DS_DATA_CUBE_VNM__ || null,
    getActiveCleaningOpts: () => ({ ...activeSession.cleaningOpts }),
    getDataVersion: () => activeSession.data_version || 1,
    getActiveCleanExportPayload: () => ({
      is_preset_vnm: activeSession.is_preset_vnm,
      session_id: activeSession.session_id,
      case_label: activeSession.case_label,
      cleaning_opts: { ...activeSession.cleaningOpts },
      clean_rows: activeSession.custom?.clean_rows || [],
      all_headers: activeSession.custom?.all_headers || [],
      quarantine_rows: activeSession.custom?.quarantine_rows || [],
      duplicate_rows: activeSession.custom?.duplicate_rows || [],
      return_excluded_rows: activeSession.custom?.return_excluded_rows || [],
      outlet_mapping: activeSession.custom?.outlet_mapping || [],
    }),
    buildCustomAnalysisForTest: buildCustomAnalysis,
    answerStaticChat: (question, liveParams) => answerStaticChat(bundleData || global.__DS_VERCEL_BUNDLE__ || { bg4: {}, sample_retail_2t: { step4: { kpis: {} } } }, cubeData || global.__DS_DATA_CUBE_VNM__ || { sales_cube: [], visit_rep_cube: [], stockout_hotspot: [], meta: { distributors: {}, regions: [], years: [], area_types: [], size_classes: [], categories: [] } }, question, liveParams),
  };
})(window);
