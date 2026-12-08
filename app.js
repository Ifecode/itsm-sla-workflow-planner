import {
  SLA_MATRIX,
  STATUS_FLOW,
  ROI_CURRENCIES,
  INITIAL_TICKETS,
  INITIAL_WORKFLOWS
} from "./data.js?v=2";

const STORAGE_KEY = "itsm_workflow_planner_v1";

function cloneDefaults() {
  return {
    activeTab: "sla",
    roiCurrency: "USD",
    selectedWorkflowId: INITIAL_WORKFLOWS[0].id,
    tickets: structuredClone(INITIAL_TICKETS),
    workflows: structuredClone(INITIAL_WORKFLOWS)
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    return {
      activeTab: ["sla", "automation", "pack", "guide"].includes(parsed.activeTab) ? parsed.activeTab : "sla",
      roiCurrency: ROI_CURRENCIES[parsed.roiCurrency] ? parsed.roiCurrency : "USD",
      selectedWorkflowId: parsed.selectedWorkflowId || null,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : structuredClone(INITIAL_TICKETS),
      workflows: Array.isArray(parsed.workflows) ? parsed.workflows : structuredClone(INITIAL_WORKFLOWS)
    };
  } catch {
    return cloneDefaults();
  }
}

let state = loadState();

function persistState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage limits in private windows
  }
}

