import { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell, Legend
} from "recharts";

// ─── Design tokens ────────────────────────────────────────────────────────────
const T = {
  navy:    "#0F2044",
  teal:    "#0D7377",
  tealLt:  "#14A085",
  slate:   "#2C3E50",
  gold:    "#E8A838",
  goldLt:  "#F5C842",
  cream:   "#F8F5EE",
  white:   "#FFFFFF",
  gray50:  "#F7F8FA",
  gray100: "#EEF0F4",
  gray200: "#D8DCE6",
  gray400: "#9BA3B4",
  gray600: "#5C6478",
  green:   "#1A8A4A",
  greenLt: "#D1FAE5",
  red:     "#C0392B",
  redLt:   "#FEE2E2",
  amber:   "#D97706",
  amberLt: "#FEF3C7",
  blue:    "#1D4ED8",
  blueLt:  "#DBEAFE",
  purple:  "#6D28D9",
  purpleLt:"#EDE9FE",
};

// Leave type color palette
const LEAVE_COLORS = {
  "FMLA/CFRA":            { bg: T.navy,   lt: "#E8EDF5", label: "FMLA/CFRA" },
  "SDI":                  { bg: T.teal,   lt: "#D9F0F1", label: "SDI" },
  "PFL":                  { bg: T.tealLt, lt: "#D4F5ED", label: "PFL" },
  "PDL":                  { bg: T.purple, lt: T.purpleLt, label: "PDL" },
  "Company Benefit":      { bg: T.gold,   lt: "#FEF8E7", label: "Company" },
  "Baby Bonding":         { bg: "#E91E8C", lt: "#FCE4F3", label: "Bonding" },
  "SDI Waiting":          { bg: T.gray400, lt: T.gray100, label: "SDI Wait" },
  "Personal (Unpaid)":    { bg: T.gray600, lt: T.gray100, label: "Unpaid" },
};

// ─── Sample Data ──────────────────────────────────────────────────────────────
const EMPLOYEES = [
  {
    id: "EMP001", name: "Jane Smith", dept: "Engineering", role: "Sr. Engineer",
    avatar: "JS", salary: 130000, city: "San Francisco", employerSize: 250,
    leaveType: "Pregnancy Disability Leave (PDL)",
    leaveStart: new Date("2026-05-01"), leaveEnd: new Date("2026-10-15"),
    dueDate: new Date("2026-07-15"), status: "Active",
    phases: [
      { type: "PDL",           start: new Date("2026-05-01"), end: new Date("2026-07-28"), label: "PDL (disability)" },
      { type: "SDI",           start: new Date("2026-05-01"), end: new Date("2026-07-28"), label: "SDI pays 70-90%" },
      { type: "SDI Waiting",   start: new Date("2026-05-01"), end: new Date("2026-05-07"), label: "SDI 7-day wait" },
      { type: "Company Benefit", start: new Date("2026-05-01"), end: new Date("2026-07-28"), label: "Company top-up" },
      { type: "FMLA/CFRA",    start: new Date("2026-07-29"), end: new Date("2026-10-15"), label: "CFRA bonding" },
      { type: "PFL",           start: new Date("2026-07-29"), end: new Date("2026-09-22"), label: "PFL bonding (8wks)" },
      { type: "Company Benefit", start: new Date("2026-07-29"), end: new Date("2026-09-22"), label: "Company top-up" },
    ],
    companyPolicy: { pct: 0.30, maxWeeks: 17, coversSdiWait: true },
    stateBenefit: { type: "SDI then PFL", pct: 0.80, weeklyMax: 1765 },
  },
  {
    id: "EMP002", name: "Mark Johnson", dept: "Finance", role: "Controller",
    avatar: "MJ", salary: 145000, city: "Oakland", employerSize: 250,
    leaveType: "Care for Family (PFL)",
    leaveStart: new Date("2026-04-15"), leaveEnd: new Date("2026-06-09"),
    dueDate: null, status: "Active",
    phases: [
      { type: "FMLA/CFRA",    start: new Date("2026-04-15"), end: new Date("2026-06-09"), label: "CFRA job-protected" },
      { type: "PFL",           start: new Date("2026-04-15"), end: new Date("2026-06-09"), label: "PFL (8 wks max)" },
      { type: "Company Benefit", start: new Date("2026-04-15"), end: new Date("2026-06-09"), label: "Company top-up" },
    ],
    companyPolicy: { pct: 0.30, maxWeeks: 6, coversSdiWait: false },
    stateBenefit: { type: "PFL", pct: 0.75, weeklyMax: 1765 },
  },
  {
    id: "EMP003", name: "Sarah Lee", dept: "HR", role: "HR Business Partner",
    avatar: "SL", salary: 95000, city: "San Jose", employerSize: 250,
    leaveType: "Own Disability (SDI)",
    leaveStart: new Date("2026-03-20"), leaveEnd: new Date("2026-05-31"),
    dueDate: null, status: "Returned",
    phases: [
      { type: "FMLA/CFRA",    start: new Date("2026-03-20"), end: new Date("2026-05-31"), label: "CFRA/FMLA" },
      { type: "SDI",           start: new Date("2026-03-27"), end: new Date("2026-05-31"), label: "SDI (after wait)" },
      { type: "SDI Waiting",   start: new Date("2026-03-20"), end: new Date("2026-03-26"), label: "SDI 7-day wait" },
      { type: "Company Benefit", start: new Date("2026-03-20"), end: new Date("2026-05-31"), label: "Company top-up" },
    ],
    companyPolicy: { pct: 0.30, maxWeeks: 12, coversSdiWait: true },
    stateBenefit: { type: "SDI", pct: 0.85, weeklyMax: 1765 },
  },
  {
    id: "EMP004", name: "Chris Park", dept: "Sales", role: "Account Executive",
    avatar: "CP", salary: 88000, city: "San Francisco", employerSize: 250,
    leaveType: "Baby Bonding",
    leaveStart: new Date("2026-06-01"), leaveEnd: new Date("2026-07-26"),
    dueDate: null, status: "Approved",
    phases: [
      { type: "FMLA/CFRA",    start: new Date("2026-06-01"), end: new Date("2026-07-26"), label: "CFRA bonding" },
      { type: "Baby Bonding",  start: new Date("2026-06-01"), end: new Date("2026-07-26"), label: "Baby bonding" },
      { type: "PFL",           start: new Date("2026-06-01"), end: new Date("2026-07-26"), label: "PFL (8 wks)" },
      { type: "Company Benefit", start: new Date("2026-06-01"), end: new Date("2026-07-26"), label: "Company top-up" },
    ],
    companyPolicy: { pct: 0.30, maxWeeks: 8, coversSdiWait: false },
    stateBenefit: { type: "PFL + SF PPLO", pct: 0.80, weeklyMax: 2522 },
  },
  {
    id: "EMP005", name: "Diana Patel", dept: "Legal", role: "Senior Counsel",
    avatar: "DP", salary: 175000, city: "San Francisco", employerSize: 250,
    leaveType: "FMLA/CFRA Medical",
    leaveStart: new Date("2026-02-10"), leaveEnd: new Date("2026-05-04"),
    dueDate: null, status: "Returned",
    phases: [
      { type: "FMLA/CFRA",    start: new Date("2026-02-10"), end: new Date("2026-05-04"), label: "FMLA/CFRA (12 wks)" },
      { type: "SDI",           start: new Date("2026-02-17"), end: new Date("2026-05-04"), label: "SDI benefits" },
      { type: "SDI Waiting",   start: new Date("2026-02-10"), end: new Date("2026-02-16"), label: "SDI 7-day wait" },
      { type: "Company Benefit", start: new Date("2026-02-10"), end: new Date("2026-05-04"), label: "Company top-up" },
    ],
    companyPolicy: { pct: 0.30, maxWeeks: 12, coversSdiWait: true },
    stateBenefit: { type: "SDI", pct: 0.70, weeklyMax: 1765 },
  },
];

