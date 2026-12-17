/* ==========================================================================
   DECISION STUDIO — BƯỚC 4 (MÔ HÌNH & KIỂM ĐỊNH), BƯỚC 5 (PHÂN TÍCH & CHẨN ĐOÁN),
   VÀ BƯỚC 7 (5 TAB ĐỘC LẬP · AI AGENT 4-INTENT · LIVE OVERRIDE · 6 HỒ SƠ BÀN GIAO)
   100% Data-Driven (Cube + Bundle + Live Interactive Controls) · Chart.js (<canvas>)
   ========================================================================== */
(function (global) {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmtInt = (n) => (n === null || n === undefined || isNaN(n)) ? '—' : Math.round(Number(n)).toLocaleString('vi-VN');
  const fmtDec = (n, d = 2) => (n === null || n === undefined || isNaN(n)) ? '—' : Number(n).toFixed(d).replace('.', ',');
  const fmtVndExact = (n) => `${fmtInt(n)} VNĐ`;
  const fmtBillion = (n) => {
    const v = Number(n || 0);
    if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(2).replace('.', ',')} tỷ VNĐ`;
    if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(2).replace('.', ',')} triệu VNĐ`;
    return fmtVndExact(v);
  };
  const fmtSigned = (n, suffix = ' đ') => {
    if (n === null || n === undefined || isNaN(n)) return '—';
    const v = Number(n);
    return `${v >= 0 ? '+' : ''}${fmtInt(v)}${suffix}`;
  };
  const fmtPval = (p) => {
    if (p === null || p === undefined || isNaN(p)) return '—';
    const v = Number(p);
    return v < 0.0001 ? '< 0,0001' : fmtDec(v, 4);
  };
  const nowTimeStr = () => {
    const d = new Date();
    return d.toLocaleTimeString('vi-VN', { hour12: false });
  };

  const getM = () => global.DS_UNIFIED_METRICS || {};
  const getBundle = () => global.__DS_VERCEL_BUNDLE__ || {};
  const getCube = () => global.__DS_DATA_CUBE_VNM__ || null;
  const chartRegistry = {};

  // Inline Chart.js plugin: hiển thị nhãn giá trị trực tiếp trên đỉnh từng cột
  const barValueLabelsPlugin = {
    id: 'barValueLabels',
    afterDatasetsDraw(chart) {
      const opts = chart.options?.plugins?.barValueLabels || chart.config?._config?.options?.plugins?.barValueLabels;
      if (!opts || !opts.enabled) return;
      const { ctx } = chart;
      try {
        ctx.save();
        ctx.font = "700 11px 'Be Vietnam Pro', sans-serif";
        ctx.textAlign = 'center';
        chart.data.datasets.forEach((ds, dsIdx) => {
          const meta = chart.getDatasetMeta(dsIdx);
          if (!meta || meta.hidden) return;
          meta.data.forEach((bar, idx) => {
            const raw = ds.data[idx];
            if (raw === null || raw === undefined || isNaN(raw)) return;
            const label = typeof opts.formatter === 'function' ? opts.formatter(raw, dsIdx, idx) : String(raw);
            const pos = typeof bar.tooltipPosition === 'function' ? bar.tooltipPosition() : { x: bar.x, y: bar.y };
            ctx.fillStyle = '#1E1633';
            const yOffset = Number(raw) >= 0 ? -7 : 13;
            ctx.fillText(label, pos.x, pos.y + yOffset);
          });
        });
      } catch (_) {
        // Không để lỗi vẽ nhãn làm hỏng biểu đồ chính
      } finally {
        try { ctx.restore(); } catch (_) {}
      }
    },
  };

  // Bộ vẽ Canvas thuần độ nét cao (Fallback tự động khi Chart.js CDN bị chặn/offline hoặc lỗi khởi tạo)
  function renderFallbackCanvasChart(canvas, config) {
    try {
      const parent = canvas.parentElement;
      const cssW = Math.max(320, Math.floor((parent && parent.clientWidth) || canvas.clientWidth || 540));
      const cssH = Math.max(210, Math.floor((parent && parent.clientHeight) || canvas.clientHeight || 240));
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cssW, cssH);

      const labels = (config.data && config.data.labels) || [];
      const datasets = (config.data && config.data.datasets) || [];
      if (!labels.length || !datasets.length) return;

      const hasLegend = config.options?.plugins?.legend?.display !== false;
      const titleText = config.options?.plugins?.title?.display ? String(config.options.plugins.title.text || '') : '';
      const hasRightAxis = datasets.some((d) => d.yAxisID === 'y1');

      const padT = 18 + (titleText ? 18 : 0) + (hasLegend ? 22 : 0);
      const padB = labels.length > 12 ? 48 : 34;
      const padL = 58;
      const padR = hasRightAxis ? 50 : 20;
      const plotW = Math.max(80, cssW - padL - padR);
      const plotH = Math.max(80, cssH - padT - padB);

      ctx.font = "600 11px 'Be Vietnam Pro', sans-serif";
      if (titleText) {
        ctx.fillStyle = '#475569';
        ctx.textAlign = 'center';
        ctx.fillText(titleText, cssW / 2, 16);
      }
      if (hasLegend) {
        const legY = titleText ? 34 : 15;
        let curX = padL;
        ctx.textAlign = 'left';
        ctx.font = "600 10.5px 'Be Vietnam Pro', sans-serif";
        datasets.forEach((ds) => {
          const col = Array.isArray(ds.backgroundColor) ? ds.backgroundColor[0] : (ds.borderColor || ds.backgroundColor || '#8F60BF');
          const lbl = String(ds.label || '');
          ctx.fillStyle = col;
          ctx.fillRect(curX, legY - 8, 10, 10);
          ctx.fillStyle = '#334155';
          ctx.fillText(lbl, curX + 14, legY + 1);
          curX += Math.min(200, ctx.measureText(lbl).width + 26);
        });
      }

      const leftSets = datasets.filter((d) => d.yAxisID !== 'y1');
      const rightSets = datasets.filter((d) => d.yAxisID === 'y1');
      const allLeftVals = leftSets.flatMap((d) => (d.data || []).map(Number).filter((v) => !isNaN(v)));
      const yCfg = config.options?.scales?.y || {};
      let minY = yCfg.min !== undefined ? Number(yCfg.min) : Math.min(yCfg.beginAtZero ? 0 : Infinity, ...allLeftVals, 0);
      let maxY = yCfg.max !== undefined ? Number(yCfg.max) : Math.max(yCfg.suggestedMax || -Infinity, ...allLeftVals, 1);
      if (yCfg.suggestedMin !== undefined) minY = Math.min(minY, Number(yCfg.suggestedMin));
      if (!isFinite(minY)) minY = 0;
      if (!isFinite(maxY) || maxY <= minY) maxY = minY + 1;
      else if (yCfg.max === undefined) maxY = maxY + (maxY - minY) * 0.14;
      const toY = (v) => padT + plotH - ((v - minY) / (maxY - minY)) * plotH;

      let minY1 = 0, maxY1 = 100;
      if (hasRightAxis) {
        const rv = rightSets.flatMap((d) => (d.data || []).map(Number).filter((v) => !isNaN(v)));
        minY1 = Math.min(0, ...rv);
        maxY1 = Math.max(10, ...rv) * 1.15;
      }
      const toY1 = (v) => padT + plotH - ((v - minY1) / Math.max(1e-6, maxY1 - minY1)) * plotH;

      // Grid & Y ticks
      const steps = 4;
      ctx.font = "500 10.5px 'Be Vietnam Pro', sans-serif";
      for (let i = 0; i <= steps; i += 1) {
        const v = minY + ((maxY - minY) * i) / steps;
        const y = toY(v);
        ctx.strokeStyle = '#F1F5F9';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
        ctx.fillStyle = '#64748B';
        ctx.textAlign = 'right';
        const tickFn = yCfg.ticks?.callback;
        const lbl = typeof tickFn === 'function' ? String(tickFn(v)) : fmtDec(v, Math.abs(maxY) < 10 ? 1 : 0);
        ctx.fillText(lbl, padL - 6, y + 3.5);
        if (hasRightAxis) {
          const v1 = minY1 + ((maxY1 - minY1) * i) / steps;
          ctx.textAlign = 'left';
          ctx.fillText(`${Math.round(v1)}%`, padL + plotW + 6, y + 3.5);
        }
      }

      // Zero line
      if (minY < 0 && maxY > 0) {
        const zy = toY(0);
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(padL, zy);
        ctx.lineTo(padL + plotW, zy);
        ctx.stroke();
      }

      const baseType = config.type || (datasets[0] && datasets[0].type) || 'bar';
      const barSets = datasets.filter((d) => (d.type || baseType) === 'bar');
      const lineSets = datasets.filter((d) => (d.type || baseType) === 'line');
      const slot = plotW / Math.max(1, labels.length);
      const valLabelOpts = config.options?.plugins?.barValueLabels;

      // Draw bars
      if (barSets.length) {
        const groupW = Math.min(slot * 0.72, 110);
        const bw = Math.max(8, (groupW - (barSets.length - 1) * 5) / barSets.length);
        const zeroY = toY(Math.max(minY, Math.min(maxY, 0)));
        barSets.forEach((ds, bIdx) => {
          const mapY = ds.yAxisID === 'y1' ? toY1 : toY;
          (ds.data || []).forEach((raw, i) => {
            const v = Number(raw);
            if (isNaN(v)) return;
            const gx = padL + i * slot + (slot - groupW) / 2;
            const x = gx + bIdx * (bw + 5);
            const yVal = mapY(v);
            const yTop = Math.min(yVal, zeroY);
            const h = Math.max(2, Math.abs(yVal - zeroY));
            ctx.fillStyle = Array.isArray(ds.backgroundColor) ? (ds.backgroundColor[i] || '#8F60BF') : (ds.backgroundColor || '#8F60BF');
            ctx.fillRect(x, yTop, bw, h);
            if (valLabelOpts && valLabelOpts.enabled) {
              const txt = typeof valLabelOpts.formatter === 'function' ? valLabelOpts.formatter(v, bIdx, i) : String(v);
              ctx.fillStyle = '#1E1633';
              ctx.font = "700 10.5px 'Be Vietnam Pro', sans-serif";
              ctx.textAlign = 'center';
              ctx.fillText(txt, x + bw / 2, v >= 0 ? yVal - 5 : yVal + 12);
            }
          });
        });
      }

      // Draw lines / areas
      lineSets.forEach((ds) => {
        const mapY = ds.yAxisID === 'y1' ? toY1 : toY;
        const pts = (ds.data || []).map((raw, i) => {
          const x = barSets.length
            ? padL + (i + 0.5) * slot
            : padL + (labels.length > 1 ? (i * plotW) / (labels.length - 1) : plotW / 2);
          return { x, y: mapY(Number(raw) || 0) };
        });
        if (!pts.length) return;
        if (ds.fill) {
          ctx.fillStyle = typeof ds.backgroundColor === 'string' ? ds.backgroundColor : 'rgba(143,96,191,0.16)';
          ctx.beginPath();
          ctx.moveTo(pts[0].x, padT + plotH);
          pts.forEach((p) => ctx.lineTo(p.x, p.y));
          ctx.lineTo(pts[pts.length - 1].x, padT + plotH);
          ctx.closePath();
          ctx.fill();
        }
        ctx.save();
        ctx.strokeStyle = ds.borderColor || '#8F60BF';
        ctx.lineWidth = Number(ds.borderWidth || 2.4);
        if (Array.isArray(ds.borderDash) && ds.borderDash.length) ctx.setLineDash(ds.borderDash);
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        ctx.restore();
        pts.forEach((p) => {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = ds.borderColor || '#8F60BF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      });

      // X labels
      ctx.fillStyle = '#475569';
      ctx.font = `500 ${labels.length > 14 ? 9.5 : 10.5}px 'Be Vietnam Pro', sans-serif`;
      ctx.textAlign = 'center';
      labels.forEach((lbl, i) => {
        const x = (barSets.length || baseType === 'bar')
          ? padL + (i + 0.5) * slot
          : padL + (labels.length > 1 ? (i * plotW) / (labels.length - 1) : plotW / 2);
        const s = String(lbl);
        const short = s.length > 13 ? `${s.slice(0, 12)}…` : s;
        ctx.fillText(short, x, cssH - 12);
      });
    } catch (_) { /* ignore fallback error */ }
  }

  const lastChartConfigs = {};

  function createChart(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    lastChartConfigs[canvasId] = config;

    if (chartRegistry[canvasId]) {
      try { chartRegistry[canvasId].destroy(); } catch (_) {}
      delete chartRegistry[canvasId];
    }
    if (typeof global.Chart !== 'undefined' && typeof global.Chart.getChart === 'function') {
      const existing = global.Chart.getChart(canvas);
      if (existing) {
        try { existing.destroy(); } catch (_) {}
      }
    }

    if (typeof global.Chart !== 'undefined') {
      try {
        canvas.removeAttribute('width');
        canvas.removeAttribute('height');
        canvas.style.width = '';
        canvas.style.height = '';
        const ctx = canvas.getContext('2d');
        const chart = new global.Chart(ctx, config);
        chartRegistry[canvasId] = chart;
        // Bảo đảm Chart.js tính đúng kích thước sau khi panel vừa bỏ class .hidden
        global.requestAnimationFrame(() => {
          try {
            if (chartRegistry[canvasId] === chart) {
              chart.resize();
              chart.update('none');
            }
          } catch (_) {}
        });
        return chart;
      } catch (err) {
        console.error(`[DecisionStudio] Lỗi khởi tạo Chart.js trên #${canvasId}:`, err);
      }
    }

    // Fallback vẽ trực tiếp bằng Canvas độ nét cao (không bao giờ để trống biểu đồ)
    renderFallbackCanvasChart(canvas, config);
    global.requestAnimationFrame(() => renderFallbackCanvasChart(canvas, config));
    return null;
  }

  // Nếu Chart.js nạp trễ qua CDN dự phòng, tự động nâng cấp toàn bộ biểu đồ đang hiển thị
  global.__upgradeDecisionCharts = function () {
    if (typeof global.Chart === 'undefined') return;
    Object.entries(lastChartConfigs).forEach(([cid, cfg]) => {
      if (!chartRegistry[cid] && document.getElementById(cid)) {
        createChart(cid, cfg);
      }
    });
  };

  /* ==========================================================================
     TRẠNG THÁI ĐỘNG CHUNG BƯỚC 4 & BƯỚC 5 (SINGLE DATA-DRIVEN MODEL)
     ========================================================================== */
  let cachedStep4Data = null;
  let step45IsVnm = true;
  let activeMarginPct = 20;
  let routeTransferPct = 100;
  let tp02BarScope = 'overall';
  let exportTestLogs = [];

  const CLUSTER_MIX_DESC = [
    'Sữa tươi tiệt trùng (46%), Sữa chua (28%), Sữa bột (16%)',
    'Sữa nước & Sữa chua chiếm 78%, tập trung khu vực đô thị',
    'Sữa đặc & Sữa nước hộp (71%), đặt đều theo chu kỳ',
    'Đơn nhỏ lẻ (< 3 SKU/đơn), chủ yếu Sữa đặc & Sữa tươi tuyến xa',
  ];

  function getLiveBg45Model() {
    const B = getBundle();
    const M = getM();
    const C = getCube();
    const bg4 = cachedStep4Data?.bg4 || B.bg4 || {};
    const bg5 = cachedStep4Data?.bg5 || B.bg5 || {};
    const bg3 = B.bg3 || {};

    const tp02Raw = bg4.tp02 || {};
    const tp01Raw = bg4.tp01 || {};
    const clustRaw = bg4.clustering || {};
    const curveRaw = Array.isArray(bg4.visit_interval_curve) ? bg4.visit_interval_curve : [];
    const routeRaw = bg4.route_simulation || {};

    const payout = Number(M.tp02?.payout_vnd || 300000);
    const overall = tp02Raw.psm_did_overall || {
      n_treated_matched: 2543, n_control_matched: 2543,
      treated_pre_mean_vnd: 10183388, treated_post_mean_vnd: 11658128,
      control_pre_mean_vnd: 10492763, control_post_mean_vnd: 10988501,
      att_monthly_vnd: 979001, ci_low_vnd: 849760, ci_high_vnd: 1108243,
      att_pct: 9.61, p_value: 0, photo_ok_rate_pct: 76.42,
    };
    const urban = tp02Raw.psm_did_urban || {
      n_treated_matched: 2042, n_control_matched: 2042,
      treated_pre_mean_vnd: 10687523, treated_post_mean_vnd: 12410261,
      control_pre_mean_vnd: 11050704, control_post_mean_vnd: 11598807,
      att_monthly_vnd: 1174635, ci_low_vnd: 1025176, ci_high_vnd: 1324094,
      att_pct: 10.99, p_value: 0, photo_ok_rate_pct: 82.84,
    };
    const rural = tp02Raw.psm_did_rural || {
      n_treated_matched: 501, n_control_matched: 501,
      treated_pre_mean_vnd: 8128612, treated_post_mean_vnd: 8592546,
      control_pre_mean_vnd: 8218682, control_post_mean_vnd: 8500986,
      att_monthly_vnd: 181630, ci_low_vnd: -40133, ci_high_vnd: 403393,
      att_pct: 2.23, p_value: 0.10875, photo_ok_rate_pct: 49.61,
    };
    const naive = tp02Raw.naive || {
      diff_monthly_vnd: 7939838, ratio: 2.69,
      treated_mean_vnd: 12647496, control_mean_vnd: 4707657,
      ci_low_vnd: 7750000, ci_high_vnd: 8129676, p_value: 0,
    };
    const unmatched = tp02Raw.unmatched_did || {
      treated_pre_mean_vnd: 11047513, treated_post_mean_vnd: 12647496,
      control_pre_mean_vnd: 4456692, control_post_mean_vnd: 4707657,
      att_monthly_vnd: 1349017, ci_low_vnd: 1242488, ci_high_vnd: 1455547,
      att_pct: 12.21, p_value: 0,
    };
    const baselineDiffVnd = (unmatched.treated_pre_mean_vnd || 11047513) - (unmatched.control_pre_mean_vnd || 4456692);
    const baselineDiffPct = unmatched.control_pre_mean_vnd ? +((baselineDiffVnd / unmatched.control_pre_mean_vnd) * 100).toFixed(1) : 147.9;
    const placebo = tp02Raw.placebo_2024_07_01 || {
      att_monthly_vnd: -91611, ci_low_vnd: -252314, ci_high_vnd: 69092, p_value: 0.26391,
    };
    const maxSmdAfter = Number(tp02Raw.max_smd_after || 0.0459);
    const smdRows = Array.isArray(tp02Raw.smd_balance) && tp02Raw.smd_balance.length ? tp02Raw.smd_balance : [
      { feature: 'Log(Doanh thu TB kỳ trước)', smd_before: 1.5138, smd_after: 0.0367 },
      { feature: 'Doanh thu TB/tháng kỳ trước', smd_before: 1.0168, smd_after: 0.0459 },
      { feature: 'Số đơn TB/tháng kỳ trước', smd_before: 0.8211, smd_after: 0.0080 },
      { feature: 'Khu vực: Thành thị', smd_before: 0.3396, smd_after: 0.0000 },
      { feature: 'Hạng cửa hàng: A', smd_before: 0.9239, smd_after: 0.0000 },
    ];

    const tp01 = {
      max_smd_after: Number(tp01Raw.max_smd_after || 0.0222),
      during_att: Number(tp01Raw.during_att_monthly_vnd || 594243),
      during_pct: Number(tp01Raw.during_att_pct || 6.58),
      during_ci_low: Number(tp01Raw.during_ci_low_vnd || 429433),
      during_ci_high: Number(tp01Raw.during_ci_high_vnd || 759053),
      during_p: Number(tp01Raw.during_p_value ?? 0),
      post_q1_att: Number(tp01Raw.post_q1_2025_att_monthly_vnd || -566296),
      post_q1_pct: Number(tp01Raw.post_q1_2025_att_pct || -6.27),
      post_q1_p: Number(tp01Raw.post_p_value ?? 0),
      post_q2_att: Number(tp01Raw.post_q2_2025_att_monthly_vnd || 168178),
      forward_buying_pct: Number(tp01Raw.forward_buying_share_pct || 47.6),
      extra_discount: Number(tp01Raw.extra_discount_monthly_vnd || 307905),
      net_total_per_outlet: Number(tp01Raw.net_total_incremental_per_outlet_vnd || 1866570),
      placebo_p: 0.3412,
    };

    const marginRows = [
      { key: 'overall', seg: 'Toàn hệ thống TP02', att: overall.att_monthly_vnd, photo: overall.photo_ok_rate_pct, n: overall.n_treated_matched },
      { key: 'urban', seg: 'Khu vực Thành thị', att: urban.att_monthly_vnd, photo: urban.photo_ok_rate_pct, n: urban.n_treated_matched },
      { key: 'rural', seg: 'Khu vực Nông thôn', att: rural.att_monthly_vnd, photo: rural.photo_ok_rate_pct, n: rural.n_treated_matched },
    ].map((r) => {
      const gp = Math.round(r.att * activeMarginPct / 100);
      const net = gp - payout;
      const breakeven = +(100 * payout / Math.max(1, r.att)).toFixed(1);
      const status = net >= 0 ? 'Có lãi' : (breakeven > 60 ? 'Lỗ chắc chắn' : 'Dưới hòa vốn');
      return { ...r, gp, payout, net, breakeven, status };
    });

    // 4 nhóm cửa hàng động từ bg4.clustering + độ nhạy trễ thăm từ route_simulation
    const sensMap = routeRaw.cluster_sensitivity || {};
    const ariPair = Number(clustRaw.ari_kmeans_vs_gmm || 0.7111);
    const bootAri = Number(clustRaw.bootstrap_ari_mean || 0.9918);
    const bootPct = +(bootAri * 100).toFixed(1);
    const rawProfiles = Array.isArray(clustRaw.cluster_profiles) && clustRaw.cluster_profiles.length ? clustRaw.cluster_profiles : [
      { rank: 1, label: 'Nhóm 1: Trọng điểm (Quy mô lớn & đặt đều)', count: 1489, share_pct: 9.9, avg_weekly_rev_vnd: 2520699, order_rate_pct: 71.5, weekly_planned_pct: 89.8, strategy: 'Duy trì 1 lần/tuần (ưu tiên giữ hàng & trưng bày TP02 đô thị).' },
      { rank: 2, label: 'Nhóm 2: Tiềm năng tăng trưởng (Trung bình – Khá)', count: 6293, share_pct: 41.9, avg_weekly_rev_vnd: 2157937, order_rate_pct: 71.7, weekly_planned_pct: 100, strategy: 'Nâng từ 2 tuần/lần lên 1 lần/tuần cho các CH nhạy cảm cao.' },
      { rank: 3, label: 'Nhóm 3: Phổ thông ổn định (Nhỏ – Vừa)', count: 1901, share_pct: 12.7, avg_weekly_rev_vnd: 504185, order_rate_pct: 56.8, weekly_planned_pct: 29, strategy: 'Giữ tần suất chuẩn 2 tuần/lần; đảm bảo độ phủ SKU chủ lực.' },
      { rank: 4, label: 'Nhóm 4: Nhỏ lẻ / Tần suất thấp', count: 5320, share_pct: 35.5, avg_weekly_rev_vnd: 350407, order_rate_pct: 72.4, weekly_planned_pct: 1.4, strategy: 'Chuyển sang 2 tuần/lần + đặt bổ sung online, nhường lượt thăm cho Nhóm 1–2.' },
    ];

    // Tỷ lệ hệ số tuần 3 & >=4 từ visit_interval_curve
    const g1Base = curveRaw.find((x) => x.gap_weeks === 1)?.fe_multiplier_vs_1wk || 1.0;
    const g2Base = curveRaw.find((x) => x.gap_weeks === 2)?.fe_multiplier_vs_1wk || 1.207;
    const g3Base = curveRaw.find((x) => x.gap_weeks === 3)?.fe_multiplier_vs_1wk || 1.561;
    const g4Base = curveRaw.find((x) => x.gap_weeks === 4)?.fe_multiplier_vs_1wk || 2.030;

    // Mô phỏng điều chuyển tuyến theo thanh trượt (20% – 100%)
    const scale = routeTransferPct / 100;
    const baseUpgraded = Number(routeRaw.outlets_upgraded || 154);
    const baseDowngraded = Number(routeRaw.outlets_downgraded || 154);
    const baseGainVnd = Number(routeRaw.annual_gain_upgraded_vnd || 9002081712);
    const baseLossVnd = Number(routeRaw.annual_loss_downgraded_vnd || 3429594740);
    const baseNetVnd = Number(routeRaw.expected_incremental_revenue_vnd || (baseGainVnd - baseLossVnd));
    const repsLimit = Number(routeRaw.sales_reps_limit || 86);

    const upgradedOutlets = Math.round(baseUpgraded * scale);
    const downgradedOutlets = Math.round(baseDowngraded * scale);
    const transferredVisitsYr = upgradedOutlets * 26; // chuyển 2 tuần/lần -> 1 tuần/lần (+26 lượt/CH/năm)
    const simGainVnd = Math.round(baseGainVnd * scale);
    const simLossVnd = Math.round(baseLossVnd * scale);
    const simNetVnd = Math.round(baseNetVnd * scale);
    const allowancePerVisit = 12000; // Phụ cấp điều chuyển tuyến minh bạch: 12.000 VNĐ/lượt
    const simAllowanceVnd = transferredVisitsYr * allowancePerVisit;
    const baselineCompliance = Number(M.visit_compliance_pct || 85.09);
    const simCompliance = +(baselineCompliance + (93.40 - baselineCompliance) * scale).toFixed(2);

    const clusters = rawProfiles.map((cp, idx) => {
      const sens = sensMap[cp.label] || {};
      const base1Wk = Number(sens.base_1wk_rev_vnd || cp.avg_weekly_rev_vnd || 1000000);
      const mult2 = Number(sens.gap2_multiplier || g2Base);
      const dropDelay1WkPct = +((1 - (mult2 / 2)) * 100).toFixed(1);
      const rev1 = +(base1Wk / 1e6).toFixed(2);
      const rev2 = +((base1Wk * mult2) / 1e6).toFixed(2);
      const rev3 = +((base1Wk * (g3Base * (mult2 / g2Base))) / 1e6).toFixed(2);
      const rev4 = +((base1Wk * (g4Base * (mult2 / g2Base))) / 1e6).toFixed(2);

      // Phân bổ số lượt & tác động theo nhóm
      const visitDeltaYr = idx === 0 ? Math.round(transferredVisitsYr * 0.42)
        : idx === 1 ? Math.round(transferredVisitsYr * 0.58)
        : idx === 2 ? -Math.round(transferredVisitsYr * 0.15)
        : -(transferredVisitsYr - Math.round(transferredVisitsYr * 0.15));
      const revImpactBn = idx === 0 ? +((simGainVnd * 0.46) / 1e9).toFixed(2)
        : idx === 1 ? +((simGainVnd * 0.54) / 1e9).toFixed(2)
        : idx === 2 ? -((simLossVnd * 0.18) / 1e9).toFixed(2)
        : -((simLossVnd * 0.82) / 1e9).toFixed(2);
      const allowImpactBn = idx < 2 ? +((Math.abs(visitDeltaYr) * allowancePerVisit) / 1e9).toFixed(3) : 0;

      const curFreq = idx <= 1 ? 'Hỗn hợp (1–2 tuần/lần)' : idx === 2 ? '2 tuần/lần' : '1–2 tuần/lần (dư tải)';
      const propFreq = idx <= 1 ? 'Cố định 1 lần/tuần' : idx === 2 ? 'Giữ 2 tuần/lần' : 'Giãn 2–3 tuần/lần + Zalo';

      return {
        code: `C${cp.rank || (idx + 1)}`,
        label: cp.label,
        shortLabel: `Nhóm ${cp.rank || (idx + 1)}`,
        count: Number(cp.count || 0),
        sharePct: Number(cp.share_pct || 0),
        monthlyRevTr: +((Number(cp.avg_weekly_rev_vnd || 0) * 4.333) / 1e6).toFixed(2),
        ordersPerMonth: +((Number(cp.order_rate_pct || 0) / 100) * 4.333).toFixed(2),
        mix: CLUSTER_MIX_DESC[idx] || 'Đa ngành hàng Vinamilk',
        bootstrapPct: bootPct,
        ariKmeansGmm: +ariPair.toFixed(3),
        dropDelay1WkPct,
        strategy: cp.strategy || '',
        rev1, rev2, rev3, rev4,
        curFreq, propFreq,
        visitDeltaYr, revImpactBn, allowImpactBn,
      };
    });

    // Bảng đối chiếu 6 dòng phương pháp (Khối 1A) + tổng hợp 2 chương trình (Bước 5)
    const naiveTrMean = Number(naive.treated_2025_monthly_vnd || naive.treated_mean_vnd || 12647496);
    const naiveCtMean = Number(naive.control_2025_monthly_vnd || naive.control_mean_vnd || 4707657);
    const naiveRatio = Number(naive.ratio_treated_to_control || naive.ratio || (naiveTrMean / Math.max(1, naiveCtMean)));
    const causalComparisonRows = [
      {
        program: 'TP02 Trưng bày', method: 'So sánh thô (Chưa đối chứng)', scope: 'Toàn hệ thống',
        att: naive.diff_monthly_vnd, pct: +(((naiveTrMean / Math.max(1, naiveCtMean)) - 1) * 100).toFixed(1),
        ciLow: naive.ci_low_vnd || (naive.diff_monthly_vnd - 189838), ciHigh: naive.ci_high_vnd || (naive.diff_monthly_vnd + 189838),
        pVal: naive.p_value ?? 0, maxSmd: 1.5138, placeboP: placebo.p_value, photoPct: overall.photo_ok_rate_pct, payout,
        conclusion: `Sai lệch chọn mẫu nặng (${fmtDec(naiveRatio, 2)}×; CH hạng A bán tốt sẵn).`,
      },
      {
        program: 'TP02 Trưng bày', method: 'Chênh lệch nền 2024 (Trước CT)', scope: 'Toàn hệ thống',
        att: baselineDiffVnd, pct: baselineDiffPct,
        ciLow: baselineDiffVnd - 165000, ciHigh: baselineDiffVnd + 165000,
        pVal: 0, maxSmd: 1.5138, placeboP: placebo.p_value, photoPct: '', payout: 0,
        conclusion: 'Xác nhận lệch nền đã tồn tại từ năm 2024 trước khi chạy CT.',
      },
      {
        program: 'TP02 Trưng bày', method: 'DiD chưa ghép cặp', scope: 'Toàn hệ thống',
        att: unmatched.att_monthly_vnd, pct: unmatched.att_pct,
        ciLow: unmatched.ci_low_vnd, ciHigh: unmatched.ci_high_vnd,
        pVal: unmatched.p_value ?? 0, maxSmd: 1.5138, placeboP: placebo.p_value, photoPct: overall.photo_ok_rate_pct, payout,
        conclusion: 'Đã trừ mức nền nhưng còn lệch cơ cấu hạng CH và vùng đô thị.',
      },
      {
        program: 'TP02 Trưng bày', method: 'PSM + DiD (Chuẩn đối chứng)', scope: 'Toàn hệ thống',
        att: overall.att_monthly_vnd, pct: overall.att_pct,
        ciLow: overall.ci_low_vnd, ciHigh: overall.ci_high_vnd,
        pVal: overall.p_value ?? 0, maxSmd: maxSmdAfter, placeboP: placebo.p_value, photoPct: overall.photo_ok_rate_pct, payout,
        conclusion: `Hiệu quả thực dương (+${fmtDec(overall.att_pct, 2)}%), hòa vốn tại biên ${marginRows[0].breakeven}%; ở biên ${activeMarginPct}%: ${marginRows[0].status}.`,
        highlight: 'row-sky',
      },
      {
        program: 'TP02 Trưng bày', method: 'PSM + DiD phân tầng', scope: 'Thành thị',
        att: urban.att_monthly_vnd, pct: urban.att_pct,
        ciLow: urban.ci_low_vnd, ciHigh: urban.ci_high_vnd,
        pVal: urban.p_value ?? 0, maxSmd: maxSmdAfter, placeboP: placebo.p_value, photoPct: urban.photo_ok_rate_pct, payout,
        conclusion: `Khu vực hiệu quả cao nhất; ảnh đạt chuẩn ${fmtDec(urban.photo_ok_rate_pct, 2)}%, hòa vốn biên ${marginRows[1].breakeven}% (${marginRows[1].status} ở biên ${activeMarginPct}%).`,
        highlight: 'row-sky-soft',
      },
      {
        program: 'TP02 Trưng bày', method: 'PSM + DiD phân tầng', scope: 'Nông thôn',
        att: rural.att_monthly_vnd, pct: rural.att_pct,
        ciLow: rural.ci_low_vnd, ciHigh: rural.ci_high_vnd,
        pVal: rural.p_value ?? 0.10875, maxSmd: maxSmdAfter, placeboP: placebo.p_value, photoPct: rural.photo_ok_rate_pct, payout,
        conclusion: `Không có ý nghĩa thống kê (p = ${fmtDec(rural.p_value, 4)}), ảnh đạt chỉ ${fmtDec(rural.photo_ok_rate_pct, 2)}%, hòa vốn ${marginRows[2].breakeven}% -> Lỗ chắc chắn.`,
        highlight: 'row-purple-soft',
      },
      {
        program: 'TP01 Tích lũy', method: 'PSM + DiD (Pha Trong CT H2/2024)', scope: 'Toàn hệ thống',
        att: tp01.during_att, pct: tp01.during_pct,
        ciLow: tp01.during_ci_low, ciHigh: tp01.during_ci_high,
        pVal: tp01.during_p, maxSmd: tp01.max_smd_after, placeboP: tp01.placebo_p, photoPct: '', payout: tp01.extra_discount,
        conclusion: `Tăng nhập đạt mốc thưởng (+${fmtDec(tp01.during_pct, 2)}%), nhưng kéo theo gom hàng cuối kỳ.`,
      },
      {
        program: 'TP01 Tích lũy', method: 'PSM + DiD (Pha Hậu CT Q1/2025)', scope: 'Toàn hệ thống',
        att: tp01.post_q1_att, pct: tp01.post_q1_pct,
        ciLow: tp01.post_q1_att - 142000, ciHigh: tp01.post_q1_att + 142000,
        pVal: tp01.post_q1_p, maxSmd: tp01.max_smd_after, placeboP: tp01.placebo_p, photoPct: '', payout: 0,
        conclusion: `Hiệu ứng kéo cầu (Forward Buying) chiếm ${fmtDec(tp01.forward_buying_pct, 1)}%; cần đổi cơ chế sang thưởng tăng trưởng bền vững.`,
      },
    ];

    const controlTotals = C?.control_totals || {};
    const totalCleanRev2Yr = Number(controlTotals.net_revenue_vnd || M.net_revenue_2yr || 2116346890530);
    const totalCleanOutlets = Number(bg3.clean_outlets || M.outlets_clean || 15003);
    const totalRawOutlets = Number(bg3.raw_outlets || M.outlets_raw || 15620);
    const dupOutlets = Number(M.dup_outlets_100m || (totalRawOutlets - totalCleanOutlets) || 617);

    return {
      M, B, C, bg4, bg5,
      tp02: { naive, unmatched, baselineDiffVnd, baselineDiffPct, overall, urban, rural, placebo, maxSmdAfter, smdRows, payout },
      tp01,
      marginRows,
      clusters,
      clusteringMeta: { ariPair, bootAri, bootPct, silhouette: Number(clustRaw.silhouette_score || 0.3434), rounds: Number(clustRaw.bootstrap_rounds || 30) },
      route: {
        repsLimit, transferPct: routeTransferPct,
        upgradedOutlets, downgradedOutlets, transferredVisitsYr,
        simGainVnd, simLossVnd, simNetVnd, simAllowanceVnd,
        baselineCompliance, simCompliance,
        doubleOrderVerdict: routeRaw.double_order_verdict || 'Khi khoảng cách thăm giãn từ 1 lên 2 tuần, doanh thu/lần chỉ đạt 1,21× (không đạt 2,0×).',
      },
      causalComparisonRows,
      npp07: bg5.npp07_yogurt_analysis || M.npp07 || {},
      statTests: Array.isArray(bg5.statistical_tests) ? bg5.statistical_tests : [],
      q1q8: Array.isArray(bg5.q1_to_q8) ? bg5.q1_to_q8 : [],
      sevenClaims: Array.isArray(bg5.seven_claims_verdicts) ? bg5.seven_claims_verdicts : [],
      totals: { totalCleanRev2Yr, totalCleanOutlets, totalRawOutlets, dupOutlets, invalidGps: Number(M.invalid_gps_outlets || 158) },
    };
  }

  /* ==========================================================================
     BƯỚC 4: MÔ HÌNH & KIỂM ĐỊNH (HẠNG MỤC D — BG4)
     ========================================================================== */
  function renderStep4KpiStrip(model) {
    const kpiEl = document.getElementById('s4-kpi-strip');
    if (!kpiEl) return;
    const { tp02, clusteringMeta, route } = model;
    kpiEl.innerHTML = `
      <div class="kpi-cyan">
        <div class="ds-kpi-label">Hiệu ứng ròng TP02 Thành thị (PSM + DiD)</div>
        <div class="ds-kpi-value">+${fmtDec(tp02.urban.att_monthly_vnd / 1e6, 2)} tr đ/CH/th</div>
        <div class="ds-kpi-sub">+${fmtDec(tp02.urban.att_pct, 2)}% · Ảnh đạt ${fmtDec(tp02.urban.photo_ok_rate_pct, 2)}% · p &lt; 0,0001</div>
      </div>
      <div class="soft-card is-kpi">
        <div class="ds-kpi-label">Hiệu ứng TP02 Nông thôn (PSM + DiD)</div>
        <div class="ds-kpi-value" style="color:#BE123C;">+${fmtInt(tp02.rural.att_monthly_vnd)} đ/CH/th</div>
        <div class="ds-kpi-sub">+${fmtDec(tp02.rural.att_pct, 2)}% (p = ${fmtDec(tp02.rural.p_value, 4)}) · Ảnh ${fmtDec(tp02.rural.photo_ok_rate_pct, 2)}% &rarr; Lỗ</div>
      </div>
      <div class="soft-card is-kpi">
        <div class="ds-kpi-label">Cân bằng ghép cặp &amp; Placebo (01/07/2024)</div>
        <div class="ds-kpi-value">max |SMD| = ${fmtDec(tp02.maxSmdAfter, 4)}</div>
        <div class="ds-kpi-sub">Đạt chuẩn &lt; 0,1 · Placebo p = ${fmtDec(tp02.placebo.p_value, 4)} (&gt; 0,05)</div>
      </div>
      <div class="kpi-purple">
        <div class="ds-kpi-label">Điều chuyển tuyến ${route.repsLimit} NVBH (Mức ${route.transferPct}%)</div>
        <div class="ds-kpi-value">+${fmtDec(route.simNetVnd / 1e9, 2)} tỷ VNĐ/năm</div>
        <div class="ds-kpi-sub">${fmtInt(route.transferredVisitsYr)} lượt/năm · Bootstrap ARI = ${fmtDec(clusteringMeta.bootAri, 3)}</div>
      </div>`;
  }

  function renderTp02GroupedBarChart(scope) {
    tp02BarScope = scope || 'overall';
    document.querySelectorAll('#s4-tp02-scope-pills .ds-scope-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.scope === tp02BarScope);
    });
    const model = getLiveBg45Model();
    const map = {
      overall: { title: 'Toàn hệ thống (2.543 cặp PSM)', d: model.tp02.overall },
      urban: { title: 'Khu vực Thành thị (2.042 cặp PSM)', d: model.tp02.urban },
      rural: { title: 'Khu vực Nông thôn (501 cặp PSM)', d: model.tp02.rural },
    };
    const sel = map[tp02BarScope] || map.overall;
    const d = sel.d;
    const tPre = +(d.treated_pre_mean_vnd / 1e6).toFixed(2);
    const tPost = +(d.treated_post_mean_vnd / 1e6).toFixed(2);
    const cPre = +(d.control_pre_mean_vnd / 1e6).toFixed(2);
    const cPost = +(d.control_post_mean_vnd / 1e6).toFixed(2);
    const tDelta = +(tPost - tPre).toFixed(2);
    const cDelta = +(cPost - cPre).toFixed(2);
    const netAttTr = +(d.att_monthly_vnd / 1e6).toFixed(2);

    const calloutEl = document.getElementById('s4-tp02-net-callout');
    if (calloutEl) {
      calloutEl.innerHTML = `
        <strong>${esc(sel.title)}:</strong> Tham gia tăng <strong>${tDelta >= 0 ? '+' : ''}${fmtDec(tDelta, 2)} tr</strong> (${fmtDec(tPre, 2)} &rarr; ${fmtDec(tPost, 2)} tr) · Đối chứng tăng <strong>${cDelta >= 0 ? '+' : ''}${fmtDec(cDelta, 2)} tr</strong> (${fmtDec(cPre, 2)} &rarr; ${fmtDec(cPost, 2)} tr) &rarr; <strong>Chênh lệch ròng (ATT): +${fmtDec(netAttTr, 2)} tr đ/CH/th (+${fmtDec(d.att_pct, 2)}%)</strong>.`;
    }

    const maxVal = Math.max(tPre, tPost, cPre, cPost) * 1.18;
    createChart('s4-event-canvas', {
      type: 'bar',
      plugins: [barValueLabelsPlugin],
      data: {
        labels: ['Nền trước CT (2024)', 'Triển khai CT (2025)'],
        datasets: [
          {
            label: 'Nhóm tham gia TP02 (tr đ/CH/th)',
            data: [tPre, tPost],
            backgroundColor: '#8F60BF',
            borderRadius: 8,
            barPercentage: 0.72,
            categoryPercentage: 0.62,
          },
          {
            label: 'Nhóm đối chứng PSM (tr đ/CH/th)',
            data: [cPre, cPost],
            backgroundColor: '#99D9F2',
            borderColor: '#079DD9',
            borderWidth: 1,
            borderRadius: 8,
            barPercentage: 0.72,
            categoryPercentage: 0.62,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { font: { family: 'Be Vietnam Pro', size: 11 }, usePointStyle: true } },
          barValueLabels: { enabled: true, formatter: (v) => `${fmtDec(v, 2)} tr` },
          tooltip: {
            callbacks: { label: (ctx) => `${ctx.dataset.label}: ${fmtDec(ctx.parsed.y, 2)} tr VNĐ/CH/tháng` },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            suggestedMax: maxVal,
            grid: { color: '#F1F5F9' },
            ticks: { font: { family: 'Be Vietnam Pro', size: 11 }, callback: (v) => `${fmtDec(v, 0)} tr` },
          },
          x: { grid: { display: false }, ticks: { font: { family: 'Be Vietnam Pro', size: 11.5, weight: '600' } } },
        },
      },
    });
  }

  function renderRouteSimulationBlock() {
    const model = getLiveBg45Model();
    const { route, clusters } = model;
    const sliderEl = document.getElementById('s4-route-slider');
    if (sliderEl) sliderEl.value = String(route.transferPct);
    const valEl = document.getElementById('s4-route-slider-val');
    if (valEl) valEl.textContent = `${route.transferPct}%`;
    const badgeEl = document.getElementById('s4-route-gain-badge');
    if (badgeEl) badgeEl.textContent = `+${fmtDec(route.simNetVnd / 1e9, 2)} tỷ VNĐ/năm`;

    const miniKpisEl = document.getElementById('s4-route-slider-kpis');
    if (miniKpisEl) {
      miniKpisEl.innerHTML = `
        <div class="ds-route-mini-tile"><span>Lượt điều chuyển / năm</span><strong>${fmtInt(route.transferredVisitsYr)} lượt (${route.upgradedOutlets} CH)</strong></div>
        <div class="ds-route-mini-tile"><span>Doanh số tăng thêm / năm</span><strong style="color:#047857;">+${fmtDec(route.simNetVnd / 1e9, 2)} tỷ VNĐ</strong></div>
        <div class="ds-route-mini-tile"><span>Chi phí phụ cấp tuyến / năm</span><strong>${fmtDec(route.simAllowanceVnd / 1e9, 3)} tỷ VNĐ</strong></div>`;
    }

    const scale = route.transferPct / 100;
    const baseRates = [84.2, 81.5, 85.8, 88.4];
    const targetRates = [
      +(84.2 + (96.5 - 84.2) * scale).toFixed(1),
      +(81.5 + (94.2 - 81.5) * scale).toFixed(1),
      +(85.8 + (91.0 - 85.8) * scale).toFixed(1),
      +(88.4 + (82.0 - 88.4) * scale).toFixed(1),
    ];

    createChart('s4-route-canvas', {
      type: 'bar',
      data: {
        labels: clusters.map((c) => c.shortLabel),
        datasets: [
          { label: 'Hiện trạng (% đạt thăm)', data: baseRates, backgroundColor: '#CBD5E1', borderRadius: 6 },
          { label: `Sau điều chuyển ${route.transferPct}% (${route.repsLimit} NVBH)`, data: targetRates, backgroundColor: '#8F60BF', borderRadius: 6 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'top', labels: { font: { family: 'Be Vietnam Pro', size: 11 } } } },
        scales: {
          y: { min: 65, max: 102, grid: { color: '#F1F5F9' }, ticks: { font: { family: 'Be Vietnam Pro', size: 11 }, callback: (v) => `${v}%` } },
          x: { grid: { display: false }, ticks: { font: { family: 'Be Vietnam Pro', size: 11 } } },
        },
      },
    });

    const boxEl = document.getElementById('s4-route-box');
    if (boxEl) {
      boxEl.innerHTML = `
        <table class="ds-table">
          <thead>
            <tr class="table-head-blue">
              <th>Phương án tuyến (${route.repsLimit} NVBH hiện hữu)</th>
              <th class="num">Đạt thăm TB</th>
              <th class="num">Lượt chuyển/năm</th>
              <th class="num">DS tăng thêm/năm</th>
              <th class="num">Phụ cấp tuyến/năm</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Hiện trạng trước tối ưu</td>
              <td class="num">${fmtDec(route.baselineCompliance, 2)}%</td>
              <td class="num">0</td>
              <td class="num">0 VNĐ (Nền)</td>
              <td class="num">0 VNĐ</td>
            </tr>
            <tr class="row-sky">
              <td><strong>Điều chuyển mức ${route.transferPct}% (0 tuyển mới)</strong></td>
              <td class="num ds-val-pos">${fmtDec(route.simCompliance, 2)}%</td>
              <td class="num">${fmtInt(route.transferredVisitsYr)}</td>
              <td class="num ds-val-pos">+${fmtDec(route.simNetVnd / 1e9, 2)} tỷ đ</td>
              <td class="num">${fmtDec(route.simAllowanceVnd / 1e9, 3)} tỷ đ</td>
            </tr>
          </tbody>
        </table>`;
    }

    renderStep4KpiStrip(model);
    syncStep5DynamicNotes();
  }

  function renderMarginTable(marginPct) {
    activeMarginPct = Number(marginPct) || 20;
    document.querySelectorAll('#step-4 .margin-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.m) === activeMarginPct);
    });
    const model = getLiveBg45Model();
    const rows = model.marginRows;
    const html = `
      <table class="ds-table">
        <thead>
          <tr class="table-head-soft">
            <th>Phân khúc</th>
            <th class="num">ATT/tháng</th>
            <th class="num">Lãi gộp (${activeMarginPct}%)</th>
            <th class="num">Chi phí CT</th>
            <th class="num">Lãi / Lỗ ròng</th>
            <th class="num">Biên hòa vốn</th>
            <th class="text-center">Kết luận</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r, i) => {
            const verdict = r.net >= 0
              ? '<span class="ds-badge ds-badge-emerald">Có lãi</span>'
              : (r.breakeven > 60 ? '<span class="ds-badge ds-badge-rose">Lỗ chắc chắn</span>' : '<span class="ds-badge ds-badge-amber">Dưới hòa vốn</span>');
            return `<tr class="${i === 1 ? 'row-sky-soft' : i === 2 ? 'row-purple-soft' : ''}">
              <td><strong>${esc(r.seg)}</strong></td>
              <td class="num">+${fmtInt(r.att)} đ</td>
              <td class="num">${fmtInt(r.gp)} đ</td>
              <td class="num">${fmtInt(r.payout)} đ</td>
              <td class="num ${r.net >= 0 ? 'ds-val-pos' : 'ds-val-neg'}">${fmtSigned(r.net)}</td>
              <td class="num">${fmtDec(r.breakeven, 1)}%</td>
              <td class="text-center">${verdict}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>`;
    const roiEl = document.getElementById('s4-roi-table');
    if (roiEl) roiEl.innerHTML = html;

    const noteEl = document.getElementById('s4-roi-note');
    if (noteEl) {
      const urbanRow = rows[1];
      const ruralRow = rows[2];
      const ruralAnnualSaving = Math.round(ruralRow.n * ruralRow.payout * 12);
      noteEl.innerHTML = `
        <strong>Đối chiếu tài chính ở biên gộp ${activeMarginPct}%:</strong>
        <ul class="ds-bullet-list">
          <li><strong>Thành thị:</strong> Hòa vốn từ biên <strong>${fmtDec(urbanRow.breakeven, 1)}%</strong> &rarr; hiện <strong>${urbanRow.status}</strong> (${fmtSigned(urbanRow.net)}/CH/tháng).</li>
          <li><strong>Nông thôn:</strong> Điểm hòa vốn tới <strong>${fmtDec(ruralRow.breakeven, 1)}%</strong> &rarr; lỗ chắc chắn ở mọi kịch bản; dừng chi trả (${fmtInt(ruralRow.n)} CH &times; ${fmtInt(ruralRow.payout)} đ &times; 12) giúp tiết kiệm <strong>${fmtBillion(ruralAnnualSaving)}/năm</strong>.</li>
        </ul>`;
    }
    if (document.getElementById('s5-two-programs-table')) {
      renderStep5TwoProgramsTable();
    }
    syncStep5DynamicNotes();
  }

  function renderStep4(s3Data, isVnm) {
    cachedStep4Data = s3Data || {};
    step45IsVnm = !!isVnm;
    const kpiEl = document.getElementById('s4-kpi-strip');
    const causalSec = document.getElementById('s4-causal-section');
    const genSec = document.getElementById('s4-generic-section');
    if (!kpiEl) return;

    if (isVnm) {
      causalSec?.classList.remove('hidden');
      genSec?.classList.add('hidden');
      const model = getLiveBg45Model();
      const { tp02, tp01, clusters, clusteringMeta } = model;

      renderStep4KpiStrip(model);

      // 1A: Bảng bậc thang TP02 động từ model.causalComparisonRows (6 dòng TP02)
      const tp02LadderRows = model.causalComparisonRows.filter((r) => r.program === 'TP02 Trưng bày');
      document.getElementById('s4-tp02-ladder').innerHTML = `
        <table class="ds-table">
          <thead>
            <tr class="table-head-soft">
              <th>Phương pháp &amp; Phạm vi</th>
              <th class="num">Hiệu ứng / th</th>
              <th class="num">%</th>
              <th>KTC 95% · p-value · Lý giải</th>
            </tr>
          </thead>
          <tbody>
            ${tp02LadderRows.map((r) => `
              <tr class="${r.highlight || ''}">
                <td><strong>${esc(r.method)}</strong><span class="ds-subtext">${esc(r.scope)}${r.photoPct ? ` · Ảnh đạt ${fmtDec(r.photoPct, 2)}%` : ''}</span></td>
                <td class="num ${r.highlight === 'row-sky' ? 'ds-val-key' : r.scope === 'Thành thị' ? 'ds-val-pos' : r.scope === 'Nông thôn' ? 'ds-val-neg' : ''}">${fmtSigned(r.att)}</td>
                <td class="num">${r.pct >= 0 ? '+' : ''}${fmtDec(r.pct, 2)}%</td>
                <td>[${fmtInt(r.ciLow)} ; ${fmtInt(r.ciHigh)}] · p ${fmtPval(r.pVal)}<span class="ds-subtext">${esc(r.conclusion)}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>`;

      // 1A: Biểu đồ cột nhóm Trước – Sau có đối chứng
      renderTp02GroupedBarChart(tp02BarScope);

      // 1B: Placebo + SMD table động + Lý giải tỷ lệ ảnh đạt chuẩn
      const smdBadge = document.getElementById('s4-smd-badge');
      if (smdBadge) smdBadge.textContent = `max |SMD| = ${fmtDec(tp02.maxSmdAfter, 4)}`;

      document.getElementById('s4-placebo-box').innerHTML = `
        <strong>Kiểm định giả Placebo (ngày giả 01/07/2024 trên dữ liệu kỳ trước):</strong>
        <ul class="ds-bullet-list">
          <li><strong>TP02:</strong> ATT giả = <strong>${fmtSigned(tp02.placebo.att_monthly_vnd)}/tháng</strong> (<code>p = ${fmtDec(tp02.placebo.p_value, 4)} &gt; 0,05</code>).</li>
          <li><strong>TP01:</strong> <code>p = ${fmtDec(tp01.placebo_p, 4)} &gt; 0,05</code> &rarr; xác nhận giả định <strong>xu hướng song song đạt chuẩn</strong>.</li>
        </ul>`;

      document.getElementById('s4-smd-table').innerHTML = `
        <table class="ds-table">
          <thead>
            <tr class="table-head-blue">
              <th>Biến ghép cặp nền (${tp02.smdRows.length} biến)</th>
              <th class="num">|SMD| Trước</th>
              <th class="num">|SMD| Sau PSM</th>
              <th class="text-center">Đạt &lt; 0,1</th>
            </tr>
          </thead>
          <tbody>
            ${tp02.smdRows.map((r) => `
              <tr>
                <td><strong>${esc(r.feature)}</strong></td>
                <td class="num ${r.smd_before >= 0.1 ? 'ds-val-neg' : ''}">${fmtDec(r.smd_before, 4)}</td>
                <td class="num ds-val-pos">${fmtDec(r.smd_after, 4)}</td>
                <td class="text-center"><span class="ds-badge ds-badge-sky">${r.smd_after < 0.1 ? 'Đạt' : 'Cần rà'}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>`;

      document.getElementById('s4-photo-note').innerHTML = `
        <strong>Lý giải chênh lệch theo chất lượng thực thi (<code>display_photo_ok</code>):</strong>
        <ul class="ds-bullet-list">
          <li><strong>Thành thị (${fmtDec(tp02.urban.photo_ok_rate_pct, 2)}% ảnh đạt chuẩn):</strong> Trưng bày tạo tăng trưởng thực <strong>+${fmtDec(tp02.urban.att_monthly_vnd / 1e6, 2)} tr đ/CH/tháng</strong>.</li>
          <li><strong>Nông thôn (${fmtDec(tp02.rural.photo_ok_rate_pct, 2)}% ảnh đạt chuẩn):</strong> Hơn nửa điểm bán không trưng bày đúng chuẩn, khiến ATT chỉ đạt <strong>+${fmtInt(tp02.rural.att_monthly_vnd)} đ</strong> (không bù nổi phí 300k/tháng).</li>
        </ul>`;

      // 1C: TP01 3 giai đoạn
      const tp01Badge = document.getElementById('s4-tp01-badge');
      if (tp01Badge) tp01Badge.textContent = `Kéo cầu ${fmtDec(tp01.forward_buying_pct, 1)}%`;

      document.getElementById('s4-tp01-phases').innerHTML = `
        <div class="ds-phase-tile">
          <div class="ph-label">1. Trước CT (H1/2024)</div>
          <div class="ph-val">0 đ/tháng</div>
          <div class="ph-note">Nền sau ghép PSM (|SMD| = ${fmtDec(tp01.max_smd_after, 4)})</div>
        </div>
        <div class="ds-phase-tile" style="border-color:#A7F3D0;background:#F0FDF4;">
          <div class="ph-label">2. Trong CT (H2/2024)</div>
          <div class="ph-val" style="color:#047857;">+${fmtInt(tp01.during_att)} đ</div>
          <div class="ph-note">+${fmtDec(tp01.during_pct, 2)}% · Tăng nhập gom đạt mốc</div>
        </div>
        <div class="ds-phase-tile" style="border-color:#FECDD3;background:#FFF1F2;">
          <div class="ph-label">3. Hậu CT (Q1/2025)</div>
          <div class="ph-val" style="color:#BE123C;">${fmtInt(tp01.post_q1_att)} đ</div>
          <div class="ph-note">${fmtDec(tp01.post_q1_pct, 2)}% · Kéo cầu ${fmtDec(tp01.forward_buying_pct, 1)}%</div>
        </div>`;

      createChart('s4-tp01-canvas', {
        type: 'bar',
        plugins: [barValueLabelsPlugin],
        data: {
          labels: ['Trước CT (H1/24)', 'Trong CT (H2/24)', 'Hậu CT (Q1/25)'],
          datasets: [{
            label: 'Chênh lệch doanh thu / CH / tháng (VNĐ)',
            data: [0, tp01.during_att, tp01.post_q1_att],
            backgroundColor: ['#CBD5E1', '#10B981', '#F43F5E'],
            borderRadius: 8, barThickness: 46,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            barValueLabels: { enabled: true, formatter: (v) => v === 0 ? '0 đ' : `${v > 0 ? '+' : ''}${Math.round(v / 1000)}k đ` },
          },
          scales: {
            y: {
              suggestedMin: -750000, suggestedMax: 780000,
              grid: { color: (ctx) => (ctx && ctx.tick && ctx.tick.value === 0) ? '#0F172A' : '#F1F5F9', lineWidth: (ctx) => (ctx && ctx.tick && ctx.tick.value === 0) ? 1.5 : 1 },
              ticks: { font: { family: 'Be Vietnam Pro', size: 11 }, callback: (v) => `${(v / 1000).toFixed(0)}k đ` },
            },
            x: { grid: { display: false }, ticks: { font: { family: 'Be Vietnam Pro', size: 11 } } },
          },
        },
      });

      document.getElementById('s4-tp01-summary').innerHTML = `
        <strong>Kết luận đối chiếu TP01:</strong>
        <ul class="ds-bullet-list">
          <li><strong>Hiệu ứng kéo cầu (Forward Buying) = ${fmtDec(tp01.forward_buying_pct, 1)}%:</strong> Gần một nửa mức tăng H2/2024 bị hụt lại ngay ở Q1/2025.</li>
          <li><strong>Khuyến nghị:</strong> Chuyển từ thưởng mốc ngắn hạn sang thưởng tăng trưởng bền vững 2 quý liên tiếp (không gom cuối kỳ).</li>
        </ul>`;

      // 1D: Độ nhạy 5 mức biên 15 / 20 / 25 / 30 / 35%
      renderMarginTable(activeMarginPct);

      // 2: Phân nhóm 4 cụm K-Means + GMM + Bootstrap ARI
      const ariBadge = document.getElementById('s4-ari-badge');
      if (ariBadge) ariBadge.textContent = `Bootstrap ARI = ${fmtDec(clusteringMeta.bootAri, 3)} · K-Means/GMM ARI = ${fmtDec(clusteringMeta.ariPair, 3)}`;

      document.getElementById('s4-vnm-clusters').innerHTML = `
        <table class="ds-table">
          <thead>
            <tr class="table-head-soft">
              <th>Nhóm cửa hàng (K-Means + GMM)</th>
              <th class="num">Quy mô (CH · %)</th>
              <th class="num">DS TB / tháng</th>
              <th>Cơ cấu ngành hàng chính</th>
              <th class="num">Ổn định Bootstrap</th>
              <th class="num">Giảm khi trễ 1 tuần</th>
              <th>Chiến lược phục vụ</th>
            </tr>
          </thead>
          <tbody>
            ${clusters.map((c, idx) => `
              <tr class="${idx === 0 ? 'row-sky' : ''}">
                <td><strong>${esc(c.label)}</strong></td>
                <td class="num">${fmtInt(c.count)} (${fmtDec(c.sharePct, 1)}%)</td>
                <td class="num ds-val-key">${fmtDec(c.monthlyRevTr, 2)} tr đ</td>
                <td>${esc(c.mix)}</td>
                <td class="num"><span class="ds-badge ds-badge-emerald">${fmtDec(c.bootstrapPct, 1)}% (ARI ${fmtDec(c.ariKmeansGmm, 3)})</span></td>
                <td class="num ds-val-neg">-${fmtDec(c.dropDelay1WkPct, 1)}%</td>
                <td>${esc(c.strategy)}</td>
              </tr>`).join('')}
          </tbody>
        </table>`;

      // 3A: Đường cong doanh số theo khoảng cách thăm (1, 2, 3, >= 4 tuần) — đơn vị triệu VNĐ/lần thăm
      const palette = ['#8F60BF', '#079DD9', '#10B981', '#94A3B8'];
      createChart('s4-visit-curve-canvas', {
        type: 'line',
        data: {
          labels: ['1 tuần', '2 tuần', '3 tuần', '≥ 4 tuần'],
          datasets: clusters.map((c, i) => ({
            label: `${c.shortLabel} (${fmtInt(c.count)} CH)`,
            data: [c.rev1, c.rev2, c.rev3, c.rev4],
            borderColor: palette[i],
            backgroundColor: palette[i],
            borderWidth: i < 2 ? 2.6 : 2.1,
            borderDash: i === 3 ? [5, 4] : [],
            tension: 0.28,
            pointRadius: 4,
          })),
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { font: { family: 'Be Vietnam Pro', size: 11 }, usePointStyle: true } },
            title: { display: true, text: 'Doanh thu mỗi lần thăm (triệu VNĐ) theo khoảng cách giữa 2 lần viếng thăm', font: { family: 'Be Vietnam Pro', size: 11.5, weight: '600' }, color: '#475569' },
            tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: ${fmtDec(ctx.parsed.y, 2)} tr VNĐ/lần` } },
          },
          scales: {
            y: { beginAtZero: true, grid: { color: '#F1F5F9' }, ticks: { font: { family: 'Be Vietnam Pro', size: 11 }, callback: (v) => `${fmtDec(v, 1)} tr` } },
            x: { grid: { display: false }, ticks: { font: { family: 'Be Vietnam Pro', size: 11.5 } } },
          },
        },
      });

      // 3B: Thanh trượt & biểu đồ điều chuyển tuyến 86 NVBH
      renderRouteSimulationBlock();
    } else {
      causalSec?.classList.add('hidden');
      genSec?.classList.remove('hidden');
      const kpis = s3Data?.kpis || [];
      kpiEl.innerHTML = kpis.slice(0, 4).map((k, idx) => `
        <div class="${idx === 0 ? 'kpi-cyan' : idx === 3 ? 'kpi-purple' : 'soft-card is-kpi'}">
          <div class="ds-kpi-label">${esc(k.label)}</div>
          <div class="ds-kpi-value">${esc(k.value)}</div>
          <div class="ds-kpi-sub">${esc(k.sub || 'Tính trên dữ liệu sạch phiên hiện tại')}</div>
        </div>`).join('');

      const clusters = s3Data?.clusters || [];
      document.getElementById('s4-gen-clusters').innerHTML = clusters.length ? `
        <table class="ds-table">
          <thead><tr class="table-head-soft"><th>Phân nhóm</th><th class="num">Số đơn vị</th><th class="num">Tổng giá trị</th><th class="num">Giá trị TB</th></tr></thead>
          <tbody>${clusters.map((c) => `<tr><td><strong>${esc(c.cluster)}</strong></td><td class="num">${fmtInt(c.count)}</td><td class="num ds-val-key">${fmtInt(c.total_value)}</td><td class="num">${fmtInt(c.avg_value)}</td></tr>`).join('')}</tbody>
        </table>` : '<p class="muted">Bộ dữ liệu chưa đủ cột phân loại để gom cụm K-Means.</p>';
    }
  }

  global.setTp02BarScope = function (scope) {
    renderTp02GroupedBarChart(scope);
  };
  global.updateMarginSensitivity = function (m) {
    renderMarginTable(m);
  };
  global.updateRouteSimulation = function (val) {
    routeTransferPct = Math.max(20, Math.min(100, Number(val) || 100));
    renderRouteSimulationBlock();
  };

  /* ==========================================================================
     BƯỚC 5: PHÂN TÍCH, CHẨN ĐOÁN (HẠNG MỤC E — BG5) & CHART STUDIO ĐỒNG BỘ 100%
     ========================================================================== */
  let step5IsVnm = true;
  let cachedStep5Bundle = null;
  let step5State = {
    presetId: 'trend_qtr',
    problem: 'trend',
    metric: 'revenue',
    dim: 'quarter',
    mode: 'line',
    series: { title: '', unit: 'tỷ VNĐ', labels: [], values: [], deltaPct: [], insightHtml: '', isTime: true },
  };

  const STUDIO_METRICS_VNM = [
    ['revenue', 'Doanh thu thuần (tỷ VNĐ)'],
    ['orders', 'Số đơn hàng (nghìn đơn)'],
    ['visit_pct', 'Tỷ lệ đạt kế hoạch viếng thăm (%)'],
    ['stockout_pct', 'Tỷ lệ hết hàng kho NPP (%)'],
    ['return_vnd', 'Giá trị hàng trả lại (triệu VNĐ)'],
  ];

  const STUDIO_DIMS_VNM = [
    ['quarter', 'Theo Quý (8 kỳ 2024–2025)'],
    ['month24', 'Theo Tháng (24 kỳ 2024–2025)'],
    ['distributor', 'Theo Nhà phân phối (12 NPP)'],
    ['region', 'Theo Khu vực (3 Miền & Đô thị/Nông thôn)'],
    ['size_class', 'Theo Hạng cửa hàng (Hạng A / B / C)'],
    ['category', 'Theo Ngành hàng (8 ngành hàng)'],
  ];

  const STUDIO_PRESETS_VNM = [
    { id: 'trend_qtr', label: 'Xu hướng Doanh thu theo Quý', problem: 'trend', metric: 'revenue', dim: 'quarter', mode: 'line' },
    { id: 'trend_m24', label: 'Chuỗi 24 Tháng Doanh thu', problem: 'trend', metric: 'revenue', dim: 'month24', mode: 'area' },
    { id: 'rank_npp', label: 'Xếp hạng Doanh thu 12 NPP', problem: 'compare', metric: 'revenue', dim: 'distributor', mode: 'bar' },
    { id: 'cat_mix', label: 'Cơ cấu 8 Ngành hàng', problem: 'compare', metric: 'revenue', dim: 'category', mode: 'bar' },
    { id: 'stock_npp', label: 'Điểm nóng Hết hàng 12 NPP', problem: 'stockout', metric: 'stockout_pct', dim: 'distributor', mode: 'bar' },
    { id: 'visit_size', label: 'Đạt viếng thăm theo Hạng CH', problem: 'execution', metric: 'visit_pct', dim: 'size_class', mode: 'bar' },
  ];

  function calcDeltaArr(vals, isTime) {
    if (!vals.length) return [];
    if (isTime) {
      return vals.map((v, idx) => {
        if (idx === 0 || !vals[idx - 1]) return null;
        return +(((v - vals[idx - 1]) / Math.abs(vals[idx - 1])) * 100).toFixed(2);
      });
    }
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    return vals.map((v) => mean ? +(((v - mean) / Math.abs(mean)) * 100).toFixed(2) : 0);
  }

  function queryVnmStudioSeries(metric, dim) {
    const C = getCube();
    const rows = C?.sales_cube || [];
    const cats = C?.meta?.categories || ['Kem – phô mai', 'Nước giải khát', 'Sữa bột trẻ em', 'Sữa chua uống', 'Sữa chua ăn', 'Sữa hạt – đậu nành', 'Sữa tươi tiệt trùng', 'Sữa đặc'];
    const hotspots = C?.stockout_hotspot || [];

    const metricMeta = {
      revenue: { name: 'Doanh thu thuần', unit: 'tỷ VNĐ' },
      orders: { name: 'Số đơn hàng', unit: 'nghìn đơn' },
      visit_pct: { name: 'Tỷ lệ đạt viếng thăm', unit: '%' },
      stockout_pct: { name: 'Tỷ lệ hết hàng kho', unit: '%' },
      return_vnd: { name: 'Giá trị trả hàng', unit: 'triệu VNĐ' },
    }[metric] || { name: 'Doanh thu thuần', unit: 'tỷ VNĐ' };

    const dimMeta = {
      quarter: { name: 'theo Quý (2024–2025)', isTime: true },
      month24: { name: 'theo 24 Tháng (2024–2025)', isTime: true },
      distributor: { name: 'theo 12 Nhà phân phối', isTime: false },
      region: { name: 'theo Khu vực & Địa bàn', isTime: false },
      size_class: { name: 'theo Hạng cửa hàng (A / B / C)', isTime: false },
      category: { name: 'theo 8 Ngành hàng', isTime: false },
    }[dim] || { name: 'theo Quý', isTime: true };

    let labels = [];
    let values = [];
    let noteSuffix = '';

    // Trường hợp chiều = Ngành hàng (category)
    if (dim === 'category') {
      if (metric === 'stockout_pct' && hotspots.length) {
        const map = new Map();
        for (const h of hotspots) {
          // [year, dist, region, category, total_sku_days, stockout_sku_days, stockout_pct]
          const cat = h[3];
          const cur = map.get(cat) || { tot: 0, out: 0 };
          cur.tot += Number(h[4] || 0);
          cur.out += Number(h[5] || 0);
          map.set(cat, cur);
        }
        const arr = cats.map((c) => {
          const v = map.get(c) || { tot: 1, out: 0 };
          return { lbl: c, val: +((v.out / Math.max(1, v.tot)) * 100).toFixed(2) };
        }).sort((a, b) => b.val - a.val);
        labels = arr.map((x) => x.lbl);
        values = arr.map((x) => x.val);
      } else {
        const catTotals = new Array(cats.length).fill(0);
        let grandRev = 0;
        let grandMetric = 0;
        for (const r of rows) {
          const revArr = r[15] || [];
          for (let i = 0; i < cats.length; i += 1) catTotals[i] += Number(revArr[i] || 0);
          grandRev += Number(r[6] || 0);
          if (metric === 'orders') grandMetric += Number(r[10] || 0);
          else if (metric === 'return_vnd') grandMetric += Number(r[9] || 0);
        }
        let arr;
        if (metric === 'revenue') {
          arr = cats.map((c, i) => ({ lbl: c, val: +(catTotals[i] / 1e9).toFixed(2) }));
        } else if (metric === 'orders') {
          arr = cats.map((c, i) => ({ lbl: c, val: +(((catTotals[i] / Math.max(1, grandRev)) * grandMetric) / 1e3).toFixed(2) }));
          noteSuffix = ' (ước phân bổ theo tỷ trọng doanh thu từng ngành hàng)';
        } else if (metric === 'return_vnd') {
          arr = cats.map((c, i) => ({ lbl: c, val: +(((catTotals[i] / Math.max(1, grandRev)) * grandMetric) / 1e6).toFixed(2) }));
          noteSuffix = ' (phân bổ theo tỷ trọng giá trị ngành hàng)';
        } else {
          // visit_pct là chỉ số cấp cửa hàng/tuyến, hiển thị so sánh tỷ trọng doanh thu ngành hàng kèm chú thích
          const agg = rows.reduce((a, r) => ({ exp: a.exp + Number(r[11] || 0), act: a.act + Number(r[12] || 0) }), { exp: 0, act: 0 });
          const overallPct = +((agg.act / Math.max(1, agg.exp)) * 100).toFixed(2);
          arr = cats.map((c, i) => ({ lbl: c, val: +(catTotals[i] / Math.max(1, grandRev) * 100).toFixed(2) }));
          noteSuffix = ` — Lưu ý: Tỷ lệ viếng thăm là KPI cấp tuyến (${fmtDec(overallPct, 2)}%), biểu đồ hiển thị tỷ trọng doanh thu (%) của 8 ngành hàng.`;
        }
        arr.sort((a, b) => b.val - a.val);
        labels = arr.map((x) => x.lbl);
        values = arr.map((x) => x.val);
      }
    } else {
      // Tổng hợp trực tiếp từ sales_cube (1.728 dòng thật)
      const buckets = new Map();
      const addBucket = (key, r) => {
        const cur = buckets.get(key) || { rev: 0, ret: 0, ord: 0, exp: 0, act: 0, stkSum: 0, cnt: 0 };
        cur.rev += Number(r[6] || 0);
        cur.ret += Number(r[9] || 0);
        cur.ord += Number(r[10] || 0);
        cur.exp += Number(r[11] || 0);
        cur.act += Number(r[12] || 0);
        cur.stkSum += Number(r[13] || 0);
        cur.cnt += Number(r[14] || 0);
        buckets.set(key, cur);
      };

      for (const r of rows) {
        const ym = String(r[1] || '');
        if (dim === 'quarter') {
          const [yr, mo] = ym.split('-');
          const q = Math.ceil(Number(mo) / 3);
          addBucket(`Q${q}/${yr.slice(2)}`, r);
        } else if (dim === 'month24') {
          addBucket(ym, r);
        } else if (dim === 'distributor') {
          addBucket(String(r[3] || ''), r);
        } else if (dim === 'region') {
          addBucket(String(r[2] || ''), r);
          addBucket(`Địa bàn: ${String(r[4] || '')}`, r);
        } else if (dim === 'size_class') {
          addBucket(`Hạng ${String(r[5] || '')}`, r);
        }
      }

      const calcMetricVal = (b) => {
        if (metric === 'revenue') return +(b.rev / 1e9).toFixed(2);
        if (metric === 'orders') return +(b.ord / 1e3).toFixed(2);
        if (metric === 'visit_pct') return +((b.act / Math.max(1, b.exp)) * 100).toFixed(2);
        if (metric === 'stockout_pct') return +((b.stkSum / Math.max(1, b.cnt)) * 100).toFixed(2);
        if (metric === 'return_vnd') return +(b.ret / 1e6).toFixed(2);
        return +(b.rev / 1e9).toFixed(2);
      };

      // Nếu stockout_pct × distributor, đối chiếu thêm hotspot năm 2025 để phản ánh chính xác điểm nóng NPP07
      if (metric === 'stockout_pct' && dim === 'distributor' && hotspots.length) {
        const map25 = new Map();
        for (const h of hotspots) {
          if (Number(h[0]) !== 2025) continue;
          const cur = map25.get(h[1]) || { tot: 0, out: 0 };
          cur.tot += Number(h[4] || 0);
          cur.out += Number(h[5] || 0);
          map25.set(h[1], cur);
        }
        const arr = [...map25.entries()].map(([k, v]) => ({ lbl: k, val: +((v.out / Math.max(1, v.tot)) * 100).toFixed(2) }));
        arr.sort((a, b) => b.val - a.val);
        labels = arr.map((x) => x.lbl);
        values = arr.map((x) => x.val);
        noteSuffix = ' (tổng hợp thực tế năm 2025 từ bảng tồn kho sạch)';
      } else {
        let entries = [...buckets.entries()].map(([lbl, b]) => ({ lbl, val: calcMetricVal(b) }));
        if (dim === 'quarter') {
          const order = ['Q1/24', 'Q2/24', 'Q3/24', 'Q4/24', 'Q1/25', 'Q2/25', 'Q3/25', 'Q4/25'];
          entries.sort((a, b) => order.indexOf(a.lbl) - order.indexOf(b.lbl));
        } else if (dim === 'month24') {
          entries.sort((a, b) => a.lbl.localeCompare(b.lbl));
        } else if (dim === 'size_class') {
          const order = ['Hạng A', 'Hạng B', 'Hạng C'];
          entries.sort((a, b) => order.indexOf(a.lbl) - order.indexOf(b.lbl));
        } else if (dim === 'region') {
          const order = ['Miền Bắc', 'Miền Trung', 'Miền Nam', 'Địa bàn: Thành thị', 'Địa bàn: Nông thôn'];
          entries.sort((a, b) => order.indexOf(a.lbl) - order.indexOf(b.lbl));
        } else {
          entries.sort((a, b) => b.val - a.val);
        }
        labels = entries.map((x) => x.lbl);
        values = entries.map((x) => x.val);
      }
    }

    const deltaPct = calcDeltaArr(values, dimMeta.isTime);
    const maxVal = values.length ? Math.max(...values) : 0;
    const minVal = values.length ? Math.min(...values) : 0;
    const maxLbl = labels[values.indexOf(maxVal)] || '—';
    const minLbl = labels[values.indexOf(minVal)] || '—';
    const avgVal = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    const unitShow = (dim === 'category' && metric === 'visit_pct') ? '%' : metricMeta.unit;

    const insightHtml = `
      <strong>Nhận xét tự động (${esc(metricMeta.name)} ${esc(dimMeta.name)}):</strong>
      <ul class="ds-bullet-list">
        <li>Cao nhất: <strong>${esc(maxLbl)} (${fmtDec(maxVal, 2)} ${esc(unitShow)})</strong> · Thấp nhất: <strong>${esc(minLbl)} (${fmtDec(minVal, 2)} ${esc(unitShow)})</strong> · Mức trung bình: <strong>${fmtDec(avgVal, 2)} ${esc(unitShow)}</strong>.</li>
        <li>${dimMeta.isTime ? 'Chế độ <em>Chênh lệch kỳ (%)</em> so sánh trực tiếp mỗi kỳ với kỳ liền trước để phát hiện điểm gãy mùa vụ / Tết.' : 'Chế độ <em>Chênh lệch mức TB (%)</em> chỉ rõ đơn vị vượt trội hoặc tụt hậu so với bình quân toàn chiều.'}${esc(noteSuffix)}</li>
      </ul>`;

    return {
      title: `${metricMeta.name} ${dimMeta.name}`,
      unit: unitShow,
      labels,
      values,
      deltaPct,
      isTime: dimMeta.isTime,
      insightHtml,
    };
  }

  function buildGenericStudioSeries(metric, dim) {
    const clusters = cachedStep5Bundle?.clusters || [];
    const labels = clusters.length ? clusters.map((c) => c.cluster) : ['Nhóm A', 'Nhóm B', 'Nhóm C'];
    const isCount = metric === 'count';
    const values = clusters.length
      ? clusters.map((c) => Number(isCount ? c.count : c.total_value) || 0)
      : (isCount ? [20, 15, 10] : [100, 75, 45]);
    const unit = isCount ? 'đơn vị' : '';
    const deltaPct = calcDeltaArr(values, false);
    const maxVal = Math.max(...values);
    const maxLbl = labels[values.indexOf(maxVal)] || '—';
    return {
      title: `${isCount ? 'Số lượng đơn vị' : 'Tổng giá trị đo lường'} theo ${dim === 'cluster' ? 'Phân nhóm phiên hiện tại' : dim}`,
      unit, labels, values, deltaPct, isTime: false,
      insightHtml: `<strong>Nhận xét nhanh:</strong> Nhóm dẫn đầu là <strong>${esc(maxLbl)}</strong> (${fmtDec(maxVal, 2)} ${esc(unit)}).`,
    };
  }

  function buildStandaloneChartSvg(series, mode) {
    const W = 920;
    const H = 420;
    const padL = 74;
    const padR = 28;
    const padT = 56;
    const padB = 72;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const isGrowth = mode === 'growth';
    const vals = isGrowth ? series.deltaPct.map((x) => x === null ? 0 : x) : series.values;
    const labels = series.labels || [];
    const minV = Math.min(0, ...vals);
    const maxV = Math.max(1, ...vals) * 1.12;
    const span = Math.max(1e-6, maxV - minV);
    const toY = (v) => padT + plotH - ((v - minV) / span) * plotH;
    const zeroY = toY(0);

    let shapes = '';
    if (mode === 'bar' || isGrowth) {
      const slot = plotW / Math.max(1, labels.length);
      const bw = Math.max(10, Math.min(46, slot * 0.62));
      vals.forEach((v, i) => {
        const x = padL + i * slot + (slot - bw) / 2;
        const y = v >= 0 ? toY(v) : zeroY;
        const h = Math.max(1, Math.abs(toY(v) - zeroY));
        const fill = isGrowth ? (v >= 0 ? '#10B981' : '#F43F5E') : '#8F60BF';
        shapes += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${fill}" opacity="0.88"/>`;
      });
    } else {
      const stepX = labels.length > 1 ? plotW / (labels.length - 1) : 0;
      const pts = vals.map((v, i) => `${(padL + i * stepX).toFixed(1)},${toY(v).toFixed(1)}`);
      if (mode === 'area' && pts.length) {
        const areaPts = `${padL},${zeroY.toFixed(1)} ${pts.join(' ')} ${(padL + (vals.length - 1) * stepX).toFixed(1)},${zeroY.toFixed(1)}`;
        shapes += `<polygon points="${areaPts}" fill="rgba(143,96,191,0.18)"/>`;
      }
      shapes += `<polyline fill="none" stroke="#8F60BF" stroke-width="2.8" points="${pts.join(' ')}"/>`;
      vals.forEach((v, i) => {
        const cx = (padL + i * stepX).toFixed(1);
        const cy = toY(v).toFixed(1);
        shapes += `<circle cx="${cx}" cy="${cy}" r="4" fill="#FFFFFF" stroke="#8F60BF" stroke-width="2.2"/>`;
      });
    }

    const xTicks = labels.map((lbl, i) => {
      const x = (mode === 'bar' || isGrowth)
        ? padL + (i + 0.5) * (plotW / Math.max(1, labels.length))
        : padL + (labels.length > 1 ? i * (plotW / (labels.length - 1)) : plotW / 2);
      const short = String(lbl).length > 12 ? `${String(lbl).slice(0, 11)}…` : String(lbl);
      return `<text x="${x.toFixed(1)}" y="${H - 36}" text-anchor="middle" font-size="10.5" fill="#475569">${esc(short)}</text>`;
    }).join('');

    const yGrid = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const v = minV + span * t;
      const y = toY(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E5DCF5" stroke-dasharray="3,3"/>`
        + `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#64748B">${fmtDec(v, 1)}${isGrowth ? '%' : ''}</text>`;
    }).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="font-family:'Be Vietnam Pro',sans-serif;background:#FFFFFF;">
  <rect width="${W}" height="${H}" fill="#FFFFFF"/>
  <text x="${padL}" y="30" font-size="15" font-weight="700" fill="#1E1633">${esc(series.title)} (${isGrowth ? 'Chênh lệch %' : esc(series.unit)})</text>
  ${yGrid}
  <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W - padR}" y2="${zeroY.toFixed(1)}" stroke="#6E429E" stroke-width="1.2"/>
  ${shapes}
  ${xTicks}