const els = {
  tabs: {
    sla: document.getElementById("tab-sla"),
    automation: document.getElementById("tab-automation"),
    pack: document.getElementById("tab-pack"),
    guide: document.getElementById("tab-guide")
  },
  panels: {
    sla: document.getElementById("panel-sla"),
    automation: document.getElementById("panel-automation"),
    pack: document.getElementById("panel-pack"),
    guide: document.getElementById("panel-guide")
  },
  btnOpenGuide: document.getElementById("btn-open-guide"),
  statusToast: document.getElementById("status-toast"),

  // SLA Panel
  kpiFcrRate: document.getElementById("kpi-fcr-rate"),
  kpiSlaCompliance: document.getElementById("kpi-sla-compliance"),
  kpiMttr: document.getElementById("kpi-mttr"),
  kpiOpenQueue: document.getElementById("kpi-open-queue"),
  slaCalcForm: document.getElementById("sla-calc-form"),
  calcSummary: document.getElementById("calc-summary"),
  calcCategory: document.getElementById("calc-category"),
  calcImpact: document.getElementById("calc-impact"),
  calcUrgency: document.getElementById("calc-urgency"),
  calcOwner: document.getElementById("calc-owner"),
  calcPriorityPill: document.getElementById("calc-priority-pill"),
  calcResponseSla: document.getElementById("calc-response-sla"),
  calcResolutionSla: document.getElementById("calc-resolution-sla"),
  calcEscalationRule: document.getElementById("calc-escalation-rule"),
  btnLogTicket: document.getElementById("btn-log-ticket"),
  slaSearch: document.getElementById("sla-search"),
  slaPriorityFilter: document.getElementById("sla-priority-filter"),
  slaCategoryFilter: document.getElementById("sla-category-filter"),
  btnExportSlaCsv: document.getElementById("btn-export-sla-csv"),
  btnResetSla: document.getElementById("btn-reset-sla"),
  slaBoardGroups: document.getElementById("sla-board-groups"),

  // Automation ROI Panel
  kpiHoursMonth: document.getElementById("kpi-hours-month"),
  kpiAnnualValue: document.getElementById("kpi-annual-value"),
  kpiQuickWins: document.getElementById("kpi-quick-wins"),
  kpiAvgPayback: document.getElementById("kpi-avg-payback"),
  roiCurrency: document.getElementById("roi-currency"),
  roiMatrixSvg: document.getElementById("roi-matrix-svg"),
  roiMatrixLegend: document.getElementById("roi-matrix-legend"),
  workflowForm: document.getElementById("workflow-form"),
  wfEditId: document.getElementById("wf-edit-id"),
  wfFormTitle: document.getElementById("wf-form-title"),
  wfName: document.getElementById("wf-name"),
  wfDept: document.getElementById("wf-dept"),
  wfRuns: document.getElementById("wf-runs"),
  wfMinutes: document.getElementById("wf-minutes"),
  wfPeople: document.getElementById("wf-people"),
  wfHourlyCost: document.getElementById("wf-hourly-cost"),
  wfCurrencyHint: document.getElementById("wf-currency-hint"),
  wfCoverage: document.getElementById("wf-coverage"),
  wfBuildHours: document.getElementById("wf-build-hours"),
  wfEffort: document.getElementById("wf-effort"),
  wfPreviewHours: document.getElementById("wf-preview-hours"),
  wfPreviewSavings: document.getElementById("wf-preview-savings"),
  wfPreviewPayback: document.getElementById("wf-preview-payback"),
  wfPreviewQuadrant: document.getElementById("wf-preview-quadrant"),
  btnSaveWf: document.getElementById("btn-save-wf"),
  btnNewWf: document.getElementById("btn-new-wf"),
  btnExportRoiCsv: document.getElementById("btn-export-roi-csv"),
  workflowTableBody: document.getElementById("workflow-table-body"),
  workflowEmptyState: document.getElementById("workflow-empty-state"),

  // Weekly Operating Pack
  packWeek: document.getElementById("pack-week"),
  packAuthor: document.getElementById("pack-author"),
  packWins: document.getElementById("pack-wins"),
  packBlockers: document.getElementById("pack-blockers"),
  packDecisions: document.getElementById("pack-decisions"),
  packPreview: document.getElementById("pack-preview"),
  btnCopyPack: document.getElementById("btn-copy-pack"),
  btnDownloadPack: document.getElementById("btn-download-pack"),
  btnPrintPack: document.getElementById("btn-print-pack"),

  // Guide
  guideGoSla: document.getElementById("guide-go-sla"),
  guideGoAutomation: document.getElementById("guide-go-automation"),
  guideGoPack: document.getElementById("guide-go-pack")
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function showToast(msg) {
  els.statusToast.textContent = msg;
  window.clearTimeout(showToast._timer);
  if (msg) {
    showToast._timer = window.setTimeout(() => {
      els.statusToast.textContent = "";
    }, 3500);
  }
}

function switchTab(tabName) {
  if (!els.tabs[tabName] || !els.panels[tabName]) return;
  state.activeTab = tabName;
  for (const key of Object.keys(els.tabs)) {
    const selected = key === tabName;
    els.tabs[key].setAttribute("aria-selected", String(selected));
    els.panels[key].hidden = !selected;
  }
  if (window.location.hash !== `#${tabName}`) {
    window.history.replaceState(null, "", `#${tabName}`);
  }
  if (tabName === "pack") {
    renderWeeklyPack();
  }
  persistState();
}

function getCurrency() {
  return ROI_CURRENCIES[state.roiCurrency] || ROI_CURRENCIES.USD;
}

function formatMoney(usdVal) {
  const cur = getCurrency();
  const num = Math.round((Number(usdVal) || 0) * cur.rateFromUsd);
  return `${cur.symbol}${new Intl.NumberFormat(cur.locale).format(num)}`;
}

function computeSlaRule(impact, urgency) {
  return SLA_MATRIX[impact]?.[urgency] || SLA_MATRIX.Department.Medium;
}

function renderSlaCalculatorPreview() {
  const rule = computeSlaRule(els.calcImpact.value, els.calcUrgency.value);
  els.calcPriorityPill.textContent = rule.label;
  els.calcPriorityPill.className = `priority-pill prio-${rule.priority.toLowerCase()}`;
  els.calcResponseSla.textContent = rule.responseMins >= 60 ? `${rule.responseMins / 60} hrs` : `${rule.responseMins} mins`;
  els.calcResolutionSla.textContent = `${rule.resolutionHours} hrs`;
  els.calcEscalationRule.textContent = rule.escalation;
}

function statusButtonClass(status) {
  if (status === "Resolved FCR") return "status-resolved";
  if (status === "Escalated") return "status-escalated";
  if (status === "Working on it") return "status-working";
  return "status-new";
}

function priorityClass(prio) {
  return `prio-${String(prio || "P3").toLowerCase()}`;
}

function initials(name) {
  return String(name || "IT")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

function computeBoardMetrics() {
  const total = state.tickets.length;
  const resolved = state.tickets.filter((t) => t.status === "Resolved FCR");
  const open = state.tickets.filter((t) => t.status !== "Resolved FCR");
  const fcrHits = resolved.filter((t) => t.fcr).length;
  const fcrRate = resolved.length > 0 ? Math.round((fcrHits / resolved.length) * 100) : 0;
  const withinSlaCount = state.tickets.filter((t) => t.elapsedHours <= t.targetHours).length;
  const slaCompliance = total > 0 ? Math.round((withinSlaCount / total) * 100) : 100;
  const mttr = resolved.length > 0
    ? (resolved.reduce((acc, t) => acc + t.elapsedHours, 0) / resolved.length).toFixed(1)
    : "0.0";
  return { total, resolvedCount: resolved.length, openCount: open.length, fcrRate, slaCompliance, mttr };
}

function renderSlaBoard() {
  const m = computeBoardMetrics();
  els.kpiFcrRate.textContent = `${m.fcrRate}%`;
  els.kpiSlaCompliance.textContent = `${m.slaCompliance}%`;
  els.kpiMttr.textContent = `${m.mttr} hrs`;
  els.kpiOpenQueue.textContent = String(m.openCount);

  const q = els.slaSearch.value.trim().toLowerCase();
  const prio = els.slaPriorityFilter.value;
  const cat = els.slaCategoryFilter.value;

  const filtered = state.tickets.filter((t) => {
    const matchQ = !q ||
      t.id.toLowerCase().includes(q) ||
      t.summary.toLowerCase().includes(q) ||
      t.owner.toLowerCase().includes(q);
    const matchPrio = prio === "all" || t.priority === prio;
    const matchCat = cat === "all" || t.category === cat;
    return matchQ && matchPrio && matchCat;
  });

  const activeGroup = filtered.filter((t) => t.status !== "Resolved FCR");
  const resolvedGroup = filtered.filter((t) => t.status === "Resolved FCR");

  const renderGroupHtml = (title, items, isResolved) => {
    const rowsHtml = items.length === 0
      ? `<tr><td colspan="8" class="empty-note">No tickets in ${escapeHtml(title.toLowerCase())}.</td></tr>`
      : items.map((t) => {
        const pct = Math.min(100, Math.round((t.elapsedHours / Math.max(t.targetHours, 1)) * 100));
        const meterClass = t.elapsedHours > t.targetHours ? "breach" : pct >= 70 ? "warn" : "";
        return `
          <tr>
            <td data-label="Ticket ID" class="ticket-id" translate="no">${escapeHtml(t.id)}</td>
            <td data-label="Summary"><div class="ticket-summary">${escapeHtml(t.summary)}</div></td>
            <td data-label="Category"><span class="chip chip-category">${escapeHtml(t.category)}</span></td>
            <td data-label="Priority"><span class="priority-pill ${priorityClass(t.priority)}">${escapeHtml(t.priority)}</span></td>
            <td data-label="Owner">
              <span class="owner-badge">
                <span class="owner-dot" aria-hidden="true">${escapeHtml(initials(t.owner))}</span>
                <span>${escapeHtml(t.owner)}</span>
              </span>
            </td>
            <td data-label="SLA Timer">
              <div class="sla-meter-wrap">
                <div class="sla-hours">${t.elapsedHours.toFixed(1)}h / ${t.targetHours}h</div>
                <div class="sla-track" aria-hidden="true">
                  <div class="sla-fill ${meterClass}" style="width: ${pct}%"></div>
                </div>
              </div>
            </td>
            <td data-label="FCR">
              <button class="fcr-toggle ${t.fcr ? "is-yes" : ""}" type="button" data-action="toggle-fcr" data-id="${escapeHtml(t.id)}" aria-pressed="${t.fcr}">
                ${t.fcr ? "Yes" : "No"}
              </button>
            </td>
            <td data-label="Status">
              <div class="row-btns">
                <button class="status-cell-btn ${statusButtonClass(t.status)}" type="button" data-action="cycle-status" data-id="${escapeHtml(t.id)}" title="Click to advance status">
                  ${escapeHtml(t.status)}
                </button>
                <button class="btn btn-sm btn-ghost btn-danger-ghost" type="button" data-action="delete-ticket" data-id="${escapeHtml(t.id)}" aria-label="Delete ${escapeHtml(t.id)}">Remove</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");

    return `
      <div class="group-block ${isResolved ? "group-resolved" : ""}">
        <div class="group-header">
          <span class="group-title">${escapeHtml(title)}</span>
          <span class="group-count">${items.length} ticket(s)</span>
        </div>
        <div class="table-scroll">
          <table class="monday-table" aria-label="${escapeHtml(title)}">
            <thead>
              <tr>
                <th>ID</th>
                <th>Summary</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Owner</th>
                <th>SLA Health</th>
                <th>FCR</th>
                <th>Status &amp; Action</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  };

  els.slaBoardGroups.innerHTML =
    renderGroupHtml("Active Incident Queue", activeGroup, false) +
    renderGroupHtml("Resolved Incidents", resolvedGroup, true);
}

// Automation ROI Calculations
function computeWorkflowMetrics(wf) {
  const runs = Math.max(1, Number(wf.runsPerMonth) || 1);
  const mins = Math.max(1, Number(wf.minutesPerRun) || 1);
  const people = Math.max(1, Number(wf.peopleCount) || 1);
  const hourly = Math.max(1, Number(wf.hourlyCostUsd) || 1);
  const coverage = Math.min(100, Math.max(10, Number(wf.coveragePct) || 50)) / 100;
  const buildHours = Math.max(1, Number(wf.buildHours) || 1);
  const effort = Math.min(5, Math.max(1, Number(wf.effortScore) || 3));

  const hoursSavedMonth = (runs * (mins / 60) * people) * coverage;
  const annualSavingsUsd = hoursSavedMonth * 12 * hourly;
  const weeklyHoursSaved = Math.max(hoursSavedMonth / 4.33, 0.05);
  const paybackWeeks = buildHours / weeklyHoursSaved;

  // Impact score derived cleanly on 1..5 scale from monthly hours saved (5.2+ hrs/mo >= 3.0 high impact)
  const impactScore = Math.min(5, Math.max(1, Number((1 + (hoursSavedMonth / 2.6)).toFixed(2))));

  let quadrant = "Defer";
  let quadrantKey = "defer";
  if (impactScore >= 3 && effort <= 2.75) {
    quadrant = "Quick Win";
    quadrantKey = "quick";
  } else if (impactScore >= 3 && effort > 2.75) {
    quadrant = "Strategic Bet";
    quadrantKey = "strategic";
  } else if (impactScore < 3 && effort <= 2.75) {
    quadrant = "Fill-In";
    quadrantKey = "fill";
  }

  return { hoursSavedMonth, annualSavingsUsd, paybackWeeks, impactScore, effort, quadrant, quadrantKey };
}

function updateWorkflowFormPreview() {
  const rate = getCurrency().rateFromUsd;
  const previewWf = {
    runsPerMonth: els.wfRuns.value,
    minutesPerRun: els.wfMinutes.value,
    peopleCount: els.wfPeople.value,
    hourlyCostUsd: (parseFloat(els.wfHourlyCost.value) || 0) / rate,
    coveragePct: els.wfCoverage.value,
    buildHours: els.wfBuildHours.value,
    effortScore: els.wfEffort.value
  };
  const m = computeWorkflowMetrics(previewWf);
  els.wfPreviewHours.textContent = `${m.hoursSavedMonth.toFixed(1)} hrs`;
  els.wfPreviewSavings.textContent = formatMoney(m.annualSavingsUsd);
  els.wfPreviewPayback.textContent = `${m.paybackWeeks.toFixed(1)} wks`;
  els.wfPreviewQuadrant.textContent = m.quadrant;
}

function loadWorkflowIntoForm(wf) {
  const rate = getCurrency().rateFromUsd;
  els.wfEditId.value = wf.id;
  els.wfFormTitle.textContent = `Editing: ${wf.name}`;
  els.wfName.value = wf.name;
  els.wfDept.value = wf.department;
  els.wfRuns.value = String(wf.runsPerMonth);
  els.wfMinutes.value = String(wf.minutesPerRun);
  els.wfPeople.value = String(wf.peopleCount);
  els.wfHourlyCost.value = String(Math.round(wf.hourlyCostUsd * rate * 100) / 100);
  els.wfCoverage.value = String(wf.coveragePct);
  els.wfBuildHours.value = String(wf.buildHours);
  els.wfEffort.value = String(wf.effortScore);
  state.selectedWorkflowId = wf.id;
  updateWorkflowFormPreview();
}

function renderRoiMatrixSvg(enriched) {
  const W = 560;
  const H = 380;
  const padL = 56;
  const padR = 24;
  const padT = 24;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const midX = padL + plotW * 0.44;
  const midY = padT + plotH * 0.5;

  const colorMap = {
    quick: "#00875A",
    strategic: "#8247D6",
    fill: "#0073EA",
    defer: "#676879"
  };

  let svg = `
    <rect x="${padL}" y="${padT}" width="${midX - padL}" height="${midY - padT}" fill="#E3F9EF" opacity="0.72" />
    <rect x="${midX}" y="${padT}" width="${padL + plotW - midX}" height="${midY - padT}" fill="#F3ECFE" opacity="0.72" />
    <rect x="${padL}" y="${midY}" width="${midX - padL}" height="${padT + plotH - midY}" fill="#E5F1FC" opacity="0.65" />
    <rect x="${midX}" y="${midY}" width="${padL + plotW - midX}" height="${padT + plotH - midY}" fill="#F6F7FB" opacity="0.95" />

    <line x1="${midX}" y1="${padT}" x2="${midX}" y2="${padT + plotH}" stroke="#C5C7D0" stroke-dasharray="4 4" />
    <line x1="${padL}" y1="${midY}" x2="${padL + plotW}" y2="${midY}" stroke="#C5C7D0" stroke-dasharray="4 4" />
    <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="none" stroke="#D0D4E4" />

    <text x="${padL + 10}" y="${padT + 16}" font-size="11" font-weight="700" fill="#00875A">QUICK WINS</text>
    <text x="${padL + plotW - 10}" y="${padT + 16}" text-anchor="end" font-size="11" font-weight="700" fill="#8247D6">STRATEGIC BETS</text>
    <text x="${padL + 10}" y="${padT + plotH - 10}" font-size="11" font-weight="700" fill="#0060B9">FILL-INS</text>
    <text x="${padL + plotW - 10}" y="${padT + plotH - 10}" text-anchor="end" font-size="11" font-weight="700" fill="#676879">DEFER</text>

    <text x="${padL + plotW / 2}" y="${H - 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#676879">Implementation Effort (1 Easy to 5 Complex)</text>
    <text x="18" y="${padT + plotH / 2}" text-anchor="middle" font-size="12" font-weight="700" fill="#676879" transform="rotate(-90 18 ${padT + plotH / 2})">Operational Impact</text>
  `;

  const placedLabels = [];
  enriched.forEach((item, idx) => {
    const x = padL + 24 + ((item.m.effort - 1) / 4) * (plotW - 48);
    const y = padT + 30 + (1 - (item.m.impactScore - 1) / 4) * (plotH - 60);
    const fill = colorMap[item.m.quadrantKey];
    const isSel = state.selectedWorkflowId === item.wf.id;
    const shortName = item.wf.name.length > 19 ? `${item.wf.name.slice(0, 18).trimEnd()}…` : item.wf.name;
    const flipLeft = x > midX + 35;
    const labelX = flipLeft ? x - 12 : x + 12;
    const anchor = flipLeft ? "end" : "start";

    let labelY = y + 4;
    for (const prev of placedLabels) {
      if (Math.abs(prev.x - labelX) < 125 && Math.abs(prev.y - labelY) < 16) {
        labelY = prev.y + 15;
      }
    }
    labelY = Math.min(padT + plotH - 22, Math.max(padT + 32, labelY));
    placedLabels.push({ x: labelX, y: labelY });

    svg += `
      <g class="matrix-node" tabindex="0" role="button" data-wf-id="${escapeHtml(item.wf.id)}" aria-label="${escapeHtml(item.wf.name)}: ${escapeHtml(item.m.quadrant)}, ${item.m.hoursSavedMonth.toFixed(1)} hours per month">
        ${isSel ? `<circle cx="${x}" cy="${y}" r="14" fill="${fill}" opacity="0.2" />` : ""}
        <circle cx="${x}" cy="${y}" r="${isSel ? 9 : 7.5}" fill="${fill}" stroke="#FFFFFF" stroke-width="2" />
        <text x="${labelX}" y="${labelY}" text-anchor="${anchor}" font-size="11" font-weight="${isSel ? 700 : 600}" fill="#323338">${idx + 1}. ${escapeHtml(shortName)}</text>
      </g>
    `;
  });

  els.roiMatrixSvg.innerHTML = svg;
  els.roiMatrixLegend.innerHTML = `
    <span class="legend-chip"><span class="legend-dot" style="background:#00875A"></span> Quick Wins</span>
    <span class="legend-chip"><span class="legend-dot" style="background:#8247D6"></span> Strategic Bets</span>
    <span class="legend-chip"><span class="legend-dot" style="background:#0073EA"></span> Fill-Ins</span>
    <span class="legend-chip"><span class="legend-dot" style="background:#676879"></span> Defer</span>
  `;
}

function renderAutomationSection() {
  els.roiCurrency.value = state.roiCurrency;
  els.wfCurrencyHint.textContent = state.roiCurrency;

  const orderWeight = { quick: 0, strategic: 1, fill: 2, defer: 3 };
  const enriched = state.workflows
    .map((wf) => ({ wf, m: computeWorkflowMetrics(wf) }))
    .sort((a, b) => {
      const diff = orderWeight[a.m.quadrantKey] - orderWeight[b.m.quadrantKey];
      return diff !== 0 ? diff : b.m.hoursSavedMonth - a.m.hoursSavedMonth;
    });

  const totalHoursMonth = enriched.reduce((acc, x) => acc + x.m.hoursSavedMonth, 0);
  const totalAnnualUsd = enriched.reduce((acc, x) => acc + x.m.annualSavingsUsd, 0);
  const quickCount = enriched.filter((x) => x.m.quadrantKey === "quick").length;
  const avgPayback = enriched.length > 0
    ? (enriched.reduce((acc, x) => acc + x.m.paybackWeeks, 0) / enriched.length).toFixed(1)
    : "0.0";

  els.kpiHoursMonth.textContent = `${totalHoursMonth.toFixed(1)} hrs`;
  els.kpiAnnualValue.textContent = formatMoney(totalAnnualUsd);
  els.kpiQuickWins.textContent = String(quickCount);
  els.kpiAvgPayback.textContent = `${avgPayback} wks`;

  renderRoiMatrixSvg(enriched);
  updateWorkflowFormPreview();

  if (enriched.length === 0) {
    els.workflowTableBody.innerHTML = "";
    els.workflowEmptyState.hidden = false;
    return;
  }

  els.workflowEmptyState.hidden = true;
  els.workflowTableBody.innerHTML = enriched.map(({ wf, m }) => `
    <tr>
      <td data-label="Process Name"><strong>${escapeHtml(wf.name)}</strong></td>
      <td data-label="Department"><span class="chip chip-category">${escapeHtml(wf.department)}</span></td>
      <td data-label="Hours / Mo" class="num-cell">${m.hoursSavedMonth.toFixed(1)} hrs</td>
      <td data-label="Annual Savings" class="num-cell">${formatMoney(m.annualSavingsUsd)}</td>
      <td data-label="Payback" class="num-cell">${m.paybackWeeks.toFixed(1)} wks</td>
      <td data-label="Quadrant"><span class="priority-pill quadrant-${m.quadrantKey}">${escapeHtml(m.quadrant)}</span></td>
      <td data-label="Actions">
        <div class="row-btns">
          <button class="btn btn-sm btn-outline" type="button" data-action="edit-wf" data-id="${escapeHtml(wf.id)}">Edit</button>
          <button class="btn btn-sm btn-ghost btn-danger-ghost" type="button" data-action="delete-wf" data-id="${escapeHtml(wf.id)}" aria-label="Delete ${escapeHtml(wf.name)}">Remove</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function buildWeeklyPackMarkdown() {
  const m = computeBoardMetrics();
  const cur = getCurrency();
  const enriched = state.workflows
    .map((wf) => ({ wf, m: computeWorkflowMetrics(wf) }))
    .sort((a, b) => b.m.hoursSavedMonth - a.m.hoursSavedMonth);
  const totalHoursMonth = enriched.reduce((acc, x) => acc + x.m.hoursSavedMonth, 0);
  const totalAnnualUsd = enriched.reduce((acc, x) => acc + x.m.annualSavingsUsd, 0);
  const urgentTickets = state.tickets.filter((t) => t.status !== "Resolved FCR" && (t.priority === "P1" || t.priority === "P2" || t.status === "Escalated"));

  const lines = [
    `WEEKLY IT & OPERATIONS OPERATING PACK`,
    `${els.packWeek.value || "Weekly Report"} | Prepared by ${els.packAuthor.value || "Operations"} | Currency: ${cur.code}`,
    ``,
    `1. SERVICE DESK & SLA SNAPSHOT`,
    `- First-Contact Resolution (FCR): ${m.fcrRate}%`,
    `- SLA Compliance Across Queue: ${m.slaCompliance}% (${m.openCount} active / ${m.resolvedCount} closed)`,
    `- Mean Time to Resolve (MTTR): ${m.mttr} hours`,
    ``,
    `2. HIGH-PRIORITY & ESCALATED TICKETS (${urgentTickets.length})`
  ];

  if (urgentTickets.length === 0) {
    lines.push(`- Zero open P1, P2, or Escalated incidents.`);
  } else {
    for (const t of urgentTickets) {
      lines.push(`- [${t.id}] (${t.priority} | ${t.status}) ${t.summary} [Owner: ${t.owner}, Elapsed: ${t.elapsedHours.toFixed(1)}h/${t.targetHours}h]`);
    }
  }

  lines.push(
    ``,
    `3. WORKFLOW AUTOMATION PIPELINE`,
    `- Total Capacity Reclaimed if Built: ${totalHoursMonth.toFixed(1)} hours/month (${formatMoney(totalAnnualUsd)} annual labor value)`
  );

  for (const { wf, m: wm } of enriched.slice(0, 3)) {
    lines.push(`- ${wf.name} [${wm.quadrant}]: saves ${wm.hoursSavedMonth.toFixed(1)} hrs/mo (${wm.paybackWeeks.toFixed(1)} wk payback)`);
  }

  lines.push(
    ``,
    `4. KEY WINS`,
    els.packWins.value.trim() || "None entered.",
    ``,
    `5. BLOCKERS & RISKS`,
    els.packBlockers.value.trim() || "None entered.",
    ``,
    `6. DECISIONS NEEDED`,
    els.packDecisions.value.trim() || "None requested."
  );

  return lines.join("\n");
}

function renderWeeklyPack() {
  els.packPreview.textContent = buildWeeklyPackMarkdown();
}

function renderAll() {
  renderSlaCalculatorPreview();
  renderSlaBoard();
  renderAutomationSection();
  renderWeeklyPack();
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function csvCell(v) {
  return `"${String(v ?? "").replaceAll('"', '""')}"`;
}

function bindEvents() {
  for (const [key, tabEl] of Object.entries(els.tabs)) {
    tabEl.addEventListener("click", () => switchTab(key));
  }

  els.btnOpenGuide.addEventListener("click", () => switchTab("guide"));
  els.guideGoSla.addEventListener("click", () => switchTab("sla"));
  els.guideGoAutomation.addEventListener("click", () => switchTab("automation"));
  els.guideGoPack.addEventListener("click", () => switchTab("pack"));

  // SLA calculator & board
  els.calcImpact.addEventListener("change", renderSlaCalculatorPreview);
  els.calcUrgency.addEventListener("change", renderSlaCalculatorPreview);

  els.slaCalcForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const summary = els.calcSummary.value.trim();
    if (!summary) {
      showToast("Enter a short ticket summary before adding.");
      els.calcSummary.focus();
      return;
    }
    const rule = computeSlaRule(els.calcImpact.value, els.calcUrgency.value);
    const maxNum = state.tickets.reduce((max, t) => {
      const n = parseInt(String(t.id).replace(/\D+/g, ""), 10) || 400;
      return Math.max(max, n);
    }, 410);
    const newTicket = {
      id: `INC-${maxNum + 1}`,
      summary,
      category: els.calcCategory.value,
      impact: els.calcImpact.value,
      urgency: els.calcUrgency.value,
      priority: rule.priority,
      owner: els.calcOwner.value.trim() || "Ifeoluwa A.",
      status: "New",
      elapsedHours: 0.2,
      targetHours: rule.resolutionHours,
      fcr: false
    };
    state.tickets.unshift(newTicket);
    els.calcSummary.value = "";
    persistState();
    renderAll();
    showToast(`Logged ${newTicket.id} as ${rule.label} (${rule.resolutionHours}h SLA)`);
  });

  els.slaSearch.addEventListener("input", renderSlaBoard);
  els.slaPriorityFilter.addEventListener("change", renderSlaBoard);
  els.slaCategoryFilter.addEventListener("change", renderSlaBoard);

  els.slaBoardGroups.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    const idx = state.tickets.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const ticket = state.tickets[idx];

    if (action === "cycle-status") {
      const nextIdx = (STATUS_FLOW.indexOf(ticket.status) + 1) % STATUS_FLOW.length;
      const nextStatus = STATUS_FLOW[nextIdx];
      ticket.status = nextStatus;
      if (nextStatus === "Resolved FCR") {
        ticket.fcr = true;
      } else if (nextStatus === "Escalated") {
        ticket.fcr = false;
      }
      persistState();
      renderAll();
      showToast(`${ticket.id} moved to ${nextStatus}`);
    } else if (action === "toggle-fcr") {
      ticket.fcr = !ticket.fcr;
      persistState();
      renderAll();
      showToast(`${ticket.id} First-Contact Resolution set to ${ticket.fcr ? "Yes" : "No"}`);
    } else if (action === "delete-ticket") {
      state.tickets.splice(idx, 1);
      persistState();
      renderAll();
      showToast(`Removed ${ticket.id} from board`);
    }
  });

  els.btnExportSlaCsv.addEventListener("click", () => {
    const header = ["Ticket ID", "Summary", "Category", "Impact", "Urgency", "Priority", "Owner", "Status", "Elapsed Hours", "Target Hours", "FCR"];
    const rows = state.tickets.map((t) => [
      csvCell(t.id),
      csvCell(t.summary),
      csvCell(t.category),
      csvCell(t.impact),
      csvCell(t.urgency),
      csvCell(t.priority),
      csvCell(t.owner),
      csvCell(t.status),
      t.elapsedHours,
      t.targetHours,
      t.fcr ? "Yes" : "No"
    ].join(","));
    downloadFile("itsm-incident-queue.csv", [header.join(","), ...rows].join("\n"), "text/csv;charset=utf-8");
    showToast("Exported itsm-incident-queue.csv");
  });

  els.btnResetSla.addEventListener("click", () => {
    const tab = state.activeTab;
    const cur = state.roiCurrency;
    state = cloneDefaults();
    state.activeTab = tab;
    state.roiCurrency = cur;
    loadWorkflowIntoForm(state.workflows[0]);
    persistState();
    renderAll();
    showToast("Restored sample ITSM tickets and workflows");
  });

  // Automation ROI events
  els.roiCurrency.addEventListener("change", () => {
    state.roiCurrency = els.roiCurrency.value;
    const currentWf = state.workflows.find((w) => w.id === els.wfEditId.value);
    if (currentWf) {
      loadWorkflowIntoForm(currentWf);
    }
    persistState();
    renderAll();
    showToast(`Switched ROI display currency to ${state.roiCurrency}`);
  });

  [els.wfRuns, els.wfMinutes, els.wfPeople, els.wfHourlyCost, els.wfCoverage, els.wfBuildHours, els.wfEffort].forEach((input) => {
    input.addEventListener("input", updateWorkflowFormPreview);
  });

  els.btnNewWf.addEventListener("click", () => {
    els.wfEditId.value = "";
    els.wfFormTitle.textContent = "Add New Workflow Candidate";
    els.wfName.value = "";
    els.wfDept.value = "Operations";
    els.wfRuns.value = "8";
    els.wfMinutes.value = "45";
    els.wfPeople.value = "1";
    els.wfHourlyCost.value = String(Math.round(22 * getCurrency().rateFromUsd));
    els.wfCoverage.value = "80";
    els.wfBuildHours.value = "12";
    els.wfEffort.value = "2";
    state.selectedWorkflowId = null;
    updateWorkflowFormPreview();
    renderAutomationSection();
    els.wfName.focus();
  });

  els.workflowForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = els.wfName.value.trim();
    if (!name) {
      showToast("Enter a process name before saving.");
      els.wfName.focus();
      return;
    }
    const rate = getCurrency().rateFromUsd;
    const payload = {
      name,
      department: els.wfDept.value.trim() || "Operations",
      runsPerMonth: Math.max(1, parseFloat(els.wfRuns.value) || 1),
      minutesPerRun: Math.max(1, parseFloat(els.wfMinutes.value) || 1),
      peopleCount: Math.max(1, parseFloat(els.wfPeople.value) || 1),
      hourlyCostUsd: Math.max(1, (parseFloat(els.wfHourlyCost.value) || 20) / rate),
      coveragePct: Math.min(100, Math.max(10, parseFloat(els.wfCoverage.value) || 75)),
      buildHours: Math.max(1, parseFloat(els.wfBuildHours.value) || 8),
      effortScore: Math.min(5, Math.max(1, parseFloat(els.wfEffort.value) || 2.5))
    };

    const editId = els.wfEditId.value;
    if (editId) {
      const target = state.workflows.find((w) => w.id === editId);
      if (target) Object.assign(target, payload);
      state.selectedWorkflowId = editId;
      showToast(`Updated workflow: ${name}`);
    } else {
      const newId = `wf-${Date.now()}`;
      state.workflows.push({ id: newId, ...payload });
      els.wfEditId.value = newId;
      state.selectedWorkflowId = newId;
      showToast(`Added workflow: ${name}`);
    }
    persistState();
    renderAll();
  });

  const selectWorkflowById = (id) => {
    const wf = state.workflows.find((w) => w.id === id);
    if (!wf) return;
    loadWorkflowIntoForm(wf);
    renderAutomationSection();
    showToast(`Selected: ${wf.name}`);
  };

  els.roiMatrixSvg.addEventListener("click", (e) => {
    const node = e.target.closest("[data-wf-id]");
    if (node) selectWorkflowById(node.getAttribute("data-wf-id"));
  });

  els.roiMatrixSvg.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const node = e.target.closest("[data-wf-id]");
      if (node) {
        e.preventDefault();
        selectWorkflowById(node.getAttribute("data-wf-id"));
      }
    }
  });

  els.workflowTableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if (action === "edit-wf") {
      selectWorkflowById(id);
    } else if (action === "delete-wf") {
      const idx = state.workflows.findIndex((w) => w.id === id);
      if (idx !== -1) {
        const removed = state.workflows.splice(idx, 1)[0];
        if (els.wfEditId.value === id) {
          els.wfEditId.value = "";
        }
        persistState();
        renderAll();
        showToast(`Removed ${removed.name}`);
      }
    }
  });

  els.btnExportRoiCsv.addEventListener("click", () => {
    const cur = getCurrency();
    const header = ["Workflow", "Department", "Runs/Mo", "Minutes/Run", "Hours Saved/Mo", `Annual Savings (${cur.code})`, "Payback Weeks", "Quadrant"];
    const rows = state.workflows.map((wf) => {
      const m = computeWorkflowMetrics(wf);
      return [
        csvCell(wf.name),
        csvCell(wf.department),
        wf.runsPerMonth,
        wf.minutesPerRun,
        m.hoursSavedMonth.toFixed(1),
        Math.round(m.annualSavingsUsd * cur.rateFromUsd),
        m.paybackWeeks.toFixed(1),
        csvCell(m.quadrant)
      ].join(",");
    });
    downloadFile("workflow-automation-roi.csv", [header.join(","), ...rows].join("\n"), "text/csv;charset=utf-8");
    showToast("Exported workflow-automation-roi.csv");
  });

  // Pack actions
  [els.packWeek, els.packAuthor, els.packWins, els.packBlockers, els.packDecisions].forEach((input) => {
    input.addEventListener("input", renderWeeklyPack);
  });

  els.btnCopyPack.addEventListener("click", async () => {
    const text = buildWeeklyPackMarkdown();
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied Weekly Operating Pack to clipboard");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Copied Weekly Operating Pack to clipboard");
    }
  });

  els.btnDownloadPack.addEventListener("click", () => {
    downloadFile("weekly-operating-pack.md", buildWeeklyPackMarkdown(), "text/markdown;charset=utf-8");
    showToast("Downloaded weekly-operating-pack.md");
  });

  els.btnPrintPack.addEventListener("click", () => {
    window.print();
  });

  window.addEventListener("hashchange", () => {
    const hashTab = window.location.hash.replace(/^#/, "");
    if (hashTab && els.tabs[hashTab]) {
      switchTab(hashTab);
    }
  });
}

// Boot
bindEvents();
if (state.workflows.length > 0) {
  const initialWf = state.workflows.find((w) => w.id === state.selectedWorkflowId) || state.workflows[0];
  loadWorkflowIntoForm(initialWf);
}
renderAll();

const initialHashTab = window.location.hash.replace(/^#/, "");
if (initialHashTab && els.tabs[initialHashTab]) {
  switchTab(initialHashTab);
} else {
  switchTab(state.activeTab || "sla");
}