// ─── Pay period generator ─────────────────────────────────────────────────────
function generatePayPeriods(emp) {
  const periods = [];
  const weeklyBase = emp.salary / 52;
  const { pct: compPct, maxWeeks, coversSdiWait } = emp.companyPolicy;
  const { pct: statePct, weeklyMax } = emp.stateBenefit;
  let date = new Date(emp.leaveStart);
  let weekNum = 0;
  const leaveWeeks = Math.ceil((emp.leaveEnd - emp.leaveStart) / (7 * 24 * 3600 * 1000));

  while (date <= emp.leaveEnd && weekNum < leaveWeeks) {
    const periodEnd = new Date(Math.min(
      new Date(date.getTime() + 13 * 24 * 3600 * 1000),
      emp.leaveEnd
    ));
    const biWeeklyBase = weeklyBase * 2;

    // SDI waiting week
    const inWaitWeek = weekNum === 0 && emp.leaveType !== "Care for Family (PFL)" && emp.leaveType !== "Baby Bonding";
    const stateWeek1 = inWaitWeek ? 0 : Math.min(weeklyBase * statePct, weeklyMax);
    const stateWeek2 = Math.min(weeklyBase * statePct, weeklyMax);
    const stateBiWeekly = weekNum === 0 && inWaitWeek ? stateWeek2 : (stateWeek1 + stateWeek2);

    // Company benefit (coordination — fill gap to 100%)
    const gapPerWeek = Math.max(weeklyBase - Math.min(weeklyBase * statePct, weeklyMax), 0);
    const compWeekly = weekNum < maxWeeks ? Math.min(weeklyBase * compPct, gapPerWeek) : 0;
    const compBiWeekly = weekNum === 0 && inWaitWeek && coversSdiWait
      ? weeklyBase + compWeekly  // full pay for wait week + normal second week
      : compWeekly * 2;

    // SDI wait week company covers full pay
    const waitWeekPay = inWaitWeek && coversSdiWait ? weeklyBase : 0;

    const totalRaw = stateBiWeekly + compBiWeekly;
    const totalCapped = Math.min(totalRaw, biWeeklyBase);
    const replacementPct = totalCapped / biWeeklyBase;

    periods.push({
      label: `PP ${Math.floor(weekNum / 2) + 1}`,
      periodStart: new Date(date),
      periodEnd,
      weekNum,
      base: Math.round(biWeeklyBase),
      state: Math.round(stateBiWeekly),
      company: Math.round(compBiWeekly),
      waitCover: Math.round(waitWeekPay),
      total: Math.round(totalCapped),
      replacementPct: Math.round(replacementPct * 100),
      isWaitPeriod: inWaitWeek,
      phaseLabel: getPhaseLabel(emp, date),
    });

    date = new Date(periodEnd.getTime() + 24 * 3600 * 1000);
    weekNum += 2;
  }
  return periods;
}