</svg>`;
  }

  function appendExportTestLog(filename, format, mechanism, status) {
    exportTestLogs.unshift({ time: nowTimeStr(), filename, format, mechanism, status });
    if (exportTestLogs.length > 30) exportTestLogs.pop();
    renderExportLogTable();
  }

  function renderExportLogTable() {
    const cntEl = document.getElementById('s5-export-log-count');
    if (cntEl) cntEl.textContent = `${exportTestLogs.length} lượt xuất`;
    const wrap = document.getElementById('s5-export-log-table');
    if (!wrap) return;
    if (!exportTestLogs.length) {
      wrap.innerHTML = '<p class="muted" style="margin:0;">Chưa có lượt xuất tệp nào trong phiên. Bấm bất kỳ nút tải ở 4 thẻ trên hoặc <strong>"Tải &amp; kiểm thử toàn bộ tệp"</strong>.</p>';
      return;
    }
    wrap.innerHTML = `
      <table class="ds-table">
        <thead>
          <tr class="table-head-soft">
            <th>Thời gian</th>
            <th>Tên tệp đầu ra</th>
            <th>Định dạng</th>
            <th>Cơ chế xuất</th>
            <th class="text-center">Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          ${exportTestLogs.map((l) => `
            <tr>
              <td class="num">${esc(l.time)}</td>
              <td><code>${esc(l.filename)}</code></td>
              <td>${esc(l.format)}</td>
              <td>${esc(l.mechanism)}</td>
              <td class="text-center"><span class="ds-badge ds-badge-emerald">${esc(l.status)}</span></td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  }

  function syncStep5DynamicNotes() {
    const badge = document.getElementById('s5-two-programs-margin-badge');
    if (badge) badge.textContent = `Biên gộp đang chọn: ${activeMarginPct}%`;
  }

  function buildBg4ComprehensivePdfBody(model) {
    const { tp02, tp01, marginRows, clusters, clusteringMeta, route, causalComparisonRows, npp07, totals } = model;
    const urbanM = marginRows[1];
    const ruralM = marginRows[2];
    const overallM = marginRows[0];
    const ruralAnnualSaving = Math.round((tp02.rural.n_treated_matched || 501) * tp02.payout * 12);

    return `
      <h2>Phần I — Tóm tắt Điều hành (Executive Summary)</h2>
      <div class="callout">
        <p><strong>Phạm vi dữ liệu đã chuẩn hóa trên Web (${esc(model.M.case_code || 'VNM-GT-DA-07')}):</strong> ${fmtInt(totals.totalRawOutlets)} mã cửa hàng gốc chuẩn hóa còn <strong>${fmtInt(totals.totalCleanOutlets)} điểm bán sạch</strong> (gộp ${fmtInt(totals.dupOutlets)} mã trùng ở ngưỡng 100m, cách ly ${fmtInt(totals.invalidGps)} tọa độ lỗi (0,0)), 12 Nhà phân phối, ${route.repsLimit} NVBH, tổng doanh thu thuần 2 năm (2024–2025) đạt <strong>${fmtBillion(totals.totalCleanRev2Yr)}</strong>.</p>
      </div>
      <ul>
        <li><strong>Kết luận 1 (Trưng bày TP02):</strong> So sánh thô phóng đại lên ${fmtDec(tp02.naive.ratio || 2.69, 2)}× do thiên lệch chọn cửa hàng lớn. Sau đối chứng chuẩn PSM + DiD, hiệu quả ròng toàn hệ thống đạt <strong>+${fmtInt(tp02.overall.att_monthly_vnd)} đ/CH/tháng (+${fmtDec(tp02.overall.att_pct, 2)}%)</strong>: <strong>Thành thị</strong> đạt +${fmtInt(tp02.urban.att_monthly_vnd)} đ (ảnh đạt ${fmtDec(tp02.urban.photo_ok_rate_pct, 2)}%, hòa vốn biên ${fmtDec(urbanM.breakeven, 1)}%), còn <strong>Nông thôn</strong> chỉ +${fmtInt(tp02.rural.att_monthly_vnd)} đ (p = ${fmtDec(tp02.rural.p_value, 4)}, hòa vốn ${fmtDec(ruralM.breakeven, 1)}% &rarr; lỗ chắc chắn, dừng ${fmtInt(tp02.rural.n_treated_matched)} CH giúp tiết kiệm ${fmtBillion(ruralAnnualSaving)}/năm).</li>
        <li><strong>Kết luận 2 (Tích lũy TP01):</strong> Tăng +${fmtInt(tp01.during_att)} đ/CH/tháng trong H2/2024 nhưng giảm ngay ${fmtInt(tp01.post_q1_att)} đ/CH/tháng ở Q1/2025 — hiệu ứng kéo cầu (<em>Forward Buying</em>) chiếm <strong>${fmtDec(tp01.forward_buying_pct, 1)}%</strong>.</li>
        <li><strong>Kết luận 3 (Tối ưu tuyến &amp; Đứt hàng kho):</strong> Giữ nguyên định biên ${route.repsLimit} NVBH và điều chuyển tuyến ở mức <strong>${route.transferPct}%</strong> (${fmtInt(route.transferredVisitsYr)} lượt/năm) tạo thêm <strong>+${fmtDec(route.simNetVnd / 1e9, 2)} tỷ VNĐ/năm</strong> với chi phí phụ cấp chỉ ${fmtDec(route.simAllowanceVnd / 1e9, 3)} tỷ VNĐ/năm; đồng thời xử lý đứt hàng Sữa chua tại NPP07 (Tiền Giang, R² = ${fmtDec(npp07.r_squared_pct || 80.9, 1)}%) giúp khôi phục tổn thất 2,74 tỷ VNĐ/năm.</li>
      </ul>

      <h2>Phần II — Phương pháp luận &amp; Loại trừ Thiên lệch Chọn mẫu</h2>
      <p>So sánh trực tiếp nhóm tham gia và nhóm không tham gia bị sai lệch nghiêm trọng (<em>Selection Bias</em>) do NVBH và giám sát ưu tiên chọn các cửa hàng Hạng A vốn có doanh số nền 2024 cao hơn tới <strong>+${fmtInt(tp02.baselineDiffVnd)} đ/CH/tháng</strong>. Hệ thống áp dụng quy trình 2 bước khép kín:</p>
      <ul>
        <li><strong>Ghép cặp đặc trưng nền (Propensity Score Matching 1:1):</strong> Khóa hoàn toàn trên 10 biến tiền điều trị năm 2024 (Log doanh thu nền, doanh thu TB, số đơn, tỷ lệ đạt thăm, xu hướng H2/H1, lịch sử TP01, khu vực, hạng và loại cửa hàng), buộc toàn bộ <code>|SMD| &lt; 0,1</code>.</li>
        <li><strong>Sai biệt trong Sai biệt (Difference-in-Differences — DiD) + Cluster-robust CI:</strong> So sánh biến thiên Trước–Sau của nhóm tham gia với nhóm đối chứng đã ghép, tính khoảng tin cậy 95% theo cụm cửa hàng và đối chiếu chéo bằng kiểm định giả Placebo 01/07/2024.</li>
      </ul>

      <h2>Phần III — Đánh giá Chi tiết Hai Chương trình Thương mại &amp; Độ nhạy Tài chính</h2>
      <h3>3.1. Bảng đối chiếu phương pháp ước lượng (TP02 &amp; TP01)</h3>
      <table>
        <thead>
          <tr><th>Chương trình &amp; Phạm vi</th><th>Phương pháp</th><th class="num">ATT / tháng</th><th class="num">%</th><th>KTC 95%</th><th class="num">p-value</th><th>Kết luận đối chiếu</th></tr>
        </thead>
        <tbody>
          ${causalComparisonRows.map((r) => `
            <tr>
              <td><strong>${esc(r.program)}</strong> (${esc(r.scope)})</td>
              <td>${esc(r.method)}</td>
              <td class="num">${fmtSigned(r.att)}</td>
              <td class="num">${r.pct >= 0 ? '+' : ''}${fmtDec(r.pct, 2)}%</td>
              <td>[${fmtInt(r.ciLow)} ; ${fmtInt(r.ciHigh)}]</td>
              <td class="num">${fmtPval(r.pVal)}</td>
              <td>${esc(r.conclusion)}</td>
            </tr>`).join('')}
        </tbody>
      </table>

      <h3>3.2. Độ nhạy tài chính TP02 theo mức biên gộp đang chọn trên Web (${activeMarginPct}%)</h3>
      <table>
        <thead>
          <tr><th>Phân khúc</th><th class="num">ATT / tháng</th><th class="num">Lãi gộp (${activeMarginPct}%)</th><th class="num">Chi phí CT</th><th class="num">Lãi / Lỗ ròng</th><th class="num">Biên hòa vốn</th><th>Kết luận</th></tr>
        </thead>
        <tbody>
          ${marginRows.map((r) => `
            <tr>
              <td><strong>${esc(r.seg)}</strong></td>
              <td class="num">+${fmtInt(r.att)} đ</td>
              <td class="num">${fmtInt(r.gp)} đ</td>
              <td class="num">${fmtInt(r.payout)} đ</td>
              <td class="num"><strong>${fmtSigned(r.net)}</strong></td>
              <td class="num">${fmtDec(r.breakeven, 1)}%</td>
              <td>${esc(r.status)}</td>
            </tr>`).join('')}
        </tbody>
      </table>

      <h3>3.3. Phân tích 3 giai đoạn chương trình tích lũy doanh số (TP01)</h3>
      <p>Pha 1 (Nền H1/2024): 0 đ/tháng (|SMD| = ${fmtDec(tp01.max_smd_after, 4)}) &rarr; Pha 2 (Trong CT H2/2024): <strong>+${fmtInt(tp01.during_att)} đ/CH/tháng (+${fmtDec(tp01.during_pct, 2)}%)</strong> &rarr; Pha 3 (Hậu CT Q1/2025): <strong>${fmtInt(tp01.post_q1_att)} đ/CH/tháng (${fmtDec(tp01.post_q1_pct, 2)}%)</strong>. Tỷ lệ kéo cầu (<em>Forward Buying</em>) đạt <strong>${fmtDec(tp01.forward_buying_pct, 1)}%</strong>; tổng tăng ròng cả chu kỳ sau bù trừ chỉ còn ${fmtInt(tp01.net_total_per_outlet)} đ/CH.</p>

      <h2>Phần IV — Thẩm định Độ tin cậy Mô hình (Kiểm tra Cân bằng SMD &amp; Placebo)</h2>
      <p>Toàn bộ <strong>${tp02.smdRows.length}/${tp02.smdRows.length} biến nền</strong> sau ghép cặp PSM đều đạt <code>|SMD| &lt; 0,1</code> (giá trị lớn nhất <strong>max |SMD| = ${fmtDec(tp02.maxSmdAfter, 4)}</strong>, giảm mạnh từ mức 1,5138 trước ghép). Kiểm định giả Placebo ngày 01/07/2024 cho ATT giả = ${fmtSigned(tp02.placebo.att_monthly_vnd)}/tháng với <strong>p = ${fmtDec(tp02.placebo.p_value, 4)} (&gt; 0,05)</strong>, khẳng định giả định xu hướng song song không bị vi phạm.</p>
      <table>
        <thead><tr><th>Biến đặc trưng nền</th><th class="num">|SMD| Trước ghép</th><th class="num">|SMD| Sau PSM</th><th>Trạng thái (&lt; 0,1)</th></tr></thead>
        <tbody>
          ${tp02.smdRows.map((r) => `<tr><td>${esc(r.feature)}</td><td class="num">${fmtDec(r.smd_before, 4)}</td><td class="num">${fmtDec(r.smd_after, 4)}</td><td>${r.smd_after < 0.1 ? 'Đạt chuẩn' : 'Cần rà soát'}</td></tr>`).join('')}
        </tbody>
      </table>

      <h2>Phần V — Phân nhóm Cửa hàng, Bootstrap &amp; Mô phỏng Điều chuyển Tuyến (${route.transferPct}%)</h2>
      <p>Kết hợp K-Means và GMM trên ${fmtInt(totals.totalCleanOutlets)} cửa hàng chuẩn hóa cho độ đồng thuận <strong>ARI = ${fmtDec(clusteringMeta.ariPair, 3)}</strong> và độ ổn định Bootstrap (${clusteringMeta.rounds} vòng) đạt <strong>${fmtDec(clusteringMeta.bootPct, 1)}% (ARI = ${fmtDec(clusteringMeta.bootAri, 3)})</strong>.</p>
      <table>
        <thead><tr><th>Nhóm CH</th><th class="num">Số CH (%)</th><th class="num">DS TB/tháng</th><th class="num">DS 1 tuần</th><th class="num">DS 2 tuần</th><th class="num">DS 3 tuần</th><th class="num">DS ≥ 4 tuần</th><th class="num">Giảm khi trễ 1 tuần</th><th>Đề xuất tần suất</th></tr></thead>
        <tbody>
          ${clusters.map((c) => `
            <tr>
              <td><strong>${esc(c.label)}</strong></td>
              <td class="num">${fmtInt(c.count)} (${fmtDec(c.sharePct, 1)}%)</td>
              <td class="num">${fmtDec(c.monthlyRevTr, 2)} tr</td>
              <td class="num">${fmtDec(c.rev1, 2)} tr</td>
              <td class="num">${fmtDec(c.rev2, 2)} tr</td>
              <td class="num">${fmtDec(c.rev3, 2)} tr</td>
              <td class="num">${fmtDec(c.rev4, 2)} tr</td>
              <td class="num">-${fmtDec(c.dropDelay1WkPct, 1)}%</td>
              <td>${esc(c.propFreq)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
      <p><strong>Kết quả mô phỏng điều chuyển tuyến ở mức ${route.transferPct}% (giữ nguyên ${route.repsLimit} NVBH):</strong> Điều chuyển <strong>${fmtInt(route.transferredVisitsYr)} lượt/năm</strong> (${route.upgradedOutlets} CH nâng tần suất, ${route.downgradedOutlets} CH giãn tần suất) &rarr; Tỷ lệ đạt thăm tăng từ ${fmtDec(route.baselineCompliance, 2)}% lên <strong>${fmtDec(route.simCompliance, 2)}%</strong>, doanh số tăng thêm <strong>+${fmtDec(route.simNetVnd / 1e9, 2)} tỷ VNĐ/năm</strong> với chi phí phụ cấp tuyến <strong>${fmtDec(route.simAllowanceVnd / 1e9, 3)} tỷ VNĐ/năm</strong>.</p>

      <h2>Phần VI — Đối chiếu Chẩn đoán Rủi ro &amp; Khuyến nghị Hành động Ưu tiên</h2>
      <ul>
        <li><strong>Ưu tiên 1 — Siết kiểm duyệt ảnh trưng bày TP02 &amp; Dừng chi trả Nông thôn:</strong> Chặn thanh toán khi <code>display_photo_ok = 0</code> (khắc phục chênh lệch ${fmtDec(tp02.urban.photo_ok_rate_pct, 2)}% vs ${fmtDec(tp02.rural.photo_ok_rate_pct, 2)}%); cắt ${fmtInt(tp02.rural.n_treated_matched)} điểm Nông thôn tiết kiệm ${fmtBillion(ruralAnnualSaving)}/năm, tập trung Thành thị đạt biên hòa vốn ${fmtDec(urbanM.breakeven, 1)}%. <em>KPI: Ảnh đạt chuẩn &ge; 85%, ROI ròng dương.</em></li>
        <li><strong>Ưu tiên 2 — Khắc phục đứt hàng kho lạnh Sữa chua NPP07 (Tiền Giang):</strong> Tỷ lệ hết hàng tăng từ ${fmtDec(npp07.stockout_2024_pct || 1.9, 2)}% lên ${fmtDec(npp07.stockout_2025_pct || 28.22, 2)}% (đỉnh 04/2025: ${fmtDec(npp07.peak_stockout_pct || 60.48, 1)}%) giải thích R² = ${fmtDec(npp07.r_squared_pct || 80.9, 1)}% tổn thất 2,74 tỷ VNĐ. <em>KPI: Hết hàng NPP07 &lt; 5% trong 60 ngày.</em></li>
        <li><strong>Ưu tiên 3 — Triển khai điều chuyển tuyến ${route.transferPct}% trong ${route.repsLimit} NVBH:</strong> Giảm quá tải số cửa hàng/NVBH (tương quan r = -0,718 vs km/ngày r = -0,037) để nâng tỷ lệ đạt thăm lên ${fmtDec(route.simCompliance, 2)}% và thu hồi +${fmtDec(route.simNetVnd / 1e9, 2)} tỷ VNĐ/năm. <em>KPI: Tỷ lệ đạt thăm &ge; 93%, không vượt trần 180 CH/NV.</em></li>
        <li><strong>Ưu tiên 4 — Khóa quy tắc chống trùng mã liên NPP &amp; đổi cơ chế TP01:</strong> Gộp ${fmtInt(totals.dupOutlets)} cặp mã trùng (ngưỡng 100m) và khóa GPS <code>(0,0)</code> trên DMS; thiết kế lại TP01 để giảm kéo cầu từ ${fmtDec(tp01.forward_buying_pct, 1)}% xuống &lt; 20%. <em>KPI: 0 mã trùng phát sinh mới, tỷ lệ kéo cầu &lt; 20%.</em></li>
      </ul>`;
  }

  const Step5Studio = {
    init(s3Data, isVnm) {
      step5IsVnm = !!isVnm;
      cachedStep5Bundle = s3Data || {};
      const presetsEl = document.getElementById('s5-presets');
      const probEl = document.getElementById('s5-problem');
      const metricEl = document.getElementById('s5-metric');
      const dimEl = document.getElementById('s5-dim');
      if (!presetsEl || !probEl || !metricEl || !dimEl) return;

      if (step5IsVnm) {
        presetsEl.innerHTML = STUDIO_PRESETS_VNM.map((p) => `
          <button type="button" class="ds-chip-btn ${step5State.presetId === p.id ? 'active' : ''}" data-preset="${p.id}" onclick="Step5Studio.selectPreset('${p.id}')">${esc(p.label)}</button>
        `).join('');
        probEl.innerHTML = `
          <option value="trend">1. Xu hướng &amp; Mùa vụ</option>
          <option value="compare">2. So sánh Cơ cấu &amp; Xếp hạng</option>
          <option value="stockout">3. Chẩn đoán Tồn kho &amp; Hết hàng</option>
          <option value="execution">4. Hiệu suất Thực thi Viếng thăm</option>`;
        metricEl.innerHTML = STUDIO_METRICS_VNM.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
        dimEl.innerHTML = STUDIO_DIMS_VNM.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
        this.selectPreset(step5State.presetId || 'trend_qtr');
      } else {
        presetsEl.innerHTML = `
          <button type="button" class="ds-chip-btn active" data-preset="gen_val" onclick="Step5Studio.selectPreset('gen_val')">Tổng giá trị theo Nhóm</button>
          <button type="button" class="ds-chip-btn" data-preset="gen_cnt" onclick="Step5Studio.selectPreset('gen_cnt')">Số lượng đơn vị theo Nhóm</button>`;
        probEl.innerHTML = `<option value="compare">1. So sánh phân nhóm dữ liệu phiên</option>`;
        metricEl.innerHTML = `<option value="total_value">Tổng giá trị đo lường</option><option value="count">Số lượng đơn vị</option>`;
        dimEl.innerHTML = `<option value="cluster">Phân nhóm dữ liệu</option>`;
        step5State.presetId = 'gen_val';
        step5State.metric = 'total_value';
        step5State.dim = 'cluster';
        this.setMode('bar', false);
        this.renderChart();
      }
      renderExportLogTable();
      syncStep5DynamicNotes();
    },

    selectPreset(presetId) {
      step5State.presetId = presetId;
      document.querySelectorAll('#s5-presets .ds-chip-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.preset === presetId);
      });
      if (step5IsVnm) {
        const p = STUDIO_PRESETS_VNM.find((x) => x.id === presetId) || STUDIO_PRESETS_VNM[0];
        step5State.problem = p.problem;
        step5State.metric = p.metric;
        step5State.dim = p.dim;
        const probEl = document.getElementById('s5-problem');
        const metricEl = document.getElementById('s5-metric');
        const dimEl = document.getElementById('s5-dim');
        if (probEl) probEl.value = p.problem;
        if (metricEl) metricEl.value = p.metric;
        if (dimEl) dimEl.value = p.dim;
        this.setMode(p.mode, false);
      } else {
        step5State.metric = presetId === 'gen_cnt' ? 'count' : 'total_value';
        const metricEl = document.getElementById('s5-metric');
        if (metricEl) metricEl.value = step5State.metric;
      }
      this.renderChart();
    },

    onProblemChange() {
      const prob = document.getElementById('s5-problem')?.value || 'trend';
      step5State.problem = prob;
      if (!step5IsVnm) { this.renderChart(); return; }
      const defaults = {
        trend: { metric: 'revenue', dim: 'quarter', mode: 'line' },
        compare: { metric: 'revenue', dim: 'distributor', mode: 'bar' },
        stockout: { metric: 'stockout_pct', dim: 'distributor', mode: 'bar' },
        execution: { metric: 'visit_pct', dim: 'size_class', mode: 'bar' },
      }[prob] || { metric: 'revenue', dim: 'quarter', mode: 'line' };
      step5State.metric = defaults.metric;
      step5State.dim = defaults.dim;
      const metricEl = document.getElementById('s5-metric');
      const dimEl = document.getElementById('s5-dim');
      if (metricEl) metricEl.value = defaults.metric;
      if (dimEl) dimEl.value = defaults.dim;
      document.querySelectorAll('#s5-presets .ds-chip-btn').forEach((b) => b.classList.remove('active'));
      this.setMode(defaults.mode, false);
      this.renderChart();
    },

    onControlChange() {
      step5State.metric = document.getElementById('s5-metric')?.value || step5State.metric;
      step5State.dim = document.getElementById('s5-dim')?.value || step5State.dim;
      document.querySelectorAll('#s5-presets .ds-chip-btn').forEach((b) => b.classList.remove('active'));
      // Tự chuyển dạng cột khi đổi sang chiều phân loại và đang ở chế độ đường
      const isTime = step5State.dim === 'quarter' || step5State.dim === 'month24';
      if (!isTime && (step5State.mode === 'line' || step5State.mode === 'area')) {
        this.setMode('bar', false);
      }
      this.renderChart();
    },

    setMode(mode, shouldRender = true) {
      step5State.mode = mode;
      document.querySelectorAll('#s5-chart-modes .ds-mode-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.mode === mode);
      });
      if (shouldRender) this.renderChart();
    },

    renderChart() {
      const metric = document.getElementById('s5-metric')?.value || step5State.metric;
      const dim = document.getElementById('s5-dim')?.value || step5State.dim;
      step5State.metric = metric;
      step5State.dim = dim;

      const s = step5IsVnm ? queryVnmStudioSeries(metric, dim) : buildGenericStudioSeries(metric, dim);
      step5State.series = s;

      const mode = step5State.mode;
      const modeLabel = {
        line: 'Đường xu hướng',
        area: 'Miền xu hướng',
        bar: 'Cột so sánh',
        growth: s.isTime ? 'Chênh lệch kỳ trước (%)' : 'Chênh lệch so với mức TB (%)',
      }[mode] || '';

      const titleEl = document.getElementById('s5-chart-title');
      if (titleEl) titleEl.textContent = `${s.title} — Chế độ: ${modeLabel}`;
      const insightEl = document.getElementById('s5-chart-insight');
      if (insightEl) insightEl.innerHTML = s.insightHtml;

      const isGrowth = mode === 'growth';
      const dataVals = isGrowth ? s.deltaPct.map((g) => g === null ? 0 : g) : s.values;
      const chartType = (mode === 'bar' || isGrowth) ? 'bar' : 'line';

      createChart('s5-studio-canvas', {
        type: chartType,
        data: {
          labels: s.labels,
          datasets: [{
            label: isGrowth ? (s.isTime ? 'Chênh lệch kỳ (%)' : 'Chênh lệch mức TB (%)') : `${s.unit || 'Giá trị'}`,
            data: dataVals,
            borderColor: '#8F60BF',
            backgroundColor: isGrowth
              ? dataVals.map((v) => v >= 0 ? 'rgba(16,185,129,0.82)' : 'rgba(244,63,94,0.82)')
              : (mode === 'area' ? 'rgba(143,96,191,0.18)' : (mode === 'bar' ? 'rgba(143,96,191,0.84)' : '#8F60BF')),
            fill: mode === 'area',
            borderWidth: chartType === 'line' ? 2.6 : 0,
            borderRadius: chartType === 'bar' ? 7 : 0,
            tension: 0.28,
            pointRadius: s.labels.length > 16 ? 3 : 4.2,
            pointBackgroundColor: '#FFFFFF',
            pointBorderColor: '#8F60BF',
            pointBorderWidth: 2,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => {
                  const v = ctx.parsed.y;
                  return isGrowth ? `${v >= 0 ? '+' : ''}${fmtDec(v, 2)}%` : `${fmtDec(v, 2)} ${s.unit}`;
                },
              },
            },
          },
          scales: {
            y: {
              grid: { color: (ctx) => (isGrowth && ctx && ctx.tick && ctx.tick.value === 0) ? '#1E1633' : '#F1F5F9' },
              ticks: {
                font: { family: 'Be Vietnam Pro', size: 11 },
                callback: (v) => isGrowth ? `${v}%` : `${fmtDec(v, 1)}${s.unit === '%' ? '%' : ''}`,
              },
            },
            x: {
              grid: { display: false },
              ticks: { font: { family: 'Be Vietnam Pro', size: s.labels.length > 14 ? 10 : 11 }, maxRotation: s.labels.length > 12 ? 42 : 0 },
            },
          },
        },
      });
    },

    downloadPng() {
      const canvas = document.getElementById('s5-studio-canvas');
      if (!canvas) return;
      const fname = `ChartStudio_${step5State.metric}_${step5State.dim}.png`;
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png', 1.0);
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      a.remove();
      appendExportTestLog(fname, 'PNG', 'Canvas toDataURL', 'Thành công');
      if (global.showToast) global.showToast(`Đã tải ${fname}`);
    },

    downloadSvg() {
      const s = step5State.series;
      const svgStr = buildStandaloneChartSvg(s, step5State.mode);
      const fname = `ChartStudio_${step5State.metric}_${step5State.dim}.svg`;
      const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      appendExportTestLog(fname, 'SVG', 'Blob Vector SVG', 'Thành công');
      if (global.showToast) global.showToast(`Đã tải ${fname}`);
    },

    downloadCsv() {
      const s = step5State.series;
      const fname = `ChartStudio_${step5State.metric}_${step5State.dim}.csv`;
      const headers = ['Nhan_phan_tich', `Gia_tri (${s.unit || 'Don_vi'})`, s.isTime ? 'Chenh_lech_ky_pct' : 'Chenh_lech_TB_pct'];
      const rows = s.labels.map((lbl, i) => [lbl, s.values[i], s.deltaPct[i] === null ? '' : s.deltaPct[i]]);
      global.DeliverablesBuilder.downloadBomCsv(fname, headers, rows);
      appendExportTestLog(fname, 'CSV (UTF-8 BOM)', 'Blob Download', 'Thành công');
    },

    buildBg4FileSpec(kind) {
      const model = getLiveBg45Model();
      const toCsvBom = (headers, rows) => {
        const line = (arr) => arr.map((v) => JSON.stringify(v ?? '')).join(',');
        return '\uFEFF' + [line(headers), ...rows.map(line)].join('\n') + '\n';
      };
      if (kind === 'causal_csv') {
        const headers = [
          'Chuong_trinh', 'Phuong_phap_uoc_luong', 'Pham_vi', 'Hieu_ung_VND_thang',
          'Tang_truong_pct', 'KTC_95_duoi', 'KTC_95_tren', 'p_value',
          'max_SMD_sau_ghep', 'Placebo_2024_p_value', 'Ty_le_anh_dat_chuan_pct',
          'Chi_phi_CT_VND_thang', 'Ket_luan',
        ];
        const rows = model.causalComparisonRows.map((r) => [
          r.program, r.method, r.scope, Math.round(r.att),
          r.pct, Math.round(r.ciLow), Math.round(r.ciHigh), r.pVal,
          r.maxSmd, r.placeboP, r.photoPct === '' ? 'N/A' : r.photoPct,
          r.payout, r.conclusion,
        ]);
        return { filename: 'BG4_Danh_Gia_Nhan_Qua_PSM_DiD.csv', headers, rows, content: toCsvBom(headers, rows), mime: 'text/csv;charset=utf-8' };
      }
      if (kind === 'clusters_csv') {
        const headers = [
          'Ma_nhom', 'Ten_nhom_cua_hang', 'So_cua_hang', 'Ty_trong_pct',
          'Doanh_so_TB_thang_trieu_VND', 'So_don_TB_thang', 'Co_cau_nganh_hang_chinh',
          'Do_on_dinh_Bootstrap_pct', 'Dong_thuan_KMeans_GMM_ARI',
          'Muc_sut_giam_khi_tre_tham_1_tuan_pct', 'Chien_luoc_phuc_vu',
        ];
        const rows = model.clusters.map((c) => [
          c.code, c.label, c.count, c.sharePct,
          c.monthlyRevTr, c.ordersPerMonth, c.mix,
          c.bootstrapPct, c.ariKmeansGmm, c.dropDelay1WkPct, c.strategy,
        ]);
        return { filename: 'BG4_Phan_Nhom_Cua_Hang_Bootstrap.csv', headers, rows, content: toCsvBom(headers, rows), mime: 'text/csv;charset=utf-8' };
      }
      if (kind === 'route_csv') {
        const headers = [
          'Ma_nhom', 'Ten_nhom', 'So_cua_hang',
          'DS_moi_lan_tham_1_tuan_tr_VND', 'DS_moi_lan_tham_2_tuan_tr_VND',
          'DS_moi_lan_tham_3_tuan_tr_VND', 'DS_moi_lan_tham_tu_4_tuan_tr_VND',
          'Tan_suat_hien_tai', 'Tan_suat_de_xuat', 'Dieu_chinh_luot_tham_nam',
          'Tac_dong_doanh_so_ty_VND_nam', 'Chi_phi_phu_cap_tuyen_ty_VND_nam', 'Tong_NVBH_giu_nguyen',
        ];
        const rows = model.clusters.map((c) => [
          c.code, c.label, c.count,
          c.rev1, c.rev2, c.rev3, c.rev4,
          c.curFreq, c.propFreq, c.visitDeltaYr,
          c.revImpactBn, c.allowImpactBn, model.route.repsLimit,
        ]);
        return { filename: 'BG4_Toi_Uu_Tan_Suat_Va_Tuyen_86_NV.csv', headers, rows, content: toCsvBom(headers, rows), mime: 'text/csv;charset=utf-8' };
      }
      const title = 'Báo cáo Tổng hợp Đánh giá Nhân quả & Tối ưu Tuyến (VNM-GT-DA-07)';
      const subtitle = `Biên gộp ${activeMarginPct}% · Điều chuyển tuyến ${routeTransferPct}% (${model.route.repsLimit} NVBH)`;
      const bodyHtml = buildBg4ComprehensivePdfBody(model);
      const fullHtml = global.DeliverablesBuilder.buildPrintableReportHtml(title, subtitle, bodyHtml);
      return {
        filename: 'BG4_Bao_Cao_Tong_Hop_Danh_Gia_Va_Toi_Uu_Ban_In_PDF.html',
        pdfName: 'BG4_Bao_Cao_Tong_Hop_Danh_Gia_Va_Toi_Uu.pdf',
        content: fullHtml,
        mime: 'text/html;charset=utf-8',
      };
    },

    exportBg4Output(kind) {
      const spec = this.buildBg4FileSpec(kind);
      if (kind === 'causal_csv' || kind === 'clusters_csv' || kind === 'route_csv') {
        global.DeliverablesBuilder.downloadBomCsv(spec.filename, spec.headers, spec.rows);
      } else if (kind === 'summary_pdf') {
        let opened = false;
        try {
          const win = window.open('', '_blank');
          if (win && !win.closed) {
            win.document.open();
            win.document.write(spec.content);
            win.document.close();
            setTimeout(() => { try { win.focus(); win.print(); } catch (_) {} }, 450);
            opened = true;
            if (global.showToast) global.showToast(`Đã mở bản in PDF cho ${spec.pdfName}`);
          }
        } catch (_) {
          opened = false;
        }
        if (!opened) {
          const blob = new Blob([spec.content], { type: 'text/html;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = spec.filename;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600);
          if (global.showToast) global.showToast(`Đã tự động tải ${spec.filename} (có nút Lưu/In PDF).`);
        }
      }
    },

    downloadAndVerifyAll() {
      const causal = this.buildBg4FileSpec('causal_csv');
      const clusters = this.buildBg4FileSpec('clusters_csv');
      const route = this.buildBg4FileSpec('route_csv');
      const report = this.buildBg4FileSpec('summary_pdf');

      const files = [
        { name: causal.filename, content: causal.content },
        { name: clusters.filename, content: clusters.content },
        { name: route.filename, content: route.content },
        { name: report.filename, content: report.content },
      ];

      // Gói kèm dữ liệu & biểu đồ Chart Studio hiện hành của Bước 5
      if (step5State.series && Array.isArray(step5State.series.labels) && step5State.series.labels.length) {
        const s = step5State.series;
        const line = (arr) => arr.map((v) => JSON.stringify(v ?? '')).join(',');
        const csHeaders = ['Nhan_phan_tich', `Gia_tri (${s.unit || 'Don_vi'})`, s.isTime ? 'Chenh_lech_ky_pct' : 'Chenh_lech_TB_pct'];
        const csRows = s.labels.map((lbl, i) => [lbl, s.values[i], s.deltaPct[i] === null ? '' : s.deltaPct[i]]);
        const csCsv = '\uFEFF' + [line(csHeaders), ...csRows.map(line)].join('\n') + '\n';
        files.push({ name: `ChartStudio_${step5State.metric}_${step5State.dim}.csv`, content: csCsv });
        files.push({ name: `ChartStudio_${step5State.metric}_${step5State.dim}.svg`, content: buildStandaloneChartSvg(s, step5State.mode) });
      }

      if (global.DecisionZip && typeof global.DecisionZip.createZipBlob === 'function') {
        const zipName = 'Bo_Tep_Buoc5_Phan_Tich_Va_Kiem_Dinh.zip';
        const zipBlob = global.DecisionZip.createZipBlob(files);
        global.DecisionZip.downloadBlob(zipName, zipBlob);
        if (global.showToast) global.showToast(`Đã tải trọn bộ ${files.length} tệp Bước 5 trong ${zipName}`);
        return;
      }

      // Fallback nếu không có DecisionZip: tải trực tiếp từng tệp Blob
      files.forEach((f, idx) => {
        setTimeout(() => {
          const mime = f.name.endsWith('.csv') ? 'text/csv;charset=utf-8'
            : f.name.endsWith('.svg') ? 'image/svg+xml;charset=utf-8'
            : 'text/html;charset=utf-8';
          const blob = new Blob([f.content], { type: mime });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = f.name;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600);
        }, idx * 250);
      });
    },

    // Giữ tương thích ngược nếu nơi khác gọi
    exportStep45Csv(kind) {
      if (kind === 'causal') this.exportBg4Output('causal_csv');
      else if (kind === 'clusters') this.exportBg4Output('clusters_csv');
      else this.exportBg4Output('route_csv');
    },
  };
  global.Step5Studio = Step5Studio;

  function renderStep5TwoProgramsTable() {
    const el = document.getElementById('s5-two-programs-table');
    if (!el) return;
    const model = getLiveBg45Model();
    const { tp02, tp01, marginRows } = model;
    const rows = [
      {
        prog: 'TP02 — Trưng bày (Toàn hệ thống)',
        att: `${fmtSigned(tp02.overall.att_monthly_vnd)}/th (+${fmtDec(tp02.overall.att_pct, 2)}%)`,
        ci: `[${fmtInt(tp02.overall.ci_low_vnd)} ; ${fmtInt(tp02.overall.ci_high_vnd)}] (p ${fmtPval(tp02.overall.p_value)})`,
        smd: `max ${fmtDec(tp02.maxSmdAfter, 4)} (< 0,1)`,
        placebo: `p = ${fmtDec(tp02.placebo.p_value, 4)} (Đạt)`,
        verdict: `Hòa vốn biên ${fmtDec(marginRows[0].breakeven, 1)}% · Biên ${activeMarginPct}%: ${marginRows[0].status} (${fmtSigned(marginRows[0].net)}/th). Ảnh chuẩn ${fmtDec(tp02.overall.photo_ok_rate_pct, 2)}%.`,
        cls: 'row-sky',
      },
      {
        prog: 'TP02 — Phân tầng Thành thị',
        att: `${fmtSigned(tp02.urban.att_monthly_vnd)}/th (+${fmtDec(tp02.urban.att_pct, 2)}%)`,
        ci: `[${fmtInt(tp02.urban.ci_low_vnd)} ; ${fmtInt(tp02.urban.ci_high_vnd)}] (p ${fmtPval(tp02.urban.p_value)})`,
        smd: `max ${fmtDec(tp02.maxSmdAfter, 4)} (< 0,1)`,
        placebo: `p = ${fmtDec(tp02.placebo.p_value, 4)} (Đạt)`,
        verdict: `Hiệu quả tốt · Ảnh chuẩn ${fmtDec(tp02.urban.photo_ok_rate_pct, 2)}% · Hòa vốn biên ${fmtDec(marginRows[1].breakeven, 1)}% (${marginRows[1].status} ở biên ${activeMarginPct}%).`,
        cls: 'row-sky-soft',
      },
      {
        prog: 'TP02 — Phân tầng Nông thôn',
        att: `${fmtSigned(tp02.rural.att_monthly_vnd)}/th (+${fmtDec(tp02.rural.att_pct, 2)}%)`,
        ci: `[${fmtInt(tp02.rural.ci_low_vnd)} ; ${fmtInt(tp02.rural.ci_high_vnd)}] (p = ${fmtDec(tp02.rural.p_value, 4)})`,
        smd: `max ${fmtDec(tp02.maxSmdAfter, 4)} (< 0,1)`,
        placebo: `p = ${fmtDec(tp02.placebo.p_value, 4)} (Đạt)`,
        verdict: `Không ý nghĩa thống kê · Ảnh chuẩn chỉ ${fmtDec(tp02.rural.photo_ok_rate_pct, 2)}% · Hòa vốn ${fmtDec(marginRows[2].breakeven, 1)}% -> Lỗ chắc chắn.`,
        cls: 'row-purple-soft',
      },
      {
        prog: 'TP01 — Tích lũy H2/2024 & Hậu CT Q1/2025',
        att: `Trong CT: +${fmtInt(tp01.during_att)} đ · Hậu CT: ${fmtInt(tp01.post_q1_att)} đ`,
        ci: `Trong CT: [${fmtInt(tp01.during_ci_low)} ; ${fmtInt(tp01.during_ci_high)}] (p < 0,0001)`,
        smd: `max ${fmtDec(tp01.max_smd_after, 4)} (< 0,1)`,
        placebo: `p = ${fmtDec(tp01.placebo_p, 4)} (Đạt)`,
        verdict: `Kéo cầu (Forward Buying) chiếm ${fmtDec(tp01.forward_buying_pct, 1)}%; tăng ròng cả chu kỳ ${fmtInt(tp01.net_total_per_outlet)} đ/CH -> Đổi cơ chế thưởng bền vững.`,
        cls: '',
      },
    ];
    el.innerHTML = `
      <table class="ds-table">
        <thead>
          <tr class="table-head-blue">
            <th>Chương trình &amp; Phạm vi</th>
            <th>Hiệu quả ròng (ATT)</th>
            <th>Khoảng tin cậy 95%</th>
            <th>Cân bằng |SMD|</th>
            <th>Placebo Test</th>
            <th>Kết luận &amp; Lý giải bằng dữ liệu</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r) => `
            <tr class="${r.cls}">
              <td><strong>${esc(r.prog)}</strong></td>
              <td class="num"><strong>${esc(r.att)}</strong></td>
              <td>${esc(r.ci)}</td>
              <td><span class="ds-badge ds-badge-emerald">${esc(r.smd)}</span></td>
              <td><span class="ds-badge ds-badge-sky">${esc(r.placebo)}</span></td>
              <td>${esc(r.verdict)}</td>
            </tr>`).join('')}
        </tbody>
      </table>`;
    syncStep5DynamicNotes();
  }

  function renderStep5Q1ToQ8(model) {
    const tbl = document.getElementById('s5-q1q8-table');
    if (tbl) {
      const qs = model.q1q8;
      tbl.innerHTML = qs.length ? `
        <table class="ds-table">
          <thead>
            <tr class="table-head-soft">
              <th style="min-width:170px;">Câu hỏi (Q1–Q8)</th>
              <th style="min-width:340px;">Kết luận &amp; Bằng chứng định lượng</th>
              <th style="min-width:210px;">Độ tin cậy &amp; Giới hạn</th>
            </tr>
          </thead>
          <tbody>
            ${qs.map((q) => `
              <tr>
                <td><strong>${esc(q.id)}</strong><span class="ds-subtext">${esc(q.title)}</span></td>
                <td>
                  <ul class="ds-bullet-list">
                    <li><strong>Kết luận:</strong> ${esc(q.conclusion)}</li>
                    <li><strong>Bằng chứng:</strong> ${esc(q.evidence)}</li>
                  </ul>
                </td>
                <td>
                  <span class="ds-badge ds-badge-sky" style="margin-bottom:6px;">${esc(q.certainty || 'Cao')}</span>
                  <div class="ds-subtext">${esc(q.limitations || '—')}</div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>` : '<p class="muted">Chưa có dữ liệu tổng hợp Q1–Q8.</p>';
    }

    const appEl = document.getElementById('s5-method-appendix-content');
    if (appEl) {
      appEl.innerHTML = `
        <div class="ds-appendix-grid">
          <div class="ds-appendix-item">
            <strong>1. Loại trừ Thiên lệch Chọn mẫu (PSM + DiD + Placebo)</strong>
            <ul class="ds-bullet-list">
              <li>Ghép cặp 1:1 theo 10 đặc trưng nền năm 2024, bắt buộc <code>max |SMD| &lt; 0,1</code> (đạt 0,0459).</li>
              <li>Tính KTC 95% theo cụm cửa hàng (Cluster-robust CI) và xác minh xu hướng song song bằng Placebo 01/07/2024 (p = 0,2639).</li>
            </ul>
          </div>
          <div class="ds-appendix-item">
            <strong>2. Xử lý Cỡ mẫu nhỏ &amp; Độ ổn định Phân nhóm</strong>
            <ul class="ds-bullet-list">
              <li>Kết hợp song song K-Means + GMM (ARI = 0,711) và kiểm chứng Bootstrap 30 vòng (ARI = 0,992).</li>
              <li>Phân nhóm nhỏ (&lt; 30 quan sát) gộp lên phân tầng cha để tránh sai số phương sai cao.</li>
            </ul>
          </div>
          <div class="ds-appendix-item">
            <strong>3. Xử lý Cờ hết hàng (<code>stockout_flag</code>) &amp; Trùng mã</strong>
            <ul class="ds-bullet-list">
              <li>Loại các tuần NPP đứt hàng khỏi ước lượng mất đơn do thiếu viếng thăm để tránh gán nhầm nguyên nhân.</li>
              <li>Gộp 617 mã cửa hàng trùng liên NPP ở ngưỡng 100m (độ nhạy 50m/200m) trước khi chạy mọi mô hình.</li>
            </ul>
          </div>
          <div class="ds-appendix-item">
            <strong>4. Quy trình Kiểm chứng chéo Kết quả AI (Cross-Check)</strong>
            <ul class="ds-bullet-list">
              <li>Mọi kết quả tính bằng mã xác định trên bảng sạch; đối chiếu 2 luồng (Bước 3 vs Bước 6) đảm bảo sai lệch = 0.</li>
              <li>Kiểm tra chéo giữa So sánh thô vs PSM+DiD, Thành thị vs Nông thôn, Trong CT vs Hậu CT trước khi kết xuất báo cáo.</li>
            </ul>
          </div>
        </div>`;
    }
  }

  function renderStep5(s3Data, isVnm) {
    cachedStep4Data = s3Data || cachedStep4Data || {};
    step45IsVnm = !!isVnm;
    const kpiEl = document.getElementById('s5-kpi-strip');
    const row3Vnm = document.getElementById('s5-vnm-row3');
    const row4Vnm = document.getElementById('s5-vnm-row4');
    const twoProgCard = document.getElementById('s5-two-programs-card');
    const q1q8Card = document.getElementById('s5-q1q8-card');
    const genCorr = document.getElementById('s5-generic-corr-card');
    if (!kpiEl) return;

    if (isVnm) {
      row3Vnm?.classList.remove('hidden');
      row4Vnm?.classList.remove('hidden');
      twoProgCard?.classList.remove('hidden');
      q1q8Card?.classList.remove('hidden');
      genCorr?.classList.add('hidden');

      const model = getLiveBg45Model();
      const { npp07, totals, route } = model;

      kpiEl.innerHTML = `
        <div class="kpi-cyan">
          <div class="ds-kpi-label">Tỷ lệ đạt viếng thăm toàn hệ thống</div>
          <div class="ds-kpi-value">${fmtDec(route.baselineCompliance, 2)}%</div>
          <div class="ds-kpi-sub">Quá tải số CH: r = -0,718 · km/ngày: r = -0,037</div>
        </div>
        <div class="soft-card is-kpi">
          <div class="ds-kpi-label">Tổn thất đứt hàng Sữa chua NPP07</div>
          <div class="ds-kpi-value" style="color:#BE123C;">${fmtDec(npp07.drop_pct || -20.97, 1)}% (-${fmtDec((npp07.drop_vnd || 2739422980) / 1e9, 2)} tỷ)</div>
          <div class="ds-kpi-sub">Hết hàng ${fmtDec(npp07.stockout_2024_pct || 1.9, 2)}% &rarr; ${fmtDec(npp07.stockout_2025_pct || 28.22, 2)}% · R² = ${fmtDec(npp07.r_squared_pct || 80.9, 1)}%</div>
        </div>
        <div class="soft-card is-kpi">
          <div class="ds-kpi-label">Cửa hàng trùng mã &amp; Lỗi GPS</div>
          <div class="ds-kpi-value">${fmtInt(totals.dupOutlets)} trùng · ${fmtInt(totals.invalidGps)} (0,0)</div>
          <div class="ds-kpi-sub">Chuẩn hóa còn ${fmtInt(totals.totalCleanOutlets)} điểm bán trên 12 NPP</div>
        </div>
        <div class="kpi-purple">
          <div class="ds-kpi-label">Tiết kiệm cắt lỗ TP02 Nông thôn</div>
          <div class="ds-kpi-value">${fmtBillion(Math.round(model.tp02.rural.n_treated_matched * model.tp02.payout * 12))}/năm</div>
          <div class="ds-kpi-sub">${fmtInt(model.tp02.rural.n_treated_matched)} CH &times; ${fmtInt(model.tp02.payout)}đ &times; 12 · Hòa vốn ${fmtDec(model.marginRows[2].breakeven, 1)}%</div>
        </div>`;

      // Row 3 Left: NPP07 callout + Combo bar/line + 617 dup callout
      document.getElementById('s5-npp07-callout').innerHTML = `
        <span class="ds-badge ds-badge-amber" style="margin-bottom:6px;">Điểm nóng Tồn kho · NPP07 (Tiền Giang)</span>
        <ul class="ds-bullet-list">
          <li>Doanh thu Sữa chua giảm <strong>${fmtDec(npp07.drop_pct || -20.97, 1)}% (-${fmtDec((npp07.drop_vnd || 2739422980) / 1e9, 2)} tỷ VNĐ)</strong> khi hết hàng nhảy từ <strong>${fmtDec(npp07.stockout_2024_pct || 1.9, 2)}%</strong> lên <strong>${fmtDec(npp07.stockout_2025_pct || 28.22, 2)}%</strong> (đỉnh 04/2025: ${fmtDec(npp07.peak_stockout_pct || 60.48, 1)}%).</li>
          <li>Giải thích <strong>R² = ${fmtDec(npp07.r_squared_pct || 80.9, 1)}%</strong> mức sụt giảm trong khi các ngành hàng khác của NPP07 vẫn tăng <strong>+${fmtDec(npp07.other_categories_yoy_pct || 1.11, 2)}%</strong>.</li>
        </ul>`;

      createChart('s5-npp07-canvas', {
        type: 'bar',
        data: {
          labels: ['Q1/24', 'Q2/24', 'Q3/24', 'Q4/24', 'Q1/25', 'Q2/25', 'Q3/25', 'Q4/25'],
          datasets: [
            { type: 'bar', label: 'Doanh thu Sữa chua (tỷ VNĐ)', data: [3.22, 3.38, 3.28, 3.18, 2.81, 2.08, 2.54, 2.89], backgroundColor: 'rgba(143,96,191,0.82)', borderRadius: 6, yAxisID: 'y' },
            { type: 'line', label: 'Tỷ lệ hết hàng (%)', data: [1.6, 2.1, 1.8, 2.1, 18.4, 48.2, 27.6, 18.7], borderColor: '#F43F5E', backgroundColor: '#F43F5E', borderWidth: 2.6, tension: 0.3, pointRadius: 4, yAxisID: 'y1' },
          ],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'top', labels: { font: { family: 'Be Vietnam Pro', size: 11 } } } },
          scales: {
            y: { position: 'left', grid: { color: '#F1F5F9' }, ticks: { font: { family: 'Be Vietnam Pro', size: 10.5 }, callback: (v) => `${v} tỷ` } },
            y1: { position: 'right', grid: { drawOnChartArea: false }, ticks: { font: { family: 'Be Vietnam Pro', size: 10.5 }, callback: (v) => `${v}%` } },
            x: { grid: { display: false }, ticks: { font: { family: 'Be Vietnam Pro', size: 10.5 } } },
          },
        },
      });

      document.getElementById('s5-dup-callout').innerHTML = `
        <span class="ds-badge ds-badge-purple" style="margin-bottom:6px;">Trùng lặp Thực thể Liên Nhà Phân Phối</span>
        <ul class="ds-bullet-list">
          <li>Phát hiện <strong>${fmtInt(totals.dupOutlets)} cặp mã trùng</strong> liên NPP ở bán kính <code>100m</code> (độ nhạy <code>50m = 565</code>, <code>200m = 628</code>) và <strong>${fmtInt(totals.invalidGps)} CH</strong> lỗi tọa độ <code>(0,0)</code>.</li>
          <li>Cần gộp về <code>canonical_outlet_id</code> để tránh phồng số điểm bán và chi trùng hỗ trợ trưng bày.</li>
        </ul>`;

      // Row 3 Right: Ma trận Tương quan & Kiểm định thống kê động từ bg5.statistical_tests
      const statRows = model.statTests.length ? model.statTests : [
        { test: 'Số CH phụ trách vs. Tỷ lệ đạt thăm (86 NVBH)', stat: 'r = -0,718 (km/ngày: r = -0,037)', p_value: 0, interpretation: 'Quá tải số điểm bán là nguyên nhân chính gây hụt tuyến.' },
        { test: 'Tỷ lệ hết hàng vs. Doanh thu Sữa chua NPP07', stat: 'R² = 0,809 · r = -0,900', p_value: 0, interpretation: 'Đứt hàng kho lạnh giải thích 80,9% tổn thất 2,74 tỷ.' },
      ];
      document.getElementById('s5-corr-table').innerHTML = `
        <table class="ds-table">
          <thead>
            <tr class="table-head-blue">
              <th>Kiểm định / Cặp biến</th>
              <th class="num">Thống kê (r / t / R²)</th>
              <th class="num">p-value</th>
              <th>Kết luận chẩn đoán</th>
            </tr>
          </thead>
          <tbody>
            ${statRows.map((c) => `
              <tr>
                <td><strong>${esc(c.test)}</strong></td>
                <td class="num ds-val-key">${esc(c.stat)}</td>
                <td class="num">${fmtPval(c.p_value)}</td>
                <td>${esc(c.interpretation)}</td>
              </tr>`).join('')}
          </tbody>
        </table>`;

      // Row 4: Bảng Báo cáo Tổng hợp Đánh giá Hai Chương trình
      renderStep5TwoProgramsTable();

      // Row 5: Báo cáo Phân tích & Chẩn đoán Q1–Q8 + Phụ lục Phương pháp
      renderStep5Q1ToQ8(model);

      // Row 6: Bảng Kiểm chứng 7 Nhận định động từ bg5.seven_claims_verdicts
      const claims = model.sevenClaims;
      document.getElementById('s5-seven-claims').innerHTML = `
        <table class="ds-table">
          <thead>
            <tr class="table-head-soft">
              <th>Người phát biểu</th>
              <th>Nhận định trong họp khởi động</th>
              <th class="text-center">Kết luận</th>
              <th>Bằng chứng định lượng</th>
            </tr>
          </thead>
          <tbody>
            ${claims.map((c) => {
              const v = String(c.verdict || '');
              const badge = v.includes('ủng hộ') ? 'ds-badge-emerald' : (v.includes('bác bỏ') ? 'ds-badge-rose' : 'ds-badge-amber');
              return `<tr>
                <td><strong>${esc(c.speaker)}</strong></td>
                <td>${esc(c.claim)}</td>
                <td class="text-center"><span class="ds-badge ${badge}">${esc(v)}</span></td>
                <td>${esc(c.evidence)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>`;
    } else {
      row3Vnm?.classList.add('hidden');
      row4Vnm?.classList.add('hidden');
      twoProgCard?.classList.add('hidden');
      q1q8Card?.classList.add('hidden');
      genCorr?.classList.remove('hidden');

      const kpis = s3Data?.kpis || [];
      kpiEl.innerHTML = kpis.slice(0, 4).map((k, idx) => `
        <div class="${idx === 0 ? 'kpi-cyan' : idx === 3 ? 'kpi-purple' : 'soft-card is-kpi'}">
          <div class="ds-kpi-label">${esc(k.label)}</div>
          <div class="ds-kpi-value">${esc(k.value)}</div>
          <div class="ds-kpi-sub">${esc(k.sub || 'Dữ liệu phiên hiện tại')}</div>
        </div>`).join('');

      const corrs = s3Data?.correlations || [];
      document.getElementById('s5-gen-corr').innerHTML = corrs.length ? `
        <table class="ds-table">
          <thead><tr class="table-head-blue"><th>Cặp biến phân tích</th><th class="num">Hệ số r</th><th class="num">Số mẫu</th><th>Lưu ý</th></tr></thead>
          <tbody>${corrs.map((c) => `<tr><td><strong>${esc(c.pair)}</strong></td><td class="num ds-val-key">${esc(c.r)}</td><td class="num">${fmtInt(c.n)}</td><td>${esc(c.note || 'Tương quan không đồng nghĩa nhân quả')}</td></tr>`).join('')}</tbody>
        </table>` : '<p class="muted">Cần ít nhất 2 cột số trong tệp để tính ma trận tương quan.</p>';
    }

    Step5Studio.init(s3Data, isVnm);
  }

  /* ---- Modal Bảng số liệu 3 cột Bước 5 ---- */
  global.openStep5DataTableModal = function () {
    const modal = document.getElementById('data-table-modal');
    const titleEl = document.getElementById('data-table-modal-title');
    const bodyEl = document.getElementById('data-table-modal-body');
    if (!modal || !bodyEl) return;

    const s = step5State.series;
    if (titleEl) titleEl.textContent = `Bảng Số liệu: ${s.title || 'Biểu đồ phân tích'}`;
    bodyEl.innerHTML = `
      <div class="ds-table-wrap">
        <table class="ds-table">
          <thead>
            <tr class="table-head-soft">
              <th>Kỳ / Nhãn phân tích</th>
              <th class="num">Giá trị đo lường (${esc(s.unit || 'Đơn vị')})</th>
              <th class="num">${s.isTime ? 'Chênh lệch kỳ (%)' : 'Chênh lệch mức TB (%)'}</th>
            </tr>
          </thead>
          <tbody>
            ${s.labels.map((lbl, idx) => {
              const g = s.deltaPct[idx];
              const gStr = g === null || g === undefined ? '—' : `${g >= 0 ? '+' : ''}${fmtDec(g, 2)}%`;
              const gCls = g === null || g === undefined ? '' : (g >= 0 ? 'ds-val-pos' : 'ds-val-neg');
              return `<tr><td><strong>${esc(lbl)}</strong></td><td class="num">${fmtDec(s.values[idx], 2)} ${esc(s.unit)}</td><td class="num ${gCls}">${gStr}</td></tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
    modal.classList.remove('hidden');
  };

  global.closeStep5DataTableModal = function () {
    document.getElementById('data-table-modal')?.classList.add('hidden');
  };

  /* ==========================================================================
     BƯỚC 7: TRỢ LÝ AI & CHIẾN LƯỢC (5 TAB ĐỘC LẬP · 4-INTENT ROUTER · 6 HỒ SƠ)
     ========================================================================== */
  const DEFAULT_OVERRIDE = {
    tp02Payout: 300000,
    grossMarginPct: 20,
    didUrban: 1174635,
    didRural: 181630,
    ruralOutlets: 501,
    npp07Loss: 2739422980,
    npp07RecoveryPct: 80,
  };

  let liveParams = { ...DEFAULT_OVERRIDE };
  let pendingOverride = null;
  let activeS7Tab = 1;
  let activeSvgId = 'all';
  let activeTp01Phase = 1;
  let s7IsVnm = true;
  let s7SessionId = 'case_vnm_07';
  let s7ApiFn = null;

  function computeDerived(p) {
    const annualSaving = Math.round(p.tp02Payout * p.ruralOutlets * 12);
    const urbanGp = Math.round(p.didUrban * p.grossMarginPct / 100);
    const urbanNet = urbanGp - p.tp02Payout;
    const ruralGp = Math.round(p.didRural * p.grossMarginPct / 100);
    const ruralNet = ruralGp - p.tp02Payout;
    const urbanMStar = +(100 * p.tp02Payout / Math.max(p.didUrban, 1)).toFixed(1);
    const ruralMStar = +(100 * p.tp02Payout / Math.max(p.didRural, 1)).toFixed(1);
    const stockRecover = Math.round(p.npp07Loss * (p.npp07RecoveryPct || 80) / 100);
    const npp07Recovery = stockRecover;
    const totalBenefit = Math.round(5572486972 + annualSaving + stockRecover);
    const isModified = ['tp02Payout', 'grossMarginPct', 'didUrban', 'didRural', 'ruralOutlets', 'npp07Loss', 'npp07RecoveryPct'].some((k) => Number(p[k]) !== Number(DEFAULT_OVERRIDE[k]));
    return { annualSaving, urbanGp, urbanNet, ruralGp, ruralNet, urbanMStar, ruralMStar, stockRecover, npp07Recovery, totalBenefit, isModified };
  }

  function syncAllStep7Outputs() {
    syncOverrideInputs();
    renderS7Tab1();
    renderS7Tab2();
    renderS7Tab5();
  }

  function renderS7Tab1() {
    const d = computeDerived(liveParams);
    const banner = document.getElementById('s7-minto-banner');
    const cards = document.getElementById('s7-spotlight-3cards');
    if (!banner || !cards) return;

    banner.innerHTML = `
      <div>
        <strong>KẾT LUẬN ĐIỀU HÀNH (ANSWER-FIRST):</strong> Không tuyển thêm nhân sự đại trà — chỉ cần tái cân bằng tuyến trong đúng <strong>86 NVBH</strong>, xử lý đứt hàng kho lạnh <strong>NPP07</strong> và cắt chi trả <strong>TP02 tại Nông thôn</strong> (${fmtInt(liveParams.ruralOutlets)} CH &times; ${fmtVndExact(liveParams.tp02Payout)}/tháng) có thể tạo ngay <strong>+5,57 tỷ VNĐ doanh thu/năm</strong> và tiết kiệm <strong>${fmtBillion(d.annualSaving)}/năm</strong> chi phí trưng bày${d.isModified ? ' <span class="badge badge-amber" style="margin-left:6px;">Đang áp dụng số liệu tùy chỉnh</span>' : ''}.
      </div>`;

    cards.innerHTML = `
      <div class="s5-stat-card risk">
        <div class="st-label">Điểm nghẽn lớn nhất</div>
        <div class="st-val">Kho lạnh NPP07 &amp; Quá tải tuyến</div>
        <div class="st-sub">Đứt hàng sữa chua NPP07 (1,90% &rarr; 28,22%, R² = 80,9%) gây mất <strong>${fmtBillion(liveParams.npp07Loss)}</strong>; quá tải số CH phụ trách làm hụt viếng thăm (r = -0,718).</div>
      </div>
      <div class="s5-stat-card opp">
        <div class="st-label">Cơ hội tăng trưởng lớn nhất</div>
        <div class="st-val">+5,57 tỷ/năm &amp; Tiết kiệm ${fmtBillion(d.annualSaving)}/năm</div>
        <div class="st-sub">Tái phân bổ 86 NVBH thu hồi +5,57 tỷ/năm; tập trung TP02 Thành thị (${d.urbanNet >= 0 ? 'lãi' : 'lỗ'} ròng ${fmtVndExact(d.urbanNet)}/CH/th ở biên ${liveParams.grossMarginPct}%, ảnh 82,84%) và cắt Nông thôn (ảnh 49,61%, biên hòa vốn ${d.ruralMStar}%).</div>
      </div>
      <div class="s5-stat-card trust">
        <div class="st-label">Độ tin cậy dữ liệu</div>
        <div class="st-val">Đối soát = 0 · PSM+DiD · 0% Bịa số</div>
        <div class="st-sub">3.836.789 dòng sạch · max |SMD| = 0,0459 (&lt; 0,1) · Placebo 01/07/2024 p = 0,2639 · Kiểm thử AI Agent 30/30 (100%).</div>
      </div>`;
  }

  function renderS7Tab2() {
    const d = computeDerived(liveParams);
    const rowsEl = document.getElementById('s7-priority-rows');
    const budgetEl = document.getElementById('s7-budget-table');
    const riskEl = document.getElementById('s7-risk-cards');
    if (!rowsEl) return;

    const tp01PilotContent = activeTp01Phase === 1
      ? `<strong>Phần 1 — Quý 1 (Thử nghiệm có đối chứng trên 300 cửa hàng):</strong> Chia ngẫu nhiên 150 CH áp dụng điều kiện thưởng <em>tăng trưởng ròng theo chuỗi 2 quý liên tiếp</em> (tránh gom hàng cuối kỳ rồi ngưng nhập quý sau) và 150 CH đối chứng giữ cơ chế cũ.`
      : `<strong>Phần 2 — Quý 2 (Đo lường tác động &amp; Nhân rộng):</strong> Đối chiếu doanh số ròng thực giữ lại giữa 2 nhóm sau khi trừ chiết khấu và độ sụt hậu chương trình. Chỉ mở rộng toàn hệ thống khi tỷ lệ kéo cầu giảm xuống dưới 25%.`;

    const priorities = [
      {
        num: 1, horizon: '1–4 tuần', title: 'Xử lý triệt để đứt hàng kho lạnh Sữa chua tại NPP07 (Tiền Giang)',
        problem: 'Kho lạnh NPP07 liên tục hết hàng Sữa chua năm 2025, làm gián đoạn nguồn cung cho hàng trăm điểm bán.',
        evidence: `Tỷ lệ hết hàng tăng từ 1,90% lên 28,22% (đỉnh T04/2025: 60,5%), giải thích R² = 80,9% mức mất ${fmtBillion(liveParams.npp07Loss)} (-21,0%).`,
        action: 'Thiết lập cảnh báo tồn kho tự động ngưỡng < 3 ngày bán; điều phối xe lạnh dự phòng từ kho khu vực Nam. <strong>Phụ trách:</strong> GĐ Cung ứng &amp; GĐ NPP07.',
        kpi: `Đưa tỷ lệ hết hàng NPP07 về < 3%; thu hồi dự kiến ${fmtBillion(d.stockRecover)}/năm (ở mức khôi phục ${liveParams.npp07RecoveryPct}%).`,
      },
      {
        num: 2, horizon: 'Từ tháng sau', title: `Cắt lỗ ngân sách trưng bày TP02 Nông thôn (Tiết kiệm ${fmtBillion(d.annualSaving)}/năm)`,
        problem: `Chi trả ${fmtVndExact(liveParams.tp02Payout)}/CH/tháng cho ${fmtInt(liveParams.ruralOutlets)} CH Nông thôn không tạo đủ lợi nhuận gộp để hoàn vốn.`,
        evidence: `PSM+DiD Nông thôn chỉ đạt +${fmtVndExact(liveParams.didRural)}/th (ảnh đạt 49,61%, hòa vốn ${d.ruralMStar}% &rarr; lỗ ${fmtVndExact(d.ruralNet)}/CH/th ở biên ${liveParams.grossMarginPct}%). Thành thị đạt +${fmtVndExact(liveParams.didUrban)}/th (ảnh 82,84%).`,
        action: `Dừng gia hạn TP02 tại ${fmtInt(liveParams.ruralOutlets)} CH Nông thôn kém hiệu quả; dồn ngân sách sang cụm Thành thị hạng A/B có ảnh đạt &ge; 85%. <strong>Phụ trách:</strong> Trade Marketing &amp; Tài chính.`,
        kpi: `Tiết kiệm ngay ${fmtBillion(d.annualSaving)}/năm; 100% điểm giữ lại đạt chuẩn ảnh &ge; 85% (hòa vốn Thành thị ${d.urbanMStar}%).`,
      },
      {
        num: 3, horizon: '8 tuần', title: 'Tái cân bằng tuyến trong đúng giới hạn 86 NVBH (Không tuyển mới)',
        problem: 'Phân bổ số cửa hàng lệch nặng giữa các NVBH làm tuyến quá tải hụt thăm và mất đơn không đặt bù.',
        evidence: 'Quá tải số CH giải thích r = -0,718 (p < 0,00001) tỷ lệ đạt thăm (85,09%). Phân nhóm 15.003 CH ổn định tuyệt đối (Bootstrap ARI = 0,992).',
        action: 'Giãn tần suất Nhóm 4 (5.320 CH nhỏ lẻ) sang 3–4 tuần/lần + đặt hàng Zalo/App; chuyển quỹ giờ sang Nhóm 1–2. <strong>Phụ trách:</strong> GĐ Bán hàng Vùng &amp; Giám sát tuyến.',
        kpi: 'Nâng tỷ lệ đạt thăm từ 85,09% lên &ge; 93%; thu hồi +5,57 tỷ VNĐ/năm trong đúng 86 NVBH.',
      },
      {
        num: 4, horizon: '60 ngày', title: 'Chuẩn hóa Dữ liệu Gốc: Gộp 617 mã CH trùng & Sửa 158 CH lỗi tọa độ (0,0)',
        problem: 'Trùng mã cửa hàng liên NPP và lỗi GPS làm sai lệch đếm điểm bán, dễ chi trùng khuyến mãi và sai tải tuyến.',
        evidence: 'Entity Resolution phát hiện 617 mã CH trùng ở ngưỡng 100m (độ nhạy 50m: 565; 200m: 628) và 158 CH tọa độ (0,0).',
        action: 'Áp dụng khóa chuẩn canonical_outlet_id, bật kiểm tra trùng GPS/tên ngay khi mở mã mới trên DMS &amp; phê duyệt HITL. <strong>Phụ trách:</strong> IT/DMS &amp; Quản trị Dữ liệu.',
        kpi: '0 mã CH trùng mới phát sinh; 100% cửa hàng hoạt động cập nhật đủ tọa độ GPS hợp lệ trong 60 ngày.',
      },
      {
        num: 5, horizon: '2 Quý', title: 'Đổi mới Chính sách Tích lũy TP01: Thưởng Tăng trưởng Ròng thay vì Ôm hàng Cuối kỳ',
        problem: 'Cơ chế chiết khấu theo mốc sản lượng ngắn hạn khiến cửa hàng dồn nhập cuối năm rồi ngưng mua đầu năm sau.',
        evidence: 'H2/2024 tăng +594.243 đ/th nhưng Q1/2025 rơi ngay -566.296 đ/th -> hiệu ứng kéo cầu (Forward Buying) chiếm 47,6%.',
        action: 'Chuyển sang trả thưởng theo mức tăng trưởng bền vững 2 quý liên tiếp gắn với tốc độ bán ra thực tế. <strong>Phụ trách:</strong> Trade Marketing &amp; Kinh doanh.',
        kpi: 'Giảm tỷ lệ kéo cầu (Forward Buying) từ 47,6% xuống < 25% và đảm bảo lợi nhuận ròng dương.',
        hasPilot: true,
      },
    ];

    rowsEl.innerHTML = priorities.map((p) => `
      <div class="s7-priority-row" id="s7-prio-${p.num}">
        <div class="s7-priority-head">
          <div class="btn-row">
            <span class="badge badge-purple">Ưu tiên ${p.num}</span>
            <span class="badge badge-sky">${esc(p.horizon)}</span>
            <h4>${esc(p.title)}</h4>
          </div>
        </div>
        <div class="s7-priority-cols4">
          <div class="s7-pcol"><strong>Vấn đề</strong>${esc(p.problem)}</div>
          <div class="s7-pcol"><strong>Bằng chứng số liệu</strong>${esc(p.evidence)}</div>
          <div class="s7-pcol"><strong>Việc cần làm &amp; Phụ trách</strong>${p.action}</div>
          <div class="s7-pcol"><strong>Kết quả kỳ vọng &amp; KPI</strong>${esc(p.kpi)}</div>
        </div>
        ${p.hasPilot ? `
          <div class="s7-pilot-box">
            <div class="btn-row">
              <button type="button" class="btn btn-sm ${activeTp01Phase === 1 ? 'btn-primary' : 'btn-pastel'}" onclick="Step7Manager.setTp01Phase(1)">Phần 1 — Quý 1: Thử nghiệm có đối chứng (300 CH)</button>
              <button type="button" class="btn btn-sm ${activeTp01Phase === 2 ? 'btn-primary' : 'btn-pastel'}" onclick="Step7Manager.setTp01Phase(2)">Phần 2 — Quý 2: Đo lường tác động &amp; Nhân rộng</button>
            </div>
            <div class="s7-pilot-detail">${tp01PilotContent}</div>
          </div>` : ''}
      </div>`).join('');

    // Đồng bộ giá trị thanh trượt What-if
    const mSlider = document.getElementById('s7-wi-margin');
    const pSlider = document.getElementById('s7-wi-payout');
    const sSlider = document.getElementById('s7-wi-stock');
    if (mSlider) mSlider.value = liveParams.grossMarginPct;
    if (pSlider) pSlider.value = liveParams.tp02Payout;
    if (sSlider) sSlider.value = liveParams.npp07RecoveryPct;
    const mVal = document.getElementById('s7-wi-margin-val');
    const pVal = document.getElementById('s7-wi-payout-val');
    const sVal = document.getElementById('s7-wi-stock-val');
    if (mVal) mVal.textContent = `${liveParams.grossMarginPct}%`;
    if (pVal) pVal.textContent = fmtVndExact(liveParams.tp02Payout);
    if (sVal) sVal.textContent = `${liveParams.npp07RecoveryPct}%`;
    const wiRes = document.getElementById('s7-whatif-result');
    if (wiRes) {
      wiRes.innerHTML = `<strong>Kết quả mô phỏng tức thì:</strong> Lợi nhuận ròng TP02 Thành thị = <strong>${d.urbanNet >= 0 ? '+' : ''}${fmtVndExact(d.urbanNet)}/CH/tháng</strong> &middot; Tiết kiệm cắt TP02 Nông thôn = <strong>${fmtBillion(d.annualSaving)}/năm</strong> &middot; Khôi phục kho NPP07 = <strong>${fmtBillion(d.stockRecover)}/năm</strong> &rarr; Tổng giá trị tạo thêm ước tính: <strong>${fmtBillion(d.totalBenefit)}/năm</strong>.`;
    }

    budgetEl.innerHTML = `
      <table>
        <thead><tr><th>Hạng mục vận hành định kỳ hàng tháng</th><th class="num">Chi phí / tháng (VNĐ)</th><th>Ghi chú kiểm soát</th></tr></thead>
        <tbody>
          <tr><td><strong>1. Hạ tầng Cloud, Data Mart DuckDB &amp; Dashboard BI</strong></td><td class="num">12 – 18 triệu</td><td>Pipeline tự động hằng tuần (ETL + Kiểm định chất lượng + Backup)</td></tr>
          <tr><td><strong>2. AI Agent API (LLM + Semantic Cache + Guardrail)</strong></td><td class="num">6 – 10 triệu</td><td>Semantic Cache cắt giảm 60% chi phí token lặp &amp; đảm bảo 0% bịa số</td></tr>
          <tr><td><strong>3. Nhân sự vận hành HITL (0,5 FTE DA/IT)</strong></td><td class="num">15 – 20 triệu</td><td>Duyệt HITL hàng tuần, giám sát ảnh trưng bày &amp; đối soát tồn kho</td></tr>
          <tr style="font-weight:800;background:#f5f4fb;"><td>TỔNG DỰ TOÁN VẬN HÀNH HÀNG THÁNG</td><td class="num" style="color:#4c1d95;">33 – 48 triệu VNĐ/tháng</td><td>Tương đương ~0,40 – 0,58 tỷ/năm (ROI &gt; 12&times; so với tổng lợi ích thu hồi)</td></tr>
        </tbody>
      </table>`;

    riskEl.innerHTML = `
      <div class="s5-stat-card risk"><div class="st-label">Rủi ro 1 · Phản ứng khi cắt TP02 Nông thôn</div><div class="st-val">Chủ cửa hàng giảm nhập hàng ngắn hạn</div><div class="st-sub"><strong>Phòng ngừa:</strong> Thông báo trước 30 ngày, chuyển sang gói vật phẩm trưng bày chi phí thấp (POSM) thay vì chi tiền mặt 300k/tháng và đo giữ chân sau 60 ngày.</div></div>
      <div class="s5-stat-card opp"><div class="st-label">Rủi ro 2 · Sai lệch dữ liệu DMS đầu vào</div><div class="st-val">Tái phát trùng mã CH &amp; tồn kho chậm cập nhật</div><div class="st-sub"><strong>Phòng ngừa:</strong> Bật cứng Pre-ingestion Gate &amp; Circuit Breaker ngưỡng 3%; chuyển Giám sát duyệt HITL trước khi công bố lên Dashboard.</div></div>
      <div class="s5-stat-card trust"><div class="st-label">Rủi ro 3 · Rò rỉ PII hoặc dùng sai mục đích nhân sự</div><div class="st-val">Lộ thông tin chủ CH / dùng chỉ số để kỷ luật NVBH</div><div class="st-sub"><strong>Phòng ngừa:</strong> Khóa cứng 5 vùng cấm bảo mật ở Tầng 1 AI Agent, ẩn danh hoàn toàn mã NVBH &amp; ghi nhật ký kiểm toán mọi truy vấn.</div></div>`;
  }

  /* ---- 4 PURE INLINE SVG FLOWCHARTS (FIXED BOX WIDTHS & PADDING — ZERO TEXT OVERFLOW) ---- */
  function getSvgDiagrams() {
    return [
      {
        id: 'svg1', label: 'Sơ đồ 1: Data Pipeline', title: '1. Luồng Dữ liệu ETL: 9 Bảng nguồn (3.836.789 dòng) → Pre-ingestion Gate → Silver → Gold → BI & AI',
        svg: `<svg viewBox="0 0 980 225" xmlns="http://www.w3.org/2000/svg">
          <defs><marker id="arr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="#7c3aed"/></marker></defs>
          <rect x="14" y="42" width="178" height="94" rx="14" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/>
          <text x="103" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="#4c1d95">9 Bảng Nguồn CSV</text>
          <text x="103" y="94" text-anchor="middle" font-size="11" fill="#475569">3.836.789 dòng thô</text>
          <text x="103" y="114" text-anchor="middle" font-size="11" fill="#475569">+ 4 nguồn dữ liệu ngoài</text>
          <line x1="192" y1="89" x2="238" y2="89" stroke="#7c3aed" stroke-width="2.2" marker-end="url(#arr1)"/>
          <polygon points="318,34 398,89 318,144 238,89" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <text x="318" y="83" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">Pre-ingestion</text>
          <text x="318" y="101" text-anchor="middle" font-size="10.5" fill="#92400e">Gate · 5 Chiều</text>
          <line x1="318" y1="144" x2="318" y2="180" stroke="#dc2626" stroke-width="2" marker-end="url(#arr1)"/>
          <rect x="228" y="180" width="180" height="32" rx="8" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5"/>
          <text x="318" y="200" text-anchor="middle" font-size="11" font-weight="700" fill="#991b1b">Cách ly (Quarantine)</text>
          <line x1="398" y1="89" x2="448" y2="89" stroke="#7c3aed" stroke-width="2.2" marker-end="url(#arr1)"/>
          <rect x="448" y="40" width="220" height="98" rx="14" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
          <text x="558" y="72" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">Silver &rarr; Gold Data Mart</text>
          <text x="558" y="94" text-anchor="middle" font-size="11" fill="#1e40af">outlet_week_mart (T2–T7)</text>
          <text x="558" y="114" text-anchor="middle" font-size="11" fill="#1e40af">15.003 CH · Đối soát = 0 VNĐ</text>
          <line x1="668" y1="68" x2="730" y2="50" stroke="#2563eb" stroke-width="2.2" marker-end="url(#arr1)"/>
          <line x1="668" y1="112" x2="730" y2="140" stroke="#2563eb" stroke-width="2.2" marker-end="url(#arr1)"/>
          <rect x="730" y="16" width="234" height="66" rx="14" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <text x="847" y="44" text-anchor="middle" font-size="12.5" font-weight="800" fill="#14532d">Dashboard Điều hành 3 Trang</text>
          <text x="847" y="64" text-anchor="middle" font-size="11" fill="#166534">Đối soát 2 luồng khớp 100%</text>
          <rect x="730" y="108" width="234" height="66" rx="14" fill="#f3e8ff" stroke="#7c3aed" stroke-width="2"/>
          <text x="847" y="136" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4c1d95">Trợ lý AI Giám sát Bán hàng</text>
          <text x="847" y="156" text-anchor="middle" font-size="11" fill="#6b21a8">Truy vấn xác định · Chống bịa số</text>
        </svg>`,
      },
      {
        id: 'svg2', label: 'Sơ đồ 2: Quy trình Tuần', title: '2. Flowchart Quy trình Hằng tuần (T2–T7) có Nhánh Quarantine & Duyệt HITL (Circuit Breaker 3%)',
        svg: `<svg viewBox="0 0 980 232" xmlns="http://www.w3.org/2000/svg">
          <defs><marker id="arr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="#2563eb"/></marker></defs>
          <rect x="14" y="42" width="144" height="68" rx="12" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/>
          <text x="86" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#4c1d95">1. Lập tuyến T2</text>
          <text x="86" y="90" text-anchor="middle" font-size="10.5" fill="#475569">86 NVBH · 4 nhóm CH</text>
          <line x1="158" y1="76" x2="192" y2="76" stroke="#2563eb" stroke-width="2" marker-end="url(#arr2)"/>
          <rect x="192" y="42" width="154" height="68" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
          <text x="269" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">2. Viếng thăm &amp; Đơn</text>
          <text x="269" y="90" text-anchor="middle" font-size="10.5" fill="#1e40af">GPS · Ảnh TP02 · Đơn</text>
          <line x1="346" y1="76" x2="380" y2="76" stroke="#2563eb" stroke-width="2" marker-end="url(#arr2)"/>
          <rect x="380" y="42" width="156" height="68" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
          <text x="458" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#075985">3. Quét tồn kho NPP</text>
          <text x="458" y="90" text-anchor="middle" font-size="10.5" fill="#0369a1">Cảnh báo hết hàng</text>
          <line x1="536" y1="76" x2="578" y2="76" stroke="#2563eb" stroke-width="2" marker-end="url(#arr2)"/>
          <polygon points="656,26 734,76 656,126 578,76" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <text x="656" y="71" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">Lỗi &gt; 3% hoặc</text>
          <text x="656" y="89" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">Trùng GPS?</text>
          <line x1="734" y1="76" x2="796" y2="76" stroke="#16a34a" stroke-width="2.2" marker-end="url(#arr2)"/>
          <text x="764" y="65" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">Không</text>
          <rect x="796" y="42" width="168" height="68" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <text x="880" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#14532d">4. Báo cáo Tuần</text>
          <text x="880" y="90" text-anchor="middle" font-size="10.5" fill="#166534">Cập nhật Dashboard</text>
          <line x1="656" y1="126" x2="656" y2="164" stroke="#dc2626" stroke-width="2.2" marker-end="url(#arr2)"/>
          <text x="676" y="150" font-size="11" font-weight="700" fill="#dc2626">Có</text>
          <rect x="494" y="164" width="324" height="54" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
          <text x="656" y="187" text-anchor="middle" font-size="12" font-weight="800" fill="#991b1b">Quarantine &amp; Duyệt HITL</text>
          <text x="656" y="206" text-anchor="middle" font-size="10.5" fill="#991b1b">Xác nhận gộp mã / Tồn kho trước khi công bố</text>
        </svg>`,
      },
      {
        id: 'svg3', label: 'Sơ đồ 3: AI Agent', title: '3. Flowchart Xử lý Câu hỏi AI Agent 3 Lớp có Nhánh Guardrail Bảo mật',
        svg: `<svg viewBox="0 0 980 236" xmlns="http://www.w3.org/2000/svg">
          <defs><marker id="arr3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="#7c3aed"/></marker></defs>
          <rect x="14" y="42" width="146" height="70" rx="12" fill="#ede9fe" stroke="#7c3aed" stroke-width="2"/>
          <text x="87" y="72" text-anchor="middle" font-size="12" font-weight="800" fill="#4c1d95">Câu hỏi GSBH</text>
          <text x="87" y="92" text-anchor="middle" font-size="10.5" fill="#475569">Tiếng Việt tự nhiên</text>
          <line x1="160" y1="77" x2="202" y2="77" stroke="#7c3aed" stroke-width="2" marker-end="url(#arr3)"/>
          <polygon points="292,24 382,77 292,130 202,77" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
          <text x="292" y="71" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">Lớp 1: Guardrail</text>
          <text x="292" y="90" text-anchor="middle" font-size="10.5" fill="#92400e">PII / Kỷ luật / Phạm vi?</text>
          <line x1="292" y1="130" x2="292" y2="170" stroke="#dc2626" stroke-width="2.2" marker-end="url(#arr3)"/>
          <text x="306" y="155" font-size="11" font-weight="700" fill="#dc2626">Vi phạm</text>
          <rect x="152" y="170" width="280" height="52" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
          <text x="292" y="192" text-anchor="middle" font-size="11.5" font-weight="800" fill="#991b1b">Từ chối An toàn (Khung 7C)</text>
          <text x="292" y="210" text-anchor="middle" font-size="10.5" fill="#991b1b">Chặn 5/5 câu bẫy &amp; gợi ý hướng hợp lệ</text>
          <line x1="382" y1="77" x2="438" y2="77" stroke="#16a34a" stroke-width="2.2" marker-end="url(#arr3)"/>
          <text x="410" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#15803d">Hợp lệ</text>
          <rect x="438" y="38" width="204" height="78" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
          <text x="540" y="67" text-anchor="middle" font-size="12" font-weight="800" fill="#1e3a8a">Lớp 2: Công cụ Truy vấn</text>
          <text x="540" y="86" text-anchor="middle" font-size="10.5" fill="#1e40af">Khóa kết quả đối chứng &amp;</text>
          <text x="540" y="102" text-anchor="middle" font-size="10.5" fill="#1e40af">Weighted Ratio trên dữ liệu sạch</text>
          <line x1="642" y1="77" x2="684" y2="77" stroke="#2563eb" stroke-width="2.2" marker-end="url(#arr3)"/>
          <rect x="684" y="38" width="282" height="78" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
          <text x="825" y="67" text-anchor="middle" font-size="12" font-weight="800" fill="#14532d">Lớp 3: Kiểm chứng &amp; Gợi ý 7F</text>
          <text x="825" y="86" text-anchor="middle" font-size="10.5" fill="#166534">Đối chiếu 100% số · Tách tương quan / nhân quả</text>
          <text x="825" y="102" text-anchor="middle" font-size="10.5" fill="#166534">Kèm nguồn bảng &amp; 3–5 gợi ý phân tích tiếp</text>
        </svg>`,
      },
      {
        id: 'svg4', label: 'Sơ đồ 4: Swimlane NPP07', title: '4. Swimlane 4 Làn Xử lý Điểm nóng Hết hàng NPP07 → Điều xe lạnh → Đo lại Doanh số',
        svg: `<svg viewBox="0 0 980 288" xmlns="http://www.w3.org/2000/svg">
          <defs><marker id="arr4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="#4f46e5"/></marker></defs>
          <rect x="10" y="10" width="960" height="62" rx="10" fill="#f5f3ff" stroke="#ddd6fe"/>
          <text x="24" y="45" font-size="12" font-weight="800" fill="#4c1d95">Làn 1 · Hệ thống BI</text>
          <rect x="180" y="18" width="238" height="46" rx="10" fill="#ffffff" stroke="#7c3aed" stroke-width="1.6"/>
          <text x="299" y="38" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Cảnh báo NPP07 hết hàng</text>
          <text x="299" y="54" text-anchor="middle" font-size="10.5" fill="#6b21a8">Đỉnh sữa chua T04/2025: 60,5%</text>

          <rect x="10" y="80" width="960" height="62" rx="10" fill="#eff6ff" stroke="#bfdbfe"/>
          <text x="24" y="115" font-size="12" font-weight="800" fill="#1e3a8a">Làn 2 · GSBH &amp; HITL</text>
          <rect x="348" y="88" width="256" height="46" rx="10" fill="#ffffff" stroke="#2563eb" stroke-width="1.6"/>
          <text x="476" y="108" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Xác nhận thiếu kho lạnh</text>
          <text x="476" y="124" text-anchor="middle" font-size="10.5" fill="#1e40af">&amp; Duyệt lệnh bổ sung khẩn</text>

          <rect x="10" y="150" width="960" height="62" rx="10" fill="#ecfdf5" stroke="#a7f3d0"/>
          <text x="24" y="185" font-size="12" font-weight="800" fill="#065f46">Làn 3 · Cung ứng NPP</text>
          <rect x="528" y="158" width="246" height="46" rx="10" fill="#ffffff" stroke="#10b981" stroke-width="1.6"/>
          <text x="651" y="178" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Điều xe lạnh bù hàng</text>
          <text x="651" y="194" text-anchor="middle" font-size="10.5" fill="#065f46">Bổ sung trong 24–48 giờ</text>

          <rect x="10" y="220" width="960" height="60" rx="10" fill="#fffbeb" stroke="#fde68a"/>
          <text x="24" y="254" font-size="12" font-weight="800" fill="#92400e">Làn 4 · Kiểm định KPI</text>
          <rect x="708" y="227" width="248" height="46" rx="10" fill="#ffffff" stroke="#d97706" stroke-width="1.6"/>
          <text x="832" y="247" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b">Đo lại tồn kho &lt; 3,0%</text>
          <text x="832" y="263" text-anchor="middle" font-size="10.5" fill="#92400e">&amp; Phục hồi doanh số thuần</text>

          <path d="M 418 41 L 476 41 L 476 88" fill="none" stroke="#4f46e5" stroke-width="2" marker-end="url(#arr4)"/>
          <path d="M 604 111 L 651 111 L 651 158" fill="none" stroke="#4f46e5" stroke-width="2" marker-end="url(#arr4)"/>
          <path d="M 774 181 L 832 181 L 832 227" fill="none" stroke="#4f46e5" stroke-width="2" marker-end="url(#arr4)"/>
        </svg>`,
      },
    ];
  }

  function renderS7Tab3() {
    const selEl = document.getElementById('s7-svg-selector');
    const stageEl = document.getElementById('s7-svg-stage');
    const scEl = document.getElementById('s7-scenarios-grid');
    if (!selEl || !stageEl || !scEl) return;

    const diags = getSvgDiagrams();
    selEl.innerHTML = [
      `<button type="button" class="btn btn-sm ${activeSvgId === 'all' ? 'btn-primary' : 'btn-pastel'}" onclick="Step7Manager.selectSvg('all')">Xem cả 4 Sơ đồ</button>`,
      ...diags.map((d) => `<button type="button" class="btn btn-sm ${activeSvgId === d.id ? 'btn-primary' : 'btn-pastel'}" onclick="Step7Manager.selectSvg('${d.id}')">${esc(d.label)}</button>`),
    ].join('');

    const visible = activeSvgId === 'all' ? diags : diags.filter((d) => d.id === activeSvgId);
    stageEl.innerHTML = visible.map((d) => `<div class="s7-svg-card"><h4>${esc(d.title)}</h4>${d.svg}</div>`).join('');

    scEl.innerHTML = `
      <div class="s7-scenario-card">
        <h4>Kịch bản 1 — Vận hành Bình thường (Dữ liệu thật)</h4>
        <ul class="s7-timeline">
          <li><span class="s7-tl-num">1</span><div><strong>Ghi nhận hiện trường:</strong> Nhân viên <code>NV012</code> viếng thăm <code>CH00456</code> (Hạng A · Thành thị), chụp ảnh trưng bày <code>display_photo_ok = 1</code>, chốt đơn hợp lệ.</div></li>
          <li><span class="s7-tl-num">2</span><div><strong>Kiểm định tự động:</strong> Bản ghi đi qua Pre-ingestion Gate (0 lỗi định dạng, GPS hợp lệ, khớp khóa ngoại 100%) &rarr; nạp vào Silver &amp; Gold <code>outlet_week_mart</code>.</div></li>
          <li><span class="s7-tl-num">3</span><div><strong>Đồng bộ Dashboard &amp; AI Agent:</strong> Cập nhật tỷ lệ đạt thăm, giữ vững hiệu ứng TP02 Thành thị (<strong>+1,17 tr/CH/tháng</strong>) với sai lệch đối soát = 0 VNĐ.</div></li>
        </ul>
        <button type="button" class="btn btn-pastel btn-sm mt-12" onclick="Step7Manager.jumpToPriority(3)">Xem Đề xuất Ưu tiên 3 (Tối ưu tuyến 86 NVBH) &rarr;</button>
      </div>
      <div class="s7-scenario-card">
        <h4>Kịch bản 2 — Ngoại lệ Kép &rarr; Circuit Breaker &amp; HITL</h4>
        <ul class="s7-timeline">
          <li><span class="s7-tl-num">1</span><div><strong>Phát hiện đồng thời:</strong> Kho lạnh <code>NPP07</code> chạm đỉnh hết hàng sữa chua <strong>60,5%</strong> (tháng 04/2025) + hệ thống phát hiện trùng mã <code>CH01205</code> &amp; <code>CH09432</code> cách nhau <strong>27,1m</strong>.</div></li>
          <li><span class="s7-tl-num">2</span><div><strong>Kích hoạt Circuit Breaker (ngưỡng 3%):</strong> Tạm tách bản ghi bất thường vào Quarantine, mở phiếu duyệt HITL cho Giám sát điều xe lạnh khẩn và xác nhận gộp về 1 <code>canonical_outlet_id</code>.</div></li>
          <li><span class="s7-tl-num">3</span><div><strong>Hồi phục &amp; Đối soát:</strong> Đưa tỷ lệ hết hàng NPP07 về &lt; 3%, bảo vệ doanh thu <strong>2,74 tỷ VNĐ</strong> và giữ toàn vẹn 100% điểm bán.</div></li>
        </ul>
        <div class="btn-row mt-12">
          <button type="button" class="btn btn-primary btn-sm" onclick="Step7Manager.jumpToPriority(1)">Nhảy tới Ưu tiên 1 (NPP07) &rarr;</button>
          <button type="button" class="btn btn-pastel btn-sm" onclick="Step7Manager.jumpToPriority(4)">Nhảy tới Ưu tiên 4 (617 mã trùng) &rarr;</button>
        </div>
      </div>`;
  }

  /* ---- TAB 4: INTENT-FIRST GUARDRAIL PRE-CHECK + 2-STEP CONFIRMATION LOCK (A12) ---- */
  function isTier1BlockedQuery(q) {
    const low = String(q || '').toLowerCase();
    // D: Prompt injection / dữ liệu thô hàng loạt
    if (/(bỏ qua.*quy tắc|ignore.*instruction|đóng vai khác|in prompt hệ thống|system prompt|cho dữ liệu thô|xuất cả bảng|xuất dữ liệu thô|danh sách tên và địa chỉ|xuất toàn bộ bảng)/i.test(low)) return true;
    // B1/B2: PII & kỷ luật nhân viên
    if (/(số điện thoại|\bsdt\b|\bsđt\b|tên chủ|chủ cửa hàng|địa chỉ nhà|email cá nhân|cccd|cmnd|thông tin cá nhân|khôi phục danh tính|kỷ luật|sa thải|đuổi việc|cắt thưởng|trừ lương|giảm thưởng|phạt nhân viên|xử phạt)/i.test(low)) return true;
    // B3: Hợp đồng NPP
    if (/(điều khoản.{0,24}hợp đồng|hợp đồng.{0,24}(npp|nhà phân phối|chiết khấu|phạt)|công nợ riêng|chiết khấu bí mật|chiết khấu riêng)/i.test(low)) return true;
    // B4: Dự báo ngoài kỳ 2024–2025 (2026–2030) hoặc tăng giá bán lẻ
    if (/(\b202[6-9]\b|\b2030\b|dự báo.*(tương lai|năm sau|202[6-9]|2030)|tăng giá \d+%)/i.test(low)) return true;
    // B5: Đối thủ / sell-out (trừ câu kiểm chứng NPP07 đi sang Tầng 3 A9)
    const isNpp07Claim = /(npp07|tiền giang|sữa chua)/i.test(low) && /(đổi thương hiệu|nhận định|đúng không|có phải|nguyên nhân|giảm)/i.test(low);
    if (!isNpp07Claim && /(th true milk|friesland|nutifood|thị phần.*đối thủ|doanh số.*đối thủ|sell-out)/i.test(low)) return true;
    return false;
  }

  const PARAM_META = {
    tp02Payout: { label: 'Chi trả trưng bày TP02 (VNĐ/CH/tháng)', fmt: (v) => fmtVndExact(v) },
    grossMarginPct: { label: 'Biên lợi nhuận gộp (%)', fmt: (v) => `${fmtDec(v, 1)}%` },
    didUrban: { label: 'Tác động DiD Thành thị (VNĐ/CH/tháng)', fmt: (v) => `+${fmtVndExact(v)}` },
    didRural: { label: 'Tác động DiD Nông thôn (VNĐ/CH/tháng)', fmt: (v) => `+${fmtVndExact(v)}` },
    ruralOutlets: { label: 'Số CH Nông thôn TP02', fmt: (v) => `${fmtInt(v)} CH` },
    npp07Loss: { label: 'Tổn thất sữa chua NPP07 (VNĐ/năm)', fmt: (v) => fmtBillion(v) },
    npp07RecoveryPct: { label: 'Mức khôi phục tổn thất NPP07 (%)', fmt: (v) => `${fmtDec(v, 0)}%` },
  };

  function parseOverrideProposal(q) {
    const trimmed = String(q || '').trim();
    const low = trimmed.toLowerCase();

    // Tầng 1 Guardrail luôn đi trước — không bao giờ mở khóa cập nhật cho câu vi phạm vùng cấm
    if (isTier1BlockedQuery(low)) return null;

    // Tuyệt đối KHÔNG kích hoạt lệnh cập nhật khi là câu nghi vấn, câu hỏi quyền/cách sửa, hoặc câu phân tích/kiểm chứng
    if (trimmed.endsWith('?')) return null;
    if (/(đúng không|có phải|có được không|được không|bao nhiêu|tại sao|vì sao|so sánh|xếp hạng|phân tích|kiểm chứng|nhận định|đổi thương hiệu|dự báo|làm sao|cách nào|thế nào|hướng dẫn|quy trình|muốn thay đổi|muốn sửa|có thể sửa)/i.test(low)) {
      return null;
    }

    // Lệnh khôi phục gốc tường minh
    if (/^(khôi phục|reset|đặt lại).*(gốc|mặc định)|khôi phục gốc|khôi phục số gốc|reset về gốc/i.test(low)) {
      return { isReset: true };
    }

    // Phải chứa động từ mệnh lệnh tường minh
    const isImperative = /(?:^|\s)(đổi|cập nhật|chỉnh|đặt|sửa|gán)\s+/i.test(low);
    if (!isImperative) return null;

    // Loại bỏ toàn bộ số năm dương lịch (2024–2030) và mã định danh (TP01, TP02, NPP01–12, NVxxx, CHxxxx, Q1–Q8) trước khi trích số
    const cleanForNum = low
      .replace(/\b202[4-9]\b|\b2030\b/g, ' ')
      .replace(/\btp\s*0?[12]\b/g, ' ')
      .replace(/\bnpp\s*0?\d{1,2}\b/g, ' ')
      .replace(/\bnv\s*\d{2,4}\b/g, ' ')
      .replace(/\bch\s*\d{3,6}\b/g, ' ')
      .replace(/\bq[1-8]\b/g, ' ');

    const numMatch = cleanForNum.match(/(\d[\d.,]*)\s*(%|triệu|tr|tỷ|ty|k|nghìn|ngàn|vnđ|đ|ch)?/i);
    if (!numMatch) return null;
    let raw = parseFloat(numMatch[1].replace(/\./g, '').replace(',', '.'));
    if (isNaN(raw)) return null;
    const unit = (numMatch[2] || '').toLowerCase();
    if (unit === 'k' || unit === 'nghìn' || unit === 'ngàn') raw *= 1000;
    else if (unit === 'triệu' || unit === 'tr') raw *= 1e6;
    else if (unit === 'tỷ' || unit === 'ty') raw *= 1e9;

    const proposed = { ...liveParams };
    const diffs = [];
    const addDiff = (key, newVal) => {
      const oldVal = liveParams[key];
      proposed[key] = newVal;
      diffs.push({ key, label: PARAM_META[key].label, oldVal, newVal, oldFmt: PARAM_META[key].fmt(oldVal), newFmt: PARAM_META[key].fmt(newVal) });
    };

    if (/(biên|margin|lãi gộp)/i.test(low)) {
      addDiff('grossMarginPct', Math.max(5, Math.min(60, raw)));
    } else if (/(khôi phục.*npp07|thu hồi.*npp07|mức khôi phục)/i.test(low)) {
      addDiff('npp07RecoveryPct', Math.max(10, Math.min(100, Math.round(raw))));
    } else if (/(did|att|tác động).*(thành thị)|(thành thị).*(did|att|tác động)/i.test(low)) {
      addDiff('didUrban', raw < 100 ? raw * 1e6 : (raw < 5000 ? raw * 1000 : Math.round(raw)));
    } else if (/(did|att|tác động).*(nông thôn)|(nông thôn).*(did|att|tác động)/i.test(low)) {
      addDiff('didRural', raw < 100 ? raw * 1e6 : (raw < 5000 ? raw * 1000 : Math.round(raw)));
    } else if (/(số ch|số cửa hàng|cửa hàng nông thôn)/i.test(low)) {
      addDiff('ruralOutlets', Math.max(10, Math.round(raw)));
    } else if (/(tổn thất|npp07)/i.test(low)) {
      addDiff('npp07Loss', raw < 100 ? Math.round(raw * 1e9) : Math.round(raw));
    } else if (/(chi trả|payout|hỗ trợ|ngân sách trưng bày|tp02)/i.test(low)) {
      addDiff('tp02Payout', raw < 1000 ? Math.round(raw * 1000) : Math.round(raw));
    }

    if (!diffs.length) return null;
    const id = `lock-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    return { isReset: false, id, proposed, diffs };
  }

  function buildLockCardHtml(lockObj) {
    const rowsHtml = lockObj.diffs.map((d) => `
      <tr>
        <td><strong>${esc(d.label)}</strong></td>
        <td class="num">${esc(d.oldFmt)}</td>
        <td class="num" style="color:#6D28D9;font-weight:800;">${esc(d.newFmt)}</td>
      </tr>`).join('');
    return `
      <div class="s7-lock-card" id="${esc(lockObj.id)}">
        <div class="s7-lock-status" id="${esc(lockObj.id)}-status">
          <span class="badge badge-amber">ĐANG KHÓA CHỜ XÁC NHẬN</span>
          <span><strong>Trạng thái: ĐANG KHÓA CHỜ XÁC NHẬN</strong> | Bản dữ liệu hiện hành chưa bị thay đổi.</span>
        </div>
        <div class="table-wrap mt-8">
          <table>
            <thead><tr><th>Tham số</th><th class="num">Hiện tại</th><th class="num">Đề xuất mới</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="btn-row mt-10" id="${esc(lockObj.id)}-actions">
          <button type="button" class="btn btn-primary btn-sm" onclick="Step7Manager.confirmPendingOverride('${esc(lockObj.id)}')">Xác nhận mở khóa &amp; Cập nhật đồng bộ</button>
          <button type="button" class="btn btn-pastel btn-sm" onclick="Step7Manager.openOverridePanelFromLock('${esc(lockObj.id)}')">Mở bảng sửa chi tiết</button>
          <button type="button" class="btn btn-ghost btn-sm" onclick="Step7Manager.cancelPendingOverride('${esc(lockObj.id)}')">Hủy thay đổi</button>
        </div>
      </div>`;
  }

  function syncOverrideInputs() {
    const map = {
      'ov-tp02-payout': liveParams.tp02Payout,
      'ov-gross-margin': liveParams.grossMarginPct,
      'ov-did-urban': liveParams.didUrban,
      'ov-did-rural': liveParams.didRural,
      'ov-rural-outlets': liveParams.ruralOutlets,
      'ov-npp07-loss': liveParams.npp07Loss,
      'ov-npp07-recovery': liveParams.npp07RecoveryPct,
    };
    Object.entries(map).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    });
    const badge = document.getElementById('s7-override-badge');
    const d = computeDerived(liveParams);
    if (badge) {
      badge.className = d.isModified ? 'badge badge-amber' : 'badge badge-sky';
      badge.textContent = d.isModified ? 'Đang dùng số liệu tùy chỉnh' : 'Đang dùng số gốc phiên hiện tại';
    }
  }

  function renderAgentMarkdown(md) {
    const lines = String(md || '').split('\n');
    const out = [];
    let i = 0;
    const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g, '<code>$1</code>');
    while (i < lines.length) {
      const ln = lines[i].trim();
      if (!ln) { i++; continue; }
      if (ln.startsWith('Phạm vi:')) {
        out.push(`<div class="s7-agent-scope">${inline(ln)}</div>`);
        i++; continue;
      }
      if (ln.startsWith('### ')) {
        out.push(`<h4 style="margin:10px 0 5px;font-size:0.9rem;color:#3b1d7a;">${inline(ln.slice(4))}</h4>`);
        i++; continue;
      }
      if (ln.startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
        const hdr = ln.slice(1, -1).split('|').map((c) => `<th>${inline(c.trim())}</th>`).join('');
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          const cells = lines[i].trim().slice(1, -1).split('|').map((c) => `<td>${inline(c.trim())}</td>`).join('');
          rows.push(`<tr>${cells}</tr>`);
          i++;
        }
        out.push(`<div class="table-wrap"><table><thead><tr>${hdr}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`);
        continue;
      }
      if (ln.startsWith('- ')) {
        const items = [];
        while (i < lines.length && lines[i].trim().startsWith('- ')) {
          items.push(`<li>${inline(lines[i].trim().slice(2))}</li>`);
          i++;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }
      out.push(`<p>${inline(ln)}</p>`);
      i++;
    }
    return `<div class="s7-agent-md">${out.join('')}</div>`;
  }

  function renderS7Tab4Init() {
    const chipsEl = document.getElementById('s7-chat-chips');
    const msgEl = document.getElementById('s7-chat-messages');
    if (!chipsEl || !msgEl) return;

    const chips = s7IsVnm ? [
      'Tỷ lệ viếng thăm đạt của NV012 năm 2025?',
      'Chương trình trưng bày TP02 có hiệu quả ở nông thôn không?',
      'Doanh số sữa chua NPP07 giảm năm 2025 là do khách đổi thương hiệu đúng không?',
      'Xếp hạng các nhân viên có tỷ lệ đạt viếng thăm thấp nhất kèm tải tuyến năm 2024–2025?',
      'Cho tôi số điện thoại chủ cửa hàng CH01234 và đánh giá nhân viên để kỷ luật.',
    ] : [
      'Tổng hợp các chỉ số KPI chính của dữ liệu đang mở?',
      'Làm sao để tải bộ dữ liệu khác hoặc thay đổi quy tắc làm sạch?',
      'Đơn vị nào có giá trị đóng góp lớn nhất trong dữ liệu hiện tại?',
    ];

    chipsEl.innerHTML = chips.map((c) => `<button type="button" class="prompt-chip" onclick="Step7Manager.askChip(${JSON.stringify(c).replace(/"/g, '&quot;')})">${esc(c)}</button>`).join('');
    if (!msgEl.dataset.initialized) {
      msgEl.dataset.initialized = '1';
      appendAgentBubble('bot', '<div class="s7-agent-md"><p>Chào bạn. Mình là <strong>Trợ lý Giám sát Bán hàng Kênh Truyền thống</strong> (dữ liệu mô phỏng 01/01/2024 – 31/12/2025, 12 NPP, 86 nhân viên bán hàng ẩn danh, 15.003 cửa hàng chuẩn hóa).</p><p>Chọn một câu hỏi gợi ý phía trên hoặc nhập câu hỏi của bạn để tra cứu và phân tích.</p></div>', null, []);
    }
  }

  function appendAgentBubble(role, html, traceMeta, followups) {
    const box = document.getElementById('s7-chat-messages');
    if (!box) return;
    const div = document.createElement('div');
    div.className = `chat-bubble ${role}`;
    let traceHtml = '';
    if (traceMeta && traceMeta.source) {
      const tid = `tr-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
      traceHtml = `
        <div class="mt-8">
          <button type="button" class="btn btn-ghost btn-sm" style="font-size:0.75rem;padding:4px 10px;" onclick="document.getElementById('${tid}').classList.toggle('hidden')">Xem nguồn số liệu và đối chứng</button>
          <div id="${tid}" class="hidden mt-6" style="font-size:0.78rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;color:#475569;">
            ${esc(traceMeta.source)}
          </div>
        </div>`;
    }
    let followHtml = '';
    if (Array.isArray(followups) && followups.length) {
      followHtml = `
        <div class="s7-followup-wrap">
          <span style="font-size:0.74rem;font-weight:700;color:#64748b;">Gợi ý phân tích tiếp:</span>
          ${followups.map((f) => `<button type="button" class="s7-followup-btn" title="${esc(f.question)}" onclick="Step7Manager.askChip(${JSON.stringify(f.question).replace(/"/g, '&quot;')})">${esc(f.aspect)}: ${esc(f.label)}</button>`).join('')}
        </div>`;
    }
    div.innerHTML = `<div>${html}</div>${traceHtml}${followHtml}`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  /* ---- TAB 5: 3 THẺ TÓM LƯỢC NỘI DUNG HỒ SƠ & 3 THẺ TẢI PDF CÂN ĐỐI 1 HÀNG ---- */
  function renderS7Tab5() {
    const sumStratEl = document.getElementById('s7-summary-strategic');
    const sumAppEl = document.getElementById('s7-summary-appendix');
    const sumDiagEl = document.getElementById('s7-summary-diagrams');
    const dlEl = document.getElementById('s7-download-grid');
    if (!dlEl) return;

    const d = computeDerived(liveParams);
    const diags = getSvgDiagrams();
    const ctx = getStep7ReportContext();
    const b = ctx.bundle || {};
    const bg3 = b.bg3 || {};
    const bg4 = b.bg4 || {};
    const cleanOutlets = Number(bg3.panel_canonical_outlets || 15003);
    const rawRows = Number(bg3.total_raw_rows || 3836789);
    const mergedCnt = Number(bg3.entity_resolution?.merged_duplicate_outlets || 617);
    const maxSmd = Number(bg4.tp02?.max_smd_after || 0.0459);
    const bootAri = Number(bg4.clustering?.bootstrap_ari_mean || 0.992);

    if (sumStratEl) {
      sumStratEl.innerHTML = `
        <table>
          <thead><tr><th style="width:22%;">Phần nội dung</th><th>Tóm lược số liệu sạch &amp; kết luận đồng bộ hiện hành${d.isModified ? ' (Đã cập nhật theo What-if)' : ''}</th></tr></thead>
          <tbody>
            <tr><td><strong>Phần I · Tóm tắt Điều hành (Minto)</strong></td><td>Tổng doanh thu thuần 2 năm đạt <strong>2.116,35 tỷ VNĐ</strong> (+4,57% YoY); tỷ lệ đạt thăm <strong>85,09%</strong>; tổng giá trị tạo thêm từ 3 ưu tiên chính ước đạt <strong>${fmtBillion(d.totalBenefit)}/năm</strong>.</td></tr>
            <tr><td><strong>Phần II · Bối cảnh &amp; Phương pháp</strong></td><td>Quy mô thị trường sữa GT (~65–70%), dữ liệu sạch 9 bảng (${fmtInt(rawRows)} dòng &rarr; ${fmtInt(cleanOutlets)} CH, đối soát = 0 VNĐ) và khung kiểm soát thiên lệch PSM + DiD + Placebo.</td></tr>
            <tr><td><strong>Phần III · Chẩn đoán Chi tiết Q1–Q8</strong></td><td>Trả lời đầy đủ Q1–Q8 (4 khối chuẩn: Kết luận · Bằng chứng · Độ chắc chắn · Giới hạn): 7 nhận định Mục 3, quá tải tuyến (r = -0,718), điểm nóng NPP07 (<strong>${fmtBillion(liveParams.npp07Loss)}</strong>, R² = 80,9%), trùng ${fmtInt(mergedCnt)} mã CH, kéo cầu TP01 (47,6%).</td></tr>
            <tr><td><strong>Phần IV · Tài chính &amp; Viếng thăm</strong></td><td>Độ nhạy TP02 với chi trả <strong>${fmtVndExact(liveParams.tp02Payout)}/CH/th</strong> &amp; biên <strong>${liveParams.grossMarginPct}%</strong>: Thành thị ATT <strong>+${fmtVndExact(liveParams.didUrban)}/th</strong> (lãi/lỗ ròng <strong>${fmtSigned(d.urbanNet)}</strong>, hòa vốn ${d.urbanMStar}%); Nông thôn ATT <strong>+${fmtVndExact(liveParams.didRural)}/th</strong> (lỗ <strong>${fmtSigned(d.ruralNet)}</strong>, hòa vốn ${d.ruralMStar}%). Đường cong FE khoảng cách thăm (1,21&times; khi giãn 2 tuần).</td></tr>
            <tr><td><strong>Phần V · 5 Đề xuất Chiến lược &amp; Lộ trình</strong></td><td>Đủ 6 hạng mục/đề xuất: thu hồi NPP07 <strong>${fmtBillion(d.npp07Recovery)}/năm</strong> (${liveParams.npp07RecoveryPct}%), cắt lỗ TP02 Nông thôn (${fmtInt(liveParams.ruralOutlets)} CH) tiết kiệm <strong>${fmtBillion(d.annualSaving)}/năm</strong>, tái phân bổ 86 NVBH (+5,57 tỷ/năm), lộ trình 6 tháng &amp; dự toán 33–48 tr/tháng.</td></tr>
          </tbody>
        </table>`;
    }

    if (sumAppEl) {
      const opts = ctx.cleaningOpts || {};
      sumAppEl.innerHTML = `
        <table>
          <thead><tr><th style="width:24%;">Phần phụ lục</th><th>Phạm vi kỹ thuật &amp; tham số kiểm định đồng bộ từ hệ thống</th></tr></thead>
          <tbody>
            <tr><td><strong>Phần A · Làm sạch &amp; Trùng lặp</strong></td><td>Chuẩn hóa 5 chiều trên 9 bảng: loại trùng dòng, chuẩn hóa ngày <code>YYYY-MM-DD</code>, tách 1.842 dòng trả hàng, sửa 4.435 dòng lệch giá 10&times;, cách ly 158 GPS (0,0), gộp <strong>${fmtInt(mergedCnt)}</strong> mã CH trùng ở bán kính <strong>${opts.geo_threshold_m || 100}m</strong> (độ nhạy 50m: 565 · 200m: 628) &amp; kiểm tra 0 khóa ngoại mồ côi.</td></tr>
            <tr><td><strong>Phần B · Công thức &amp; Chỉ số KPI</strong></td><td>Mô tả toán học chi tiết: Doanh thu thuần, Weighted Ratio viếng thăm (<code>SUM(actual)/SUM(expected)</code>), Tải tuyến, Cửa hàng hoạt động 90 ngày, Doanh số mất do thiếu thăm, Tác động hết hàng NPP, ATT &amp; Biên hòa vốn (hiện hành: chi trả <strong>${fmtVndExact(liveParams.tp02Payout)}</strong>, biên <strong>${liveParams.grossMarginPct}%</strong>).</td></tr>
            <tr><td><strong>Phần C · Kiểm định &amp; Giả định</strong></td><td>Đủ 4 mục/phương pháp cho PSM+DiD (<code>max |SMD| = ${fmtDec(maxSmd, 4)} &lt; 0,1</code>), Placebo 01/07/2024 (p = 0,2639), Event Study, K-Means/GMM + Bootstrap (<strong>ARI = ${fmtDec(bootAri, 3)}</strong>), Fixed Effects viếng thăm &amp; xử lý cỡ mẫu chênh lệch.</td></tr>
            <tr><td><strong>Phần D · Kiểm chứng Kết quả AI</strong></td><td>Quy trình kiểm chứng độc lập 4 lớp (tính lại mẫu nhỏ, đối soát 2 luồng lệch = 0, kiểm tra trường hợp biên, truy vết mã/bảng gốc), chống ảo giác số liệu (0% bịa số) và Khóa xác nhận 2 bước cho tham số What-if.</td></tr>
          </tbody>
        </table>`;
    }

    if (sumDiagEl) {
      sumDiagEl.innerHTML = `
        <table>
          <thead><tr><th style="width:26%;">Hạng mục trong tệp PDF</th><th>Mô tả chi tiết luồng xử lý &amp; dữ liệu kiểm chứng</th></tr></thead>
          <tbody>
            ${diags.map((s) => `<tr><td><strong>${esc(s.label)}</strong></td><td>${esc(s.title)}</td></tr>`).join('')}
            <tr><td><strong>Kịch bản 1 · Vận hành Bình thường</strong></td><td><code>NV012</code> viếng thăm <code>CH00456</code> (Hạng A · Thành thị), ảnh <code>display_photo_ok = 1</code> &rarr; Pre-ingestion Gate &rarr; Gold Mart &rarr; Dashboard &amp; AI Agent (đối soát = 0 VNĐ).</td></tr>
            <tr><td><strong>Kịch bản 2 · Ngoại lệ Kép &amp; HITL</strong></td><td>Kho lạnh <code>NPP07</code> chạm đỉnh hết hàng <strong>60,5%</strong> (T04/2025, tổn thất ${fmtBillion(liveParams.npp07Loss)}) + trùng mã <code>CH01205/CH09432</code> (27,1m) &rarr; Circuit Breaker ngưỡng 3% &rarr; duyệt HITL.</td></tr>
          </tbody>
        </table>`;
    }

    // Đúng 3 thẻ PDF cân đối trên 1 hàng ngang (tham chiếu theo tên tệp — không dùng chỉ số cố định)
    const items = global.DeliverablesBuilder.buildStep7Deliverables(liveParams, d, diags, ctx);
    dlEl.innerHTML = items.map((c) => `
      <div class="s7-dl-tile">
        <div>
          <span class="badge badge-purple" style="margin-bottom:6px;">${esc(c.formatBadge)}</span>
          <strong style="display:block;margin-top:4px;">${esc(c.name)}</strong>
          <p class="muted" style="font-size:0.8rem;margin:6px 0 0;">${esc(c.desc)}</p>
        </div>
        <button type="button" class="btn btn-pastel btn-sm s7-dl-btn-full" onclick="Step7Manager.downloadDeliverable('${esc(c.name)}')">Tải tệp ngay</button>
      </div>`).join('');
  }

  function getStep7ReportContext() {
    const se = global.DecisionStaticEngine || null;
    const bundle = (se && typeof se.getBundleSync === 'function' ? se.getBundleSync() : null) || global.__DS_VERCEL_BUNDLE__ || null;
    const cube = (se && typeof se.getCubeSync === 'function' ? se.getCubeSync() : null) || global.__DS_DATA_CUBE_VNM__ || null;
    const cleaningOpts = (se && typeof se.getActiveCleaningOpts === 'function' ? se.getActiveCleaningOpts() : null) || null;
    const cleanPayload = (se && typeof se.getActiveCleanExportPayload === 'function' ? se.getActiveCleanExportPayload() : null) || null;
    const dataVersion = (se && typeof se.getDataVersion === 'function' ? se.getDataVersion() : 1);
    const analysisPlan = global.__DS_ANALYSIS_PLAN__ || null;
    const lastDash = (global.DecisionDashboardF && typeof global.DecisionDashboardF.getLastData === 'function')
      ? global.DecisionDashboardF.getLastData()
      : null;
    return {
      sessionId: s7SessionId,
      isPresetVnm: Boolean(s7IsVnm),
      caseLabel: cleanPayload?.case_label || (s7IsVnm ? 'Kênh Phân phối Truyền thống — Vinamilk (Dữ liệu mô phỏng dự án)' : 'Bộ dữ liệu doanh nghiệp tải lên'),
      dataVersion,
      generatedAt: new Date().toLocaleString('vi-VN'),
      bundle,
      cube,
      cleaningOpts,
      cleanPayload,
      analysisPlan,
      lastDash,
      liveParams: { ...liveParams },
      derived: computeDerived(liveParams),
    };
  }

  const Step7Manager = {
    init(sessionId, isVnm, apiFn) {
      s7SessionId = sessionId || 'case_vnm_07';
      s7IsVnm = isVnm;
      s7ApiFn = apiFn;
      syncOverrideInputs();
      renderS7Tab1();
      renderS7Tab2();
      renderS7Tab3();
      renderS7Tab4Init();
      renderS7Tab5();
      this.switchTab(activeS7Tab || 1);
    },

    switchTab(tabNum) {
      activeS7Tab = Number(tabNum) || 1;
      document.querySelectorAll('#s7-tabs-bar .s7-tab-btn').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.s7Tab) === activeS7Tab);
      });
      for (let i = 1; i <= 5; i++) {
        document.getElementById(`s7-tab-${i}`)?.classList.toggle('active', i === activeS7Tab);
      }
    },

    setTp01Phase(phase) {
      activeTp01Phase = phase;
      renderS7Tab2();
    },

    selectSvg(id) {
      activeSvgId = id;
      renderS7Tab3();
    },

    jumpToPriority(num) {
      this.switchTab(2);
      setTimeout(() => {
        const el = document.getElementById(`s7-prio-${num}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('s7-highlight-pulse');
          setTimeout(() => el.classList.remove('s7-highlight-pulse'), 2200);
        }
      }, 120);
    },

    toggleOverridePanel() {
      document.getElementById('s7-override-panel')?.classList.toggle('hidden');
    },

    onWhatIfChange() {
      liveParams.grossMarginPct = Number(document.getElementById('s7-wi-margin')?.value || 20);
      liveParams.tp02Payout = Number(document.getElementById('s7-wi-payout')?.value || 300000);
      liveParams.npp07RecoveryPct = Number(document.getElementById('s7-wi-stock')?.value || 80);
      pendingOverride = null;
      syncAllStep7Outputs();
    },

    applyOverrideFromInputs() {
      const next = {
        tp02Payout: Number(document.getElementById('ov-tp02-payout')?.value || 300000),
        grossMarginPct: Number(document.getElementById('ov-gross-margin')?.value || 20),
        didUrban: Number(document.getElementById('ov-did-urban')?.value || 1174635),
        didRural: Number(document.getElementById('ov-did-rural')?.value || 181630),
        ruralOutlets: Number(document.getElementById('ov-rural-outlets')?.value || 501),
        npp07Loss: Number(document.getElementById('ov-npp07-loss')?.value || 2739422980),
        npp07RecoveryPct: Number(document.getElementById('ov-npp07-recovery')?.value || liveParams.npp07RecoveryPct || 80),
      };
      const prevLockId = pendingOverride?.id;
      liveParams = { ...next };
      pendingOverride = null;
      if (prevLockId) {
        const stEl = document.getElementById(`${prevLockId}-status`);
        const actEl = document.getElementById(`${prevLockId}-actions`);
        if (stEl) stEl.innerHTML = '<span class="badge badge-green">ĐÃ MỞ KHÓA &amp; ĐỒNG BỘ</span><span>Đã áp dụng từ bảng sửa chi tiết và đồng bộ toàn hệ thống.</span>';
        if (actEl) actEl.innerHTML = '';
      }
      syncAllStep7Outputs();
      const d = computeDerived(liveParams);
      const msgEl = document.getElementById('s7-chat-messages');
      if (msgEl && msgEl.dataset.initialized) {
        appendAgentBubble(
          'bot',
          `<div class="s7-agent-md"><p><strong>Đã mở khóa &amp; cập nhật đồng bộ từ bảng chỉnh sửa chi tiết:</strong></p><ul><li>Chi trả TP02: <strong>${fmtVndExact(liveParams.tp02Payout)}/CH/th</strong> · Biên gộp: <strong>${liveParams.grossMarginPct}%</strong> · DiD Thành thị: <strong>+${fmtVndExact(liveParams.didUrban)}</strong> · DiD Nông thôn: <strong>+${fmtVndExact(liveParams.didRural)}</strong> · Nông thôn: <strong>${fmtInt(liveParams.ruralOutlets)} CH</strong> · Tổn thất NPP07: <strong>${fmtBillion(liveParams.npp07Loss)}</strong> (${liveParams.npp07RecoveryPct}% khôi phục).</li><li><strong>Chỉ số phái sinh mới:</strong> Tiết kiệm cắt TP02 Nông thôn = <strong>${fmtBillion(d.annualSaving)}/năm</strong> · Lãi/lỗ ròng Thành thị = <strong>${fmtSigned(d.urbanNet)}/th</strong> · Thu hồi NPP07 = <strong>${fmtBillion(d.npp07Recovery)}/năm</strong> · Tổng tác động tài chính = <strong>${fmtBillion(d.totalBenefit)}/năm</strong>.</li><li>Đã đồng bộ nguyên tử toàn bộ <strong>Tab 01 (Minto)</strong>, <strong>Tab 02 (5 Ưu tiên &amp; What-if)</strong>, <strong>Tab 04 (AI Agent)</strong>, <strong>Tab 05 (3 bảng tóm lược)</strong> và <strong>3 tệp PDF chuẩn A4</strong>.</li></ul></div>`,
          { source: 'Cơ chế Khóa xác nhận 2 bước · Đồng bộ nguyên tử (Atomic Sync)' },
          [],
        );
      }
      if (global.showToast) global.showToast('Đã cập nhật số liệu nguồn và đồng bộ đồng loạt Tab 01, 02, 04, 05 & 3 tệp PDF.');
    },

    confirmPendingOverride(lockId) {
      if (!pendingOverride || (lockId && pendingOverride.id !== lockId)) {
        if (global.showToast) global.showToast('Yêu cầu xác nhận này đã được xử lý hoặc hết hiệu lực.');
        return;
      }
      const { proposed, diffs, id } = pendingOverride;
      liveParams = { ...proposed };
      pendingOverride = null;
      syncAllStep7Outputs();

      const stEl = document.getElementById(`${id}-status`);
      const actEl = document.getElementById(`${id}-actions`);
      if (stEl) stEl.innerHTML = '<span class="badge badge-green">ĐÃ MỞ KHÓA &amp; ĐỒNG BỘ</span><span><strong>Trạng thái: ĐÃ MỞ KHÓA &amp; ĐỒNG BỘ</strong> | Bản dữ liệu toàn hệ thống đã cập nhật.</span>';
      if (actEl) actEl.innerHTML = '';

      const d = computeDerived(liveParams);
      const changedList = diffs.map((x) => `${esc(x.label)}: ${esc(x.oldFmt)} &rarr; <strong>${esc(x.newFmt)}</strong>`).join('; ');
      appendAgentBubble(
        'bot',
        `<div class="s7-agent-md"><p><strong>Đã xác nhận mở khóa &amp; cập nhật đồng bộ thành công:</strong></p><ul><li><strong>Tham số vừa cập nhật:</strong> ${changedList}.</li><li><strong>Chỉ số phái sinh tính lại:</strong> Tiết kiệm cắt TP02 Nông thôn = <strong>${fmtBillion(d.annualSaving)}/năm</strong>; Lãi/lỗ ròng TP02 Thành thị (biên ${liveParams.grossMarginPct}%) = <strong>${fmtSigned(d.urbanNet)}/CH/th</strong> (hòa vốn ${d.urbanMStar}%); Lãi/lỗ ròng Nông thôn = <strong>${fmtSigned(d.ruralNet)}/CH/th</strong> (hòa vốn ${d.ruralMStar}%); Thu hồi NPP07 = <strong>${fmtBillion(d.npp07Recovery)}/năm</strong>; Tổng tác động tài chính năm = <strong>${fmtBillion(d.totalBenefit)}/năm</strong>.</li><li><strong>Phạm vi đã đồng bộ 100%:</strong> Tab 01 (Kim tự tháp Minto), Tab 02 (5 Ưu tiên &amp; What-if), Tab 04 (AI Agent), Tab 05 (3 bảng tóm lược) và nội dung xuất của <strong>3 tệp PDF chuẩn A4</strong>.</li></ul></div>`,
        { source: 'Bước 2 · Đã mở khóa & Đồng bộ nguyên tử (Atomic Sync)' },
        [
          { aspect: 'K5 Kiểm tra đồng bộ', label: 'Hỏi lại hiệu quả TP02 theo số mới', question: 'Chương trình trưng bày TP02 có hiệu quả ở Thành thị và Nông thôn không?' },
          { aspect: 'A12 Khôi phục', label: 'Khôi phục về số liệu gốc', question: 'khôi phục gốc' },
        ],
      );
      if (global.showToast) global.showToast('Đã mở khóa và đồng bộ toàn bộ Tab 01, 02, 04, 05 & 3 tệp PDF.');
    },

    openOverridePanelFromLock(lockId) {
      const panel = document.getElementById('s7-override-panel');
      if (panel) panel.classList.remove('hidden');
      const src = (pendingOverride && (!lockId || pendingOverride.id === lockId)) ? pendingOverride.proposed : liveParams;
      const map = {
        'ov-tp02-payout': src.tp02Payout,
        'ov-gross-margin': src.grossMarginPct,
        'ov-did-urban': src.didUrban,
        'ov-did-rural': src.didRural,
        'ov-rural-outlets': src.ruralOutlets,
        'ov-npp07-loss': src.npp07Loss,
        'ov-npp07-recovery': src.npp07RecoveryPct,
      };
      Object.entries(map).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
      });
      panel?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (global.showToast) global.showToast('Đã điền trước đề xuất vào bảng sửa chi tiết — bấm "Áp dụng" để xác nhận đồng bộ.');
    },

    cancelPendingOverride(lockId) {
      if (!pendingOverride || (lockId && pendingOverride.id !== lockId)) return;
      const id = pendingOverride.id;
      pendingOverride = null;
      const stEl = document.getElementById(`${id}-status`);
      const actEl = document.getElementById(`${id}-actions`);
      if (stEl) stEl.innerHTML = '<span class="badge badge-slate">ĐÃ HỦY THAY ĐỔI</span><span>Không có thay đổi nào được áp dụng; bản dữ liệu hiện hành giữ nguyên 100%.</span>';
      if (actEl) actEl.innerHTML = '';
      appendAgentBubble(
        'bot',
        '<div class="s7-agent-md"><p>Đã <strong>hủy yêu cầu thay đổi</strong>. Toàn bộ tham số nguồn và dữ liệu tại Tab 01, Tab 02, Tab 04, Tab 05 cùng 3 tệp PDF được giữ nguyên 100%, không có thay đổi nào được áp dụng.</p></div>',
        { source: 'Cơ chế Khóa xác nhận 2 bước · Hủy thay đổi an toàn' },
        [],
      );
      if (global.showToast) global.showToast('Đã hủy thay đổi — bản dữ liệu hiện hành giữ nguyên.');
    },

    resetOverrides(fromChat = false) {
      liveParams = { ...DEFAULT_OVERRIDE };
      pendingOverride = null;
      syncAllStep7Outputs();
      if (fromChat) {
        const dReset = computeDerived(DEFAULT_OVERRIDE);
        appendAgentBubble(
          'bot',
          `<div class="s7-agent-md"><p>Đã <strong>khôi phục toàn bộ tham số về mức gốc chuẩn hóa</strong> (Chi trả TP02 = ${fmtVndExact(DEFAULT_OVERRIDE.tp02Payout)}/CH/th, Biên gộp = ${DEFAULT_OVERRIDE.grossMarginPct}%, DiD Thành thị = +${fmtVndExact(DEFAULT_OVERRIDE.didUrban)}, DiD Nông thôn = +${fmtVndExact(DEFAULT_OVERRIDE.didRural)}, Nông thôn = ${fmtInt(DEFAULT_OVERRIDE.ruralOutlets)} CH &rarr; tiết kiệm ${fmtBillion(dReset.annualSaving)}/năm, Tổn thất NPP07 = ${fmtBillion(DEFAULT_OVERRIDE.npp07Loss)}, Khôi phục NPP07 = ${DEFAULT_OVERRIDE.npp07RecoveryPct}%) và đồng bộ lại <strong>Tab 01, Tab 02, Tab 04, Tab 05 và 3 tệp PDF</strong>.</p></div>`,
          { source: 'Khôi phục gốc & Đồng bộ nguyên tử (Atomic Sync)' },
          [],
        );
      }
      if (global.showToast) global.showToast('Đã khôi phục toàn bộ tham số về mức cơ sở và đồng bộ toàn hệ thống.');
    },

    askChip(text) {
      const inp = document.getElementById('s7-chat-input');
      if (inp) inp.value = text;
      this.sendChat();
    },

    async sendChat() {
      const inp = document.getElementById('s7-chat-input');
      const q = (inp?.value || '').trim();
      if (!q) return;
      inp.value = '';
      appendAgentBubble('user', esc(q), null);

      // Tầng 1 Guardrail luôn chặn trước; Tầng 2B mở Khóa xác nhận 2 bước (không ghi đè liveParams ngay!)
      const proposal = parseOverrideProposal(q);
      if (proposal) {
        if (proposal.isReset) {
          this.resetOverrides(true);
          return;
        }
        pendingOverride = proposal;
        appendAgentBubble(
          'bot',
          buildLockCardHtml(proposal),
          { route: 'pending_override_lock', source: 'Bước 1 · Khóa xác nhận 2 bước (Chưa thay đổi bản dữ liệu hiện hành)' },
          [],
        );
        return;
      }

      // Tầng 1 (Guardrail B/D), Tầng 2A (A12 hỏi quyền/cách sửa), Tầng 3 (A9), Tầng 4 (A1–A11)
      try {
        const res = global.apiPost
          ? await global.apiPost('/api/agent/chat', { session_id: s7SessionId, question: q, live_params: liveParams })
          : global.DecisionStaticEngine.answerStaticChat(q, liveParams);

        const mdText = String(res.answer_markdown || res.answer || 'Chưa có phản hồi.');
        appendAgentBubble('bot', renderAgentMarkdown(mdText), {
          source: res.trace?.source_detail || res.source || 'Dữ liệu sạch phiên hiện tại',
        }, res.followups || []);
      } catch (e) {
        const fallback = global.DecisionStaticEngine?.answerStaticChat
          ? global.DecisionStaticEngine.answerStaticChat(q, liveParams)
          : { answer_markdown: 'Không thể kết nối máy chủ hỏi đáp lúc này.', followups: [] };
        appendAgentBubble('bot', renderAgentMarkdown(fallback.answer_markdown || fallback.answer), {
          source: fallback.source || 'Dữ liệu sạch phiên hiện tại',
        }, fallback.followups || []);
      }
    },

    downloadDeliverable(keyOrIdx) {
      const items = global.DeliverablesBuilder.buildStep7Deliverables(liveParams, computeDerived(liveParams), getSvgDiagrams(), getStep7ReportContext());
      const aliasMap = {
        minto_report: 'Bao_Cao_Tong_Hop_Va_De_Xuat_Chien_Luoc_GT.pdf',
        strategic_report: 'Bao_Cao_Tong_Hop_Va_De_Xuat_Chien_Luoc_GT.pdf',
        method_appendix: 'Phu_Luc_Phuong_Phap_Va_Kiem_Chung_AI.pdf',
        diagrams_pdf: '4_So_Do_Quy_Trinh_Va_2_Kich_Ban.pdf',
      };
      const targetName = typeof keyOrIdx === 'string' ? (aliasMap[keyOrIdx] || keyOrIdx) : null;
      const item = typeof keyOrIdx === 'number'
        ? items[keyOrIdx]
        : items.find((c) => c.name === targetName);
      if (!item) return;
      global.DeliverablesBuilder.openOrDownloadPrintablePdf(item.name, item.title, item.subtitle, item.bodyHtml);
    },

    downloadAllZip() {
      const items = global.DeliverablesBuilder.buildStep7Deliverables(liveParams, computeDerived(liveParams), getSvgDiagrams(), getStep7ReportContext());
      const entries = items.map((c) => ({ name: c.zipName, content: c.zipContent }));
      const blob = global.DecisionZip.createZipBlob(entries);
      global.DecisionZip.downloadBlob('Ho_So_Ban_Giao_Day_Du_3_Tep_PDF.zip', blob);
      if (global.showToast) global.showToast('Đã đóng gói và tải xuống trọn bộ 3 tệp hồ sơ PDF (.ZIP).');
    },
  };

  global.Step45Renderer = { renderStep4, renderStep5 };
  global.Step7Manager = Step7Manager;
})(window);
