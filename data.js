export const SLA_MATRIX = {
  "Company-Wide": {
    High: { priority: "P1", label: "P1 Critical", responseMins: 15, resolutionHours: 4, escalation: "Immediate IT Lead + Vendor escalation if unresolved in 60 min." },
    Medium: { priority: "P2", label: "P2 High", responseMins: 30, resolutionHours: 8, escalation: "Escalate to Systems Specialist at 50% SLA elapsed." },
    Low: { priority: "P3", label: "P3 Medium", responseMins: 120, resolutionHours: 24, escalation: "Queue review during daily afternoon standup." }
  },
  Department: {
    High: { priority: "P2", label: "P2 High", responseMins: 30, resolutionHours: 8, escalation: "Notify Department Champion + Tier 2 owner within 30 min." },
    Medium: { priority: "P3", label: "P3 Medium", responseMins: 120, resolutionHours: 24, escalation: "Standard SLA monitoring; escalate at 75% target." },
    Low: { priority: "P4", label: "P4 Low", responseMins: 240, resolutionHours: 48, escalation: "Batch handle in scheduled maintenance window." }
  },
  Individual: {
    High: { priority: "P3", label: "P3 Medium", responseMins: 120, resolutionHours: 24, escalation: "Assign in Tier 1/2 Freshdesk triage rotation." },
    Medium: { priority: "P3", label: "P3 Medium", responseMins: 120, resolutionHours: 24, escalation: "Resolve via remote session or KB self-service runbook." },
    Low: { priority: "P4", label: "P4 Low", responseMins: 240, resolutionHours: 72, escalation: "Standard fulfillment queue within 3 business days." }
  }
};

export const STATUS_FLOW = ["New", "Working on it", "Escalated", "Resolved FCR"];

export const ROI_CURRENCIES = {
  USD: { code: "USD", symbol: "$", rateFromUsd: 1, locale: "en-US" },
  NGN: { code: "NGN", symbol: "₦", rateFromUsd: 1550, locale: "en-NG" },
  GBP: { code: "GBP", symbol: "£", rateFromUsd: 0.79, locale: "en-GB" },
  EUR: { code: "EUR", symbol: "€", rateFromUsd: 0.92, locale: "de-DE" }
};

