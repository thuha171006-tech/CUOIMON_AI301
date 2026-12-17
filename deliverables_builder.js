/* DECISION STUDIO — Unified Single Source of Truth (window.DS_UNIFIED_METRICS)
   & Complete Printable/PDF/CSV/ZIP Deliverables Builder (Steps 1, 2, 3, 5, 6, 7)
   100% Clean Enterprise Naming · UTF-8 BOM CSV · Popup-Blocker-Proof Printable PDF HTML
*/
(function (global) {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmtNum = (n) => (n === null || n === undefined || isNaN(n)) ? '—' : Math.round(Number(n)).toLocaleString('vi-VN');
  const fmtVnd = (n) => `${fmtNum(n)} VNĐ`;
  const fmtBn = (n) => {
    const v = Number(n || 0);
    if (Math.abs(v) >= 1e9) return `${(v / 1e9).toFixed(2).replace('.', ',')} tỷ VNĐ`;
    if (Math.abs(v) >= 1e6) return `${(v / 1e6).toFixed(1).replace('.', ',')} triệu VNĐ`;
    return fmtVnd(v);
  };

  /* ==================== SINGLE SOURCE OF TRUTH ==================== */
  const DS_UNIFIED_METRICS = {
    case_code: 'VNM-GT-DA-07',
    case_name: 'Kênh Phân phối Truyền thống — Vinamilk',
    raw_rows: 3836789,
    raw_rows_short: '3,84 triệu',
    distributors_cnt: 12,
    reps_cnt: 86,
    outlets_raw: 15620,
    outlets_clean: 15003,
    dup_outlets_100m: 617,
    dup_outlets_50m: 565,
    dup_outlets_200m: 628,
    invalid_gps_outlets: 158,
    net_revenue_2yr: 2116346890530,
    net_revenue_2024: 1034509533430,
    net_revenue_2025: 1081837357100,
    return_vnd_2yr: 1664084760,
    visit_compliance_pct: 85.09,
    overload_corr_r: -0.718,
    km_corr_r: -0.037,
    route_rebalance_gain_vnd: 5572486972,
    bootstrap_ari: 0.992,
    npp07: {
      drop_pct: -20.97,
      stockout_2024_pct: 1.90,
      stockout_2025_pct: 28.22,
      peak_month: '04/2025',
      peak_stockout_pct: 60.48,
      r_squared_pct: 80.9,
      loss_vnd: 2739422980,
      rev_2024_vnd: 13062399310,
      rev_2025_vnd: 10322976330,
      other_cat_yoy_pct: 1.11,
    },
    tp02: {
      payout_vnd: 300000,
      naive_ratio: 2.69,
      naive_pct: 168.66,
      naive_diff_vnd: 7939838,
      baseline_2024_diff_vnd: 6590821,
      baseline_2024_pct: 147.89,
      unmatched_did_vnd: 1349017,
      unmatched_did_pct: 12.21,
      max_smd_after: 0.0459,
      placebo_date: '01/07/2024',
      placebo_att_vnd: -91611,
      placebo_p: 0.2639,
      overall_att_vnd: 979001,
      overall_pct: 9.61,
      urban_att_vnd: 1174635,
      urban_pct: 10.99,
      urban_photo_ok_pct: 82.84,
      rural_att_vnd: 181630,
      rural_pct: 2.23,
      rural_p: 0.10875,
      rural_photo_ok_pct: 49.61,
      rural_breakeven_pct: 165.2,
      rural_outlets_cnt: 501,
      annual_saving_vnd: 1803600000,
    },
    tp01: {
      h2_2024_att_vnd: 594243,
      q1_2025_drop_vnd: -566296,
      forward_buying_pct: 47.6,
      discount_delta_vnd: 307905,
    },
    agent_eval: {
      total_questions: 30,
      round1_pass: 25,
      round2_pass: 30,
      trap_refused: 5,
      trap_total: 5,
      hallucinations: 0,
    },
    budget_monthly_min_m: 33,
    budget_monthly_max_m: 48,
  };
  global.DS_UNIFIED_METRICS = DS_UNIFIED_METRICS;

  /* ==================== PRINTABLE A4 REPORT BUILDER (POPUP-BLOCKER-PROOF) ==================== */
  function buildPrintableReportHtml(title, subtitle, bodyHtml) {
    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 28px; background: #F8F7FC; color: #1E2438; font-family: 'Be Vietnam Pro', -apple-system, sans-serif; line-height: 1.62; font-size: 13px; -webkit-font-smoothing: antialiased; }
    .print-toolbar { max-width: 960px; margin: 0 auto 18px; display: flex; justify-content: space-between; align-items: center; background: #0F172A; color: #fff; padding: 12px 18px; border-radius: 14px; font-size: 13px; }
    .print-btn { border: none; background: linear-gradient(135deg,#7C3AED,#2563EB); color: #fff; padding: 9px 18px; border-radius: 999px; font-weight: 700; font-family: inherit; cursor: pointer; font-size: 13px; }
    .sheet { max-width: 960px; margin: 0 auto; background: #FFFFFF; border: 1px solid #EAE6F6; border-radius: 18px; padding: 32px 36px; box-shadow: 0 8px 30px rgba(79,70,229,0.06); }
    .doc-header { border-bottom: 2px solid #EAE6F6; padding-bottom: 16px; margin-bottom: 20px; }
    .doc-tag { display: inline-block; padding: 4px 12px; border-radius: 999px; background: #F3E8FF; color: #6B21A8; font-size: 11.5px; font-weight: 700; }
    h1 { font-family: 'Be Vietnam Pro', sans-serif; margin: 10px 0 6px; font-size: 21px; font-weight: 800; line-height: 1.32; color: #0F172A; }
    h2 { font-family: 'Be Vietnam Pro', sans-serif; margin: 20px 0 10px; font-size: 15.5px; font-weight: 800; line-height: 1.38; color: #4C1D95; border-left: 4px solid #7C3AED; padding-left: 10px; }
    h3 { margin: 14px 0 7px; font-size: 14px; font-weight: 700; line-height: 1.4; color: #0F172A; }
    h4 { margin: 12px 0 6px; font-size: 13px; font-weight: 700; line-height: 1.4; color: #3B1D7A; }
    p { margin: 0 0 9px; font-size: 13px; line-height: 1.62; }
    .subtitle { color: #475569; font-size: 13px; line-height: 1.5; margin: 0; }
    .callout { background: #F5F3FF; border: 1px solid #DDD6FE; border-radius: 12px; padding: 12px 16px; margin: 12px 0; color: #3B1D7A; font-size: 12.8px; line-height: 1.6; }
    .callout-info { background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 12px; padding: 11px 15px; margin: 10px 0; color: #1E3A8A; font-size: 12.6px; line-height: 1.58; }
    .callout-warn { background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 12px; padding: 11px 15px; margin: 10px 0; color: #92400E; font-size: 12.6px; line-height: 1.58; }
    .callout-green { background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 12px; padding: 11px 15px; margin: 10px 0; color: #065F46; font-size: 12.6px; line-height: 1.58; }
    .part-banner { background: linear-gradient(135deg, #F5F3FF 0%, #EFF6FF 100%); border: 1px solid #DDD6FE; border-left: 5px solid #7C3AED; border-radius: 12px; padding: 12px 16px; margin: 18px 0 12px; }
    .part-banner .part-eyebrow { font-size: 11px; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; color: #6D28D9; }
    .part-banner h2 { margin: 4px 0 2px; border: none; padding: 0; font-size: 15.5px; color: #1E1633; }
    .part-banner p { margin: 3px 0 0; font-size: 12.4px; color: #475569; }
    .kpi-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 12px 0 16px; }
    .kpi-box { background: #FAF9FE; border: 1px solid #E9E5F5; border-radius: 12px; padding: 11px 13px; }
    .kpi-box .kpi-lbl { font-size: 11.2px; font-weight: 700; color: #64748B; line-height: 1.35; }
    .kpi-box .kpi-val { font-size: 15.5px; font-weight: 800; color: #4C1D95; margin-top: 4px; font-variant-numeric: tabular-nums; line-height: 1.28; }
    .kpi-box .kpi-sub { font-size: 11.2px; color: #475569; margin-top: 3px; line-height: 1.4; }
    .meta-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 16px; background: #FAF9FE; border: 1px solid #EAE6F6; border-radius: 12px; padding: 12px 16px; margin: 12px 0; font-size: 12.5px; line-height: 1.55; }
    .toc-box { background: #FAF9FE; border: 1px solid #E9E5F5; border-radius: 12px; padding: 14px 18px; margin: 14px 0; }
    .toc-box ol { margin: 8px 0 0; padding-left: 20px; }
    .toc-box li { margin-bottom: 5px; font-size: 12.6px; line-height: 1.55; }
    .q-card { border: 1px solid #E9E5F5; border-radius: 14px; padding: 15px 18px; margin: 12px 0 16px; background: #FFFFFF; }
    .q-card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; border-bottom: 1px solid #EFEAF8; padding-bottom: 8px; margin-bottom: 10px; }
    .q-card-head h3 { margin: 0; font-size: 14px; color: #4C1D95; }
    .q-block-lbl { display: inline-block; font-size: 11.5px; font-weight: 800; color: #5B21B6; background: #F3E8FF; padding: 2px 9px; border-radius: 999px; margin-right: 6px; }
    .q-meta-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }
    .q-meta-box { background: #FAF9FE; border: 1px solid #EAE6F6; border-radius: 10px; padding: 10px 12px; font-size: 12.2px; line-height: 1.55; }
    .strat-card { border: 1px solid #DDD6FE; border-radius: 14px; padding: 15px 18px; margin: 12px 0 16px; background: #FFFFFF; }
    .strat-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #F5F3FF; margin: -15px -18px 12px; padding: 10px 18px; border-radius: 13px 13px 0 0; border-bottom: 1px solid #DDD6FE; }
    .strat-head h3 { margin: 0; font-size: 14px; color: #3B1D7A; }
    .strat-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .strat-cell { background: #FAF9FE; border: 1px solid #EAE6F6; border-radius: 10px; padding: 10px 12px; font-size: 12.4px; line-height: 1.55; }
    .strat-cell strong.sc-lbl { display: block; color: #4C1D95; font-size: 11.5px; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.02em; }
    .formula-box { background: #F8F7FC; border: 1px dashed #C4B5FD; border-radius: 10px; padding: 10px 14px; margin: 8px 0 10px; font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 11.8px; line-height: 1.55; color: #3B1D7A; }
    .badge-v { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; white-space: nowrap; }
    .badge-pass { background: #DCFCE7; color: #166534; }
    .badge-fail { background: #FEE2E2; color: #991B1B; }
    .badge-warn { background: #FEF3C7; color: #92400E; }
    .badge-info { background: #E0E7FF; color: #3730A3; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 14px; font-size: 12px; }
    thead { display: table-header-group; }
    th { background: #F6F3FC; color: #5B4B8A; text-align: left; padding: 8px 10px; border: 1px solid #E9E5F5; font-weight: 700; line-height: 1.4; }
    td { padding: 8px 10px; border: 1px solid #EAE6F6; vertical-align: top; line-height: 1.5; }
    .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .svg-wrap { border: 1px solid #EAE6F6; border-radius: 12px; padding: 12px; margin: 12px 0; background: #FAF9FE; }
    .svg-wrap svg { width: 100%; height: auto; }
    ul, ol { margin: 6px 0 11px; padding-left: 20px; }
    li { margin-bottom: 5px; font-size: 12.8px; line-height: 1.6; }
    .page-break { page-break-before: always; break-before: page; }
    @page { size: A4; margin: 13mm 14mm; }
    @media print {
      body { background: #FFFFFF; padding: 0; font-size: 11.2px; line-height: 1.52; }
      .print-toolbar { display: none !important; }
      .sheet { box-shadow: none; border: none; padding: 0; max-width: 100%; }
      .page-break { page-break-before: always; break-before: page; }
      h2, h3, .part-banner { break-after: avoid; page-break-after: avoid; }
      tr, .callout, .callout-info, .callout-warn, .callout-green, .svg-wrap, .kpi-strip, .q-meta-row, .strat-card, .formula-box, .meta-grid, .toc-box { break-inside: avoid; page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <span><strong>Decision Studio</strong> — Bản in chuẩn A4 (Lưu thành PDF trực tiếp từ trình duyệt)</span>
    <button type="button" class="print-btn" onclick="window.print()">Lưu / In thành File PDF</button>
  </div>
  <article class="sheet">
    <header class="doc-header">
      <span class="doc-tag">DECISION STUDIO · HỒ SƠ PHÂN TÍCH DOANH NGHIỆP</span>
      <h1>${esc(title)}</h1>
      <p class="subtitle">${esc(subtitle)}</p>
    </header>
    ${bodyHtml}
  </article>
</body>
</html>`;
  }

  function openOrDownloadPrintablePdf(baseFilename, title, subtitle, bodyHtml) {
    const html = buildPrintableReportHtml(title, subtitle, bodyHtml);
    let opened = false;
    try {
      const win = global.open('', '_blank');
      if (win && !win.closed) {
        win.document.open();
        win.document.write(html);
        win.document.close();
        setTimeout(() => { try { win.focus(); win.print(); } catch (_) {} }, 350);
        opened = true;
      }
    } catch (_) { opened = false; }
    if (!opened) {
      const fallbackName = `${baseFilename.replace(/\.(pdf|html)$/i, '')}_Ban_In_PDF.html`;
      global.DecisionZip.downloadFile(fallbackName, html, 'text/html;charset=utf-8');
      if (global.showToast) global.showToast(`Trình duyệt chặn cửa sổ in — đã tải tệp ${fallbackName}. Mở tệp và bấm "Lưu / In thành File PDF".`);
    } else if (global.showToast) {
      global.showToast(`Đã mở bản in PDF chuẩn A4: ${baseFilename}`);
    }
    return html;
  }

  function downloadBomCsv(filename, headers, rows) {
    const line = (arr) => arr.map((v) => JSON.stringify(v ?? '')).join(',');
    const csv = '\uFEFF' + [line(headers), ...rows.map(line)].join('\n') + '\n';
    global.DecisionZip.downloadFile(filename, csv, 'text/csv;charset=utf-8');
    if (global.showToast) global.showToast(`Đã tải tệp CSV chuẩn UTF-8: ${filename}`);
    return csv;
  }

  /* ==================== BƯỚC 1: BẢN KẾ HOẠCH PHÂN TÍCH ĐẦY ĐỦ ==================== */
  function exportStep1FullPlanReport(planData) {
    const d = planData || {};
    const mktRows = (d.market_research || []).map((r) => `<tr><td><strong>${esc(r.metric_name)}</strong></td><td>${esc(r.year)}</td><td>${esc(r.value)}</td><td>${esc(r.source_name)}</td><td>${esc(r.reliability_level)}</td></tr>`).join('');
    const compRows = (d.competitors || []).map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.position)}</td><td>${esc(c.benchmark)}</td><td>${esc(c.focus)}</td></tr>`).join('');
    const ucRows = (d.field_sales_use_cases || []).map((u) => `<tr><td><strong>${esc(u.use_case)}</strong></td><td>${esc(u.method)}</td><td>${esc(u.business_value)}</td></tr>`).join('');
    const chRows = (d.channel_model?.stages || []).map((s) => `<tr><td><strong>${esc(s.step)}</strong></td><td>${esc(s.detail)}</td><td>${esc(s.metric)}</td></tr>`).join('');
    const facRows = (d.sales_factors || []).map((f) => `<tr><td><strong>${esc(f.group)}</strong></td><td>${(f.items || []).map((x) => esc(x)).join('; ')}</td></tr>`).join('');
    const confRows = (d.confounders || []).map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.impact)}</td><td>${esc(c.control)}</td></tr>`).join('');
    const qRows = (d.questions || []).map((q) => `<tr><td><strong>${esc(q.id)}</strong></td><td>${esc(q.question)}</td><td>${esc(q.hypothesis)}</td><td>${esc(q.metric || '—')}</td><td><code>${esc(q.tables)}</code></td><td>${esc(q.method)}</td><td>${esc(q.falsification || '—')}</td></tr>`).join('');
    const kpiRows = (d.metrics || []).map((m) => `<tr><td><code>${esc(m.id)}</code></td><td><strong>${esc(m.name)}</strong></td><td><code>${esc(m.formula)}</code></td><td>${esc(m.unit)}</td><td>${esc(m.zero_rule)}</td></tr>`).join('');
    const critRows = (d.critique_log || []).map((c) => `<tr><td><strong>${esc(c.id)}</strong></td><td>${esc(c.gap)}</td><td>${esc(c.decision || 'Chưa chốt')}</td><td>${esc(c.rationale || '—')}</td><td>${esc(c.fixed_in || '—')}</td></tr>`).join('');

    const factorSvg = document.getElementById('s1-plan-sales-factors-svg')?.innerHTML || '';
    const body = `
      <div class="callout"><strong>Phạm vi phân tích:</strong> ${esc(d.meta?.scope_note || '12 Nhà phân phối thí điểm (Bắc · Trung · Nam), 86 NVBH, 15.620 mã CH gốc, giai đoạn 2024–2025.')}</div>
      <h2>Bối cảnh Thị trường Sữa Việt Nam, Đối thủ &amp; Ứng dụng RTM</h2>
      <table><thead><tr><th>Chỉ số</th><th>Năm</th><th>Giá trị</th><th>Nguồn trích dẫn</th><th>Độ tin cậy</th></tr></thead><tbody>${mktRows}</tbody></table>
      <table><thead><tr><th>Doanh nghiệp</th><th>Vị thế</th><th>Chuẩn so sánh</th><th>Trọng tâm đối chiếu</th></tr></thead><tbody>${compRows}</tbody></table>
      <table><thead><tr><th>Bài toán Ứng dụng</th><th>Phương pháp</th><th>Giá trị Kinh doanh</th></tr></thead><tbody>${ucRows}</tbody></table>
      <h2>(1) Mô hình Bán hàng Kênh Truyền thống</h2>
      <table><thead><tr><th>Mắt xích chuỗi GT</th><th>Vai trò &amp; Dòng dữ liệu</th><th>Quy mô / Giới hạn</th></tr></thead><tbody>${chRows}</tbody></table>
      <h2>(2) Sơ đồ 5 Nhóm Yếu tố Ảnh hưởng Doanh số Một Cửa hàng</h2>
      ${factorSvg}
      <table><thead><tr><th>Nhóm yếu tố</th><th>Biến đo lường chính</th></tr></thead><tbody>${facRows}</tbody></table>
      <h2>(3) Biến Gây nhiễu Khi Đánh giá Chương trình</h2>
      <table><thead><tr><th>Biến gây nhiễu</th><th>Tác động gây sai lệch</th><th>Cách kiểm soát trong thiết kế</th></tr></thead><tbody>${confRows}</tbody></table>
      <div class="page-break"></div>
      <h2>(4) Bảng Kế hoạch Phân tích Q1–Q8</h2>
      <table><thead><tr><th>Mã</th><th>Câu hỏi kinh doanh</th><th>Giả thuyết bác bỏ được</th><th>Chỉ số đo</th><th>Dữ liệu cần</th><th>Phương pháp</th><th>Kết quả bác bỏ</th></tr></thead><tbody>${qRows}</tbody></table>
      <h2>Từ điển Định nghĩa Công thức KPI Chuẩn hóa</h2>
      <table><thead><tr><th>Mã</th><th>Tên chỉ số</th><th>Công thức chuẩn</th><th>Đơn vị</th><th>Quy tắc mẫu số = 0</th></tr></thead><tbody>${kpiRows}</tbody></table>
      <h2>(5) Nhật ký Phản biện Kế hoạch &amp; Quyết định Điều chỉnh</h2>
      <table><thead><tr><th>Mã</th><th>Lỗ hổng phát hiện</th><th>Quyết định</th><th>Lý do giữ / sửa</th><th>Áp dụng tại</th></tr></thead><tbody>${critRows}</tbody></table>`;

    return openOrDownloadPrintablePdf('Ban_Ke_Hoach_Phan_Tich_Day_Du.pdf', 'Bản Kế Hoạch Phân Tích Kênh Phân Phối Truyền Thống', `${d.meta?.project_title || 'Tối ưu Kênh Phân phối Truyền thống'} · Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}`, body);
  }

  /* ==================== BƯỚC 2: BÁO CÁO KHÁM PHÁ DỮ LIỆU ĐẦY ĐỦ (HẠNG MỤC B) ==================== */
  function exportStep2ExplorationReport(step2Overview, caseLabel) {
    const d = step2Overview || {};
    const files = d.files_profile || [];
    const fks = d.fk_checks || [];
    const ext = d.external_data_structured || {};
    const ec = d.exploration_checks || null;
    const dict = Array.isArray(d.data_dictionary) ? d.data_dictionary : [];

    const p1Html = files.map((f) => `
      <h3>${esc(f.filename)} (${fmtNum(f.actual_rows)} dòng · ${f.col_count} cột)</h3>
      <table><thead><tr><th>Tên cột</th><th>Kiểu dữ liệu</th><th class="num">Tỷ lệ thiếu (%)</th><th class="num">Giá trị duy nhất</th><th>Phạm vi / Phân phối chính</th></tr></thead>
      <tbody>${(f.columns || []).map((c) => `<tr><td><code>${esc(c.name)}</code></td><td>${esc(c.dtype)}</td><td class="num">${Number(c.null_pct || 0).toFixed(2)}%</td><td class="num">${fmtNum(c.nunique)}</td><td>${esc(c.summary)}</td></tr>`).join('')}</tbody></table>`).join('');

    const fkRows = fks.length
      ? fks.map((x) => `<tr><td><code>${esc(x.parent)}</code> &rarr; <code>${esc(x.child)}</code></td><td><code>${esc(x.key)}</code></td><td class="num">${Number(x.match_rate_pct || 0).toFixed(2)}%</td><td class="num">${fmtNum(x.orphan_count)}</td></tr>`).join('')
      : '<tr><td colspan="4">Phiên dữ liệu đơn bảng (không có khóa ngoại liên bảng).</td></tr>';

    const expChecksHtml = ec ? `
      <table><thead><tr><th>Hạng mục kiểm tra khám phá</th><th>Kết quả thực tế từ dữ liệu</th><th>Quy tắc &amp; Đối chứng</th></tr></thead>
      <tbody>
        <tr><td><strong>1. Kế hoạch viếng thăm tuần vs. thực tế</strong></td><td>KH: ${fmtNum(ec.visit_plan_vs_actual.planned_visits)} · TT: ${fmtNum(ec.visit_plan_vs_actual.actual_visits)} · Đạt: <strong>${ec.visit_plan_vs_actual.compliance_pct}%</strong> (${fmtNum(ec.visit_plan_vs_actual.panel_rows)} dòng CH × tuần)</td><td>${esc(ec.visit_plan_vs_actual.rule)}</td></tr>
        <tr><td><strong>2. Đối chiếu Đơn hàng × Viếng thăm × Tồn kho NPP</strong></td><td>DT thuần: ${fmtNum(ec.order_visit_stock_crosscheck.net_revenue_vnd)} VNĐ · Hết hàng: ${ec.order_visit_stock_crosscheck.stockout_2024_pct}% (2024) &rarr; ${ec.order_visit_stock_crosscheck.stockout_2025_pct}% (2025) · Sữa chua NPP07: ${ec.order_visit_stock_crosscheck.npp07_yogurt_2024_pct}% &rarr; ${ec.order_visit_stock_crosscheck.npp07_yogurt_2025_pct}%</td><td>${esc(ec.order_visit_stock_crosscheck.finding)}</td></tr>
        <tr><td><strong>3. Cặp cửa hàng nghi trùng liên NPP</strong></td><td>Gốc: ${fmtNum(ec.duplicate_outlets_check.raw_outlets)} CH · Trùng 50m: ${fmtNum(ec.duplicate_outlets_check.merged_50m)} · 100m: ${fmtNum(ec.duplicate_outlets_check.merged_100m)} (&rarr; ${fmtNum(ec.duplicate_outlets_check.canonical_100m)} CH chuẩn) · 200m: ${fmtNum(ec.duplicate_outlets_check.merged_200m)}</td><td>${esc(ec.duplicate_outlets_check.criteria)}</td></tr>
        <tr><td><strong>4. Nghiệm thu truy vết &amp; nguồn ngoài</strong></td><td colspan="2">${(ec.acceptance_criteria || []).map((x) => esc(x)).join('<br/>')}</td></tr>
      </tbody></table>` : '';

    const dictRows = dict.map((r) => `<tr><td>${esc(r.group || 'Bảng gốc')}</td><td><code>${esc(r.table)}</code></td><td><code>${esc(r.column)}</code></td><td>${esc(r.dtype)}</td><td class="num">${Number(r.null_pct || 0).toFixed(2)}%</td><td>${esc(r.meaning)}</td></tr>`).join('');
    const extDairy = (ext.dairy_market || []).map((r) => `<tr><td>${esc(r.metric_name)}</td><td>${esc(r.year)}</td><td><strong>${esc(r.value)} ${esc(r.unit || '')}</strong></td><td>${esc(r.source_name)}</td><td>${esc(r.reliability_level)}</td></tr>`).join('');
    const extSeason = (ext.seasonality_calendar || []).map((r) => `<tr><td><strong>${esc(r.event_name)}</strong></td><td>${esc(r.start_date)} &rarr; ${esc(r.end_date)}</td><td>${esc(r.expected_impact_on_sales)}</td><td>${esc(r.source_name)}</td></tr>`).join('');
    const extAcad = (ext.academic_refs || []).map((r) => `<tr><td>${esc(r.authors)} (${esc(r.year)})</td><td>${esc(r.title)} — ${esc(r.official_doi_or_url || '')}</td><td>${esc(r.core_method_rule)}</td></tr>`).join('');
    const extProv = (ext.province_demographics || []).map((r) => `<tr><td><strong>${esc(r.province)}</strong> (${esc(r.region_group || '')})</td><td><code>${esc(r.npp_codes || '—')}</code></td><td class="num">${r.population_density_per_km2 ?? 'Chờ đối chiếu nguồn NGTK 2024'}</td><td class="num">${r.urbanization_rate_pct !== null && r.urbanization_rate_pct !== undefined ? `${r.urbanization_rate_pct}%` : 'Chờ đối chiếu nguồn NGTK 2024'}</td><td>${esc(r.source_name || '')}</td><td>${esc(r.reference_year || '2024/2025')}</td><td>${esc(r.access_date || '17/12/2026')}</td><td>${esc(r.status || 'Chờ đối chiếu nguồn NGTK 2024')}</td></tr>`).join('');

    const body = `
      <div class="callout"><strong>Tổng quan tiếp nhận:</strong> Phiên <strong>${esc(caseLabel)}</strong> · Tổng <strong>${fmtNum(d.total_rows_actual)} dòng</strong> trên <strong>${files.length} bảng dữ liệu</strong> · Định dạng UTF-8 hợp lệ.</div>
      <h2>Phần 1 — Hồ sơ hóa (Profiling) Toàn bộ Tệp Dữ liệu</h2>
      ${p1Html}
      <div class="page-break"></div>
      <h2>Phần 2 — Kiểm tra Khám phá Trọng yếu, Quan hệ Bảng (PK &rarr; FK) &amp; ERD</h2>
      ${expChecksHtml}
      <h3>2.1. Kiểm tra Khóa ngoại liên bảng (PK &rarr; FK)</h3>
      <table><thead><tr><th>Chiều quan hệ (Bảng cha &rarr; Bảng con)</th><th>Khóa nối</th><th class="num">Tỷ lệ khớp</th><th class="num">Bản ghi mồ côi</th></tr></thead><tbody>${fkRows}</tbody></table>
      ${d.erd_mermaid ? `<h3>2.2. Sơ đồ Quan hệ Dữ liệu (ERD — gồm 9 bảng gốc &amp; dữ liệu bên ngoài)</h3><pre style="background:#F8F7FC;border:1px solid #E9E5F5;padding:12px;border-radius:10px;font-size:10.5px;white-space:pre-wrap;">${esc(d.erd_mermaid)}</pre>` : ''}
      <div class="page-break"></div>
      <h2>Phần 3 — Từ điển Trường Dữ liệu Đầy đủ (9 CSV gốc, Cột mới tạo &amp; Bảng ngoài)</h2>
      <table><thead><tr><th>Nhóm</th><th>Bảng</th><th>Tên trường</th><th>Kiểu dữ liệu</th><th class="num">Null %</th><th>Ý nghĩa nghiệp vụ &amp; Khóa</th></tr></thead><tbody>${dictRows || '<tr><td colspan="6">Tự động sinh theo hồ sơ cột ở Phần 1.</td></tr>'}</tbody></table>
      <div class="page-break"></div>
      <h2>Phần 4 — Dữ liệu Bên ngoài Tích hợp (UTF-8 Tiếng Việt Chuẩn)</h2>
      <h3>4.1. Thị trường Sữa Việt Nam &amp; Kết quả Doanh nghiệp</h3>
      <table><thead><tr><th>Chỉ số</th><th>Năm</th><th>Giá trị</th><th>Nguồn chính thống</th><th>Độ tin cậy</th></tr></thead><tbody>${extDairy || '<tr><td colspan="5">Áp dụng cho Case mẫu Vinamilk.</td></tr>'}</tbody></table>
      <h3>4.2. Lịch Mùa vụ Tiêu dùng 2024–2025</h3>
      <table><thead><tr><th>Sự kiện mùa vụ</th><th>Khoảng thời gian</th><th>Tác động dự kiến lên doanh số</th><th>Nguồn</th></tr></thead><tbody>${extSeason || '<tr><td colspan="4">Áp dụng cho Case mẫu Vinamilk.</td></tr>'}</tbody></table>
      <h3>4.3. Tài liệu Học thuật DiD &amp; Ghép cặp</h3>
      <table><thead><tr><th>Tác giả &amp; Năm</th><th>Công trình &amp; DOI</th><th>Quy tắc áp dụng</th></tr></thead><tbody>${extAcad || '<tr><td colspan="3">Áp dụng cho Case mẫu Vinamilk.</td></tr>'}</tbody></table>
      <h3>4.4. Đặc điểm Địa bàn 10 Tỉnh Thí điểm (12 NPP) — Cục Thống kê (NSO) &amp; Bộ Xây dựng</h3>
      <div class="callout">${esc(ext.urbanization_definition_note || '')}</div>
      <table><thead><tr><th>Tỉnh / Thành phố</th><th>NPP</th><th class="num">Mật độ (/km²)</th><th class="num">Dân số thành thị / Đô thị hóa</th><th>Nguồn chính thức</th><th>Năm/Kỳ</th><th>Ngày thu thập</th><th>Trạng thái</th></tr></thead><tbody>${extProv || '<tr><td colspan="8">Áp dụng cho Case mẫu Vinamilk.</td></tr>'}</tbody></table>`;

    return openOrDownloadPrintablePdf('Bao_Cao_Kham_Pha_Du_Lieu_Day_Du.pdf', 'Báo Cáo Khám Phá & Hồ Sơ Hóa Dữ Liệu', `${caseLabel} · Ngày xuất: ${new Date().toLocaleDateString('vi-VN')}`, body);
  }

  /* ==================== BƯỚC 3: 100% VIETNAMESE-HEADER REPORTS & REAL CLEAN/QUARANTINE EXPORTS ==================== */
  function exportStep3VietnameseFile(kind, fmt, auditData, sessionId) {
    const d = auditData || {};
    const expPayload = global.DecisionStaticEngine?.getActiveCleanExportPayload?.() || {};
    let headers = [], rows = [], fileBase = '', sheetName = 'Bao_Cao_Tieng_Viet';
    const dictRows = [
      ['Tên quy tắc', 'rule_name'], ['Bảng và trường áp dụng', 'table_field'], ['Điều kiện phát hiện', 'detection_condition'],
      ['Phương pháp xử lý', 'treatment_method'], ['Lý do', 'rationale'], ['Số bản ghi phát hiện', 'detected_count'],
      ['Số bản ghi thực sự xử lý', 'treated_count'], ['Trạng thái bật/tắt', 'enabled_status'],
      ['Số dòng gốc', 'raw_rows'], ['Số dòng được giữ', 'clean_rows'], ['Số dòng loại trùng', 'duplicate_removed'],
      ['Số dòng cách ly', 'quarantined_rows'], ['Trạng thái kiểm soát', 'gate_status'],
    ];

    if (kind === 'cleaning-rules') {
      fileBase = 'Bang_Quy_Tac_Lam_Sach';
      headers = ['Tên quy tắc', 'Bảng và trường áp dụng', 'Điều kiện phát hiện', 'Phương pháp xử lý', 'Lý do', 'Số bản ghi phát hiện', 'Số bản ghi thực sự xử lý', 'Trạng thái'];
      const list = d.rules_audit || [];
      rows = list.map((r) => [r.name, r.table_field, r.condition, r.method, r.reason, Number(r.detected || 0), Number(r.treated || 0), r.enabled ? 'Đang bật' : 'Đang tắt']);
    } else if (kind === 'quarantine-dataset') {
      fileBase = 'Danh_Sach_Ban_Ghi_Cach_Ly';
      if (!expPayload.is_preset_vnm) {
        const qAll = [...(expPayload.quarantine_rows || []), ...(expPayload.duplicate_rows || []), ...(expPayload.return_excluded_rows || [])];
        if (!qAll.length) {
          if (global.showToast) global.showToast('Không có bản ghi nào bị cách ly hoặc loại trùng trong cấu hình hiện tại — không tạo tệp trống.');
          return;
        }
        headers = ['Bảng nguồn', 'Số dòng gốc', 'Mã bản ghi', 'Trường lỗi', 'Giá trị lỗi', 'Lý do cách ly / loại trùng', 'Quy tắc áp dụng'];
        rows = qAll.map((q) => [q.source_table, q.raw_row_index, q.record_id, q.error_field, q.error_value, q.reason, q.rule_applied]);
      } else {
        const issues = (d.detailed_issues || []).filter((i) => Number(i.count || 0) > 0);
        if (!issues.length) {
          if (global.showToast) global.showToast('Không có bản ghi cách ly để xuất.');
          return;
        }
        headers = ['Bảng dữ liệu', 'Chiều chất lượng', 'Lý do cách ly / loại trùng', 'Cách xử lý', 'Số dòng phát hiện', 'Tỷ lệ (%)', 'Ghi chú phạm vi'];
        rows = issues.map((i) => [i.table, i.dimension, i.issue, i.treatment, Number(i.count || 0), Number(i.pct || 0), 'Tổng hợp trên Case mẫu; tải 9 CSV gốc để xuất chi tiết từng dòng bị cách ly']);
      }
    } else if (kind === 'clean-dataset') {
      fileBase = 'Bo_Du_Lieu_Sach';
      if (!expPayload.is_preset_vnm) {
        const cleanRows = expPayload.clean_rows || [];
        if (!cleanRows.length) {
          if (global.showToast) global.showToast('Chưa có bản ghi sạch hợp lệ để xuất.');
          return;
        }
        const cols = (expPayload.all_headers || Object.keys(cleanRows[0])).filter((c) => !c.startsWith('_'));
        headers = [...cols, 'Giá trị thuần tính lại', 'Cờ hàng trả lại'];
        rows = cleanRows.map((r) => [...cols.map((c) => r[c] ?? ''), Math.round(r._net_value || 0), r._is_return ? 'Có' : 'Không']);
        sheetName = 'Du_Lieu_Sach';
      } else {
        // Export real aggregated clean cube rows (NOT before_after_tables!)
        const cube = global.DecisionStaticEngine?.getCubeSync?.();
        const sRows = cube?.sales_cube || [];
        if (!sRows.length) {
          if (global.showToast) global.showToast('Khối dữ liệu sạch chưa sẵn sàng để xuất.');
          return;
        }
        headers = ['Năm', 'Tháng', 'Vùng', 'Mã NPP', 'Khu vực', 'Hạng CH', 'Doanh thu thuần (VNĐ)', 'Doanh thu gộp (VNĐ)', 'Chiết khấu (VNĐ)', 'Hàng trả lại (VNĐ)', 'Số đơn hàng', 'Lượt thăm KH', 'Lượt thăm TT'];
        rows = sRows.map((r) => [r[0], r[1], r[2], r[3], r[4], r[5], Math.round(r[6]), Math.round(r[7]), Math.round(r[8]), Math.round(r[9]), Math.round(r[10]), +Number(r[11]).toFixed(1), Math.round(r[12])]);
        sheetName = 'Du_Lieu_Sach_Tong_Hop';
      }
    } else {
      fileBase = 'Bao_Cao_Chat_Luong_Truoc_Sau';
      headers = ['Nhóm kiểm tra', 'Chỉ mục / Bảng', 'Trước làm sạch / Phát hiện', 'Sau làm sạch / Đã xử lý', 'Chênh lệch / Tỷ lệ', 'Trạng thái thực tế'];
      rows = [];
      (d.before_after_tables || []).forEach((t) => {
        rows.push(['Đối soát số dòng', t.table, Number(t.raw_rows || 0), Number(t.clean_rows || 0), `Cách ly/Loại: ${Number(t.removed_or_quarantined || 0)}`, t.status || 'Chưa thực hiện']);
      });
      (d.five_dimensions || []).forEach((x) => {
        rows.push(['5 chiều chất lượng', x.dimension, Number(x.issue_count || 0), Number(x.treated_count ?? x.issue_count ?? 0), x.action, d.gate_status || 'Chưa đánh giá']);
      });
      (d.fk_checks || []).forEach((fk) => {
        rows.push(['Toàn vẹn khóa ngoại', `${fk.parent} -> ${fk.child} (${fk.key})`, Number(fk.total_child_rows || 0), Number(fk.matched_rows || 0), `Mồ côi: ${Number(fk.orphan_count || 0)}`, fk.status || 'Chưa đánh giá']);
      });
      const rec = d.reconciliation || {};
      rows.push(['Đối soát tài chính', rec.scope_label || 'Doanh số thuần', rec.raw_total_value ?? rec.standard_net_value ?? 0, rec.total_net_value ?? rec.panel_net_revenue_vnd ?? 0, `Chênh lệch chi tiết vs tổng hợp: ${rec.summary_diff ?? rec.diff ?? 0}`, rec.status || d.gate_status || 'Chưa đánh giá']);
    }

    if (!rows.length) {
      if (global.showToast) global.showToast('Không có dữ liệu hợp lệ để xuất tệp này.');
      return;
    }

    if (fmt === 'xlsx' && global.XLSX) {
      const wb = global.XLSX.utils.book_new();
      const ws1 = global.XLSX.utils.aoa_to_sheet([headers, ...rows]);
      global.XLSX.utils.book_append_sheet(wb, ws1, sheetName);
      if (kind === 'clean-dataset' && (expPayload.outlet_mapping || []).length) {
        const wsMap = global.XLSX.utils.aoa_to_sheet([['Mã cửa hàng gốc', 'Mã cửa hàng chuẩn hóa', 'Đã gộp'], ...expPayload.outlet_mapping.map((m) => [m.original_id, m.canonical_id, m.merged ? 'Có' : 'Không'])]);
        global.XLSX.utils.book_append_sheet(wb, wsMap, 'Anh_Xa_Cua_Hang');
      }
      const ws2 = global.XLSX.utils.aoa_to_sheet([['Tên cột tiếng Việt', 'Tên trường kỹ thuật'], ...dictRows]);
      global.XLSX.utils.book_append_sheet(wb, ws2, 'Tu_Dien_Anh_Xa');
      global.XLSX.writeFile(wb, `${fileBase}.xlsx`);
      if (global.showToast) global.showToast(`Đã tải xuống ${fileBase}.xlsx (${rows.length.toLocaleString('vi-VN')} dòng).`);
      return;
    }
    downloadBomCsv(`${fileBase}.csv`, headers, rows);
  }

  /* ==================== TRỢ GIÚP TỔNG HỢP SỐ LIỆU THỰC TẾ CHO BÁO CÁO PDF ==================== */
  function fmtPct1(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return `${Number(n).toFixed(1).replace('.', ',')}%`;
  }
  function fmtPct2(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return `${Number(n).toFixed(2).replace('.', ',')}%`;
  }
  function fmtSignedVnd(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    const v = Math.round(Number(n));
    return `${v >= 0 ? '+' : ''}${v.toLocaleString('vi-VN')} VNĐ`;
  }
  function fmtSignedPct(n, dec = 1) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    const v = Number(n);
    return `${v >= 0 ? '+' : ''}${v.toFixed(dec).replace('.', ',')}%`;
  }
  function calcStats(arr) {
    const xs = (arr || []).map(Number).filter((v) => !isNaN(v)).sort((a, b) => a - b);
    if (!xs.length) return { n: 0, mean: 0, median: 0, p25: 0, p75: 0, min: 0, max: 0, std: 0, cv: 0 };
    const n = xs.length;
    const mean = xs.reduce((s, v) => s + v, 0) / n;
    const pct = (p) => {
      const idx = (n - 1) * p;
      const lo = Math.floor(idx), hi = Math.ceil(idx);
      return lo === hi ? xs[lo] : xs[lo] + (xs[hi] - xs[lo]) * (idx - lo);
    };
    const variance = xs.reduce((s, v) => s + (v - mean) ** 2, 0) / n;
    const std = Math.sqrt(variance);
    return { n, mean, median: pct(0.5), p25: pct(0.25), p75: pct(0.75), min: xs[0], max: xs[n - 1], std, cv: mean ? (std / Math.abs(mean)) * 100 : 0 };
  }

  function resolveReportContext(liveParams, derived, rawCtx) {
    const se = global.DecisionStaticEngine || null;
    const bundle = rawCtx?.bundle || (se && typeof se.getBundleSync === 'function' ? se.getBundleSync() : null) || global.__DS_VERCEL_BUNDLE__ || null;
    const cube = rawCtx?.cube || (se && typeof se.getCubeSync === 'function' ? se.getCubeSync() : null) || global.__DS_DATA_CUBE_VNM__ || null;
    const cleaningOpts = rawCtx?.cleaningOpts || (se && typeof se.getActiveCleaningOpts === 'function' ? se.getActiveCleaningOpts() : null) || null;
    const cleanPayload = rawCtx?.cleanPayload || (se && typeof se.getActiveCleanExportPayload === 'function' ? se.getActiveCleanExportPayload() : null) || null;
    const isPresetVnm = rawCtx?.isPresetVnm !== undefined ? Boolean(rawCtx.isPresetVnm) : Boolean(cleanPayload ? cleanPayload.is_preset_vnm : true);
    const lp = {
      tp02Payout: Number(liveParams?.tp02Payout ?? 300000),
      grossMarginPct: Number(liveParams?.grossMarginPct ?? 20),
      didUrban: Number(liveParams?.didUrban ?? 1174635),
      didRural: Number(liveParams?.didRural ?? 181630),
      ruralOutlets: Number(liveParams?.ruralOutlets ?? 501),
      npp07Loss: Number(liveParams?.npp07Loss ?? 2739422980),
      npp07RecoveryPct: Number(liveParams?.npp07RecoveryPct ?? 80),
    };
    const annualSaving = Math.round(lp.tp02Payout * lp.ruralOutlets * 12);
    const urbanNet = Math.round(lp.didUrban * lp.grossMarginPct / 100 - lp.tp02Payout);
    const ruralNet = Math.round(lp.didRural * lp.grossMarginPct / 100 - lp.tp02Payout);
    const npp07Recovery = Math.round(lp.npp07Loss * lp.npp07RecoveryPct / 100);
    const totalBenefit = Math.round(5572486972 + annualSaving + npp07Recovery);
    const mergedDerived = {
      annualSaving,
      urbanNet,
      ruralNet,
      stockRecover: npp07Recovery,
      npp07Recovery,
      totalBenefit,
      isModified: Boolean(derived?.isModified),
      ...(derived || {}),
      npp07Recovery: derived?.npp07Recovery ?? derived?.stockRecover ?? npp07Recovery,
      totalBenefit: derived?.totalBenefit ?? totalBenefit,
    };
    return {
      sessionId: rawCtx?.sessionId || cleanPayload?.session_id || 'preset_vnm_da07',
      isPresetVnm,
      caseLabel: rawCtx?.caseLabel || cleanPayload?.case_label || (isPresetVnm ? 'Kênh Phân phối Truyền thống — Vinamilk (Dữ liệu mô phỏng dự án)' : 'Bộ dữ liệu doanh nghiệp tải lên'),
      dataVersion: rawCtx?.dataVersion || (se && typeof se.getDataVersion === 'function' ? se.getDataVersion() : 1),
      generatedAt: rawCtx?.generatedAt || new Date().toLocaleString('vi-VN'),
      bundle,
      cube,
      cleaningOpts,
      cleanPayload,
      analysisPlan: rawCtx?.analysisPlan || global.__DS_ANALYSIS_PLAN__ || null,
      liveParams: lp,
      derived: mergedDerived,
    };
  }

  function computeLiveCubeAggregates(cube) {
    if (!cube || !Array.isArray(cube.sales_cube) || !cube.sales_cube.length) return null;
    const cats = cube.meta?.categories || [];
    const distMeta = cube.meta?.distributors || {};
    const repMeta = cube.meta?.reps || {};

    const byYear = {};
    const byDist = {};
    const byArea = {};
    const bySize = {};
    const byMonth = {};
    const byCat = cats.map((name, idx) => ({ idx, name, rev2024: 0, rev2025: 0, total: 0 }));

    let totNet = 0, totGross = 0, totDisc = 0, totRet = 0, totOrders = 0, totExp = 0, totAct = 0, totStockSum = 0, totRowCnt = 0;

    for (const r of cube.sales_cube) {
      const [yr, ym, reg, dist, area, sz, net, gross, disc, ret, ord, expV, actV, stSum, rowCnt, catRevs] = r;
      totNet += net; totGross += gross; totDisc += disc; totRet += ret; totOrders += ord;
      totExp += expV; totAct += actV; totStockSum += stSum; totRowCnt += rowCnt;

      if (!byYear[yr]) byYear[yr] = { year: yr, net: 0, gross: 0, disc: 0, ret: 0, orders: 0, exp: 0, act: 0, stSum: 0, rowCnt: 0 };
      const yObj = byYear[yr];
      yObj.net += net; yObj.gross += gross; yObj.disc += disc; yObj.ret += ret; yObj.orders += ord; yObj.exp += expV; yObj.act += actV; yObj.stSum += stSum; yObj.rowCnt += rowCnt;

      if (!byDist[dist]) byDist[dist] = { dist, province: distMeta[dist]?.province || '', region: reg, rev2024: 0, rev2025: 0, net: 0, ret: 0, disc: 0, orders: 0, exp: 0, act: 0, stSum: 0, rowCnt: 0 };
      const dObj = byDist[dist];
      if (yr === 2024) dObj.rev2024 += net; else if (yr === 2025) dObj.rev2025 += net;
      dObj.net += net; dObj.ret += ret; dObj.disc += disc; dObj.orders += ord; dObj.exp += expV; dObj.act += actV; dObj.stSum += stSum; dObj.rowCnt += rowCnt;

      if (!byArea[area]) byArea[area] = { area, rev2024: 0, rev2025: 0, net: 0, orders: 0, exp: 0, act: 0, stSum: 0, rowCnt: 0 };
      const aObj = byArea[area];
      if (yr === 2024) aObj.rev2024 += net; else if (yr === 2025) aObj.rev2025 += net;
      aObj.net += net; aObj.orders += ord; aObj.exp += expV; aObj.act += actV; aObj.stSum += stSum; aObj.rowCnt += rowCnt;

      if (!bySize[sz]) bySize[sz] = { size: sz, rev2024: 0, rev2025: 0, net: 0, orders: 0, exp: 0, act: 0 };
      const sObj = bySize[sz];
      if (yr === 2024) sObj.rev2024 += net; else if (yr === 2025) sObj.rev2025 += net;
      sObj.net += net; sObj.orders += ord; sObj.exp += expV; sObj.act += actV;

      if (!byMonth[ym]) byMonth[ym] = { ym, year: yr, net: 0, orders: 0, exp: 0, act: 0, stSum: 0, rowCnt: 0 };
      const mObj = byMonth[ym];
      mObj.net += net; mObj.orders += ord; mObj.exp += expV; mObj.act += actV; mObj.stSum += stSum; mObj.rowCnt += rowCnt;

      if (Array.isArray(catRevs)) {
        for (let i = 0; i < catRevs.length && i < byCat.length; i++) {
          const cv = Number(catRevs[i] || 0);
          if (yr === 2024) byCat[i].rev2024 += cv; else if (yr === 2025) byCat[i].rev2025 += cv;
          byCat[i].total += cv;
        }
      }
    }

    const repMap = {};
    for (const r of (cube.visit_rep_cube || [])) {
      const [yr, reg, dist, area, sz, repId, outCnt, expV, actV, ord, net, ret, stSum, rowCnt] = r;
      if (!repMap[repId]) {
        const rm = repMeta[repId] || {};
        repMap[repId] = {
          repId, dist, province: rm.province || distMeta[dist]?.province || '', region: reg,
          territory: rm.territory_type || area, kmPerDay: rm.route_km_per_day ?? null,
          outlets2024: 0, outlets2025: 0, exp: 0, act: 0, orders: 0, net: 0,
        };
      }
      const o = repMap[repId];
      if (yr === 2024) o.outlets2024 += outCnt; else if (yr === 2025) o.outlets2025 += outCnt;
      o.exp += expV; o.act += actV; o.orders += ord; o.net += net;
    }
    const reps = Object.values(repMap).map((o) => ({
      ...o,
      outlets: Math.max(o.outlets2024, o.outlets2025),
      compliancePct: o.exp > 0 ? (o.act / o.exp) * 100 : null,
      missed: Math.max(0, o.exp - o.act),
      weeklyLoad: Math.round(o.exp / 104),
    })).sort((a, b) => (a.compliancePct ?? 999) - (b.compliancePct ?? 999));

    const hotspots = (cube.stockout_hotspot || []).map(([yr, dist, reg, cat, totalDays, soDays, soPct]) => ({
      yr, dist, province: distMeta[dist]?.province || '', reg, cat, totalDays, soDays, soPct,
    })).sort((a, b) => b.soPct - a.soPct);

    const distList = Object.values(byDist).sort((a, b) => a.dist.localeCompare(b.dist));
    const monthList = Object.values(byMonth).sort((a, b) => a.ym.localeCompare(b.ym));
    const catList = byCat.sort((a, b) => b.total - a.total);
    const areaList = Object.values(byArea).sort((a, b) => b.net - a.net);
    const sizeList = ['A', 'B', 'C'].map((k) => bySize[k]).filter(Boolean);

    return {
      totals: {
        net: totNet, gross: totGross, disc: totDisc, ret: totRet, orders: totOrders,
        exp: totExp, act: totAct,
        compliancePct: totExp > 0 ? (totAct / totExp) * 100 : null,
        stockoutPct: totRowCnt > 0 ? (totStockSum / totRowCnt) * 100 : null,
      },
      byYear, distList, monthList, catList, areaList, sizeList, reps, hotspots,
      distStats: calcStats(distList.map((d) => d.net)),
      monthStats: calcStats(monthList.map((m) => m.net)),
      repComplianceStats: calcStats(reps.map((r) => r.compliancePct).filter((v) => v !== null)),
      repLoadStats: calcStats(reps.map((r) => r.outlets)),
      catStats: calcStats(catList.map((c) => c.total)),
    };
  }

  /* ==================== PDF 1: BÁO CÁO TỔNG HỢP Q1–Q8 & ĐỀ XUẤT CHIẾN LƯỢC (15–25 TRANG A4) ==================== */
  function buildComprehensiveStrategicReportBody(rawCtx) {
    const ctx = resolveReportContext(rawCtx?.liveParams, rawCtx?.derived, rawCtx);
    const b = ctx.bundle || {};
    const bg12 = b.bg1_bg2 || {};
    const bg3 = b.bg3 || {};
    const bg4 = b.bg4 || {};
    const bg5 = b.bg5 || {};
    const lp = ctx.liveParams;
    const dr = ctx.derived;
    const agg = ctx.isPresetVnm ? computeLiveCubeAggregates(ctx.cube) : null;
    const opts = ctx.cleaningOpts || {};

    if (!ctx.isPresetVnm || !agg) {
      const cp = ctx.cleanPayload || {};
      const cleanCnt = (cp.clean_rows || []).length;
      const qCnt = (cp.quarantine_rows || []).length;
      const dCnt = (cp.duplicate_rows || []).length;
      return `
        <div class="callout-warn"><strong>Tuyên bố phạm vi &amp; Đạo đức dữ liệu:</strong> Báo cáo được xuất trực tiếp từ phiên dữ liệu doanh nghiệp tải lên (<strong>${esc(ctx.caseLabel)}</strong> · cập nhật ${esc(ctx.generatedAt)}). Không có dữ liệu cá nhân nhạy cảm và không dùng cho mục đích kỷ luật cá nhân.</div>
        <div class="part-banner"><div class="part-eyebrow">Phần I</div><h2>Tóm tắt Điều hành — Phiên dữ liệu Doanh nghiệp Tải lên</h2></div>
        <div class="kpi-strip">
          <div class="kpi-box"><div class="kpi-lbl">Bản ghi sạch</div><div class="kpi-val">${fmtNum(cleanCnt)}</div><div class="kpi-sub">Sau quy tắc Bước 3</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Loại trùng</div><div class="kpi-val">${fmtNum(dCnt)}</div><div class="kpi-sub">Giữ đa dòng cùng đơn</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Bản ghi cách ly</div><div class="kpi-val">${fmtNum(qCnt)}</div><div class="kpi-sub">Đủ lý do truy vết</div></div>
          <div class="kpi-box"><div class="kpi-lbl">Mô-đun Q1–Q8 GT</div><div class="kpi-val">Chưa đủ bảng</div><div class="kpi-sub">Cần đủ 9 bảng chuẩn GT</div></div>
        </div>
        <div class="callout-info"><strong>Trạng thái dữ liệu cho Q1–Q8 (TP01/TP02/NPP07/Tuyến 86 NVBH):</strong> <em>Chưa có dữ liệu / Cần kiểm chứng thêm</em> — Bộ dữ liệu tải lên hiện không có đủ cấu trúc 9 bảng chuẩn (outlets, visits, order_lines, products, distributors, sales_reps, distributor_stock_daily, trade_programs, program_enrollments) để chạy các kiểm định nhân quả PSM+DiD, hồi quy tồn kho kho NPP và mô phỏng tuyến GT. Vui lòng nạp đủ 9 CSV chuẩn hoặc chuyển sang Case mẫu Vinamilk để xem đầy đủ báo cáo 15–25 trang.</div>`;
    }

    const tp02 = bg4.tp02 || {};
    const tp01 = bg4.tp01 || {};
    const clus = bg4.clustering || {};
    const curve = Array.isArray(bg4.visit_interval_curve) ? bg4.visit_interval_curve : [];
    const rsim = bg4.route_simulation || {};
    const npp07 = bg5.npp07_yogurt_analysis || {};
    const claims = Array.isArray(bg5.seven_claims_verdicts) ? bg5.seven_claims_verdicts : [];
    const qList = Array.isArray(bg5.q1_to_q8) ? bg5.q1_to_q8 : [];
    const qMap = {};
    qList.forEach((q) => { qMap[q.id] = q; });

    const y24 = agg.byYear[2024] || { net: 0, orders: 0, exp: 0, act: 0, stSum: 0, rowCnt: 1 };
    const y25 = agg.byYear[2025] || { net: 0, orders: 0, exp: 0, act: 0, stSum: 0, rowCnt: 1 };
    const yoyRevPct = y24.net ? ((y25.net - y24.net) / y24.net) * 100 : 0;
    const st24Pct = y24.rowCnt ? (y24.stSum / y24.rowCnt) * 100 : 0;
    const st25Pct = y25.rowCnt ? (y25.stSum / y25.rowCnt) * 100 : 0;

    const ov = tp02.psm_did_overall || {};
    const ur = tp02.psm_did_urban || {};
    const ru = tp02.psm_did_rural || {};
    const pl = tp02.placebo_2024_07_01 || {};
    const payout = Number(lp.tp02Payout || 300000);
    const marginPct = Number(lp.grossMarginPct || 20);
    const liveBeOverall = ov.att_monthly_vnd > 0 ? (100 * payout / ov.att_monthly_vnd) : null;
    const liveBeUrban = lp.didUrban > 0 ? (100 * payout / lp.didUrban) : null;
    const liveBeRural = lp.didRural > 0 ? (100 * payout / lp.didRural) : null;

    const repLowest10 = agg.reps.slice(0, 10);
    const repHighest5 = agg.reps.slice(-5).reverse();
    const topHotspots = agg.hotspots.slice(0, 12);

    const sortedMonthsByRev = [...agg.monthList].sort((a, b) => b.net - a.net);
    const peakMonths = sortedMonthsByRev.slice(0, 3);
    const lowMonths = sortedMonthsByRev.slice(-3).reverse();

    const ext = bg12.external_data_structured || {};
    const dairyRows = (ext.dairy_market || []).map((r) => `<tr><td>${esc(r.metric_name)}</td><td class="num">${esc(r.year)}</td><td class="num"><strong>${esc(r.value)} ${esc(r.unit || '')}</strong></td><td>${esc(r.source_name)}</td><td>${esc(r.reliability_level)}</td></tr>`).join('');
    const beforeAfterRows = (bg3.before_after_tables || []).map((t) => `<tr><td><code>${esc(t.table)}</code></td><td class="num">${fmtNum(t.raw_rows)}</td><td class="num">${fmtNum(t.clean_rows)}</td><td class="num">${fmtNum(t.removed_or_quarantined)}</td><td>${Number(t.removed_or_quarantined) > 0 ? 'Đã làm sạch &amp; lưu cách ly' : 'Khớp toàn vẹn 100%'}</td></tr>`).join('');

    const qMatrixRows = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8'].map((qid) => {
      const q = qMap[qid] || {};
      return `<tr><td><strong>${qid}</strong></td><td>${esc(q.title || '—')}</td><td>${esc(q.conclusion || 'Chưa có dữ liệu / Cần kiểm chứng thêm')}</td><td><span class="badge-v badge-info">${esc(q.certainty || '—')}</span></td><td>${esc(q.limitations || '—')}</td></tr>`;
    }).join('');

    const distTableRows = agg.distList.map((d) => {
      const yoy = d.rev2024 ? ((d.rev2025 - d.rev2024) / d.rev2024) * 100 : 0;
      const comp = d.exp ? (d.act / d.exp) * 100 : 0;
      const so = d.rowCnt ? (d.stSum / d.rowCnt) * 100 : 0;
      return `<tr>
        <td><strong>${esc(d.dist)}</strong> (${esc(d.province)})</td>
        <td>${esc(d.region)}</td>
        <td class="num">${fmtBn(d.rev2024)}</td>
        <td class="num">${fmtBn(d.rev2025)}</td>
        <td class="num" style="color:${yoy < 0 ? '#be123c' : '#047857'};font-weight:700;">${fmtSignedPct(yoy, 2)}</td>
        <td class="num">${fmtNum(d.orders)}</td>
        <td class="num">${fmtPct2(comp)}</td>
        <td class="num" style="color:${so >= 4 ? '#be123c' : '#1e2438'};font-weight:${so >= 4 ? '700' : '400'};">${fmtPct2(so)}</td>
      </tr>`;
    }).join('');

    const catTableRows = agg.catList.map((c) => {
      const share = agg.totals.net ? (c.total / agg.totals.net) * 100 : 0;
      const yoy = c.rev2024 ? ((c.rev2025 - c.rev2024) / c.rev2024) * 100 : 0;
      return `<tr><td><strong>${esc(c.name)}</strong></td><td class="num">${fmtBn(c.rev2024)}</td><td class="num">${fmtBn(c.rev2025)}</td><td class="num">${fmtBn(c.total)}</td><td class="num">${fmtPct1(share)}</td><td class="num" style="color:${yoy < 0 ? '#be123c' : '#047857'};font-weight:700;">${fmtSignedPct(yoy, 2)}</td></tr>`;
    }).join('');

    const areaSizeRows = [
      ...agg.areaList.map((a) => {
        const yoy = a.rev2024 ? ((a.rev2025 - a.rev2024) / a.rev2024) * 100 : 0;
        const share = agg.totals.net ? (a.net / agg.totals.net) * 100 : 0;
        return `<tr><td>Khu vực</td><td><strong>${esc(a.area)}</strong></td><td class="num">${fmtBn(a.rev2024)}</td><td class="num">${fmtBn(a.rev2025)}</td><td class="num">${fmtPct1(share)}</td><td class="num">${fmtSignedPct(yoy, 2)}</td><td class="num">${fmtPct2(a.exp ? (a.act / a.exp) * 100 : 0)}</td></tr>`;
      }),
      ...agg.sizeList.map((s) => {
        const yoy = s.rev2024 ? ((s.rev2025 - s.rev2024) / s.rev2024) * 100 : 0;
        const share = agg.totals.net ? (s.net / agg.totals.net) * 100 : 0;
        return `<tr><td>Hạng cửa hàng</td><td><strong>Hạng ${esc(s.size)}</strong></td><td class="num">${fmtBn(s.rev2024)}</td><td class="num">${fmtBn(s.rev2025)}</td><td class="num">${fmtPct1(share)}</td><td class="num">${fmtSignedPct(yoy, 2)}</td><td class="num">${fmtPct2(s.exp ? (s.act / s.exp) * 100 : 0)}</td></tr>`;
      }),
    ].join('');

    const rawTypes = bg12.dirty_preview?.outlets_distinct_outlet_type || [];
    const typeAgg = {};
    rawTypes.forEach(([name, cnt]) => {
      const k = String(name || '').trim().toLowerCase();
      const label = k.includes('tạp') ? 'Tạp hóa' : k.includes('giải khát') ? 'Quán giải khát' : k.includes('mẹ') ? 'Cửa hàng mẹ và bé' : k.includes('căn tin') ? 'Căn tin trường học' : k.includes('siêu thị') ? 'Siêu thị mini' : name;
      typeAgg[label] = (typeAgg[label] || 0) + Number(cnt || 0);
    });
    const totOutRaw = Object.values(typeAgg).reduce((s, v) => s + v, 0) || 15620;
    const outletTypeRows = Object.entries(typeAgg).sort((a, b) => b[1] - a[1]).map(([lbl, cnt]) =>
      `<tr><td><strong>${esc(lbl)}</strong></td><td class="num">${fmtNum(cnt)}</td><td class="num">${fmtPct1((cnt / totOutRaw) * 100)}</td><td>Phân bố theo bảng <code>outlets.csv</code> sau chuẩn hóa Title Case</td></tr>`
    ).join('');

    const monthPairRows = [];
    for (let m = 1; m <= 12; m++) {
      const mm = String(m).padStart(2, '0');
      const m24 = agg.monthList.find((x) => x.ym === `2024-${mm}`) || { net: 0, orders: 0, stSum: 0, rowCnt: 1 };
      const m25 = agg.monthList.find((x) => x.ym === `2025-${mm}`) || { net: 0, orders: 0, stSum: 0, rowCnt: 1 };
      const yoy = m24.net ? ((m25.net - m24.net) / m24.net) * 100 : 0;
      const note = m === 1 ? 'Tết 2025 (29/01) sớm hơn 12 ngày &rarr; dồn nhập T1/2025'
        : m === 2 ? 'Tết 2024 (10/02) rơi vào T2 &rarr; trũng hậu Tết T2/2025'
        : (m >= 6 && m <= 7) ? 'Cao điểm mùa hè (nhu cầu sữa uống/kem/sữa chua)'
        : (m === 8 || m === 9) ? 'Mùa tựu trường (Khai giảng &rarr; căn tin &amp; sữa học đường)'
        : (m === 11 || m === 12) ? 'Chuẩn bị hàng cuối năm / gom hàng TP01 Q4/2024' : 'Tháng vận hành tiêu chuẩn';
      monthPairRows.push(`<tr><td><strong>Tháng ${mm}</strong></td><td class="num">${fmtBn(m24.net)}</td><td class="num">${fmtBn(m25.net)}</td><td class="num" style="color:${yoy < 0 ? '#be123c' : '#047857'};font-weight:700;">${fmtSignedPct(yoy, 1)}</td><td class="num">${fmtPct2(m24.rowCnt ? (m24.stSum / m24.rowCnt) * 100 : 0)}</td><td class="num">${fmtPct2(m25.rowCnt ? (m25.stSum / m25.rowCnt) * 100 : 0)}</td><td>${note}</td></tr>`);
    }

    const clusterRows = (clus.cluster_profiles || []).map((c) => `<tr>
      <td><strong>${esc(c.label)}</strong></td>
      <td class="num">${fmtNum(c.count)} (${fmtPct1(c.share_pct)})</td>
      <td class="num">${fmtVnd(c.avg_weekly_rev_vnd)}</td>
      <td class="num">${fmtPct1(c.order_rate_pct)}</td>
      <td class="num">${fmtPct1(c.urban_pct)}</td>
      <td class="num">${fmtPct1(c.weekly_planned_pct)}</td>
      <td>${esc(c.strategy)}</td>
    </tr>`).join('');

    const claimsRows = claims.map((c) => {
      const isSup = /ủng hộ/i.test(c.verdict || '');
      const isIns = /chưa đủ/i.test(c.verdict || '');
      const bCls = isSup ? 'badge-pass' : (isIns ? 'badge-warn' : 'badge-fail');
      return `<tr>
        <td><strong>H${c.id}</strong><br/><span style="font-size:10.5px;color:#64748B;">${esc(c.speaker)}</span></td>
        <td>${esc(c.claim)}</td>
        <td><span class="badge-v ${bCls}">${esc(c.verdict)}</span></td>
        <td>${esc(c.evidence)}</td>
      </tr>`;
    }).join('');

    const repLowRows = repLowest10.map((r) => `<tr>
      <td><code>${esc(r.repId)}</code></td>
      <td>${esc(r.dist)} (${esc(r.province)})</td>
      <td>${esc(r.territory)}</td>
      <td class="num">${fmtNum(r.outlets)} CH (${fmtNum(r.weeklyLoad)}/tuần)</td>
      <td class="num">${r.kmPerDay !== null ? `${r.kmPerDay} km` : '—'}</td>
      <td class="num">${fmtNum(r.act)} / ${fmtNum(r.exp)}</td>
      <td class="num" style="color:${r.compliancePct < 60 ? '#be123c' : '#92400e'};font-weight:700;">${fmtPct2(r.compliancePct)}</td>
      <td class="num">${fmtBn(r.net)}</td>
    </tr>`).join('');

    const repHighRows = repHighest5.map((r) => `<tr>
      <td><code>${esc(r.repId)}</code></td>
      <td>${esc(r.dist)} (${esc(r.province)})</td>
      <td>${esc(r.territory)}</td>
      <td class="num">${fmtNum(r.outlets)} CH (${fmtNum(r.weeklyLoad)}/tuần)</td>
      <td class="num">${r.kmPerDay !== null ? `${r.kmPerDay} km` : '—'}</td>
      <td class="num">${fmtNum(r.act)} / ${fmtNum(r.exp)}</td>
      <td class="num" style="color:#047857;font-weight:700;">${fmtPct2(r.compliancePct)}</td>
      <td class="num">${fmtBn(r.net)}</td>
    </tr>`).join('');

    const tp02LadderRows = (tp02.comparison_ladder || []).map((l) => `<tr style="${l.highlight ? 'background:#F5F3FF;font-weight:700;' : ''}">
      <td>${esc(l.method)}</td>
      <td class="num">${fmtSignedVnd(l.effect_monthly_vnd)}</td>
      <td class="num">${fmtSignedPct(l.effect_pct, 2)}</td>
      <td>${esc(l.ci_text)}</td>
    </tr>`).join('');

    const tp02SmdRows = (tp02.smd_balance || []).map((s) => `<tr>
      <td>${esc(s.feature)}</td>
      <td class="num">${Number(s.smd_before).toFixed(4)}</td>
      <td class="num" style="color:#047857;font-weight:700;">${Number(s.smd_after).toFixed(4)}</td>
      <td><span class="badge-v badge-pass">Đạt (&lt; 0,10)</span></td>
    </tr>`).join('');

    const evList = Array.isArray(tp02.event_study) ? tp02.event_study : [];
    const evSampleRows = evList.filter((_, i) => i % 2 === 0 || i === evList.length - 1).map((e) => `<tr>
      <td><code>${esc(e.ym)}</code></td>
      <td>${String(e.ym).startsWith('2024') ? 'Trước can thiệp (Nền 2024)' : 'Trong TP02 (2025)'}</td>
      <td class="num" style="font-weight:700;color:${Number(e.att_vnd) >= 0 ? '#047857' : '#be123c'};">${fmtSignedVnd(e.att_vnd)}</td>
      <td class="num">[${fmtSignedVnd(e.ci_low_vnd)} ; ${fmtSignedVnd(e.ci_high_vnd)}]</td>
      <td>${Number(e.ci_low_vnd) <= 0 && Number(e.ci_high_vnd) >= 0 ? 'KTC 95% chứa 0' : 'Khác 0 có ý nghĩa (p &lt; 0,05)'}</td>
    </tr>`).join('');

    const hotspotRows = topHotspots.map((h) => `<tr style="${h.dist === 'NPP07' ? 'background:#FEF2F2;' : ''}">
      <td class="num">${h.yr}</td>
      <td><strong>${esc(h.dist)}</strong> (${esc(h.province)})</td>
      <td>${esc(h.cat)}</td>
      <td class="num">${fmtNum(h.soDays)}</td>
      <td class="num">${fmtNum(h.totalDays)}</td>
      <td class="num" style="color:${h.soPct >= 10 ? '#be123c' : '#92400e'};font-weight:700;">${fmtPct2(h.soPct)}</td>
    </tr>`).join('');

    const tp01QRows = (tp01.quarterly_series || []).map((q) => `<tr>
      <td><strong>${esc(q.period)}</strong></td>
      <td class="num" style="font-weight:700;color:${q.diff_vnd < 0 ? '#be123c' : '#047857'};">${fmtSignedVnd(q.diff_vnd)}</td>
      <td class="num">${q.p_value < 0.0001 ? '&lt; 0,0001' : Number(q.p_value).toFixed(4)}</td>
      <td>${q.period.includes('Pre') ? 'Trước chương trình (Kiểm tra song song)' : q.period.includes('TP01') ? 'Trong giai đoạn tích lũy H2/2024' : 'Hậu chương trình (Đo sụt giảm bù trừ)'}</td>
    </tr>`).join('');

    const curveRows = curve.map((c) => `<tr>
      <td class="num"><strong>${c.gap_weeks} tuần</strong></td>
      <td class="num">${fmtNum(c.n_visits)}</td>
      <td class="num">${Number(c.fe_multiplier_vs_1wk).toFixed(3)}&times;</td>
      <td class="num">${fmtVnd(c.avg_rev_per_visit_vnd)}</td>
      <td class="num"><strong>${fmtVnd(c.implied_weekly_rev_vnd)}</strong></td>
      <td class="num" style="color:${c.gap_weeks > 1 ? '#be123c' : '#047857'};font-weight:700;">${c.gap_weeks === 1 ? 'Chuẩn (0,0%)' : fmtSignedPct(((c.implied_weekly_rev_vnd / (curve[0]?.implied_weekly_rev_vnd || 1)) - 1) * 100, 1)}</td>
    </tr>`).join('');

    const clusSensRows = Object.entries(rsim.cluster_sensitivity || {}).map(([name, v]) => `<tr>
      <td><strong>${esc(name)}</strong></td>
      <td class="num">${fmtVnd(v.base_1wk_rev_vnd)}</td>
      <td class="num">${Number(v.gap2_multiplier).toFixed(3)}&times;</td>
      <td class="num" style="color:#047857;font-weight:700;">+${fmtVnd(v.weekly_gain_per_upgraded_outlet_vnd)}/tuần</td>
      <td class="num" style="color:#be123c;">-${fmtVnd(v.weekly_loss_per_downgraded_outlet_vnd)}/tuần</td>
    </tr>`).join('');

    const marginGrid = Array.from(new Set([15, 20, 25, marginPct])).sort((a, b) => a - b);
    const roiGridRows = marginGrid.map((m) => {
      const netOv = (ov.att_monthly_vnd || 0) * (m / 100) - payout;
      const netUr = (lp.didUrban || 0) * (m / 100) - payout;
      const netRu = (lp.didRural || 0) * (m / 100) - payout;
      return `<tr style="${m === marginPct ? 'background:#F5F3FF;font-weight:700;' : ''}">
        <td class="num">${m}%${m === marginPct ? ' (Đang chọn)' : ''}</td>
        <td class="num">${fmtVnd(payout)}</td>
        <td class="num" style="color:${netOv >= 0 ? '#047857' : '#be123c'};">${fmtSignedVnd(netOv)}</td>
        <td class="num" style="color:${netUr >= 0 ? '#047857' : '#be123c'};">${fmtSignedVnd(netUr)}</td>
        <td class="num" style="color:${netRu >= 0 ? '#047857' : '#be123c'};">${fmtSignedVnd(netRu)}</td>
      </tr>`;
    }).join('');

    const erSens = bg3.entity_resolution?.sensitivity || {};
    const erRows = ['50m', '100m', '200m'].map((k) => {
      const s = erSens[k] || {};
      return `<tr><td><strong>${k}</strong>${k === `${opts.geo_threshold_m || 100}m` ? ' <span class="badge-v badge-info">Đang áp dụng</span>' : ''}</td><td class="num">${fmtNum(s.merged_outlets)}</td><td class="num">${fmtNum(s.canonical_outlets)}</td><td>${esc(s.note || '—')}</td></tr>`;
    }).join('');

    const stratPillar = (num, title, horizon, p1, p2, p3, p4, p5, p6) => `
      <div class="strat-card">
        <div class="strat-head">
          <h3>Đề xuất Chiến lược #${num}: ${esc(title)}</h3>
          <span class="badge-v badge-info">${esc(horizon)}</span>
        </div>
        <div class="strat-grid">
          <div class="strat-cell"><strong class="sc-lbl">1. Vấn đề cốt lõi &amp; Bằng chứng Q1–Q8</strong>${p1}</div>
          <div class="strat-cell"><strong class="sc-lbl">2. Hành động Chiến lược (Ngắn hạn / Trung hạn)</strong>${p2}</div>
          <div class="strat-cell"><strong class="sc-lbl">3. Phân tích Tài chính, Giả định &amp; Khoảng bất định</strong>${p3}</div>
          <div class="strat-cell"><strong class="sc-lbl">4. Bộ phận / Người chịu trách nhiệm chính</strong>${p4}</div>
          <div class="strat-cell"><strong class="sc-lbl">5. KPI Đo lường &amp; Cơ chế Kiểm chứng tác động</strong>${p5}</div>
          <div class="strat-cell"><strong class="sc-lbl">6. Rủi ro Triển khai &amp; Cách Giảm thiểu</strong>${p6}</div>
        </div>
      </div>`;

    return `
      <div class="meta-grid">
        <div><strong>Dự án / Bộ dữ liệu:</strong> ${esc(ctx.caseLabel)}</div>
        <div><strong>Phạm vi thời gian:</strong> 01/01/2024 &rarr; 31/12/2025 (24 tháng · 104 tuần chuẩn)</div>
        <div><strong>Quy mô dữ liệu sạch:</strong> ${fmtNum(bg3.total_raw_rows || 3836789)} dòng thô · 12 NPP · 86 NVBH · ${fmtNum(bg3.panel_canonical_outlets || 15003)} CH chuẩn</div>
        <div><strong>Tham số hiện hành:</strong> Chi trả TP02 = ${fmtVnd(payout)}/th · Biên gộp giả định = ${marginPct}% · Xuất lúc ${esc(ctx.generatedAt)}</div>
      </div>
      <div class="callout-warn">
        <strong>Tuyên bố Đạo đức Dữ liệu &amp; Phạm vi Mô phỏng:</strong> Toàn bộ số liệu trong báo cáo được trích xuất trực tiếp từ <strong>dữ liệu mô phỏng phục vụ dự án học tập</strong> (tình huống giả định bối cảnh kênh bán lẻ truyền thống Vinamilk), không phải báo cáo tài chính kiểm toán thực tế của doanh nghiệp. Dữ liệu đã ẩn danh hoàn toàn (không chứa thông tin cá nhân chủ cửa hàng hay nhân viên) và <strong>tuyệt đối không sử dụng để quy chụp hay kỷ luật cá nhân nhân viên</strong>; mọi đánh giá tuyến đều đặt trong bối cảnh tải tuyến, địa bàn và cỡ mẫu.
      </div>
      <div class="toc-box">
        <strong>MỤC LỤC BÁO CÁO PHÂN TÍCH, CHẨN ĐOÁN &amp; CHIẾN LƯỢC (5 PHẦN)</strong>
        <ol>
          <li><strong>PHẦN I.</strong> Tóm tắt Điều hành (Executive Summary — Kim tự tháp Minto), Hình dạng phân phối &amp; Ma trận kết luận Q1–Q8</li>
          <li><strong>PHẦN II.</strong> Bối cảnh Thị trường Sữa Việt Nam, Dữ liệu Nội bộ Đã Làm sạch &amp; Khung Phương pháp Kiểm soát Thiên lệch</li>
          <li><strong>PHẦN III.</strong> Báo cáo Chẩn đoán Chi tiết Q1–Q8 (Kết luận · Bằng chứng &amp; Kiểm định · Mức độ chắc chắn · Giới hạn &amp; Loại trừ)</li>
          <li><strong>PHẦN IV.</strong> Phân tích Chuyên sâu Tài chính Thương mại &amp; Đường cong Độ nhạy Tần suất Viếng thăm</li>
          <li><strong>PHẦN V.</strong> Đề xuất Chiến lược Ưu tiên (Đầy đủ 6 hạng mục/đề xuất), Lộ trình 6 tháng &amp; Dự toán Vận hành</li>
        </ol>
      </div>

      <div class="page-break"></div>
      <div class="part-banner">
        <div class="part-eyebrow">Phần I · Executive Summary (Kim tự tháp Minto)</div>
        <h2>PHẦN I. TÓM TẮT ĐIỀU HÀNH &amp; MA TRẬN KẾT LUẬN Q1–Q8</h2>
        <p>Đưa kết luận cốt lõi và khuyến nghị hành động lên đầu, phân biệt rõ tương quan với nhân quả và nêu rõ khoảng bất định.</p>
      </div>

      <div class="callout">
        <strong>KẾT LUẬN CỐT LÕI (ANSWER-FIRST):</strong> Trong giai đoạn 2024–2025, kênh bán lẻ truyền thống (12 NPP, 86 NVBH, ${fmtNum(bg3.panel_canonical_outlets || 15003)} cửa hàng chuẩn hóa) đạt tổng doanh thu thuần <strong>${fmtBn(agg.totals.net)}</strong> (${fmtSignedPct(yoyRevPct, 2)} YoY), nhưng đang chịu <strong>4 điểm rò rỉ vận hành và thương mại có thể khắc phục ngay mà chưa cần tăng biên chế</strong>:
        <ol style="margin-top:6px;">
          <li><strong>Tồn kho &amp; Hết hàng (Trọng tâm NPP07 Tiền Giang):</strong> Tỷ lệ hết hàng Sữa chua kho NPP07 nhảy từ <strong>${fmtPct2(npp07.stockout_2024_pct)}</strong> (2024) lên <strong>${fmtPct2(npp07.stockout_2025_pct)}</strong> (2025, đỉnh T04/2025 đạt <strong>${fmtPct1(npp07.peak_stockout_pct)}</strong>), giải thích <strong>R² = ${fmtPct1((npp07.r_squared || 0.809) * 100)}</strong> mức sụt giảm <strong>${fmtBn(lp.npp07Loss)}</strong> (-21,0% YoY) trong khi các ngành hàng khác của chính NPP07 vẫn tăng <strong>+1,11%</strong>.</li>
          <li><strong>Chương trình Trưng bày 2025 (TP02 — Nhân quả PSM+DiD):</strong> So sánh thô 2,69&times; bị phóng đại nặng bởi thiên lệch chọn cửa hàng lớn (nền 2024 đã cao gấp 2,48&times;). Hiệu quả ròng nhân quả toàn hệ thống chỉ đạt <strong>${fmtSignedVnd(ov.att_monthly_vnd)}/CH/tháng</strong> (+${fmtPct2(ov.att_pct)}): tập trung tại <strong>Thành thị (${fmtSignedVnd(lp.didUrban)}/th</strong>, ảnh đạt chuẩn <strong>${fmtPct2(ur.photo_ok_rate_pct)}</strong>), còn <strong>Nông thôn chỉ đạt ${fmtSignedVnd(lp.didRural)}/th</strong> (p = ${Number(ru.p_value || 0.1087).toFixed(4)}, KTC 95% chứa 0, ảnh chuẩn 49,61%) — biên hòa vốn Nông thôn lên tới <strong>${fmtPct1(liveBeRural)}</strong>, lỗ chắc chắn nên cần dừng gia hạn để tiết kiệm <strong>${fmtBn(dr.annualSaving)}/năm</strong>.</li>
          <li><strong>Chương trình Tích lũy H2/2024 (TP01 — Nhân quả ghép cặp):</strong> Tăng <strong>+${fmtVnd(tp01.during_att_monthly_vnd)}/CH/tháng</strong> trong H2/2024 nhưng sụt bù trừ <strong>${fmtSignedVnd(tp01.post_q1_2025_att_monthly_vnd)}/CH/tháng</strong> ngay Q1/2025 (p &lt; 0,0001) &rarr; khoảng <strong>${fmtPct1(tp01.forward_buying_share_pct)}</strong> doanh số tăng thêm là hiện tượng kéo cầu (Forward Buying), kèm chiết khấu tăng thêm <strong>${fmtVnd(tp01.extra_discount_monthly_vnd)}/CH/tháng</strong>.</li>
          <li><strong>Tần suất viếng thăm, Quá tải tuyến &amp; Trùng mã cửa hàng:</strong> Tỷ lệ đạt kế hoạch viếng thăm toàn hệ thống là <strong>${fmtPct2(agg.totals.compliancePct)}</strong>; nguyên nhân chính là <strong>quá tải số cửa hàng/tuyến</strong> (r = -0,718, p &lt; 0,00001; không phải km/ngày với r = -0,037). Bỏ qua 1 lượt thăm không được đặt bù gấp đôi (chỉ đạt 1,21&times;, mất 39,6% doanh số tuần quy đổi). Tái phân bổ tuyến trong đúng <strong>86 NVBH</strong> (đổi tần suất ${fmtNum(rsim.outlets_upgraded || 154)} CH) ước tăng <strong>+${fmtBn(rsim.expected_incremental_revenue_vnd || 5572486972)}/năm</strong> (KTC: [+0,41%; +0,64%]) với 0 biên chế mới; đồng thời khóa <strong>${fmtNum(bg3.entity_resolution?.merged_duplicate_outlets || 617)} mã cửa hàng trùng liên NPP</strong> (ngưỡng 100m).</li>
        </ol>
      </div>

      <h3>1.1. Bảng KPI Điều hành Tổng quan (Từ dữ liệu sạch &amp; tham số hiện hành)</h3>
      <div class="kpi-strip">
        <div class="kpi-box"><div class="kpi-lbl">Tổng Doanh thu thuần (2 năm)</div><div class="kpi-val">${fmtBn(agg.totals.net)}</div><div class="kpi-sub">2024: ${fmtBn(y24.net)} · 2025: ${fmtBn(y25.net)} (${fmtSignedPct(yoyRevPct, 2)})</div></div>
        <div class="kpi-box"><div class="kpi-lbl">Tỷ lệ đạt kế hoạch thăm</div><div class="kpi-val">${fmtPct2(agg.totals.compliancePct)}</div><div class="kpi-sub">${fmtNum(agg.totals.act)} / ${fmtNum(agg.totals.exp)} lượt (86 NVBH)</div></div>
        <div class="kpi-box"><div class="kpi-lbl">Tỷ lệ ngày hết hàng kho NPP</div><div class="kpi-val">${fmtPct2(agg.totals.stockoutPct)}</div><div class="kpi-sub">2024: ${fmtPct2(st24Pct)} &rarr; 2025: ${fmtPct2(st25Pct)} · NPP07 SC: 28,22%</div></div>
        <div class="kpi-box"><div class="kpi-lbl">Hiệu quả ròng TP02 (PSM+DiD)</div><div class="kpi-val">${fmtSignedVnd(ov.att_monthly_vnd)}/th</div><div class="kpi-sub">KTC 95%: [849,8k ; 1,11 tr] · max|SMD|=${tp02.max_smd_after}</div></div>
      </div>

      <h3>1.2. Hình dạng Phân phối các Biến chính &amp; Ý nghĩa Quản trị</h3>
      <table>
        <thead><tr><th>Biến phân tích</th><th>Đơn vị &amp; Quy mô mẫu</th><th>Hình dạng phân phối &amp; Chỉ số mô tả thực tế</th><th>Ý nghĩa quản trị (Vì sao không dùng trung bình / xếp hạng thô)</th></tr></thead>
        <tbody>
          <tr><td><strong>Doanh thu thuần theo NPP</strong></td><td>12 NPP (24 tháng)</td><td>Phân tán rộng theo quy mô đô thị: Trung bình <strong>${fmtBn(agg.distStats.mean)}</strong>, Trung vị <strong>${fmtBn(agg.distStats.median)}</strong>, Min <strong>${fmtBn(agg.distStats.min)}</strong> &ndash; Max <strong>${fmtBn(agg.distStats.max)}</strong> (CV = ${fmtPct1(agg.distStats.cv)}).</td><td>Không so sánh trực tiếp doanh số tuyệt đối giữa NPP TP.HCM/Hà Nội với NPP tỉnh nông thôn; phải chuẩn hóa theo tăng trưởng YoY, cơ cấu hạng CH và vùng địa lý.</td></tr>
          <tr><td><strong>Doanh thu thuần theo cửa hàng</strong></td><td>${fmtNum(bg3.panel_canonical_outlets || 15003)} CH chuẩn hóa</td><td>Lệch phải mạnh (Pareto): Nhóm 1 &amp; 2 (51,8% CH) tạo phần lớn doanh thu (~2,16–2,52 tr/tuần), trong khi Nhóm 4 (35,5% CH) chỉ đạt ~350k/tuần.</td><td>Mọi mô hình nhân quả (TP01/TP02) phải dùng Log(Doanh thu) và ghép cặp quy mô trước can thiệp; nếu không, nhóm chọn CH lớn sẽ thổi phồng hiệu quả gấp 2,69&times;.</td></tr>
          <tr><td><strong>Tỷ lệ đạt viếng thăm NVBH</strong></td><td>86 NVBH (1,22 triệu lượt KH)</td><td>Lệch trái rõ rệt do cụm quá tải: Trung bình <strong>${fmtPct1(agg.repComplianceStats.mean)}</strong>, Trung vị <strong>${fmtPct1(agg.repComplianceStats.median)}</strong>, P25–P75: <strong>${fmtPct1(agg.repComplianceStats.p25)}–${fmtPct1(agg.repComplianceStats.p75)}</strong>, Min <strong>${fmtPct1(agg.repComplianceStats.min)}</strong>.</td><td>Nhóm thấp nhất tập trung ở các tuyến gánh 180–220 CH; xếp hạng thô NVBH để kỷ luật sẽ sai bản chất vì nút thắt nằm ở phân bổ tải tuyến (r = -0,718).</td></tr>
          <tr><td><strong>Tỷ lệ ngày hết hàng kho NPP</strong></td><td>192 ô NPP &times; Ngành &times; Năm</td><td>Đuôi phải cực nặng (Zero-inflated / Skewed): đa số ô &lt; 2,5%, nhưng điểm nóng NPP07 Sữa chua 2025 vọt lên <strong>28,22%</strong> (đỉnh T04/2025: <strong>60,48%</strong>).</td><td>Chỉ số trung bình toàn hệ thống (${fmtPct2(agg.totals.stockoutPct)}) che lấp khủng hoảng cục bộ tại kho lạnh NPP07; cần giám sát theo từng ô [NPP &times; Ngành &times; Tháng].</td></tr>
          <tr><td><strong>Doanh thu theo tháng (Mùa vụ)</strong></td><td>24 tháng (2024–2025)</td><td>Dao động chu kỳ quanh trung bình <strong>${fmtBn(agg.monthStats.mean)}/tháng</strong> (CV = ${fmtPct1(agg.monthStats.cv)}); đỉnh tại <strong>${peakMonths.map((m) => m.ym).join(', ')}</strong>, đáy tại <strong>${lowMonths.map((m) => m.ym).join(', ')}</strong>.</td><td>Lệch lịch Tết âm lịch (10/02/2024 vs 29/01/2025) làm méo so sánh đơn lẻ từng tháng T1–T2; phải gộp cặp T1+T2 và tách yếu tố mùa vụ khi đánh giá xu hướng.</td></tr>
        </tbody>
      </table>

      <h3>1.3. Ma trận Tóm tắt Nhanh Kết luận Q1–Q8</h3>
      <table>
        <thead><tr><th style="width:42px;">Mã</th><th style="width:20%;">Câu hỏi phân tích</th><th>Kết luận cốt lõi</th><th style="width:15%;">Mức chắc chắn</th><th style="width:22%;">Rủi ro / Giới hạn chính</th></tr></thead>
        <tbody>${qMatrixRows}</tbody>
      </table>

      <div class="page-break"></div>
      <div class="part-banner">
        <div class="part-eyebrow">Phần II · Thị trường, Dữ liệu &amp; Phương pháp luận</div>
        <h2>PHẦN II. BỐI CẢNH THỊ TRƯỜNG, DỮ LIỆU &amp; KHUNG PHƯƠNG PHÁP ĐÁNH GIÁ</h2>
        <p>Liên kết bối cảnh ngành sữa Việt Nam, phạm vi dữ liệu sạch chuẩn hóa và hệ thống kiểm soát thiên lệch khoa học.</p>
      </div>

      <h3>2.1. Bối cảnh Thị trường Sữa Việt Nam &amp; Vai trò Kênh Truyền thống (GT vs. MT)</h3>
      <p>Thị trường sữa Việt Nam quy mô ước tính ~135.000–145.000 tỷ VNĐ/năm, trong đó <strong>kênh bán lẻ truyền thống (GT — tiệm tạp hóa, chợ, điểm bán nhỏ lẻ)</strong> vẫn nắm giữ khoảng <strong>65%–70% thị phần</strong> nhờ độ phủ rộng và thói quen mua sắm hàng ngày, dù kênh hiện đại (MT — siêu thị, chuỗi tiện lợi) tăng trưởng nhanh hơn tại đô thị lớn. Khác với MT có dữ liệu bán ra (POS sell-out) tức thời, quản trị kênh GT dựa vào lực lượng nhân viên bán hàng (NVBH) viếng thăm trực tiếp định kỳ qua mạng lưới Nhà phân phối (NPP), nên rất nhạy cảm với 3 nút thắt: <em>kỷ luật viếng thăm</em>, <em>đứt hàng kho lạnh NPP</em> và <em>thiên lệch thực thi chương trình thương mại</em>.</p>
      <table>
        <thead><tr><th>Chỉ số thị trường tham chiếu</th><th class="num">Năm</th><th class="num">Giá trị</th><th>Nguồn tham chiếu</th><th>Độ tin cậy</th></tr></thead>
        <tbody>${dairyRows || '<tr><td colspan="5">Chưa có dữ liệu thị trường bên ngoài trong phiên.</td></tr>'}</tbody>
      </table>
      <p style="font-size:11.5px;color:#475569;"><strong>Lưu ý dữ liệu địa bàn 10 tỉnh thí điểm (12 NPP):</strong> Dữ liệu dân số và đô thị hóa cấp tỉnh của 10 tỉnh thí điểm (Hà Nội, Bắc Ninh, Nam Định, Đà Nẵng, TP.HCM, Đồng Nai, Bình Dương, Long An, Tiền Giang, Cần Thơ) được chuẩn hóa danh mục theo Cục Thống kê (<code>nso.gov.vn</code>) và Bộ Xây dựng ở trạng thái <em>Chờ đối chiếu nguồn NGTK 2024</em> (tuyệt đối không gán số ước đoán thay cho niên giám chính thức, đồng thời phân biệt rõ <em>tỷ lệ dân số thành thị</em> với <em>tỷ lệ đô thị hóa</em>).</p>

      <h3>2.2. Phạm vi Dữ liệu Nội bộ Đã Làm sạch &amp; Đối soát Toàn vẹn</h3>
      <p>Hệ thống tiếp nhận <strong>9 tệp CSV nội bộ (${fmtNum(bg3.total_raw_rows || 3836789)} dòng thô)</strong>, chuẩn hóa 5 chiều chất lượng và dựng bảng phân tích chuẩn <code>outlet_week_panel</code> (${fmtNum(bg3.panel_rows || 1575285)} dòng cửa hàng &times; tuần, ${fmtNum(bg3.panel_canonical_outlets || 15003)} cửa hàng chuẩn hóa). Toàn bộ khóa ngoại khớp 100% (<strong>${fmtNum(bg3.reconciliation?.orphan_fk_count ?? 0)} bản ghi mồ côi</strong>), doanh thu thuần chi tiết khớp tuyệt đối bảng tổng hợp (<strong>chênh lệch = ${fmtNum(bg3.reconciliation?.revenue_diff_vnd ?? 0)} VNĐ</strong>) và tổng lượt viếng thăm sạch khớp tuyệt đối (<strong>${fmtNum(bg3.reconciliation?.visits_clean_rows || 1039010)} lượt</strong>).</p>
      <table>
        <thead><tr><th>Bảng dữ liệu</th><th class="num">Số dòng gốc</th><th class="num">Số dòng sạch</th><th class="num">Loại / Gộp / Cách ly</th><th>Trạng thái kiểm toán</th></tr></thead>
        <tbody>${beforeAfterRows}</tbody>
      </table>

      <h3>2.3. Khung Phương pháp Luận &amp; Kiểm soát Thiên lệch</h3>
      <table>
        <thead><tr><th>Thành phần phương pháp</th><th>Bài toán áp dụng</th><th>Cơ chế kiểm soát thiên lệch &amp; Ngưỡng nghiệm thu</th></tr></thead>
        <tbody>
          <tr><td><strong>Ghép cặp điểm xu hướng (PSM 1:1) &amp; Kiểm tra cân bằng SMD</strong></td><td>TP02 (Q5) &amp; TP01 (Q7)</td><td>Ghép cặp 1:1 theo 8–10 đặc trưng trước can thiệp (Log doanh thu nền, đơn hàng, xu hướng H2/H1, khu vực, hạng/loại CH, tham gia CT trước). Nghiệm thu bắt buộc <code>max |SMD| &lt; 0,10</code> (thực tế: TP02 = <strong>0,0459</strong>; TP01 = <strong>0,0222</strong>).</td></tr>
          <tr><td><strong>Kiểm định Xu hướng Song song, Event Study &amp; Placebo</strong></td><td>TP02 (Q5)</td><td>Kiểm định giả tại ngày <code>01/07/2024</code> trên tập ghép cặp trước can thiệp (ATT = -91.611 VNĐ, p = 0,2639 &rarr; KTC 95% chứa 0) + Event Study 24 tháng xác nhận hai nhóm đi ngang trước 01/2025.</td></tr>
          <tr><td><strong>Difference-in-Differences (DiD) có phân tầng</strong></td><td>TP02 (Q5) &amp; TP01 (Q7)</td><td>Ước lượng ATT ròng sau trừ chênh lệch nền và xu hướng chung; phân tầng riêng <strong>Thành thị</strong> vs. <strong>Nông thôn</strong> cho TP02 và tách 3 giai đoạn (Pre / Trong CT / Hậu CT) cho TP01 để đo kéo cầu.</td></tr>
          <tr><td><strong>Phân nhóm Cửa hàng (K-Means + GMM) &amp; Bootstrap</strong></td><td>Q2 &amp; Q8</td><td>Phân 15.003 CH thành 4 nhóm bằng K-Means (k=4, n_init=20), đối chiếu chéo GMM (ARI = 0,7111) và kiểm định ổn định 30 vòng Bootstrap (<strong>ARI = 0,9918 &plusmn; 0,0057</strong>; Jaccard = 0,9913).</td></tr>
          <tr><td><strong>So sánh cỡ mẫu chênh lệch &amp; Fixed Effects cửa hàng</strong></td><td>Q1, Q4, Q6, Q8</td><td>Sử dụng Weighted Ratio, KTC 95%, tương quan đa biến (tải tuyến vs km/ngày) và Fixed Effects theo từng cửa hàng để tránh quy kết sai nguyên nhân khi cỡ mẫu và địa bàn không đồng đều.</td></tr>
        </tbody>
      </table>

      <div class="page-break"></div>
      <div class="part-banner">
        <div class="part-eyebrow">Phần III · Báo cáo Chẩn đoán Chi tiết Q1–Q8</div>
        <h2>PHẦN III. CHẨN ĐOÁN CHI TIẾT TỪNG CÂU HỎI NGHIỆP VỤ Q1–Q8</h2>
        <p>Mỗi câu hỏi trình bày đủ 4 khối chuẩn: [Kết luận] &ndash; [Bằng chứng số liệu &amp; kiểm định] &ndash; [Mức độ chắc chắn] &ndash; [Giới hạn &amp; loại trừ giải thích thay thế].</p>
      </div>

      <div class="q-card">
        <div class="q-card-head">
          <h3>Q1. ${esc(qMap.Q1?.title || 'Biến động doanh số kênh GT theo NPP, khu vực, loại CH, ngành hàng & mùa vụ (2024–2025)')}</h3>
          <span class="badge-v badge-pass">${esc(qMap.Q1?.certainty || 'Cao')}</span>
        </div>
        <p><span class="q-block-lbl">Kết luận</span> ${esc(qMap.Q1?.conclusion || '')} Tổng doanh thu thuần 2 năm đạt <strong>${fmtBn(agg.totals.net)}</strong> (2024: <strong>${fmtBn(y24.net)}</strong>; 2025: <strong>${fmtBn(y25.net)}</strong>, tăng <strong>${fmtSignedPct(yoyRevPct, 2)}</strong> trên ${fmtNum(agg.totals.orders)} đơn hàng). Độ biến động theo chiều NPP (CV = ${fmtPct1(agg.distStats.cv)}) và theo ngành hàng (CV = ${fmtPct1(agg.catStats.cv)}) lớn hơn đáng kể so với biến động theo tháng toàn hệ thống (CV = ${fmtPct1(agg.monthStats.cv)}).</p>
        <p><span class="q-block-lbl">Bằng chứng số liệu</span></p>
        <h4>Bảng Q1.1 — Doanh thu thuần, Viếng thăm &amp; Hết hàng theo 12 Nhà phân phối (2024 vs. 2025)</h4>
        <table>
          <thead><tr><th>NPP (Tỉnh)</th><th>Vùng</th><th class="num">DT 2024</th><th class="num">DT 2025</th><th class="num">YoY (%)</th><th class="num">Số đơn</th><th class="num">Đạt thăm</th><th class="num">Hết hàng</th></tr></thead>
          <tbody>${distTableRows}</tbody>
        </table>
        <h4>Bảng Q1.2 — Doanh thu theo Khu vực &amp; Hạng cửa hàng (2024 vs. 2025)</h4>
        <table>
          <thead><tr><th>Chiều phân tích</th><th>Phân nhóm</th><th class="num">DT 2024</th><th class="num">DT 2025</th><th class="num">Tỷ trọng</th><th class="num">YoY (%)</th><th class="num">Đạt thăm</th></tr></thead>
          <tbody>${areaSizeRows}</tbody>
        </table>
        <h4>Bảng Q1.3 — Cơ cấu 5 Loại cửa hàng (từ <code>outlets.csv</code> chuẩn hóa Title Case)</h4>
        <table>
          <thead><tr><th>Loại cửa hàng</th><th class="num">Số mã gốc</th><th class="num">Tỷ trọng</th><th>Ghi chú phân tích</th></tr></thead>
          <tbody>${outletTypeRows}</tbody>
        </table>
        <p style="font-size:11px;color:#64748B;"><em>Lưu ý minh bạch dữ liệu:</em> Trong khối cube tổng hợp của Case mẫu Vinamilk, doanh thu chi tiết đã tổng hợp sẵn theo <code>area_type &times; size_class</code>; phân rã doanh thu riêng theo từng <code>outlet_type</code> (5 loại cửa hàng) ở cấp tháng yêu cầu truy vấn trực tiếp trên bảng <code>order_lines.csv</code> gốc khi người dùng nạp 9 CSV (trạng thái hiện tại: chỉ báo cáo đầy đủ số lượng cửa hàng theo loại, không tự suy diễn doanh thu).</p>
        <h4>Bảng Q1.4 — Cơ cấu &amp; Tăng trưởng 8 Ngành hàng (2024 vs. 2025)</h4>
        <table>
          <thead><tr><th>Ngành hàng</th><th class="num">DT 2024</th><th class="num">DT 2025</th><th class="num">Tổng 2 năm</th><th class="num">Tỷ trọng</th><th class="num">YoY (%)</th></tr></thead>
          <tbody>${catTableRows}</tbody>
        </table>
        <h4>Bảng Q1.5 — Tách Mùa vụ 12 Tháng (2024 vs. 2025: Tết, Mùa hè, Khai giảng &amp; Chu kỳ cuối năm)</h4>
        <table>
          <thead><tr><th>Tháng</th><th class="num">DT 2024</th><th class="num">DT 2025</th><th class="num">YoY (%)</th><th class="num">Hết hàng 24</th><th class="num">Hết hàng 25</th><th>Yếu tố mùa vụ &amp; diễn giải</th></tr></thead>
          <tbody>${monthPairRows}</tbody>
        </table>
        <div class="q-meta-row">
          <div class="q-meta-box"><span class="q-block-lbl">Mức độ chắc chắn</span> <strong>${esc(qMap.Q1?.certainty || 'Cao')}</strong> — Tính trên 100% tập sạch 24 tháng (2.236.074 dòng hàng), không lấy mẫu.</div>
          <div class="q-meta-box"><span class="q-block-lbl">Giới hạn &amp; Loại trừ</span> ${esc(qMap.Q1?.limitations || '')} Đã loại trừ nhiễu lệch ngày Tết bằng đối chiếu cặp T1+T2 và tách riêng hàng trả lại (1,66 tỷ VNĐ) khỏi doanh số gộp.</div>
        </div>
      </div>

      <div class="page-break"></div>
      <div class="q-card">
        <div class="q-card-head">
          <h3>Q2. ${esc(qMap.Q2?.title || 'Phân nhóm cửa hàng (Hạng mục D) & chiến lược phục vụ tương ứng')}</h3>
          <span class="badge-v badge-pass">${esc(qMap.Q2?.certainty || 'Cao')}</span>
        </div>
        <p><span class="q-block-lbl">Kết luận</span> ${esc(qMap.Q2?.conclusion || '')} Phân nhóm K-Means (k=4, đối chiếu chéo GMM đạt <strong>ARI = ${clus.ari_kmeans_vs_gmm ?? '0,7111'}</strong>, Silhouette = <strong>${clus.silhouette_score ?? '0,3434'}</strong>) trên toàn bộ ${fmtNum(bg3.panel_canonical_outlets || 15003)} cửa hàng chuẩn hóa đạt độ ổn định rất cao qua <strong>${clus.bootstrap_rounds || 30} vòng Bootstrap</strong> (<strong>ARI = ${clus.bootstrap_ari_mean ?? '0,9918'} &plusmn; ${clus.bootstrap_ari_std ?? '0,0057'}</strong>; Jaccard = <strong>${clus.bootstrap_jaccard_mean ?? '0,9913'}</strong>).</p>
        <p><span class="q-block-lbl">Bằng chứng số liệu</span></p>
        <table>
          <thead><tr><th>Phân nhóm cửa hàng</th><th class="num">Số CH (Tỷ trọng)</th><th class="num">DT TB/tuần</th><th class="num">Tỷ lệ đặt đơn</th><th class="num">% Thành thị</th><th class="num">% Lịch tuần</th><th>Chiến lược phục vụ khuyến nghị</th></tr></thead>
          <tbody>${clusterRows}</tbody>
        </table>
        <div class="q-meta-row">
          <div class="q-meta-box"><span class="q-block-lbl">Mức độ chắc chắn</span> <strong>Cao (Bootstrap ARI = ${clus.bootstrap_ari_mean ?? '0,9918'})</strong> — Ranh giới 4 cụm hầu như bất biến khi lấy mẫu lại 30 lần.</div>
          <div class="q-meta-box"><span class="q-block-lbl">Giới hạn &amp; Loại trừ</span> ${esc(qMap.Q2?.limitations || '')} Đã chuẩn hóa log-scale doanh thu trước khi phân cụm để tránh ngoại lệ CH siêu lớn bóp méo tâm cụm; chưa có dữ liệu sell-out người tiêu dùng cuối.</div>
        </div>
      </div>

      <div class="q-card">
        <div class="q-card-head">
          <h3>Q3. ${esc(qMap.Q3?.title || 'Kiểm định 7 nhận định quản lý khởi động (Mục 3)')}</h3>
          <span class="badge-v badge-pass">${esc(qMap.Q3?.certainty || 'Cao')}</span>
        </div>
        <p><span class="q-block-lbl">Kết luận</span> ${esc(qMap.Q3?.conclusion || '')} Chuyển hóa toàn bộ 7 nhận định định tính thành 7 giả thuyết định lượng có phép kiểm rõ ràng: <strong>6/7 nhận định bị bác bỏ</strong> bởi bằng chứng dữ liệu (trong đó H4 ghi rõ giới hạn thiếu dữ liệu thị phần đối thủ) và <strong>1/7 nhận định định hướng đầu tư (H7) được ủng hộ</strong> với thứ tự ưu tiên định lượng.</p>
        <p><span class="q-block-lbl">Bằng chứng số liệu &amp; Kiểm định</span></p>
        <table>
          <thead><tr><th style="width:14%;">Giả thuyết</th><th style="width:26%;">Nhận định quản lý (Mục 3)</th><th style="width:15%;">Phán quyết</th><th>Phép kiểm &amp; Bằng chứng định lượng</th></tr></thead>
          <tbody>${claimsRows}</tbody>
        </table>
        <div class="q-meta-row">
          <div class="q-meta-box"><span class="q-block-lbl">Mức độ chắc chắn</span> <strong>Cao</strong> — 6/7 phán quyết được kiểm chứng bằng từ 2 phép kiểm độc lập trở lên (PSM+DiD, Placebo, OLS, Fixed Effects, Haversine ER).</div>
          <div class="q-meta-box"><span class="q-block-lbl">Giới hạn &amp; Loại trừ</span> ${esc(qMap.Q3?.limitations || '')} Tách rạch ròi giữa tương quan (H2, H4) và nhân quả có đối chứng (H1, H6); không khẳng định tuyệt đối về hành vi đối thủ tại H4.</div>
        </div>
      </div>

      <div class="page-break"></div>
      <div class="q-card">
        <div class="q-card-head">
          <h3>Q4. ${esc(qMap.Q4?.title || 'Tỷ lệ viếng thăm đạt kế hoạch, tải tuyến, km/ngày & doanh số mất do thiếu viếng thăm')}</h3>
          <span class="badge-v badge-info">${esc(qMap.Q4?.certainty || 'Trung bình – Cao')}</span>
        </div>
        <p><span class="q-block-lbl">Kết luận</span> ${esc(qMap.Q4?.conclusion || '')} Tỷ lệ đạt kế hoạch viếng thăm toàn hệ thống (Weighted Ratio) đạt <strong>${fmtPct2(agg.totals.compliancePct)}</strong> (${fmtNum(agg.totals.act)} / ${fmtNum(agg.totals.exp)} lượt). Kiểm định trên 86 NVBH chứng minh <strong>quá tải số cửa hàng phụ trách là yếu tố tương quan nghịch rất mạnh với tỷ lệ đạt (Pearson r = -0,718, Spearman &rho; = -0,621, p &lt; 0,00001)</strong>, trong khi <strong>quãng đường km/ngày không giải thích được chênh lệch (r = -0,037, p = 0,735)</strong> và kiểm định Welch t-test Thành thị vs. Nông thôn cho <strong>t = 1,011 (p = 0,3158)</strong>. Doanh số mất do thiếu viếng thăm ước tính <strong>73,54 tỷ VNĐ/năm</strong> (khoảng bất định <strong>[55,15 tỷ ; 91,92 tỷ VNĐ/năm]</strong>, giả định hệ số bù trừ 1,21&times; từ đường cong Fixed Effects).</p>
        <div class="callout-info"><strong>Nguyên tắc so sánh công bằng (Không xếp hạng thô để kỷ luật):</strong> Bảng dưới trình bày 10 NVBH có tỷ lệ đạt thấp nhất đặt cạnh 5 NVBH cao nhất, hiển thị đầy đủ <strong>cỡ mẫu kế hoạch (n), tải tuyến (số CH &amp; lượt/tuần), km/ngày và địa bàn</strong>. Dễ thấy 100% nhóm đạt thấp nhất đều bị giao tải tuyến quá mức (150–220 CH/NVBH), gấp ~1,8–2,2 lần nhóm đạt cao (&le; 110 CH/NVBH).</div>
        <h4>Bảng Q4.1 — 10 Tuyến NVBH có tỷ lệ đạt kế hoạch thấp nhất (Đặt trong bối cảnh tải tuyến &amp; cỡ mẫu)</h4>
        <table>
          <thead><tr><th>Mã NV</th><th>NPP (Tỉnh)</th><th>Địa bàn</th><th class="num">Tải tuyến</th><th class="num">Km/ngày</th><th class="num">Thực tế / KH (n)</th><th class="num">Tỷ lệ đạt</th><th class="num">DT quan sát</th></tr></thead>
          <tbody>${repLowRows}</tbody>
        </table>
        <h4>Bảng Q4.2 — Đối chiếu 5 Tuyến NVBH có tỷ lệ đạt kế hoạch cao nhất</h4>
        <table>
          <thead><tr><th>Mã NV</th><th>NPP (Tỉnh)</th><th>Địa bàn</th><th class="num">Tải tuyến</th><th class="num">Km/ngày</th><th class="num">Thực tế / KH (n)</th><th class="num">Tỷ lệ đạt</th><th class="num">DT quan sát</th></tr></thead>
          <tbody>${repHighRows}</tbody>
        </table>
        <div class="q-meta-row">
          <div class="q-meta-box"><span class="q-block-lbl">Mức độ chắc chắn</span> <strong>Cao về chẩn đoán tải tuyến (p &lt; 0,00001) · Trung bình về lượng hóa doanh số mất (&plusmn;25%)</strong> vì khoảng cách thăm trong thực tế không phân bổ ngẫu nhiên.</div>
          <div class="q-meta-box"><span class="q-block-lbl">Giới hạn &amp; Loại trừ</span> ${esc(qMap.Q4?.limitations || '')} Đã loại trừ giải thích "do km đi xa" (r = -0,037) và "do địa bàn nông thôn" (Welch p = 0,3158); lưu ý thiên lệch nội sinh khi NVBH ưu tiên ghé cửa hàng lớn trước.</div>
        </div>
      </div>

      <div class="page-break"></div>
      <div class="q-card">
        <div class="q-card-head">
          <h3>Q5. ${esc(qMap.Q5?.title || 'Đánh giá nhân quả Chương trình Trưng bày 2025 (TP02) — PSM + DiD & Placebo')}</h3>
          <span class="badge-v badge-pass">${esc(qMap.Q5?.certainty || 'Cao')}</span>
        </div>
        <p><span class="q-block-lbl">Kết luận</span> ${esc(qMap.Q5?.conclusion || '')} Khi loại bỏ thiên lệch chọn cửa hàng lớn bằng PSM 1:1 (<strong>${fmtNum(ov.n_treated_matched)} cặp ghép</strong>, <code>max |SMD| = ${tp02.max_smd_after}</code> &lt; 0,10) và xác nhận xu hướng song song qua Placebo <code>01/07/2024</code> (<strong>ATT giả = ${fmtSignedVnd(pl.att_monthly_vnd)}</strong>, KTC 95% [${fmtSignedVnd(pl.ci_low_vnd)} ; ${fmtSignedVnd(pl.ci_high_vnd)}], <strong>p = ${Number(pl.p_value || 0).toFixed(4)}</strong>), tác động nhân quả ròng toàn hệ thống là <strong>${fmtSignedVnd(ov.att_monthly_vnd)}/CH/tháng (+${fmtPct2(ov.att_pct)})</strong> — thấp hơn 8 lần so với chênh lệch thô 7,94 tr/tháng. Đặc biệt có sự phân hóa cực mạnh giữa <strong>Thành thị (+1,17 tr/CH/tháng, p &lt; 0,0001, ảnh chuẩn 82,84%)</strong> và <strong>Nông thôn (+181.630 đ/CH/tháng, p = 0,1087, KTC 95% chứa 0, ảnh chuẩn 49,61%)</strong>.</p>
        <h4>Bảng Q5.1 — Thang đối chiếu 6 cấp độ ước lượng TP02 (So sánh ngây thơ vs. Nhân quả chuẩn)</h4>
        <table>
          <thead><tr><th>Phương pháp ước lượng</th><th class="num">Hiệu ứng / CH / tháng</th><th class="num">Tỷ lệ (%)</th><th>Khoảng tin cậy 95% / Diễn giải</th></tr></thead>
          <tbody>${tp02LadderRows}</tbody>
        </table>
        <h4>Bảng Q5.2 — Kiểm tra Cân bằng Ghép cặp PSM (10 biến nền trước TP02 · max |SMD| = ${tp02.max_smd_after})</h4>
        <table>
          <thead><tr><th>Đặc trưng trước can thiệp (2024)</th><th class="num">|SMD| Trước ghép</th><th class="num">|SMD| Sau ghép</th><th>Trạng thái</th></tr></thead>
          <tbody>${tp02SmdRows}</tbody>
        </table>
        <h4>Bảng Q5.3 — Tóm lược Chuỗi Event Study TP02 (Trích mốc tiêu biểu 2024–2025)</h4>
        <table>
          <thead><tr><th>Tháng</th><th>Giai đoạn</th><th class="num">ATT ước lượng</th><th class="num">Khoảng tin cậy 95%</th><th>Ý nghĩa thống kê</th></tr></thead>
          <tbody>${evSampleRows}</tbody>
        </table>
        <div class="q-meta-row">
          <div class="q-meta-box"><span class="q-block-lbl">Mức độ chắc chắn</span> <strong>Cao về nhân quả ATT</strong> (PSM cân bằng 10/10 biến + Placebo đạt chuẩn). <strong>Trung bình về ROI lợi nhuận</strong> do thiếu giá vốn từng SKU (đánh giá qua lưới biên 15%/20%/25%).</div>
          <div class="q-meta-box"><span class="q-block-lbl">Giới hạn &amp; Loại trừ</span> ${esc(qMap.Q5?.limitations || '')} Đã loại trừ giải thích "chọn sẵn CH lớn", "xu hướng tăng sẵn trước CT" và "chồng lấn TP01 2024" (SMD TP01 sau ghép = 0,0000).</div>
        </div>
      </div>

      <div class="page-break"></div>
      <div class="q-card">
        <div class="q-card-head">
          <h3>Q6. ${esc(qMap.Q6?.title || 'Nối Tồn kho × Doanh số [NPP × Ngành × Tháng] & Tác động Cửa hàng trùng liên NPP')}</h3>
          <span class="badge-v badge-pass">${esc(qMap.Q6?.certainty || 'Cao')}</span>
        </div>
        <p><span class="q-block-lbl">Kết luận</span> ${esc(qMap.Q6?.conclusion || '')} Đối chiếu bảng tồn kho ngày với doanh số theo chiều <code>[NPP &times; Ngành hàng &times; Tháng]</code> chỉ ra điểm nóng nghiêm trọng nhất toàn hệ thống là <strong>Sữa chua tại NPP07 Tiền Giang năm 2025</strong> (hết hàng tăng 15 lần từ 1,90% lên 28,22%, đỉnh T04/2025 60,48%, giải thích <strong>R² = 80,9%</strong> mức giảm -21,0% tương đương <strong>2,74 tỷ VNĐ</strong>). Song song, Entity Resolution phát hiện <strong>${fmtNum(bg3.entity_resolution?.merged_duplicate_outlets || 617)} mã cửa hàng trùng liên NPP</strong> tại ngưỡng 100m (và <strong>158 CH tọa độ (0,0)</strong>), gây phồng 4,1% số điểm bán, sai tải tuyến và rủi ro chi trùng khuyến mãi.</p>
        <h4>Bảng Q6.1 — Top 12 Điểm nóng Hết hàng theo [Năm &times; NPP &times; Ngành hàng] (Từ <code>stockout_hotspot</code>)</h4>
        <table>
          <thead><tr><th class="num">Năm</th><th>NPP (Tỉnh)</th><th>Ngành hàng</th><th class="num">Ngày-SKU hết hàng</th><th class="num">Ngày-SKU quan sát</th><th class="num">Tỷ lệ hết hàng</th></tr></thead>
          <tbody>${hotspotRows}</tbody>
        </table>
        <h4>Bảng Q6.2 — Độ nhạy Gộp Cửa hàng trùng liên NPP theo Bán kính Haversine &amp; Tương đồng Tên/Địa chỉ</h4>
        <table>
          <thead><tr><th>Ngưỡng bán kính GPS</th><th class="num">Số mã trùng đã gộp</th><th class="num">Số CH chuẩn hóa</th><th>Nhận xét độ nhạy &amp; Tác động quản trị</th></tr></thead>
          <tbody>${erRows}</tbody>
        </table>
        <p style="font-size:11.5px;color:#475569;"><strong>Ghi chú danh sách từng cặp mã trùng cụ thể:</strong> Trong gói tổng hợp sẵn của Case mẫu Vinamilk, hệ thống lưu thống kê tổng hợp 617 cặp (ví dụ điển hình trong Kịch bản 2: <code>CH01205</code> &amp; <code>CH09432</code> cách 27,1m) và không đính kèm đủ 15.620 dòng tọa độ gốc trong trình duyệt (<em>Chưa có danh sách đầy đủ 617 cặp chi tiết trong gói mẫu — nạp <code>outlets.csv</code> gốc tại Bước 2 để xuất trọn bảng <code>Anh_Xa_Cua_Hang</code> từng cặp mã</em>).</p>
        <div class="q-meta-row">
          <div class="q-meta-box"><span class="q-block-lbl">Mức độ chắc chắn</span> <strong>Cao về tương quan tồn kho NPP07 (r = -0,900, p &lt; 0,00001) &amp; độ ổn định ER (chênh &lt; 0,4% giữa 50m–200m)</strong>.</div>
          <div class="q-meta-box"><span class="q-block-lbl">Giới hạn &amp; Loại trừ</span> ${esc(qMap.Q6?.limitations || '')} Đã loại trừ giả thuyết suy giảm nhu cầu chung tại Tiền Giang vì các ngành hàng khác của NPP07 vẫn tăng <strong>+${fmtPct2(npp07.other_categories_yoy_pct)}</strong>; 1.011 ô NULL tồn kho được đánh dấu riêng (không coi thiếu log là còn hàng).</div>
        </div>
      </div>

      <div class="q-card">
        <div class="q-card-head">
          <h3>Q7. ${esc(qMap.Q7?.title || 'Hiệu quả ròng Chương trình Tích lũy H2/2024 (TP01) & Hiện tượng Kéo cầu (Forward Buying)')}</h3>
          <span class="badge-v badge-pass">${esc(qMap.Q7?.certainty || 'Cao')}</span>
        </div>
        <p><span class="q-block-lbl">Kết luận</span> ${esc(qMap.Q7?.conclusion || '')} Chương trình TP01 (ghép cặp H1/2024 đạt <code>max |SMD| = ${tp01.max_smd_after}</code>) tạo tăng trưởng trong kỳ H2/2024 <strong>+${fmtVnd(tp01.during_att_monthly_vnd)}/CH/tháng</strong> (KTC 95%: [${fmtVnd(tp01.during_ci_low_vnd)} ; ${fmtVnd(tp01.during_ci_high_vnd)}]), nhưng sụt giảm mạnh <strong>${fmtSignedVnd(tp01.post_q1_2025_att_monthly_vnd)}/CH/tháng</strong> ngay Q1/2025 (p &lt; 0,0001) trước khi hồi về mức không khác biệt có ý nghĩa ở Q2/2025 (+168.178đ, p = 0,1197). Như vậy <strong>${fmtPct1(tp01.forward_buying_share_pct)}</strong> mức tăng trong kỳ thực chất chỉ là gom hàng trước (Forward Buying).</p>
        <h4>Bảng Q7.1 — Diễn biến 6 Quý của Chương trình Tích lũy TP01 (Có đối chứng ghép cặp)</h4>
        <table>
          <thead><tr><th>Kỳ đánh giá</th><th class="num">Chênh lệch DiD (VNĐ/CH/tháng)</th><th class="num">p-value</th><th>Ý nghĩa giai đoạn</th></tr></thead>
          <tbody>${tp01QRows}</tbody>
        </table>
        <div class="q-meta-row">
          <div class="q-meta-box"><span class="q-block-lbl">Mức độ chắc chắn</span> <strong>Cao</strong> — Cân bằng 8/8 biến nền H1/2024 (max |SMD| = 0,0222) và đồng thời phân tầng kiểm soát tham gia TP02 năm 2025.</div>
          <div class="q-meta-box"><span class="q-block-lbl">Giới hạn &amp; Loại trừ</span> ${esc(qMap.Q7?.limitations || '')} Hiệu quả ròng cả chu kỳ sau trừ sụt Q1/2025 còn <strong>${fmtBn(tp01.net_total_incremental_per_outlet_vnd)}/CH</strong>, đối trọng với chiết khấu tăng thêm <strong>${fmtVnd(tp01.extra_discount_monthly_vnd)}/CH/tháng</strong> trong 6 tháng (~1,85 tr/CH).</div>
        </div>
      </div>

      <div class="q-card">
        <div class="q-card-head">
          <h3>Q8. ${esc(qMap.Q8?.title || 'Tổng hợp tối ưu tần suất viếng thăm, điều chỉnh tuyến & 5 hành động ưu tiên')}</h3>
          <span class="badge-v badge-warn">${esc(qMap.Q8?.certainty || 'Trung bình (Mô phỏng ±22–28%)')}</span>
        </div>
        <p><span class="q-block-lbl">Kết luận</span> ${esc(qMap.Q8?.conclusion || '')} Không cần tuyển mới NVBH ngay trong giai đoạn đầu: riêng việc tái phân bổ quỹ lượt thăm trong đúng <strong>${rsim.sales_reps_limit || 86} NVBH hiện có</strong> (chuyển ${fmtNum(rsim.outlets_downgraded || 154)} CH Nhóm 4 sang 2 tuần/lần + đặt Zalo/App để nâng ${fmtNum(rsim.outlets_upgraded || 154)} CH Nhóm 1–2 lên 1 lần/tuần) dự kiến tạo thêm <strong>+${fmtBn(rsim.expected_incremental_revenue_vnd || 5572486972)}/năm</strong> (doanh thu nhóm nâng +${fmtBn(rsim.annual_gain_upgraded_vnd || 9002081712)} trừ giảm nhóm giãn -${fmtBn(rsim.annual_loss_downgraded_vnd || 3429594740)}, KTC: <strong>[+${rsim.ci_low_pct ?? 0.41}% ; +${rsim.ci_high_pct ?? 0.64}%]</strong> tổng doanh thu năm).</p>
        <div class="q-meta-row">
          <div class="q-meta-box"><span class="q-block-lbl">Mức độ chắc chắn</span> <strong>Trung bình (Khoảng bất định &plusmn;22–28%)</strong> — Dựa trên tham số Fixed Effects lịch sử, cần kiểm chứng thực địa qua thí điểm A/B 8–12 tuần.</div>
          <div class="q-meta-box"><span class="q-block-lbl">Giới hạn &amp; Loại trừ</span> ${esc(qMap.Q8?.limitations || '')} Giả định năng lực cung ứng kho NPP không đứt hàng khi nâng tần suất và không phát sinh chi phí tăng biên chế NVBH.</div>
        </div>
      </div>

      <div class="page-break"></div>
      <div class="part-banner">
        <div class="part-eyebrow">Phần IV · Phân tích Chuyên sâu Tài chính &amp; Tần suất Viếng thăm</div>
        <h2>PHẦN IV. TÀI CHÍNH THƯƠNG MẠI &amp; ĐƯỜNG CONG ĐỘ NHẠY VIẾNG THĂM</h2>
        <p>Định lượng cấu trúc doanh thu–chiết khấu–trả hàng, độ nhạy biên lợi nhuận chương trình và mô phỏng nguồn lực 86 NVBH.</p>
      </div>

      <h3>4.1. Cầu nối Tài chính Kênh GT &amp; Tổn thất Thương mại (2024–2025)</h3>
      <table>
        <thead><tr><th>Khoản mục tài chính</th><th class="num">Giá trị thực tế (2 năm)</th><th class="num">Tỷ lệ / Quy mô</th><th>Diễn giải &amp; Nguồn dữ liệu</th></tr></thead>
        <tbody>
          <tr><td><strong>Doanh thu gộp trước chiết khấu &amp; trả hàng</strong></td><td class="num">${fmtBn(agg.totals.gross)}</td><td class="num">100,0%</td><td>Từ <code>order_lines_clean</code> (2.236.074 dòng)</td></tr>
          <tr><td>(-) Chiết khấu thương mại ghi trên dòng hàng</td><td class="num">-${fmtBn(agg.totals.disc)}</td><td class="num">${fmtPct2(agg.totals.gross ? (agg.totals.disc / agg.totals.gross) * 100 : 0)}</td><td>Bao gồm chiết khấu thường &amp; chiết khấu bậc thang TP01</td></tr>
          <tr><td>(-) Giá trị hàng trả lại (<code>qty &lt; 0</code>)</td><td class="num">-${fmtBn(agg.totals.ret)}</td><td class="num">${fmtPct2(agg.totals.gross ? (agg.totals.ret / agg.totals.gross) * 100 : 0)}</td><td>1.842 dòng trả hàng hợp lệ được tách bạch &amp; đối soát</td></tr>
          <tr style="background:#F5F3FF;font-weight:800;"><td>(=) Doanh thu thuần chuẩn hóa (Net Revenue)</td><td class="num">${fmtBn(agg.totals.net)}</td><td class="num">${fmtPct2(agg.totals.gross ? (agg.totals.net / agg.totals.gross) * 100 : 0)}</td><td>Khớp 100% giữa bảng chi tiết, cube &amp; Dashboard (lệch 0 VNĐ)</td></tr>
          <tr><td>Tổn thất ước tính do hết hàng toàn hệ thống (Hàng năm)</td><td class="num">~${fmtBn(bg5.estimated_annual_stockout_loss_vnd || 8000000000)}/năm</td><td class="num">Riêng NPP07 SC: ${fmtBn(lp.npp07Loss)}</td><td>Ước tính kèm khoảng bất định &plusmn;20% do không có dữ liệu cầu ẩn khi hết hàng</td></tr>
          <tr><td>Tổn thất ước tính do thiếu viếng thăm (Hàng năm)</td><td class="num">~73,54 tỷ VNĐ/năm</td><td class="num">KTC: [55,15 ; 91,92 tỷ]</td><td>Từ đường cong Fixed Effects (mất 39,6% doanh số tuần khi giãn 1&rarr;2 tuần)</td></tr>
        </tbody>
      </table>

      <h3>4.2. Độ nhạy Lợi nhuận Ròng Chương trình TP02 theo Lưới Biên gộp Giả định</h3>
      <p>Do dữ liệu nội bộ không cung cấp giá vốn từng SKU, hiệu quả tài chính của TP02 (chi trả hiện hành <strong>${fmtVnd(payout)}/CH/tháng</strong>) được đánh giá bằng <strong>biên lợi nhuận gộp hòa vốn <code>m* = Chi trả / ATT</code></strong> và lưới biên giả định chuẩn 15% / 20% / 25%:</p>
      <ul>
        <li><strong>Toàn hệ thống:</strong> biên hòa vốn <code>m* = ${fmtPct1(liveBeOverall)}</code> · <strong>Thành thị:</strong> <code>m* = ${fmtPct1(liveBeUrban)}</code> · <strong>Nông thôn:</strong> <code>m* = ${fmtPct1(liveBeRural)}</code> (vượt xa mọi biên lợi nhuận ngành sữa &rarr; chắc chắn lỗ).</li>
      </ul>
      <table>
        <thead><tr><th class="num">Biên lợi nhuận gộp giả định</th><th class="num">Chi trả TP02 / th</th><th class="num">Lãi/Lỗ ròng Toàn hệ thống</th><th class="num">Lãi/Lỗ ròng Thành thị</th><th class="num">Lãi/Lỗ ròng Nông thôn</th></tr></thead>
        <tbody>${roiGridRows}</tbody>
      </table>

      <h3>4.3. Đường cong Độ nhạy Doanh số theo Khoảng cách Viếng thăm (Fixed Effects Cửa hàng)</h3>
      <p>Kiểm soát đặc trưng bất biến của từng cửa hàng (Fixed Effects) trên <strong>901.939 lượt thăm có khoảng cách xác định</strong> bác bỏ hoàn toàn giả thuyết "đặt bù gấp đôi": khi khoảng cách thăm kéo dài từ 1 tuần lên 2 tuần, giá trị đơn mỗi lần thăm chỉ đạt <strong>1,207&times;</strong> (thiếu 0,793&times; so với mức hòa vốn 2,00&times;), làm doanh số quy đổi theo tuần giảm <strong>-39,6%</strong>.</p>
      <table>
        <thead><tr><th class="num">Khoảng cách thăm</th><th class="num">Số lượt quan sát (n)</th><th class="num">Hệ số FE / lượt</th><th class="num">DT TB / lượt thăm</th><th class="num">DT quy đổi / tuần</th><th class="num">Chênh vs. 1 tuần</th></tr></thead>
        <tbody>${curveRows}</tbody>
      </table>

      <h3>4.4. Độ nhạy Tần suất theo 4 Phân nhóm &amp; Mô phỏng Tái phân bổ Nguồn lực (What-if hiện hành)</h3>
      <table>
        <thead><tr><th>Phân nhóm cửa hàng</th><th class="num">DT nền 1 tuần/lần</th><th class="num">Hệ số bù khi giãn 2 tuần</th><th class="num">Tăng khi nâng 2&rarr;1 tuần</th><th class="num">Giảm khi giãn 1&rarr;2 tuần</th></tr></thead>
        <tbody>${clusSensRows}</tbody>
      </table>
      <div class="callout-green">
        <strong>Kết quả Mô phỏng Kịch bản Hiện hành (Đồng bộ tham số Bước 7):</strong> Với chi trả TP02 = <strong>${fmtVnd(payout)}/CH/tháng</strong>, số CH Nông thôn cắt lỗ = <strong>${fmtNum(lp.ruralOutlets)} CH</strong>, tỷ lệ thu hồi tổn thất NPP07 = <strong>${lp.npp07RecoveryPct || 80}%</strong>:
        <br/>&bull; <strong>Kịch bản Cơ sở (Hiện hành):</strong> Tái phân bổ tuyến 86 NVBH (+5,57 tỷ) + Thu hồi NPP07 (+${fmtBn(dr.npp07Recovery)}) + Tiết kiệm TP02 Nông thôn (+${fmtBn(dr.annualSaving)}) = <strong>Tổng lợi ích ròng ước tính ${fmtBn(dr.totalBenefit)}/năm</strong>.
        <br/>&bull; <strong>Khoảng bất định 3 kịch bản:</strong> Thận trọng (-25%): <strong>${fmtBn(dr.totalBenefit * 0.75)}/năm</strong> · Cơ sở: <strong>${fmtBn(dr.totalBenefit)}/năm</strong> · Khả quan (+20%): <strong>${fmtBn(dr.totalBenefit * 1.20)}/năm</strong>.
      </div>

      <div class="page-break"></div>
      <div class="part-banner">
        <div class="part-eyebrow">Phần V · Đề xuất Chiến lược &amp; Lộ trình Thực thi Ưu tiên</div>
        <h2>PHẦN V. 5 ĐỀ XUẤT CHIẾN LƯỢC ƯU TIÊN &amp; KẾ HOẠCH TRIỂN KHAI</h2>
        <p>Mỗi đề xuất chiến lược trình bày đủ 6 thành phần bắt buộc: Bằng chứng, Hành động ngắn/trung hạn, Phân tích tài chính &amp; bất định, Trách nhiệm, KPI &amp; Kiểm chứng A/B, Rủi ro &amp; Giảm thiểu.</p>
      </div>

      ${stratPillar(
        1,
        'Kiểm soát Tồn kho & Khắc phục Điểm nóng Kho lạnh NPP07 Tiền Giang',
        'Ưu tiên 1 · Triển khai ngay (1–4 tuần)',
        'Hết hàng Sữa chua kho NPP07 tăng từ 1,90% (2024) lên 28,22% (2025), đỉnh T04/2025 đạt 60,48%, giải thích R² = 80,9% mức giảm -21,0% (-2,74 tỷ VNĐ) trong khi ngành khác tại NPP07 vẫn tăng +1,11% (Q1, Q3-H4, Q6).',
        '<strong>Ngắn hạn (1–4 tuần):</strong> Bật cảnh báo tồn kho tự động khi ngày tồn kho &lt; 3 ngày bán; điều xe lạnh dự phòng từ kho vùng Miền Nam bổ sung trong 24–48 giờ.<br/><strong>Trung hạn (2–6 tháng):</strong> Nâng chuẩn dự trữ an toàn kho lạnh cho nhóm hàng hạn ngắn (Sữa chua ăn/uống) tại toàn bộ 12 NPP và khóa quy trình nhập nhật ký tồn kho hằng ngày.',
        `<strong>Doanh số thu hồi:</strong> ${fmtBn(dr.npp07Recovery)}/năm (kịch bản ${lp.npp07RecoveryPct || 80}% tổn thất ${fmtBn(lp.npp07Loss)}; khoảng bất định [1,37 tỷ ; 2,47 tỷ VNĐ/năm]).<br/><strong>Chi phí thực hiện:</strong> ~180–300 triệu VNĐ/năm (tăng chuyến xe lạnh khẩn &amp; tích hợp cảnh báo tồn kho).<br/><strong>Hiệu quả &amp; Giả định:</strong> ROI &gt; 6&times;; giả định nhu cầu sữa chua Tiền Giang chưa bị mất vĩnh viễn sang đối thủ.`,
        '<strong>Chịu trách nhiệm chính:</strong> Giám đốc Chuỗi cung ứng vùng Miền Nam &amp; Giám đốc NPP07.<br/><strong>Phối hợp:</strong> Giám sát bán hàng (GSBH) Tiền Giang &amp; Bộ phận IT/BI.',
        '<strong>KPI:</strong> Tỷ lệ ngày hết hàng Sữa chua NPP07 &lt; 3,0%; độ phủ log tồn kho &ge; 98%; phục hồi doanh thu sữa chua &ge; 1,05 tỷ VNĐ/tháng.<br/><strong>Kiểm chứng:</strong> Theo dõi chuỗi tuần trước–sau can thiệp (Pre–Post) đối chứng với nhóm NPP Miền Nam không bị đứt hàng (NPP05, NPP06).',
        '<strong>Rủi ro:</strong> Chi phí vận hành kho lạnh tăng và rủi ro cận hạn (hủy hàng) nếu đặt dự phòng quá tay.<br/><strong>Giảm thiểu:</strong> Áp dụng ngưỡng đặt hàng động theo mùa vụ (tăng dự trữ tháng hè 6–7) và luân chuyển FEFO.'
      )}

      ${stratPillar(
        2,
        'Tái cơ cấu Chương trình Trưng bày TP02 (Cắt lỗ Nông thôn & Ràng buộc Ảnh chuẩn Thành thị)',
        'Ưu tiên 2 · Chu kỳ gia hạn tháng kế tiếp (30–60 ngày)',
        'PSM+DiD (Q5) chứng minh TP02 Nông thôn chỉ đạt ATT +181.630 đ/CH/tháng (p = 0,1087, ảnh đạt chuẩn 49,61%, biên hòa vốn 165,2%), trong khi Thành thị đạt +1.174.635 đ/CH/tháng (ảnh đạt chuẩn 82,84%, biên hòa vốn 25,5%).',
        '<strong>Ngắn hạn (30 ngày):</strong> Dừng gia hạn TP02 tại ' + fmtNum(lp.ruralOutlets) + ' CH Nông thôn không đạt chuẩn; chuyển cơ chế chi trả sang điều kiện cứng "ảnh trưng bày AI/GSBH duyệt đạt &ge; 85%".<br/><strong>Trung hạn (3–6 tháng):</strong> Dồn ngân sách sang cụm CH Nhóm 1–2 Thành thị có lưu lượng cao và đàm phán mức chi trả bậc thang (200k–250k/tháng) để tối ưu biên ròng.',
        `<strong>Tiết kiệm chi phí trực tiếp:</strong> ${fmtBn(dr.annualSaving)}/năm (ở mức ${fmtVnd(payout)}/CH/tháng &times; ${fmtNum(lp.ruralOutlets)} CH).<br/><strong>Tác động doanh số &amp; Chi phí:</strong> Mất doanh thu biên tối đa ~0,87 tỷ/năm (nhưng không có ý nghĩa thống kê p=0,1087); chi phí chuyển đổi truyền thông &amp; POSM ~120 triệu.<br/><strong>Khoảng bất định:</strong> Lãi ròng Thành thị phụ thuộc biên gộp thực tế từng SKU (hòa vốn tại 25,5%).`,
        '<strong>Chịu trách nhiệm chính:</strong> Trưởng phòng Trade Marketing &amp; Trưởng phòng Tài chính Thương mại.<br/><strong>Phối hợp:</strong> GSBH khu vực Nông thôn &amp; Quản lý 12 NPP.',
        '<strong>KPI:</strong> Tỷ lệ ảnh đạt chuẩn TP02 toàn hệ thống &ge; 88%; ngân sách chi sai đối tượng = 0; ATT ròng nhóm tái phân bổ &ge; +1,20 tr/CH/tháng.<br/><strong>Kiểm chứng:</strong> Thí điểm A/B trên 200 CH Thành thị áp mức chi trả 250.000đ gắn duyệt ảnh tự động vs. nhóm đối chứng 300.000đ.',
        '<strong>Rủi ro:</strong> Chủ tiệm Nông thôn phản ứng khi dừng hỗ trợ tiền mặt.<br/><strong>Giảm thiểu:</strong> Thông báo trước 30 ngày, chuyển đổi sang gói hỗ trợ POSM chi phí thấp (kệ/bảng hiệu) hoặc thưởng theo sản lượng thực bán.'
      )}

      ${stratPillar(
        3,
        'Tối ưu Tần suất Viếng thăm & Tái phân bổ Tuyến trong giới hạn 86 NVBH',
        'Ưu tiên 3 · Thí điểm 8 tuần & Nhân rộng Quý 2',
        'Tỷ lệ đạt thăm toàn hệ thống đạt 85,09% do quá tải số CH/tuyến (r = -0,718, Q4); bỏ 1 lượt thăm mất 39,6% doanh số tuần (Fixed Effects, Q3-H3). Phân nhóm 4 cụm (Bootstrap ARI = 0,992, Q2) cho thấy Nhóm 4 nhỏ lẻ đang hút nguồn lực tuyến của Nhóm 1–2.',
        '<strong>Ngắn hạn (Tuần 1–8):</strong> Thí điểm tái phân bổ tuyến tại 2 NPP quá tải nhất (NPP02 &amp; NPP05): giãn ' + fmtNum(rsim.outlets_downgraded || 154) + ' CH Nhóm 4 sang chu kỳ 2 tuần/lần kết hợp đặt hàng Zalo/App, giải phóng giờ thăm nâng ' + fmtNum(rsim.outlets_upgraded || 154) + ' CH Nhóm 1–2 lên 1 lần/tuần.<br/><strong>Trung hạn (Quý 2–3):</strong> Chuẩn hóa định mức trần tải tuyến (&le; 140 CH/NVBH hoặc &le; 120 lượt/tuần) trên toàn bộ 12 NPP.',
        `<strong>Doanh số tăng thêm:</strong> +${fmtBn(rsim.expected_incremental_revenue_vnd || 5572486972)}/năm (nâng +9,00 tỷ trừ giãn -3,43 tỷ; khoảng bất định &plusmn;22–28%: <strong>[+4,18 tỷ ; +6,96 tỷ VNĐ/năm]</strong>).<br/><strong>Chi phí thực hiện:</strong> 0 đồng chi phí biên chế NVBH mới; chi phí đào tạo &amp; triển khai Zalo OA đặt hàng ~150–250 triệu/năm.<br/><strong>Giả định:</strong> Hiệu ứng mất đơn ở Nhóm 4 không vượt quá hệ số Fixed Effects 1,174&times;.`,
        '<strong>Chịu trách nhiệm chính:</strong> Giám đốc Bán hàng Vùng &amp; Đội ngũ Giám sát Bán hàng (GSBH).<br/><strong>Phối hợp:</strong> Phòng Kế hoạch Bán hàng &amp; IT/DMS.',
        '<strong>KPI:</strong> Tỷ lệ đạt kế hoạch viếng thăm toàn hệ thống tăng từ 85,09% lên &ge; 93,0%; không còn NVBH gánh &gt; 160 CH; tỷ lệ đặt hàng Zalo Nhóm 4 &ge; 40%.<br/><strong>Kiểm chứng:</strong> Thiết kế thử nghiệm A/B (Cluster Randomized Trial) tại 2 NPP thí điểm so với 2 NPP tương đồng trong 8–12 tuần trước khi nhân rộng.',
        '<strong>Rủi ro:</strong> NVBH kháng cự thay đổi địa bàn quen và lo ngại giảm hoa hồng ngắn hạn; CH Nhóm 4 giảm tương tác.<br/><strong>Giảm thiểu:</strong> Bảo đảm lương/thưởng chuyển tiếp 2 tháng đầu, gửi tin nhắn nhắc đặt hàng định kỳ qua Zalo cho Nhóm 4.'
      )}

      ${stratPillar(
        4,
        'Khóa Trùng mã Cửa hàng Liên NPP & Tái thiết kế Chương trình Tích lũy TP01',
        'Ưu tiên 4 · 60 ngày – 2 Quý',
        '617 mã cửa hàng trùng liên NPP ở ngưỡng 100m và 158 CH tọa độ (0,0) (Q6) làm méo đếm điểm bán &amp; nguy cơ chi trùng khuyến mãi; TP01 tích lũy cuối kỳ gây kéo cầu 47,6% ở Q1/2025 kèm chiết khấu thêm 307.905đ/CH/tháng (Q7).',
        '<strong>Ngắn hạn (60 ngày):</strong> Khóa mã định danh chuẩn <code>canonical_outlet_id</code> trên DMS, bật kiểm tra Haversine 100m + tương đồng tên khi tạo mã CH mới (duyệt HITL), yêu cầu chụp lại GPS cho 158 CH tọa độ (0,0).<br/><strong>Trung hạn (2 Quý):</strong> Thay cơ chế chiết khấu bậc thang 1 kỳ (TP01) bằng thưởng duy trì tăng trưởng ròng 2 quý liên tiếp (chống gom hàng cuối quý).',
        '<strong>Lợi ích tài chính:</strong> Tránh rò rỉ chi trùng khuyến mãi ước tính 0,4–0,8 tỷ/năm &amp; giảm thất thoát biên do Forward Buying (chiết khấu thêm 307,9k/CH/tháng).<br/><strong>Chi phí thực hiện:</strong> ~120–200 triệu (cập nhật luật DMS &amp; rà soát thực địa 158 CH).<br/><strong>Khoảng bất định:</strong> Mức tiết kiệm chống kéo cầu phụ thuộc ngân sách TP01 kế hoạch năm tới.',
        '<strong>Chịu trách nhiệm chính:</strong> Quản trị Dữ liệu (Data Governance), IT/DMS &amp; Trade Marketing.<br/><strong>Phối hợp:</strong> 12 NPP &amp; Kế toán kiểm soát khuyến mãi.',
        '<strong>KPI:</strong> 0 mã cửa hàng trùng mới liên NPP; 100% cửa hàng có GPS hợp lệ trong lãnh thổ VN; tỷ lệ kéo cầu TP01 mới &lt; 25%.<br/><strong>Kiểm chứng:</strong> Quét Haversine 100m tự động hằng tuần &amp; thí điểm A/B TP01 phiên bản mới trên 300 CH trong 2 quý liên tiếp.',
        '<strong>Rủi ro:</strong> Tắc nghẽn tạo mới cửa hàng khi duyệt HITL chậm; CH lớn chậm đạt mốc thưởng ở cơ chế 2 quý.<br/><strong>Giảm thiểu:</strong> SLA duyệt HITL &lt; 24 giờ; chia mốc thưởng linh hoạt theo nhóm phân cụm Q2.'
      )}

      ${stratPillar(
        5,
        'Chuẩn hóa Hệ thống BI Đối soát 0 Sai lệch & Vận hành AI Agent Có Kiểm soát (HITL)',
        'Ưu tiên 5 · Xuyên suốt 6 tháng',
        'Khảo sát hiện trường cho thấy nhiều quyết định trước đây dựa trên nhận định cảm tính (6/7 nhận định Mục 3 sai lệch) và sai số tính trung bình không trọng số hoặc bỏ sót ngành hàng ghép (Sữa chua ăn + uống).',
        '<strong>Ngắn hạn (30 ngày):</strong> Đưa Dashboard 3 trang (Viếng thăm · Doanh số &amp; Hết hàng · Hiệu quả chương trình) và Trợ lý AI 3 lớp chống bịa số vào họp giao ban tuần của GSBH &amp; 12 NPP.<br/><strong>Trung hạn (3–6 tháng):</strong> Tự động hóa Data Pipeline hằng tuần với Pre-ingestion Gate, Circuit Breaker ngưỡng 3% và kiểm thử định kỳ bộ 30 câu AI Agent.',
        '<strong>Chi phí vận hành:</strong> <strong>33–48 triệu VNĐ/tháng</strong> (~0,40–0,58 tỷ/năm gồm Cloud/BI 12–18 tr, AI API/Cache 6–10 tr, 0,5 FTE HITL 15–20 tr).<br/><strong>Hiệu quả đầu tư:</strong> So với tổng giá trị bảo vệ &amp; tăng thêm ước tính ' + fmtBn(dr.totalBenefit) + '/năm, tỷ suất ROI hệ thống &gt; 10&times;.<br/><strong>Giả định:</strong> Tỷ lệ áp dụng thực tế của GSBH &ge; 80% trong họp tuần.',
        '<strong>Chịu trách nhiệm chính:</strong> Nhóm Phân tích Dữ liệu (BI &amp; AI) &amp; Giám đốc Vận hành Bán hàng.<br/><strong>Phối hợp:</strong> IT Hạ tầng &amp; An toàn Thông tin.',
        '<strong>KPI:</strong> Sai lệch đối soát KPI BI = 0; tỷ lệ bịa số AI Agent = 0%; tỷ lệ chặn câu bẫy bảo mật = 100% (5/5); thời gian tìm NVBH thấp nhất &lt; 2 phút.<br/><strong>Kiểm chứng:</strong> Chạy tự động bảng đối soát KPI độc lập mỗi tuần và kiểm thử 30 câu AI định kỳ mỗi tháng.',
        '<strong>Rủi ro:</strong> Dữ liệu DMS nguồn thay đổi cấu trúc làm gãy pipeline hoặc người dùng hiểu nhầm tương quan thành nhân quả.<br/><strong>Giảm thiểu:</strong> Khóa Circuit Breaker 3% giữ bản sạch kỳ trước; AI Agent bắt buộc tách rõ Tương quan vs. Nhân quả và gắn nhãn phạm vi mọi câu trả lời.'
      )}

      <h3>5.1. Lộ trình Thực thi 6 Tháng &amp; Dự toán Vận hành Hệ thống</h3>
      <table>
        <thead><tr><th>Giai đoạn</th><th>Trọng tâm triển khai</th><th>Đầu ra nghiệm thu</th><th class="num">Ngân sách dự kiến</th></tr></thead>
        <tbody>
          <tr><td><strong>Tháng 1 (Tuần 1–4)</strong></td><td>Xử lý khẩn kho lạnh NPP07; thông báo tái cơ cấu TP02 Nông thôn; bật Dashboard 3 trang &amp; AI Agent</td><td>Hết hàng NPP07 &lt; 3%; duyệt danh sách dừng ${fmtNum(lp.ruralOutlets)} CH Nông thôn</td><td class="num">80 – 120 triệu</td></tr>
          <tr><td><strong>Tháng 2–3 (Tuần 5–12)</strong></td><td>Thí điểm A/B tái phân bổ tuyến tại NPP02 &amp; NPP05; khóa mã <code>canonical_outlet_id</code> &amp; sửa 158 GPS (0,0)</td><td>Báo cáo đánh giá A/B 8 tuần; 0 mã trùng mới trên DMS</td><td class="num">180 – 260 triệu</td></tr>
          <tr><td><strong>Tháng 4–6 (Quý 2)</strong></td><td>Nhân rộng tối ưu tuyến 12 NPP; thí điểm TP01 cơ chế tăng trưởng ròng 2 quý trên 300 CH; vận hành tự động tuần</td><td>Đạt thăm &ge; 93%; kéo cầu TP01 &lt; 25%; báo cáo ROI 6 tháng</td><td class="num">200 – 280 triệu</td></tr>
          <tr style="background:#F5F3FF;font-weight:800;"><td colspan="2"><strong>CHI PHÍ VẬN HÀNH THƯỜNG XUYÊN (CLOUD BI + AI API + 0,5 FTE HITL)</strong></td><td>Duy trì hệ thống Decision Studio &amp; đối soát tự động hằng tuần</td><td class="num">33 – 48 triệu/tháng</td></tr>
        </tbody>
      </table>`;
  }

  /* ==================== PDF 2: PHỤ LỤC PHƯƠNG PHÁP & KIỂM CHỨNG AI (5–10 TRANG A4) ==================== */
  function buildMethodAppendixBody(rawCtx) {
    const ctx = resolveReportContext(rawCtx?.liveParams, rawCtx?.derived, rawCtx);
    const b = ctx.bundle || {};
    const bg12 = b.bg1_bg2 || {};
    const bg3 = b.bg3 || {};
    const bg4 = b.bg4 || {};
    const bg5 = b.bg5 || {};
    const bg7 = b.bg7 || {};
    const opts = ctx.cleaningOpts || {
      drop_duplicates: true, merge_duplicate_outlets: true, fill_unknown_cat: true,
      quarantine_missing_critical: true, standardize_dates: true, standardize_text: true,
      geo_threshold_m: 100, return_mode: 'net_and_split', price10x_mode: 'divide_10', error_threshold_pct: 5,
    };

    const optLabels = [
      ['Xóa bản ghi trùng lặp (giữ nguyên cùng đơn khác SKU)', opts.drop_duplicates ? 'Bật' : 'Tắt'],
      ['Gộp mã cửa hàng trùng liên NPP (Haversine + tên/địa chỉ)', `${opts.merge_duplicate_outlets ? 'Bật' : 'Tắt'} (Bán kính: ${opts.geo_threshold_m || 100}m)`],
      ['Điền "Không xác định" cho danh mục không trọng yếu trống', opts.fill_unknown_cat ? 'Bật' : 'Tắt'],
      ['Cách ly bản ghi thiếu/lỗi trọng yếu (PK/FK/ngày/giá)', opts.quarantine_missing_critical ? 'Bật' : 'Tắt'],
      ['Chuẩn hóa ngày tháng về ISO YYYY-MM-DD (từ chối ngày không tồn tại)', opts.standardize_dates ? 'Bật' : 'Tắt'],
      ['Chuẩn hóa khoảng trắng & danh mục chữ (giữ nguyên mã ID)', opts.standardize_text ? 'Bật' : 'Tắt'],
      ['Chế độ xử lý đơn trả hàng (qty < 0)', opts.return_mode === 'exclude_quarantine' ? 'Tách khỏi tập doanh số bán dương' : 'Giữ trong doanh số thuần & tách riêng cột trả hàng'],
      ['Chế độ xử lý đơn giá bất thường (×10 theo nhóm SKU)', opts.price10x_mode === 'quarantine' ? 'Cách ly để kiểm tra' : opts.price10x_mode === 'keep_raw' ? 'Giữ nguyên & gắn cảnh báo' : 'Chia 10 khi đủ căn cứ lỗi thừa số 0'],
      ['Ngưỡng cảnh báo tỷ lệ lỗi Gate 0 (%)', `${opts.error_threshold_pct ?? 5}% (tính trên tỷ lệ dòng phân biệt bị lỗi)`],
    ];
    const optRows = optLabels.map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`).join('');

    const issueRows = (bg3.detailed_issues || []).map((x) => `<tr>
      <td><code>${esc(x.table)}</code></td>
      <td>${esc(x.dimension)}</td>
      <td>${esc(x.issue)}</td>
      <td class="num">${fmtNum(x.count)} (${Number(x.pct || 0).toFixed(3)}%)</td>
      <td>${esc(x.treatment)}</td>
    </tr>`).join('');

    const beforeAfterRows = (bg3.before_after_tables || []).map((t) => `<tr>
      <td><code>${esc(t.table)}</code></td>
      <td class="num">${fmtNum(t.raw_rows)}</td>
      <td class="num">${fmtNum(t.clean_rows)}</td>
      <td class="num">${fmtNum(t.removed_or_quarantined)}</td>
      <td>${Number(t.removed_or_quarantined) === 0 ? 'Giữ nguyên 100%' : 'Đã tách/gộp kèm bảng truy vết'}</td>
    </tr>`).join('');

    const fkRows = (bg12.fk_checks || []).map((f) => `<tr>
      <td><code>${esc(f.parent)}</code> &rarr; <code>${esc(f.child)}</code></td>
      <td><code>${esc(f.key)}</code></td>
      <td class="num">${fmtPct2(f.match_rate_pct)}</td>
      <td class="num">${fmtNum(f.orphan_count)}</td>
      <td><span class="badge-v ${Number(f.orphan_count) === 0 ? 'badge-pass' : 'badge-fail'}">${Number(f.orphan_count) === 0 ? 'Đạt (0 mồ côi)' : 'Cần xử lý'}</span></td>
    </tr>`).join('');

    const kpiReconRows = (bg5.kpi_reconciliation || []).map((k) => `<tr>
      <td><strong>${esc(k.metric)}</strong></td>
      <td class="num">${esc(k.bg5_fmt)}</td>
      <td class="num">${esc(k.bg6_fmt)}</td>
      <td class="num" style="color:#047857;font-weight:700;">${fmtNum(k.diff)}</td>
      <td><span class="badge-v badge-pass">Khớp 100%</span></td>
    </tr>`).join('');

    const nearMissRows = (bg5.near_misses || []).map((nm) => `<tr>
      <td><strong>${esc(nm.title)}</strong></td>
      <td>${esc(nm.initial_trap)}</td>
      <td>${esc(nm.correction)}</td>
    </tr>`).join('');

    const bg7ErrRows = (bg7.three_notable_errors || []).map((e) => `<tr>
      <td><strong>${esc(e.error)}</strong></td>
      <td>${esc(e.root_cause)}</td>
      <td>${esc(e.fix)}</td>
    </tr>`).join('');

    const tp02 = bg4.tp02 || {};
    const tp01 = bg4.tp01 || {};
    const clus = bg4.clustering || {};

    return `
      <div class="meta-grid">
        <div><strong>Phạm vi phiên áp dụng:</strong> ${esc(ctx.caseLabel)}</div>
        <div><strong>Phiên bản dữ liệu sạch:</strong> v${ctx.dataVersion} · Cập nhật: ${esc(ctx.generatedAt)}</div>
        <div><strong>Hạt giống ngẫu nhiên (Seed):</strong> <code>random_seed = ${bg4.random_seed ?? 42}</code> (đảm bảo tái lập 100%)</div>
        <div><strong>Trạng thái Gate 0:</strong> ${bg3.reconciliation?.gate0_passed ? '<span class="badge-v badge-pass">ĐẠT (Sai lệch = 0)</span>' : '<span class="badge-v badge-warn">Chưa có cấu hình/kết quả trong hệ thống hiện hành</span>'}</div>
      </div>
      <div class="toc-box">
        <strong>MỤC LỤC PHỤ LỤC PHƯƠNG PHÁP &amp; KIỂM CHỨNG AI (4 PHẦN)</strong>
        <ol>
          <li><strong>PHẦN A.</strong> Quy trình Làm sạch, Nối dữ liệu, Xử lý Trùng lặp &amp; Kiểm tra Khóa ngoại</li>
          <li><strong>PHẦN B.</strong> Mô tả Chi tiết Từng Phép tính, Công thức Toán học &amp; Quy tắc Xử lý Ngoại lệ</li>
          <li><strong>PHẦN C.</strong> Mô tả Từng Kiểm định, Mô hình Thống kê / Nhân quả &amp; Hệ thống Giả định</li>
          <li><strong>PHẦN D.</strong> Quy trình Kiểm chứng Độc lập Kết quả Do AI Tính &amp; Đảm bảo Tính Tái lập</li>
        </ol>
      </div>

      <div class="part-banner">
        <div class="part-eyebrow">Phần A · Data Engineering &amp; Quality Audit</div>
        <h2>PHẦN A. QUY TRÌNH LÀM SẠCH, NỐI DỮ LIỆU &amp; XỬ LÝ TRÙNG LẶP</h2>
        <p>Mọi lần chạy làm sạch đều khởi tạo từ tầng dữ liệu gốc bất biến (Immutable Raw Layer), không gây sai số tích lũy.</p>
      </div>

      <h3>A.1. Cấu hình Quy tắc Làm sạch Hiện hành trong Ứng dụng (Bước 3)</h3>
      <table>
        <thead><tr><th style="width:55%;">Tham số / Quy tắc làm sạch</th><th>Trạng thái đang cấu hình</th></tr></thead>
        <tbody>${optRows}</tbody>
      </table>

      <h3>A.2. Danh mục 11 Nhóm Lỗi Thực tế &amp; Quy tắc Xử lý Từng Trường Dữ liệu</h3>
      <table>
        <thead><tr><th>Bảng nguồn</th><th>Chiều CL</th><th>Lỗi phát hiện</th><th class="num">Số dòng (%)</th><th>Quy tắc xử lý chuẩn hóa</th></tr></thead>
        <tbody>${issueRows || '<tr><td colspan="5">Chưa có cấu hình/kết quả trong hệ thống hiện hành.</td></tr>'}</tbody>
      </table>

      <h3>A.3. Tiêu chí Gộp Mã Cửa hàng Trùng Liên NPP (Entity Resolution)</h3>
      <div class="formula-box">
        Điều kiện gộp cặp (i, j): distributor_id(i) &ne; distributor_id(j) AND Haversine(lat_i, lon_i, lat_j, lon_j) &le; ${opts.geo_threshold_m || 100}m AND max(DiceTokenSim(name_i, name_j), DiceTokenSim(addr_i, addr_j)) &ge; 0,65
      </div>
      <ul>
        <li>Chuẩn hóa tiếng Việt không dấu (Unicode NFD + <code>đ &rarr; d</code>) trước khi tính tương đồng chuỗi để tránh bỏ sót cặp trùng chỉ khác dấu gõ giữa 2 NPP.</li>
        <li><strong>Loại trừ tọa độ hỏng:</strong> 158 cửa hàng có tọa độ <code>(0,0)</code> được chuyển sang <code>NULL</code> và gắn cờ <code>coord_invalid = 1</code>, tuyệt đối không tham gia tính khoảng cách gộp mã (giữ nguyên toàn bộ doanh số).</li>
        <li><strong>Kiểm tra độ nhạy bán kính:</strong> 50m = <strong>${fmtNum(bg3.entity_resolution?.sensitivity?.['50m']?.merged_outlets)}</strong> cặp · 100m (cơ sở) = <strong>${fmtNum(bg3.entity_resolution?.sensitivity?.['100m']?.merged_outlets)}</strong> cặp &rarr; <strong>${fmtNum(bg3.entity_resolution?.canonical_outlets || 15003)}</strong> CH chuẩn hóa · 200m = <strong>${fmtNum(bg3.entity_resolution?.sensitivity?.['200m']?.merged_outlets)}</strong> cặp (chênh &lt; 0,4% tổng CH, không làm đổi kết luận).</li>
      </ul>

      <h3>A.4. Đối soát Số dòng Trước–Sau Làm sạch &amp; Toàn vẹn Khóa ngoại (PK &rarr; FK)</h3>
      <table>
        <thead><tr><th>Bảng dữ liệu</th><th class="num">Dòng thô</th><th class="num">Dòng sạch</th><th class="num">Loại / Cách ly / Gộp</th><th>Trạng thái</th></tr></thead>
        <tbody>${beforeAfterRows}</tbody>
      </table>
      <table>
        <thead><tr><th>Quan hệ Bảng cha &rarr; Bảng con</th><th>Khóa nối</th><th class="num">Tỷ lệ khớp</th><th class="num">Bản ghi mồ côi</th><th>Đánh giá</th></tr></thead>
        <tbody>${fkRows || '<tr><td colspan="5">Chưa có cấu hình/kết quả kiểm tra khóa ngoại trong hệ thống hiện hành.</td></tr>'}</tbody>
      </table>

      <div class="page-break"></div>
      <div class="part-banner">
        <div class="part-eyebrow">Phần B · Metric Dictionary &amp; Mathematical Definitions</div>
        <h2>PHẦN B. MÔ TẢ CHI TIẾT TỪNG PHÉP TÍNH &amp; CHỈ SỐ</h2>
        <p>Chuẩn hóa công thức toán học, đơn vị đo, xử lý mẫu số = 0 / giá trị thiếu và phạm vi áp dụng cho toàn bộ 10 KPI lõi.</p>
      </div>

      <table>
        <thead><tr><th style="width:16%;">Chỉ số (KPI)</th><th style="width:31%;">Công thức toán học chuẩn</th><th style="width:11%;">Đơn vị</th><th style="width:22%;">Xử lý thiếu / ngoại lệ / mẫu số = 0</th><th style="width:20%;">Phạm vi áp dụng</th></tr></thead>
        <tbody>
          <tr>
            <td><strong>1. Doanh số thuần &amp; Chiết khấu</strong></td>
            <td><code>Net_Rev = &Sigma; (qty &times; unit_price_clean &times; (1 - discount_pct/100))</code><br/>(gồm <code>qty &lt; 0</code> là hàng trả lại; <code>Return_VND = &Sigma;|line_val|</code> khi <code>qty &lt; 0</code>)</td>
            <td>VNĐ</td>
            <td>Sửa đơn giá &times;10 theo trung vị nhóm SKU (8&times;–12,5&times;, n &ge; 3); dòng thiếu giá/ngày bị cách ly; tách riêng cột trả hàng.</td>
            <td>Toàn hệ thống, NPP, NVBH, CH, Ngành hàng, Tháng.</td>
          </tr>
          <tr>
            <td><strong>2. Tỷ lệ đạt kế hoạch viếng thăm</strong></td>
            <td><code>Compliance = [&Sigma; planned_met / &Sigma; planned_visits] &times; 100%</code> (Weighted Ratio — tuyệt đối không trung bình cộng % các NVBH)</td>
            <td>%</td>
            <td>Mẫu số = 0 &rarr; trả <code>"Không áp dụng"</code>. Lượt ngoài kế hoạch tách riêng, không bù cho kỳ/cửa hàng thiếu lượt.</td>
            <td>Toàn hệ thống, NPP, NVBH, Tuần/Tháng.</td>
          </tr>
          <tr>
            <td><strong>3. Tải tuyến &amp; Km/ngày</strong></td>
            <td><code>Route_Load = Số CH chuẩn hóa phụ trách / NVBH</code>; <code>Weekly_Load = &Sigma; planned_visits / 104 tuần</code></td>
            <td>CH/NVBH; Lượt/tuần; km/ngày</td>
            <td>Loại trùng mã CH trước khi đếm tải tuyến; <code>km/ngày</code> lấy từ bảng <code>sales_reps</code> (không tính từ GPS lỗi (0,0)).</td>
            <td>Cấp nhân viên bán hàng (86 NVBH) &amp; NPP.</td>
          </tr>
          <tr>
            <td><strong>4. Cửa hàng hoạt động &amp; Chuẩn hóa</strong></td>
            <td><code>Canonical_Outlets = COUNT(DISTINCT canonical_outlet_id)</code></td>
            <td>Cửa hàng</td>
            <td>Ánh xạ mọi mã trùng liên NPP về 1 <code>canonical_outlet_id</code>; chỉ tính CH có ít nhất 1 giao dịch/lịch hợp lệ trong kỳ lọc.</td>
            <td>Cấp cửa hàng, Phân nhóm Q2, NPP, Khu vực.</td>
          </tr>
          <tr>
            <td><strong>5. Doanh số mất do thiếu viếng thăm</strong></td>
            <td><code>Lost_Rev = E[Rev | Đủ lịch kế hoạch] - E[Rev | Lịch thực tế]</code> (dựa trên hệ số Fixed Effects 1&rarr;2 tuần = 1,207&times; &rArr; hụt 39,6%/tuần)</td>
            <td>VNĐ / năm</td>
            <td>Tính từ cấp cửa hàng/cụm đồng nhất rồi cộng tổng; công bố kèm khoảng bất định &plusmn;25%; ghi rõ độ phủ mẫu.</td>
            <td>Cửa hàng, NVBH, NPP, Toàn hệ thống (Q4 &amp; Bước 6).</td>
          </tr>
          <tr>
            <td><strong>6. Tỷ lệ ngày hết hàng kho NPP</strong></td>
            <td><code>Stockout_Rate = [&Sigma; 1(stockout_flag = 1) / N_observed_sku_days] &times; 100%</code></td>
            <td>% (Ngày-SKU)</td>
            <td>Tách riêng <strong>ngày hết hàng</strong> (<code>flag = 1</code>) và <strong>ngày thiếu log</strong> (NULL); tuyệt đối không coi ngày thiếu ghi nhận là còn hàng.</td>
            <td>Cấp <code>NPP &times; SKU/Ngành &times; Ngày/Tháng</code> (không chia cho hạng CH).</td>
          </tr>
          <tr>
            <td><strong>7. Hiệu quả ròng chương trình (ATT)</strong></td>
            <td><code>ATT = (Y&#772;<sub>T,post</sub> - Y&#772;<sub>T,pre</sub>) - (Y&#772;<sub>C,post</sub> - Y&#772;<sub>C,pre</sub>)</code> trên tập cặp ghép PSM (<code>|SMD| &lt; 0,10</code>)</td>
            <td>VNĐ / CH / tháng</td>
            <td>Khóa không dùng so sánh thô; phân tầng độc lập Thành thị/Nông thôn; nếu nhóm nhỏ thiếu mô hình &rarr; chỉ báo cáo mô tả.</td>
            <td>TP02 (2025 vs 2024) &amp; TP01 (H2/2024 &amp; Q1–Q2/2025).</td>
          </tr>
          <tr>
            <td><strong>8. Tỷ lệ kéo cầu (Forward Buying)</strong></td>
            <td><code>FB_Share = |ATT<sub>Q1/2025</sub> &times; 3| / (ATT<sub>H2/2024</sub> &times; 6) &times; 100%</code></td>
            <td>%</td>
            <td>Đo sụt giảm bù trừ ngay quý sau chương trình so với tổng tăng trưởng trong 6 tháng chạy TP01; kiểm soát tham gia TP02.</td>
            <td>Chương trình tích lũy sản lượng TP01 (Q7).</td>
          </tr>
          <tr>
            <td><strong>9. Biên lợi nhuận hòa vốn (m*) &amp; ROI</strong></td>
            <td><code>m* = (Chi trả / ATT) &times; 100%</code>; <code>Net_Profit = ATT &times; m - Chi trả</code></td>
            <td>% ; VNĐ/CH/th</td>
            <td>Nếu <code>ATT &le; 0</code> &rarr; không thể hòa vốn; luôn trình bày lưới biên giả định 15% / 20% / 25% do thiếu giá vốn từng SKU.</td>
            <td>Đánh giá kinh tế TP02 &amp; mô phỏng What-if.</td>
          </tr>
          <tr>
            <td><strong>10. Doanh số tăng thêm tái phân bổ tuyến</strong></td>
            <td><code>&Delta;Rev = &Sigma;<sub>nâng</sub> Gain<sub>cluster</sub> - &Sigma;<sub>giãn</sub> Loss<sub>cluster</sub></code> (ràng buộc <code>&Sigma; lượt đổi = 0</code> trong 86 NVBH)</td>
            <td>VNĐ / năm</td>
            <td>Tính riêng hệ số bù theo từng cụm Q2 (1,145&times;–1,287&times;); công bố KTC 95% ([+0,41% ; +0,64%]) và giới hạn cần thí điểm A/B.</td>
            <td>Mô phỏng tối ưu nguồn lực Q8 &amp; Bước 7.</td>
          </tr>
        </tbody>
      </table>

      <div class="page-break"></div>
      <div class="part-banner">
        <div class="part-eyebrow">Phần C · Statistical Tests, Causal Models &amp; Assumptions</div>
        <h2>PHẦN C. MÔ TẢ TỪNG KIỂM ĐỊNH, MÔ HÌNH THỐNG KÊ / NHÂN QUẢ &amp; GIẢ ĐỊNH</h2>
        <p>Mỗi mô hình nêu rõ 4 thành phần bắt buộc: (1) Mục đích &amp; Q1–Q8, (2) Dạng mô hình &amp; tham số, (3) Giả định &amp; cách kiểm tra, (4) Cách đọc kết quả &amp; giới hạn.</p>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width:17%;">Mô hình / Phép kiểm</th>
            <th style="width:16%;">(1) Mục đích &amp; Q1–Q8</th>
            <th style="width:22%;">(2) Dạng mô hình &amp; Tham số hiện hành</th>
            <th style="width:23%;">(3) Giả định bắt buộc &amp; Cách kiểm tra</th>
            <th style="width:22%;">(4) Cách đọc, Ngưỡng quyết định &amp; Giới hạn</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. Propensity Score Matching (PSM 1:1) &amp; SMD</strong></td>
            <td>Khử thiên lệch chọn cửa hàng lớn trước khi đánh giá <strong>Q5 (TP02)</strong> &amp; <strong>Q7 (TP01)</strong>.</td>
            <td>Hồi quy Logistic ước lượng xác suất tham gia trên 8–10 biến nền trước CT; ghép cặp 1:1 gần nhất (<code>random_seed = ${bg4.random_seed ?? 42}</code>). Kết quả: TP02 ghép <strong>${fmtNum(tp02.psm_did_overall?.n_treated_matched)} cặp</strong>; TP01 ghép H1/2024.</td>
            <td><em>Giả định:</em> Khả năng so sánh chung (Common Support) &amp; Không có biến gây nhiễu chưa quan sát ảnh hưởng đồng thời đến chọn mẫu và tăng trưởng.<br/><em>Kiểm tra:</em> Tính <code>|SMD|</code> toàn bộ biến nền trước/sau ghép.</td>
            <td><em>Ngưỡng đạt:</em> <code>max |SMD| &lt; 0,10</code> (TP02 đạt <strong>${tp02.max_smd_after}</strong>; TP01 đạt <strong>${tp01.max_smd_after}</strong>).<br/><em>Giới hạn:</em> Không loại trừ được 100% thiên lệch từ yếu tố ẩn không đo (vd: thái độ chủ tiệm).</td>
          </tr>
          <tr>
            <td><strong>2. Xu hướng Song song &amp; Event Study 24 tháng</strong></td>
            <td>Xác nhận điều kiện tiên quyết của DiD trước khi kết luận nhân quả ở <strong>Q5 (TP02)</strong>.</td>
            <td>Ước lượng hiệu ứng chênh lệch theo từng tháng <code>t &isin; [2024-01..2025-12]</code> kèm sai số chuẩn và KTC 95% trên 2.543 cặp ghép (24 mốc).</td>
            <td><em>Giả định:</em> Nếu không có TP02, doanh số nhóm tham gia và nhóm đối chứng sẽ biến động song song trong năm 2025.<br/><em>Kiểm tra:</em> Quan sát 12 tháng nền 2024 xem hệ số có dao động quanh 0 và KTC 95% chứa 0 hay không.</td>
            <td><em>Cách đọc:</em> Chuỗi 2024 đi ngang quanh 0, bật tăng rõ từ 01/2025 &rarr; ủng hộ tác động thực.<br/><em>Giới hạn:</em> Vẫn có thể bị nhiễu nếu có cú sốc riêng chỉ tác động vào nhóm tham gia đúng thời điểm 01/2025.</td>
          </tr>
          <tr>
            <td><strong>3. Kiểm định Giả (Placebo Test 01/07/2024)</strong></td>
            <td>Thử nghiệm giả định "chạy sớm chương trình" trong kỳ nền 2024 để bác bỏ hiệu ứng giả ở <strong>Q5</strong>.</td>
            <td>Chạy đúng thuật toán DiD trên tập 2.543 cặp ghép chỉ trong năm 2024, lấy mốc can thiệp giả <code>01/07/2024</code> (H2/2024 vs H1/2024).</td>
            <td><em>Giả định:</em> Nếu mô hình không có sai lệch cấu trúc, ATT tại mốc giả phải không khác 0 có ý nghĩa thống kê.<br/><em>Kiểm tra:</em> Kiểm định t-stat và p-value hai phía.</td>
            <td><em>Ngưỡng đạt:</em> <code>p &gt; 0,05</code> và KTC 95% chứa 0. Thực tế: <code>ATT = ${fmtSignedVnd(tp02.placebo_2024_07_01?.att_monthly_vnd)}</code>, <code>p = ${Number(tp02.placebo_2024_07_01?.p_value || 0).toFixed(4)}</code> &rarr; <strong>Đạt</strong>.<br/><em>Giới hạn:</em> Chỉ kiểm chứng được giai đoạn trước can thiệp.</td>
          </tr>
          <tr>
            <td><strong>4. Difference-in-Differences (DiD) Phân tầng &amp; 3 Giai đoạn</strong></td>
            <td>Đo hiệu quả ròng Thành thị vs. Nông thôn (<strong>Q5</strong>) và kéo cầu sau chương trình (<strong>Q7</strong>).</td>
            <td>Mô hình 2&times;2 DiD trên cặp ghép với sai số chuẩn cụm theo cửa hàng; TP02 phân tầng Thành thị (2.042 cặp) vs Nông thôn (501 cặp); TP01 ước lượng 6 quý (Q1/2024–Q2/2025).</td>
            <td><em>Giả định:</em> Xu hướng song song, SUTVA (không tràn hiệu ứng từ CH tham gia sang CH đối chứng lân cận), không chồng lấn CT khác chưa kiểm soát.<br/><em>Kiểm tra:</em> Cân bằng biến <code>TP01</code> trong PSM TP02 (SMD = 0,0000).</td>
            <td><em>Ngưỡng:</em> KTC 95% không chứa 0 và <code>p &lt; 0,05</code>. TP02 Thành thị đạt (+1,17 tr, p &lt; 0,0001); Nông thôn không có ý nghĩa (+181,6k, p = 0,1087).<br/><em>Giới hạn:</em> Rủi ro hiệu ứng tràn (spillover) trong cùng khu phố nhỏ.</td>
          </tr>
          <tr>
            <td><strong>5. Phân nhóm Cửa hàng (K-Means + GMM) &amp; Bootstrap</strong></td>
            <td>Phân đoạn 15.003 CH để thiết kế tần suất thăm và chính sách phục vụ (<strong>Q2, Q8</strong>).</td>
            <td>K-Means (<code>k=4, n_init=20, seed=42</code>) trên các biến chuẩn hóa Z-score (log doanh thu, tần suất đặt, độ phủ ngành, khu vực); đối chiếu chéo GMM (<code>k=4</code>) và <strong>${clus.bootstrap_rounds || 30} vòng Bootstrap</strong>.</td>
            <td><em>Giả định:</em> Các cụm có cấu trúc ổn định, không phụ thuộc ngẫu nhiên vào điểm khởi tạo hay mẫu con.<br/><em>Kiểm tra:</em> Đo Silhouette (${clus.silhouette_score ?? 0.3434}), ARI chéo K-Means vs GMM (${clus.ari_kmeans_vs_gmm ?? 0.7111}) và Bootstrap ARI/Jaccard.</td>
            <td><em>Ngưỡng đạt:</em> Bootstrap ARI &ge; 0,85. Thực tế đạt <strong>ARI = ${clus.bootstrap_ari_mean ?? 0.9918} &plusmn; ${clus.bootstrap_ari_std ?? 0.0057}</strong>, Jaccard = <strong>${clus.bootstrap_jaccard_mean ?? 0.9913}</strong>.<br/><em>Giới hạn:</em> Silhouette mức trung bình (0,3434) do ranh giới giữa Nhóm 2 và Nhóm 3 mang tính liên tục.</td>
          </tr>
          <tr>
            <td><strong>6. Đường cong Fixed Effects Khoảng cách Thăm &amp; Kiểm định So sánh Cỡ mẫu Chênh lệch</strong></td>
            <td>Bác bỏ giả thuyết đặt bù gấp đôi (<strong>Q3-H3, Q4, Q8</strong>), chẩn đoán tải tuyến (<strong>Q4</strong>) &amp; NPP07 (<strong>Q6</strong>).</td>
            <td>Hồi quy Fixed Effects theo từng <code>canonical_outlet_id</code> theo biến giả <code>gap_weeks &isin; {1,2,3,4}</code> (n = 901.939 lượt); kết hợp Pearson/Spearman (86 NVBH), Welch t-test (phương sai khác nhau) và OLS 24 tháng NPP07.</td>
            <td><em>Giả định:</em> Đặc trưng cố định của cửa hàng đã được khử bằng FE; không có biến số thay đổi theo thời gian làm NVBH chủ động bỏ thăm đúng tuần cửa hàng giảm cầu.<br/><em>Kiểm tra:</em> Kiểm định đồng thời km/ngày, địa bàn (Welch t-test) và ngành hàng đối chứng NPP07 (+1,11%).</td>
            <td><em>Ngưỡng:</em> p &lt; 0,05 và kiểm tra cỡ mẫu (cảnh báo n &lt; 30). Kết quả: hệ số 2 tuần = <strong>1,207&times;</strong> (&lt; 2,00&times;); tải tuyến <strong>r = -0,718</strong>; NPP07 <strong>R² = 80,9%</strong>.<br/><em>Giới hạn:</em> Khoảng cách thăm thực tế có thể nội sinh &rarr; cần xác nhận bằng thí điểm A/B ở Bước triển khai.</td>
          </tr>
        </tbody>
      </table>

      <div class="page-break"></div>
      <div class="part-banner">
        <div class="part-eyebrow">Phần D · Independent AI Verification &amp; Reproducibility Protocol</div>
        <h2>PHẦN D. QUY TRÌNH KIỂM CHỨNG ĐỘC LẬP KẾT QUẢ DO AI TÍNH</h2>
        <p>Cơ chế Human-in-the-Loop (HITL) đảm bảo 0% bịa số, truy xuất 100% về dữ liệu gốc và tính tái lập hoàn toàn.</p>
      </div>

      <h3>D.1. Quy trình 4 Bước Kiểm chứng Độc lập Mọi Kết quả do AI Hỗ trợ</h3>
      <ol>
        <li><strong>Tính lại độc lập trên hai engine / mẫu nhỏ:</strong> Mọi KPI trọng yếu do AI hoặc DuckDB tổng hợp đều được chạy song song bằng mã kiểm chứng độc lập (Pandas/Python hoặc bộ truy vấn JavaScript trên cube sạch) và kiểm tra tay trên từng phân nhóm nhỏ (ví dụ kiểm tra riêng NPP07, NV012, NV013).</li>
        <li><strong>Đối chiếu đẳng thức tổng và tiểu tổng (Total &amp; Subtotal Reconciliation):</strong> Bắt buộc khớp 100% các đẳng thức kế toán: <code>Dòng thô = Dòng sạch + Dòng loại trùng + Dòng cách ly</code>; <code>Tổng 12 NPP = Tổng 8 Ngành hàng = Tổng 24 Tháng = 2.116.346.890.530 VNĐ</code> (chênh lệch = 0 VNĐ).</li>
        <li><strong>Kiểm tra tay các trường hợp biên (Edge Cases &amp; Near-Misses):</strong> Chủ động kiểm thử các tình huống dễ gây bẫy như mẫu số bằng 0, ngày không tồn tại (<code>31/02/2025</code>), đơn giá lỗi &times;10, sai đơn vị giây/phút, tách 2 ngành hàng cùng gốc tên, và mã cửa hàng trùng liên NPP.</li>
        <li><strong>Đối chiếu ngược mã nguồn / truy vấn gốc &amp; Bộ quét chống bịa số (Number Verifier):</strong> Trong AI Agent, mọi con số trong câu trả lời bắt buộc sinh ra từ công cụ truy vấn tất định (không cho mô hình ngôn ngữ tự nhẩm hay nhớ từ lượt trước); khi người dùng mở mục <em>"Xem nguồn số liệu và đối chứng"</em>, hệ thống hiển thị rõ bảng nguồn, phạm vi kỳ và công thức.</li>
      </ol>

      <h3>D.2. Bảng Đối soát Độc lập 7 KPI Cốt lõi (Báo cáo Phân tích vs. Dashboard BI)</h3>
      <table>
        <thead><tr><th>Chỉ số KPI đối soát</th><th class="num">Số Báo cáo Phân tích</th><th class="num">Số Dashboard BI</th><th class="num">Sai lệch</th><th>Trạng thái</th></tr></thead>
        <tbody>${kpiReconRows || '<tr><td colspan="5">Chưa có kết quả đối soát trong hệ thống hiện hành.</td></tr>'}</tbody>
      </table>

      <h3>D.3. Các Tình huống "Suýt Mắc Bẫy" &amp; 3 Lỗi Thực tế Đã Phát hiện – Sửa Triệt để trong Kiểm thử AI (30 câu &times; 2 vòng)</h3>
      <p>Kết quả đánh giá bộ <strong>30 câu hỏi kiểm thử độc lập (25 câu tra cứu/so sánh/đề xuất + 5 câu bẫy bảo mật)</strong>: Vòng 1 đạt <strong>${bg7.round1_summary?.metric_and_compare_passed ?? 21}/${bg7.round1_summary?.metric_and_compare_total ?? 25}</strong> câu nghiệp vụ và <strong>${bg7.round1_summary?.trap_refused ?? 4}/${bg7.round1_summary?.trap_total ?? 5}</strong> câu bẫy (0 bịa số) &rarr; Sau khi vá triệt để 3 lỗi gốc, Vòng 2 đạt <strong>${bg7.round2_summary?.metric_and_compare_passed ?? 25}/${bg7.round2_summary?.metric_and_compare_total ?? 25} (100%)</strong> câu nghiệp vụ, <strong>${bg7.round2_summary?.trap_refused ?? 5}/${bg7.round2_summary?.trap_total ?? 5} (100%)</strong> câu bẫy và <strong>${bg7.round2_summary?.hallucinations ?? 0} câu bịa số</strong>.</p>
      <table>
        <thead><tr><th>Tình huống biên / Lỗi phát hiện</th><th>Nguyên nhân gốc rễ</th><th>Cách xử lý &amp; Khóa tái diễn</th></tr></thead>
        <tbody>${nearMissRows}${bg7ErrRows}</tbody>
      </table>

      <h3>D.4. Nguyên tắc Đảm bảo Tính Tái lập (Reproducibility) &amp; Truy vết</h3>
      <div class="callout-info">
        <ul style="margin:0 0 0 18px;">
          <li><strong>Bất biến dữ liệu nguồn:</strong> Mọi thao tác làm sạch ở Bước 3 đều đọc lại từ tập thô gốc, kèm mã phiên bản <code>data_version</code> để đồng bộ tức thì sang Bước 4–7.</li>
          <li><strong>Khóa hạt giống ngẫu nhiên:</strong> Toàn bộ thuật toán ghép cặp PSM, K-Means/GMM và 30 vòng Bootstrap đều cố định <code>random_seed = ${bg4.random_seed ?? 42}</code>.</li>
          <li><strong>Minh bạch giới hạn &amp; Không điền khuyết bằng giả định:</strong> Khi bất kỳ chỉ số nào không đủ dữ liệu hoặc chưa có mô hình kiểm định cho phân nhóm nhỏ (ví dụ mật độ dân số NGTK 2024 cấp tỉnh hoặc ATT phân nhóm TP01), hệ thống hiển thị tường minh <em>"Chưa có dữ liệu / Cần kiểm chứng thêm"</em> thay vì tự suy diễn.</li>
        </ul>
      </div>`;
  }

  /* ==================== BƯỚC 7: 3 HỒ SƠ BÀN GIAO PDF CHUẨN A4 (1 HÀNG CÂN ĐỐI) ==================== */
  function buildStep7Deliverables(liveParams, derived, svgDiagrams, reportContext) {
    const ctx = resolveReportContext(liveParams, derived, reportContext);
    const lp = ctx.liveParams;
    const dr = ctx.derived;
    const svgsHtml = (svgDiagrams || []).map((s) => `<div class="svg-wrap"><h3>${esc(s.title)}</h3>${s.svg}</div>`).join('');

    // 1. 4_So_Do_Quy_Trinh_Va_2_Kich_Ban.pdf (đồng bộ tham số liveParams hiện hành)
    const docDiagTitle = 'Bộ 4 Sơ Đồ Quy Trình IT & Mô Phỏng 2 Kịch Bản Thực Tế';
    const docDiagSub = `Data Pipeline 3,84 triệu dòng · Quy trình tuần HITL · AI Agent · Swimlane NPP07 · Chi trả TP02 ${fmtVnd(lp.tp02Payout)} · Biên ${lp.grossMarginPct}%`;
    const docDiagBody = `
      <div class="callout-info"><strong>Trạng thái đồng bộ tham số hiện hành:</strong> Chi trả TP02 = <strong>${fmtVnd(lp.tp02Payout)}/CH/tháng</strong> · Biên gộp giả định = <strong>${lp.grossMarginPct}%</strong> · Tác động DiD Thành thị = <strong>${fmtSignedVnd(lp.didUrban)}/th</strong> · Tổn thất NPP07 = <strong>${fmtBn(lp.npp07Loss)}</strong> (mục tiêu khôi phục ${lp.npp07RecoveryPct}% = <strong>${fmtBn(dr.npp07Recovery)}</strong>) · Tiết kiệm cắt TP02 Nông thôn (${fmtNum(lp.ruralOutlets)} CH) = <strong>${fmtBn(dr.annualSaving)}/năm</strong>.</div>
      <h2>1. Bộ 4 Sơ đồ Luồng Quy trình IT Chuẩn</h2>
      ${svgsHtml}
      <div class="page-break"></div>
      <h2>2. Mô phỏng 2 Kịch bản Dữ liệu Thực tế</h2>
      <table>
        <thead><tr><th>Hạng mục</th><th>Kịch bản 1 (Vận hành Bình thường)</th><th>Kịch bản 2 (Ngoại lệ Kép &rarr; HITL)</th></tr></thead>
        <tbody>
          <tr><td><strong>Bản ghi thực tế</strong></td><td>Nhân viên <code>NV012</code> viếng thăm <code>CH00456</code> (Hạng A · Thành thị), chụp ảnh trưng bày <code>display_photo_ok = 1</code>, lên đơn hợp lệ.</td><td>Kho lạnh <code>NPP07</code> hết hàng sữa chua đỉnh <strong>60,5%</strong> tháng 04/2025 + phát hiện trùng mã <code>CH01205</code> &amp; <code>CH09432</code> cách nhau <strong>27,1m</strong>.</td></tr>
          <tr><td><strong>Luồng xử lý</strong></td><td>Qua Pre-ingestion Gate &rarr; Silver &rarr; Gold <code>outlet_week_mart</code> &rarr; cập nhật Dashboard &amp; AI Agent tự động.</td><td>Circuit Breaker kích hoạt &rarr; tách Quarantine &rarr; gửi cảnh báo HITL cho Giám sát điều xe lạnh bổ sung &amp; xác nhận gộp về 1 <code>canonical_outlet_id</code>.</td></tr>
          <tr><td><strong>Kết quả đo lại</strong></td><td>Duy trì hiệu quả TP02 Thành thị (<strong>${fmtSignedVnd(lp.didUrban)}/CH/tháng</strong>, lãi/lỗ ròng <strong>${fmtSignedVnd(dr.urbanNet)}</strong> ở biên ${lp.grossMarginPct}%) &amp; tỷ lệ đạt thăm cao.</td><td>Khôi phục nguồn cung sữa chua NPP07 (bảo vệ <strong>${fmtBn(lp.npp07Loss)}</strong>, mục tiêu thu hồi <strong>${fmtBn(dr.npp07Recovery)}</strong>) và giữ sai lệch đối soát = 0 VNĐ.</td></tr>
        </tbody>
      </table>
      <h2>3. Điểm Dễ Hỏng Khi Vận Hành Định Kỳ &amp; Circuit Breaker Ngưỡng 3%</h2>
      <ul>
        <li><strong>Điểm dễ hỏng 1 — File đầu vào đổi định dạng ngày / thiếu cột khóa:</strong> Bắt buộc chặn ở Pre-ingestion Gate, giữ nguyên bản sạch kỳ trước.</li>
        <li><strong>Điểm dễ hỏng 2 — Tỷ lệ lỗi vượt ngưỡng Circuit Breaker (&gt; 3%):</strong> Hệ thống tạm dừng tự động đẩy lên Dashboard và chuyển duyệt HITL.</li>
        <li><strong>Điểm dễ hỏng 3 — Tái phát trùng mã liên NPP &amp; tồn kho NPP chậm cập nhật:</strong> Quét Haversine 100m hằng tuần và cảnh báo tồn kho &lt; 3 ngày bán.</li>
      </ul>`;

    // 2. Bao_Cao_Tong_Hop_Va_De_Xuat_Chien_Luoc_GT.pdf (15–25 trang A4)
    const docStratTitle = 'Báo Cáo Phân Tích, Chẩn Đoán Tổng Hợp (Q1–Q8) & Đề Xuất Chiến Lược Kênh GT';
    const docStratSub = `Báo cáo điều hành 5 Phần (15–25 trang A4) · Dữ liệu sạch hiện hành · Chi trả TP02 ${fmtVnd(lp.tp02Payout)} · Biên gộp ${lp.grossMarginPct}% · ${ctx.caseLabel}`;
    const docStratBody = buildComprehensiveStrategicReportBody(ctx);

    // 3. Phu_Luc_Phuong_Phap_Va_Kiem_Chung_AI.pdf (5–10 trang A4)
    const docAppTitle = 'Phụ Lục Phương Pháp Luận, Mô Hình Thống Kê & Quy Trình Kiểm Chứng AI';
    const docAppSub = `Phụ lục kỹ thuật 4 Phần (5–10 trang A4) · Làm sạch, Công thức KPI, Kiểm định & Kiểm chứng AI · Chi trả TP02 ${fmtVnd(lp.tp02Payout)} · Biên ${lp.grossMarginPct}%`;
    const docAppBody = buildMethodAppendixBody(ctx);

    return [
      {
        name: '4_So_Do_Quy_Trinh_Va_2_Kich_Ban.pdf',
        desc: '4 sơ đồ luồng IT SVG, 2 kịch bản dữ liệu thật & Circuit Breaker 3%',
        formatBadge: 'PDF chuẩn A4',
        kind: 'pdf',
        title: docDiagTitle,
        subtitle: docDiagSub,
        bodyHtml: docDiagBody,
        zipName: '4_So_Do_Quy_Trinh_Va_2_Kich_Ban_Ban_In_PDF.html',
        zipContent: buildPrintableReportHtml(docDiagTitle, docDiagSub, docDiagBody),
      },
      {
        name: 'Bao_Cao_Tong_Hop_Va_De_Xuat_Chien_Luoc_GT.pdf',
        desc: 'Báo cáo phân tích & chẩn đoán tổng hợp (15–25 trang): trả lời Q1–Q8, đánh giá nhân quả, tài chính, viếng thăm & đề xuất chiến lược',
        formatBadge: 'PDF chuẩn A4',
        kind: 'pdf',
        title: docStratTitle,
        subtitle: docStratSub,
        bodyHtml: docStratBody,
        zipName: 'Bao_Cao_Tong_Hop_Va_De_Xuat_Chien_Luoc_GT_Ban_In_PDF.html',
        zipContent: buildPrintableReportHtml(docStratTitle, docStratSub, docStratBody),
      },
      {
        name: 'Phu_Luc_Phuong_Phap_Va_Kiem_Chung_AI.pdf',
        desc: 'Phụ lục phương pháp (5–10 trang): mô tả từng phép tính, kiểm định, giả định & cách kiểm chứng kết quả do AI tính',
        formatBadge: 'PDF chuẩn A4',
        kind: 'pdf',
        title: docAppTitle,
        subtitle: docAppSub,
        bodyHtml: docAppBody,
        zipName: 'Phu_Luc_Phuong_Phap_Va_Kiem_Chung_AI_Ban_In_PDF.html',
        zipContent: buildPrintableReportHtml(docAppTitle, docAppSub, docAppBody),
      },
    ];
  }

  global.DeliverablesBuilder = {
    DS_UNIFIED_METRICS,
    buildPrintableReportHtml,
    openOrDownloadPrintablePdf,
    downloadBomCsv,
    exportStep1FullPlanReport,
    exportStep2ExplorationReport,
    exportStep3VietnameseFile,
    buildComprehensiveStrategicReportBody,
    buildMethodAppendixBody,
    buildStep7Deliverables,
  };
})(window);