function getPhaseLabel(emp, date) {
  const active = emp.phases.find(p => date >= p.start && date <= p.end);
  return active ? active.label : "Leave";
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt$ = v => "$" + Math.round(v).toLocaleString();
const fmtPct = v => v + "%";
const fmtDate = d => d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—";
const fmtDateFull = d => d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

function statusBadge(status) {
  const map = {
    "Active":   { bg: T.greenLt, color: T.green, dot: T.green },
    "Approved": { bg: T.blueLt,  color: T.blue,  dot: T.blue },
    "Returned": { bg: T.gray100, color: T.gray600, dot: T.gray400 },
    "Extended": { bg: T.amberLt, color: T.amber, dot: T.amber },
    "Pending":  { bg: T.purpleLt, color: T.purple, dot: T.purple },
  };
  return map[status] || map["Active"];
}

// ─── Leave Timeline Component ─────────────────────────────────────────────────
function LeaveTimeline({ employees, compact = false }) {
  // Determine date range across all employees
  const allDates = employees.flatMap(e => [e.leaveStart, e.leaveEnd]);
  const minDate = new Date(Math.min(...allDates));
  const maxDate = new Date(Math.max(...allDates));
  minDate.setDate(1);
  maxDate.setMonth(maxDate.getMonth() + 1, 1);
  const totalMs = maxDate - minDate;

  // Generate month markers
  const months = [];
  let m = new Date(minDate);
  while (m <= maxDate) {
    months.push(new Date(m));
    m.setMonth(m.getMonth() + 1);
  }

  const pct = date => Math.max(0, Math.min(100, ((date - minDate) / totalMs) * 100));

  const today = new Date();
  const todayPct = pct(today);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Month ruler */}
      <div style={{ position: "relative", height: 28, marginBottom: 4, paddingLeft: compact ? 100 : 150 }}>
        {months.map((m, i) => (
          <div key={i} style={{
            position: "absolute",
            left: `calc(${pct(m)}% )`,
            top: 0, height: "100%",
            display: "flex", alignItems: "center",
            transform: "translateX(-50%)",
          }}>
            <span style={{ fontSize: 10, color: T.gray400, fontWeight: 600, whiteSpace: "nowrap",
              letterSpacing: "0.05em", textTransform: "uppercase" }}>
              {m.toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
            </span>
          </div>
        ))}
        {/* Today line */}
        {todayPct > 0 && todayPct < 100 && (
          <div style={{
            position: "absolute", left: `${todayPct}%`, top: 0,
            width: 1.5, height: "100%", background: T.red,
            zIndex: 10,
          }} />
        )}
      </div>

      {/* Grid + rows */}
      <div style={{ position: "relative" }}>
        {/* Month grid lines */}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: compact ? 100 : 150, right: 0, pointerEvents: "none" }}>
          {months.map((m, i) => (
            <div key={i} style={{
              position: "absolute", left: `${pct(m)}%`, top: 0, bottom: 0,
              width: 1, background: T.gray200, opacity: 0.5,
            }} />
          ))}
          {/* Today line */}
          {todayPct > 0 && todayPct < 100 && (
            <div style={{
              position: "absolute", left: `${todayPct}%`, top: 0, bottom: 0,
              width: 2, background: T.red, opacity: 0.7, zIndex: 5,
            }}>
              <div style={{
                position: "absolute", top: -18, left: "50%", transform: "translateX(-50%)",
                background: T.red, color: "white", fontSize: 9, padding: "1px 4px",
                borderRadius: 3, whiteSpace: "nowrap", fontWeight: 600,
              }}>TODAY</div>
            </div>
          )}
        </div>

        {employees.map((emp, ei) => (
          <div key={emp.id} style={{
            display: "flex", alignItems: "center",
            marginBottom: compact ? 6 : 10,
            minHeight: compact ? 32 : 40,
          }}>
            {/* Name label */}
            <div style={{
              width: compact ? 96 : 146, flexShrink: 0,
              display: "flex", alignItems: "center", gap: 6, paddingRight: 8,
            }}>
              {!compact && (
                <div style={{
                  width: 26, height: 26, borderRadius: "50%",
                  background: T.navy, color: "white",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, fontWeight: 700, flexShrink: 0,
                }}>
                  {emp.avatar}
                </div>
              )}
              <div>
                <div style={{ fontSize: compact ? 10 : 11, fontWeight: 600, color: T.navy, lineHeight: 1.2 }}>
                  {compact ? emp.name.split(" ")[0] : emp.name}
                </div>
                {!compact && (
                  <div style={{ fontSize: 9, color: T.gray400 }}>{emp.dept}</div>
                )}
              </div>
            </div>

            {/* Bar area */}
            <div style={{ flex: 1, position: "relative", height: compact ? 24 : 32 }}>
              {/* Background track */}
              <div style={{
                position: "absolute", inset: 0,
                background: T.gray100, borderRadius: 4,
              }} />

              {/* Phase bars — group overlapping types into lanes */}
              {(() => {
                const lanes = ["FMLA/CFRA", "SDI", "PFL", "PDL", "Baby Bonding", "Company Benefit", "SDI Waiting", "Personal (Unpaid)"];
                const empPhases = emp.phases;
                // Unique types in this employee
                const types = [...new Set(empPhases.map(p => p.type))];
                const trackHeight = compact ? 24 : 32;
                const laneH = Math.floor(trackHeight / Math.max(types.length, 1));

                return types.map((type, ti) => {
                  const phasesOfType = empPhases.filter(p => p.type === type);
                  const col = LEAVE_COLORS[type] || { bg: T.gray400, lt: T.gray100 };
                  const top = ti * laneH;
                  const h = laneH - 2;

                  return phasesOfType.map((phase, pi) => {
                    const l = pct(phase.start);
                    const r = pct(phase.end);
                    const w = Math.max(r - l, 0.5);
                    return (
                      <div key={`${type}-${pi}`} title={`${phase.label}\n${fmtDate(phase.start)} – ${fmtDate(phase.end)}`}
                        style={{
                          position: "absolute",
                          left: `${l}%`, width: `${w}%`,
                          top, height: h,
                          background: col.bg,
                          borderRadius: 3,
                          display: "flex", alignItems: "center", overflow: "hidden",
                          cursor: "default",
                        }}>
                        {w > 8 && (
                          <span style={{
                            fontSize: 8, color: "white", fontWeight: 700,
                            paddingLeft: 4, whiteSpace: "nowrap", overflow: "hidden",
                            textOverflow: "ellipsis", letterSpacing: "0.02em",
                          }}>
                            {col.label}
                          </span>
                        )}
                      </div>
                    );
                  });
                });
              })()}

              {/* Due date marker for PDL */}
              {emp.dueDate && (() => {
                const dp = pct(emp.dueDate);
                return dp > 0 && dp < 100 ? (
                  <div title={`Due: ${fmtDate(emp.dueDate)}`} style={{
                    position: "absolute", left: `${dp}%`,
                    top: "50%", transform: "translate(-50%, -50%)",
                    width: 10, height: 10,
                    background: T.gold, border: `2px solid ${T.white}`,
                    borderRadius: "50%", zIndex: 20,
                    cursor: "default",
                  }} />
                ) : null;
              })()}

              {/* Return date marker */}
              {(() => {
                const rp = pct(emp.leaveEnd);
                return rp > 0 && rp < 100 ? (
                  <div title={`Return: ${fmtDate(emp.leaveEnd)}`} style={{
                    position: "absolute", left: `${rp}%`,
                    top: "50%", transform: "translate(-50%, -50%)",
                    width: 8, height: 8,
                    background: T.green, border: `2px solid ${T.white}`,
                    borderRadius: "50%", zIndex: 20,
                  }} />
                ) : null;
              })()}
            </div>

            {/* End date label */}
            <div style={{
              width: compact ? 52 : 66, flexShrink: 0, paddingLeft: 6,
              fontSize: 9, color: T.gray600, textAlign: "right",
            }}>
              {fmtDate(emp.leaveEnd)}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginTop: 10, paddingLeft: compact ? 100 : 150 }}>
        {Object.entries(LEAVE_COLORS).slice(0, 6).map(([type, col]) => (
          <div key={type} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 10, height: 10, background: col.bg, borderRadius: 2 }} />
            <span style={{ fontSize: 9, color: T.gray600, fontWeight: 500 }}>{col.label}</span>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 10, height: 10, background: T.gold, borderRadius: "50%", border: `1.5px solid ${T.white}`, outline: `1px solid ${T.gold}` }} />
          <span style={{ fontSize: 9, color: T.gray600, fontWeight: 500 }}>Due date</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 10, height: 10, background: T.green, borderRadius: "50%", border: `1.5px solid ${T.white}`, outline: `1px solid ${T.green}` }} />
          <span style={{ fontSize: 9, color: T.gray600, fontWeight: 500 }}>Return date</span>
        </div>
      </div>
    </div>
  );
}