export const INITIAL_TICKETS = [
  {
    id: "INC-401",
    summary: "FIRS TaxPro e-filing gateway timeout before monthly VAT batch submission",
    category: "Finance & ERP",
    impact: "Company-Wide",
    urgency: "High",
    priority: "P1",
    owner: "Ifeoluwa A.",
    status: "Working on it",
    elapsedHours: 2.1,
    targetHours: 4,
    fcr: false
  },
  {
    id: "INC-402",
    summary: "Main HQ fiber failover VLAN flapping on Floor 2 switch port",
    category: "Network",
    impact: "Department",
    urgency: "High",
    priority: "P2",
    owner: "Ifeoluwa A.",
    status: "Escalated",
    elapsedHours: 8.6,
    targetHours: 8,
    fcr: false
  },
  {
    id: "INC-403",
    summary: "Audit partner CaseWare cloud sync lock after Windows 24H2 patch",
    category: "Finance & ERP",
    impact: "Department",
    urgency: "High",
    priority: "P2",
    owner: "Chidi N.",
    status: "Working on it",
    elapsedHours: 3.4,
    targetHours: 8,
    fcr: false
  },
  {
    id: "INC-404",
    summary: "New hire M365 + Freshdesk + Shared Drive provisioning (Operations analyst)",
    category: "Access & Onboarding",
    impact: "Individual",
    urgency: "Medium",
    priority: "P3",
    owner: "Ifeoluwa A.",
    status: "New",
    elapsedHours: 1.5,
    targetHours: 24,
    fcr: false
  },
  {
    id: "INC-405",
    summary: "MFA token reset and conditional access unblock for remote partner call",
    category: "M365 & Identity",
    impact: "Individual",
    urgency: "High",
    priority: "P3",
    owner: "Ifeoluwa A.",
    status: "Resolved FCR",
    elapsedHours: 0.4,
    targetHours: 24,
    fcr: true
  },
  {
    id: "INC-406",
    summary: "SharePoint Weekly Operating Pack workbook formula refresh error",
    category: "M365 & Identity",
    impact: "Department",
    urgency: "Medium",
    priority: "P3",
    owner: "Ifeoluwa A.",
    status: "Resolved FCR",
    elapsedHours: 1.2,
    targetHours: 24,
    fcr: true
  },
  {
    id: "INC-407",
    summary: "USB-C docking station display drop on Lenovo ThinkPad T14",
    category: "Hardware",
    impact: "Individual",
    urgency: "Medium",
    priority: "P3",
    owner: "Tobi O.",
    status: "Resolved FCR",
    elapsedHours: 0.9,
    targetHours: 24,
    fcr: true
  },
  {
    id: "INC-408",
    summary: "Shared mailbox delegation for Advisory tender inbox",
    category: "M365 & Identity",
    impact: "Department",
    urgency: "Low",
    priority: "P4",
    owner: "Chidi N.",
    status: "Resolved FCR",
    elapsedHours: 3.0,
    targetHours: 48,
    fcr: true
  },
  {
    id: "INC-409",
    summary: "VPN split-tunnel DNS lookup failure for remote audit associate",
    category: "Network",
    impact: "Individual",
    urgency: "High",
    priority: "P3",
    owner: "Ifeoluwa A.",
    status: "Resolved FCR",
    elapsedHours: 1.1,
    targetHours: 24,
    fcr: true
  },
  {
    id: "INC-410",
    summary: "Printer spooler hang on Finance cheque voucher tray",
    category: "Hardware",
    impact: "Department",
    urgency: "Medium",
    priority: "P3",
    owner: "Tobi O.",
    status: "Resolved FCR",
    elapsedHours: 1.8,
    targetHours: 24,
    fcr: true
  }
];

export const INITIAL_WORKFLOWS = [
  {
    id: "wf-1",
    name: "SharePoint Weekly Operating Pack Rollup",
    department: "Operations & Leadership",
    runsPerMonth: 4,
    minutesPerRun: 110,
    peopleCount: 1,
    hourlyCostUsd: 24,
    coveragePct: 85,
    buildHours: 12,
    effortScore: 1.5
  },
  {
    id: "wf-2",
    name: "New Hire M365, Freshdesk & Onboarding Provisioning",
    department: "IT Operations",
    runsPerMonth: 6,
    minutesPerRun: 75,
    peopleCount: 1,
    hourlyCostUsd: 22,
    coveragePct: 80,
    buildHours: 10,
    effortScore: 2
  },
  {
    id: "wf-3",
    name: "Monthly SaaS License Reclamation & Seat Audit",
    department: "IT & Finance",
    runsPerMonth: 2,
    minutesPerRun: 140,
    peopleCount: 2,
    hourlyCostUsd: 25,
    coveragePct: 75,
    buildHours: 14,
    effortScore: 2.5
  },
  {
    id: "wf-4",
    name: "Client Deliverable QA & Turnaround Tracker Alerts",
    department: "Operations",
    runsPerMonth: 22,
    minutesPerRun: 25,
    peopleCount: 2,
    hourlyCostUsd: 20,
    coveragePct: 70,
    buildHours: 18,
    effortScore: 3
  },
  {
    id: "wf-5",
    name: "Vendor Invoice Intake to TaxPro Reconciliation",
    department: "Finance",
    runsPerMonth: 18,
    minutesPerRun: 45,
    peopleCount: 1,
    hourlyCostUsd: 26,
    coveragePct: 65,
    buildHours: 36,
    effortScore: 4
  },
  {
    id: "wf-6",
    name: "Quarterly Device Warranty & Stockroom Reconciliation",
    department: "IT Operations",
    runsPerMonth: 1,
    minutesPerRun: 90,
    peopleCount: 1,
    hourlyCostUsd: 20,
    coveragePct: 60,
    buildHours: 24,
    effortScore: 3.5
  }
];