// ─── Pay Period Dashboard ─────────────────────────────────────────────────────
function PayDashboard({ emp }) {
  const periods = useMemo(() => generatePayPeriods(emp), [emp]);
  const weeklyBase = emp.salary / 52;
  const biWeeklyBase = weeklyBase * 2;

  const totalState = periods.reduce((s, p) => s + p.state, 0);
  const totalCompany = periods.reduce((s, p) => s + p.company, 0);
  const totalPay = periods.reduce((s, p) => s + p.total, 0);
  const avgReplacement = Math.round(periods.reduce((s, p) => s + p.replacementPct, 0) / periods.length);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    return (
      <div style={{
        background: T.white, border: `1px solid ${T.gray200}`,
        borderRadius: 8, padding: "10px 14px", boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
        fontSize: 11, fontFamily: "'DM Sans', sans-serif",
      }}>
        <div style={{ fontWeight: 700, color: T.navy, marginBottom: 6 }}>{label} · {d?.phaseLabel}</div>
        <div style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "3px 12px" }}>
          <span style={{ color: T.gray600 }}>Base (2-wk):</span>
          <span style={{ fontWeight: 600, color: T.gray600 }}>{fmt$(d?.base)}</span>
          <span style={{ color: T.teal }}>State benefit:</span>
          <span style={{ fontWeight: 600, color: T.teal }}>{fmt$(d?.state)}</span>
          <span style={{ color: T.gold }}>Company top-up:</span>
          <span style={{ fontWeight: 600, color: T.gold }}>{fmt$(d?.company)}</span>
          <span style={{ color: T.navy, fontWeight: 700 }}>Total pay:</span>
          <span style={{ fontWeight: 700, color: T.navy }}>{fmt$(d?.total)}</span>
          <span style={{ color: T.gray400 }}>Replacement:</span>
          <span style={{ fontWeight: 600, color: d?.replacementPct >= 95 ? T.green : d?.replacementPct >= 70 ? T.amber : T.red }}>
            {d?.replacementPct}%
          </span>
        </div>
        {d?.isWaitPeriod && (
          <div style={{ marginTop: 6, fontSize: 10, color: T.amber, fontWeight: 600 }}>
            ⚠ SDI 7-day waiting period in this cycle
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Total State Benefits", value: fmt$(totalState), sub: emp.stateBenefit.type, color: T.teal },
          { label: "Total Company Top-Up", value: fmt$(totalCompany), sub: `${Math.round(emp.companyPolicy.pct * 100)}% policy`, color: T.gold },
          { label: "Total Leave Pay", value: fmt$(totalPay), sub: "State + Company", color: T.navy },
          { label: "Avg Wage Replacement", value: fmtPct(avgReplacement), sub: "across all periods", color: avgReplacement >= 90 ? T.green : avgReplacement >= 70 ? T.amber : T.red },
        ].map((kpi, i) => (
          <div key={i} style={{
            background: T.white, border: `1px solid ${T.gray200}`,
            borderRadius: 10, padding: "12px 14px",
          }}>
            <div style={{ fontSize: 9, color: T.gray400, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
              {kpi.label}
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: kpi.color, lineHeight: 1.1 }}>{kpi.value}</div>
            <div style={{ fontSize: 10, color: T.gray400, marginTop: 2 }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div style={{
        background: T.white, border: `1px solid ${T.gray200}`,
        borderRadius: 10, padding: "16px 16px 8px",
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: T.navy, marginBottom: 12 }}>
          Pay Period Breakdown — Bi-Weekly
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={periods} barSize={periods.length > 8 ? 18 : 28} barGap={2}>
            <CartesianGrid vertical={false} stroke={T.gray100} />
            <XAxis dataKey="label" tick={{ fontSize: 9, fill: T.gray400, fontFamily: "'DM Sans', sans-serif" }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={v => "$" + (v/1000).toFixed(0) + "k"} tick={{ fontSize: 9, fill: T.gray400, fontFamily: "'DM Sans', sans-serif" }} axisLine={false} tickLine={false} width={36} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: T.gray50 }} />
            <ReferenceLine y={biWeeklyBase} stroke={T.navy} strokeDasharray="4 3" strokeWidth={1.5}
              label={{ value: "100% base", position: "right", fontSize: 9, fill: T.navy }} />
            <Bar dataKey="state" stackId="a" fill={T.teal} name="State Benefit" radius={[0, 0, 0, 0]} />
            <Bar dataKey="company" stackId="a" fill={T.gold} name="Company Top-Up" radius={[3, 3, 0, 0]} />
            <Legend iconType="square" iconSize={8}
              formatter={v => <span style={{ fontSize: 9, color: T.gray600, fontFamily: "'DM Sans', sans-serif" }}>{v}</span>} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pay period table */}
      <div style={{ marginTop: 14, background: T.white, border: `1px solid ${T.gray200}`, borderRadius: 10, overflow: "hidden" }}>
        <div style={{ padding: "10px 14px", borderBottom: `1px solid ${T.gray100}`, fontSize: 11, fontWeight: 700, color: T.navy }}>
          Pay Period Detail
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
            <thead>
              <tr style={{ background: T.gray50 }}>
                {["Period", "Dates", "Phase", "Base Pay", "State Benefit", "Company Top-Up", "Total Pay", "Replace %"].map(h => (
                  <th key={h} style={{ padding: "7px 10px", textAlign: h === "Period" || h === "Dates" || h === "Phase" ? "left" : "right",
                    color: T.gray600, fontWeight: 600, fontSize: 9, textTransform: "uppercase",
                    letterSpacing: "0.05em", borderBottom: `1px solid ${T.gray200}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periods.map((p, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? T.white : T.gray50, borderBottom: `1px solid ${T.gray100}` }}>
                  <td style={{ padding: "6px 10px", fontWeight: 600, color: T.navy }}>{p.label}</td>
                  <td style={{ padding: "6px 10px", color: T.gray600, whiteSpace: "nowrap" }}>
                    {fmtDate(p.periodStart)} – {fmtDate(p.periodEnd)}
                  </td>
                  <td style={{ padding: "6px 10px", color: T.gray600 }}>
                    <span style={{ fontSize: 9, background: T.gray100, borderRadius: 3, padding: "1px 5px" }}>
                      {p.phaseLabel}
                    </span>
                    {p.isWaitPeriod && <span style={{ marginLeft: 4, fontSize: 9, color: T.amber }}>⚠ Wait</span>}
                  </td>
                  <td style={{ padding: "6px 10px", textAlign: "right", color: T.gray400 }}>{fmt$(p.base)}</td>
                  <td style={{ padding: "6px 10px", textAlign: "right", color: T.teal, fontWeight: 500 }}>{fmt$(p.state)}</td>
                  <td style={{ padding: "6px 10px", textAlign: "right", color: T.gold, fontWeight: 500 }}>{fmt$(p.company)}</td>
                  <td style={{ padding: "6px 10px", textAlign: "right", fontWeight: 700, color: T.navy }}>{fmt$(p.total)}</td>
                  <td style={{ padding: "6px 10px", textAlign: "right" }}>
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
                      background: p.replacementPct >= 95 ? T.greenLt : p.replacementPct >= 70 ? T.amberLt : T.redLt,
                      color: p.replacementPct >= 95 ? T.green : p.replacementPct >= 70 ? T.amber : T.red,
                    }}>
                      {p.replacementPct}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Employee Card ────────────────────────────────────────────────────────────
function EmployeeCard({ emp, onClick, selected }) {
  const badge = statusBadge(emp.status);
  const daysLeft = Math.max(0, Math.ceil((emp.leaveEnd - new Date()) / (24 * 3600 * 1000)));

  return (
    <div onClick={onClick} style={{
      background: T.white, border: `1.5px solid ${selected ? T.teal : T.gray200}`,
      borderRadius: 10, padding: "12px 14px", cursor: "pointer",
      transition: "all 0.15s",
      boxShadow: selected ? `0 0 0 3px ${T.teal}22` : "none",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: selected ? T.teal : T.navy, color: "white",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 700, flexShrink: 0,
        }}>{emp.avatar}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: T.navy }}>{emp.name}</div>
          <div style={{ fontSize: 10, color: T.gray400 }}>{emp.role} · {emp.dept}</div>
        </div>
        <span style={{
          fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 12,
          background: badge.bg, color: badge.color, flexShrink: 0,
        }}>{emp.status}</span>
      </div>
      <div style={{ fontSize: 10, color: T.gray600, marginBottom: 6 }}>{emp.leaveType}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: T.gray400 }}>
        <span>{fmtDate(emp.leaveStart)} → {fmtDate(emp.leaveEnd)}</span>
        {emp.status === "Active" && daysLeft > 0 && (
          <span style={{ color: T.teal, fontWeight: 600 }}>{daysLeft}d left</span>
        )}
      </div>
    </div>
  );
}

// ─── HR Dashboard ─────────────────────────────────────────────────────────────
function HRDashboard() {
  const [selectedEmp, setSelectedEmp] = useState(EMPLOYEES[0]);
  const [activeTab, setActiveTab] = useState("timeline");
  const [filter, setFilter] = useState("All");

  const active   = EMPLOYEES.filter(e => e.status === "Active").length;
  const approved = EMPLOYEES.filter(e => e.status === "Approved").length;
  const returned = EMPLOYEES.filter(e => e.status === "Returned").length;

  const filtered = filter === "All" ? EMPLOYEES : EMPLOYEES.filter(e => e.status === filter);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", background: T.cream }}>
      {/* Top nav */}
      <div style={{
        background: T.navy, color: T.white, padding: "0 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 52, position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 28, height: 28, background: T.teal, borderRadius: 6,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14,
          }}>🏢</div>
          <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em" }}>LOA Tracker</span>
          <span style={{ fontSize: 10, color: T.gray400, background: "#ffffff15", padding: "2px 8px", borderRadius: 12 }}>HR View</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["All", "Active", "Approved", "Returned"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "4px 12px", borderRadius: 16, border: "none", cursor: "pointer",
              fontSize: 10, fontWeight: 600,
              background: filter === f ? T.teal : "transparent",
              color: filter === f ? T.white : T.gray400,
              transition: "all 0.15s",
            }}>{f}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "20px 24px", maxWidth: 1280, margin: "0 auto" }}>
        {/* KPI bar */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
          {[
            { label: "Total on Leave", value: EMPLOYEES.length, icon: "👥" },
            { label: "Active", value: active, icon: "🟢" },
            { label: "Approved (upcoming)", value: approved, icon: "🔵" },
            { label: "Returned", value: returned, icon: "✅" },
          ].map((k, i) => (
            <div key={i} style={{
              background: T.white, border: `1px solid ${T.gray200}`,
              borderRadius: 10, padding: "14px 16px",
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <span style={{ fontSize: 20 }}>{k.icon}</span>
              <div>
                <div style={{ fontSize: 22, fontWeight: 700, color: T.navy }}>{k.value}</div>
                <div style={{ fontSize: 10, color: T.gray400 }}>{k.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Main layout */}
        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16, alignItems: "start" }}>
          {/* Employee list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {filtered.map(e => (
              <EmployeeCard key={e.id} emp={e}
                selected={selectedEmp?.id === e.id}
                onClick={() => setSelectedEmp(e)} />
            ))}
          </div>

          {/* Detail panel */}
          <div style={{ background: T.white, border: `1px solid ${T.gray200}`, borderRadius: 12, overflow: "hidden" }}>
            {/* Employee header */}
            <div style={{ padding: "16px 20px", borderBottom: `1px solid ${T.gray100}`, background: T.navy }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: "50%",
                  background: T.teal, color: "white",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 16, fontWeight: 700,
                }}>{selectedEmp?.avatar}</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: T.white }}>{selectedEmp?.name}</div>
                  <div style={{ fontSize: 11, color: T.gray400 }}>{selectedEmp?.role} · {selectedEmp?.dept} · {selectedEmp?.city}</div>
                </div>
                <div style={{ marginLeft: "auto", textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: T.gray400 }}>Annual Salary</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: T.goldLt }}>{fmt$(selectedEmp?.salary)}</div>
                </div>
              </div>

              {/* Leave meta */}
              <div style={{ display: "flex", gap: 16, marginTop: 12, flexWrap: "wrap" }}>
                {[
                  { label: "Leave Type", value: selectedEmp?.leaveType },
                  { label: "Start", value: fmtDateFull(selectedEmp?.leaveStart) },
                  { label: "Return", value: fmtDateFull(selectedEmp?.leaveEnd) },
                  selectedEmp?.dueDate ? { label: "Due Date ⚠️", value: fmtDateFull(selectedEmp?.dueDate) } : null,
                  { label: "State Benefit", value: selectedEmp?.stateBenefit?.type },
                ].filter(Boolean).map((item, i) => (
                  <div key={i}>
                    <div style={{ fontSize: 9, color: T.gray400, textTransform: "uppercase", letterSpacing: "0.05em" }}>{item.label}</div>
                    <div style={{ fontSize: 11, color: T.white, fontWeight: 500 }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div style={{ borderBottom: `1px solid ${T.gray100}`, padding: "0 20px", display: "flex", gap: 0 }}>
              {[
                { id: "timeline", label: "Leave Timeline" },
                { id: "pay", label: "Pay Dashboard" },
              ].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                  padding: "10px 16px", border: "none", background: "none", cursor: "pointer",
                  fontSize: 11, fontWeight: 600,
                  color: activeTab === tab.id ? T.teal : T.gray400,
                  borderBottom: `2px solid ${activeTab === tab.id ? T.teal : "transparent"}`,
                  marginBottom: -1, transition: "all 0.15s",
                }}>{tab.label}</button>
              ))}
            </div>

            <div style={{ padding: 20 }}>
              {activeTab === "timeline" ? (
                <div>
                  <div style={{ fontSize: 11, color: T.gray600, marginBottom: 14 }}>
                    Showing all leave phases for <strong>{selectedEmp?.name}</strong> — overlapping bars indicate concurrent state + company benefits
                  </div>
                  <LeaveTimeline employees={[selectedEmp]} compact={false} />
                  <div style={{ marginTop: 24 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: T.navy, marginBottom: 12 }}>All Employees Overview</div>
                    <LeaveTimeline employees={EMPLOYEES} compact={true} />
                  </div>
                </div>
              ) : (
                <PayDashboard emp={selectedEmp} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Employee Portal ──────────────────────────────────────────────────────────
function EmployeePortal({ emp, onBack }) {
  const [activeTab, setActiveTab] = useState("overview");
  const badge = statusBadge(emp.status);
  const weeklyBase = emp.salary / 52;
  const daysLeft = Math.max(0, Math.ceil((emp.leaveEnd - new Date()) / (24 * 3600 * 1000)));
  const daysTotal = Math.ceil((emp.leaveEnd - emp.leaveStart) / (24 * 3600 * 1000));
  const daysGone = Math.min(daysTotal, Math.max(0, Math.ceil((new Date() - emp.leaveStart) / (24 * 3600 * 1000))));
  const progress = Math.min(100, Math.round((daysGone / daysTotal) * 100));

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", background: T.cream }}>
      {/* Nav */}
      <div style={{
        background: T.navy, color: T.white, padding: "0 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 52, position: "sticky", top: 0, zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 28, height: 28, background: T.teal, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🏢</div>
          <span style={{ fontSize: 14, fontWeight: 700 }}>LOA Tracker</span>
          <span style={{ fontSize: 10, color: T.gray400, background: "#ffffff15", padding: "2px 8px", borderRadius: 12 }}>Employee Portal</span>
        </div>
        <button onClick={onBack} style={{
          padding: "5px 14px", borderRadius: 16, border: `1px solid ${T.gray400}`,
          background: "transparent", color: T.gray400, cursor: "pointer", fontSize: 10, fontWeight: 600,
        }}>← HR View</button>
      </div>

      <div style={{ padding: "20px 24px", maxWidth: 900, margin: "0 auto" }}>
        {/* Hero card */}
        <div style={{
          background: T.navy, borderRadius: 14, padding: "20px 24px",
          marginBottom: 16, color: T.white,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
            <div style={{
              width: 52, height: 52, borderRadius: "50%",
              background: T.teal, color: "white",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20, fontWeight: 700,
            }}>{emp.avatar}</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>Hi, {emp.name.split(" ")[0]} 👋</div>
              <div style={{ fontSize: 11, color: T.gray400 }}>{emp.role} · {emp.dept}</div>
            </div>
            <span style={{
              marginLeft: "auto", fontSize: 10, fontWeight: 700,
              padding: "4px 10px", borderRadius: 12,
              background: badge.bg, color: badge.color,
            }}>{emp.status}</span>
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 10, color: T.gray400 }}>
              <span>Leave started {fmtDateFull(emp.leaveStart)}</span>
              <span>Returns {fmtDateFull(emp.leaveEnd)}</span>
            </div>
            <div style={{ height: 8, background: "#ffffff20", borderRadius: 4, overflow: "hidden" }}>
              <div style={{
                height: "100%", width: `${progress}%`,
                background: `linear-gradient(90deg, ${T.teal}, ${T.tealLt})`,
                borderRadius: 4, transition: "width 0.5s ease",
              }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10 }}>
              <span style={{ color: T.gray400 }}>{daysGone} days elapsed</span>
              {daysLeft > 0 && <span style={{ color: T.goldLt, fontWeight: 600 }}>{daysLeft} days remaining</span>}
            </div>
          </div>

          {/* Quick stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {[
              { label: "Leave Type", value: emp.leaveType },
              { label: "State Benefit", value: emp.stateBenefit.type },
              { label: "Weekly Est. Pay", value: fmt$(Math.min(weeklyBase * emp.stateBenefit.pct, emp.stateBenefit.weeklyMax) + weeklyBase * emp.companyPolicy.pct) },
            ].map((item, i) => (
              <div key={i} style={{ background: "#ffffff10", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 9, color: T.gray400, textTransform: "uppercase", letterSpacing: "0.05em" }}>{item.label}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: T.white, marginTop: 2 }}>{item.value}</div>
              </div>
            ))}
          </div>
          {emp.dueDate && (
            <div style={{
              marginTop: 10, padding: "8px 12px", background: T.gold + "22",
              borderRadius: 8, borderLeft: `3px solid ${T.gold}`,
              fontSize: 11, color: T.goldLt, fontWeight: 500,
            }}>
              ⚠️ Tentative due date on file: <strong>{fmtDateFull(emp.dueDate)}</strong> — update HR if this changes
            </div>
          )}
        </div>

        {/* Tabs */}
        <div style={{
          background: T.white, border: `1px solid ${T.gray200}`, borderRadius: 12, overflow: "hidden",
        }}>
          <div style={{ borderBottom: `1px solid ${T.gray100}`, padding: "0 20px", display: "flex", gap: 0 }}>
            {[
              { id: "overview", label: "My Timeline" },
              { id: "pay", label: "My Pay" },
              { id: "benefits", label: "Benefits Info" },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                padding: "10px 16px", border: "none", background: "none", cursor: "pointer",
                fontSize: 11, fontWeight: 600,
                color: activeTab === tab.id ? T.teal : T.gray400,
                borderBottom: `2px solid ${activeTab === tab.id ? T.teal : "transparent"}`,
                marginBottom: -1, transition: "all 0.15s",
              }}>{tab.label}</button>
            ))}
          </div>
          <div style={{ padding: 20 }}>
            {activeTab === "overview" && (
              <div>
                <div style={{ fontSize: 11, color: T.gray600, marginBottom: 16 }}>
                  Your leave phases below show which protections and benefits are active at each stage.
                </div>
                <LeaveTimeline employees={[emp]} compact={false} />

                {/* Phase details */}
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: T.navy, marginBottom: 10 }}>Your Leave Phases Explained</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {[...new Map(emp.phases.map(p => [p.type, p])).values()].map((phase, i) => {
                      const col = LEAVE_COLORS[phase.type] || { bg: T.gray400, lt: T.gray100 };
                      return (
                        <div key={i} style={{
                          display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 12px",
                          background: col.lt, borderRadius: 8, borderLeft: `3px solid ${col.bg}`,
                        }}>
                          <div style={{ width: 10, height: 10, background: col.bg, borderRadius: 2, marginTop: 2, flexShrink: 0 }} />
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: T.navy }}>{phase.type}</div>
                            <div style={{ fontSize: 10, color: T.gray600, marginTop: 2 }}>{phase.label}</div>
                            <div style={{ fontSize: 9, color: T.gray400, marginTop: 1 }}>
                              {fmtDateFull(phase.start)} – {fmtDateFull(phase.end)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
            {activeTab === "pay" && <PayDashboard emp={emp} />}
            {activeTab === "benefits" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: T.navy, marginBottom: 4 }}>Your Benefits During Leave</div>
                {[
                  { label: "Health Insurance", value: "Continues — see HR for premium billing", icon: "🏥", color: T.greenLt },
                  { label: "Dental & Vision",  value: "Continues — employee premium due monthly", icon: "👁️", color: T.blueLt },
                  { label: "401(k)",           value: "Contributions pause if on unpaid leave; resume on return", icon: "💰", color: T.amberLt },
                  { label: "PTO Accrual",      value: "Pauses during unpaid leave; resumes on return", icon: "🏖️", color: T.purpleLt },
                  { label: "Job Protection",   value: emp.phases.some(p => p.type === "FMLA/CFRA") ? "Protected under FMLA + CFRA — same or equivalent role on return" : "Verify with HR", icon: "🛡️", color: T.greenLt },
                  { label: "State SDI/PFL",    value: `File with CA EDD · ${emp.stateBenefit.type} applies · Max $${emp.stateBenefit.weeklyMax.toLocaleString()}/wk`, icon: "🏛️", color: T.gray100 },
                ].map((item, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px",
                    background: item.color, borderRadius: 8,
                  }}>
                    <span style={{ fontSize: 18, lineHeight: 1 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: T.navy }}>{item.label}</div>
                      <div style={{ fontSize: 10, color: T.gray600, marginTop: 2 }}>{item.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── App Shell ────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("hr"); // "hr" | "employee"
  const [empPortal, setEmpPortal] = useState(EMPLOYEES[0]);

  if (view === "employee") {
    return <EmployeePortal emp={empPortal} onBack={() => setView("hr")} />;
  }

  return (
    <div>
      <HRDashboard />
      {/* Demo: switch to employee portal */}
      <div style={{
        position: "fixed", bottom: 20, right: 20,
        background: T.white, border: `1px solid ${T.gray200}`,
        borderRadius: 12, padding: "12px 16px", boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
        fontFamily: "'DM Sans', sans-serif",
      }}>
        <div style={{ fontSize: 10, color: T.gray400, marginBottom: 8, fontWeight: 600, textTransform: "uppercase" }}>
          Preview as Employee
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {EMPLOYEES.slice(0, 3).map(e => (
            <button key={e.id} onClick={() => { setEmpPortal(e); setView("employee"); }} style={{
              padding: "5px 10px", borderRadius: 6, border: `1px solid ${T.gray200}`,
              background: T.gray50, cursor: "pointer", fontSize: 10, fontWeight: 500,
              color: T.navy, textAlign: "left",
            }}>{e.name} →</button>
          ))}
        </div>
      </div>
    </div>
  );
}
