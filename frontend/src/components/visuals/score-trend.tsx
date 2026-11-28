"use client";

import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type ScoreTrendPoint = {
  attemptId: string;
  label: string;
  title: string;
  function: string;
  score: number;
  evidence: number;
  risk: number;
  communication: number;
  submittedAt: string;
};

type ScoreTrendProps = {
  data: ScoreTrendPoint[];
  mode?: "overall" | "competencies";
};

function TrendTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: ScoreTrendPoint }> }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div
      style={{
        background: "#10191a",
        border: "1px solid #2a3b3b",
        borderRadius: 10,
        padding: "10px 12px",
        color: "#e8f0ef",
        fontSize: 12,
        minWidth: 200,
      }}
    >
      <div style={{ fontSize: 10, color: "#43c7bd", fontWeight: 600, letterSpacing: "0.06em" }}>
        {point.function}
      </div>
      <div style={{ fontWeight: 600, marginBottom: 6 }}>{point.title}</div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ color: "#9fb0ad" }}>Overall score</span>
        <strong>{point.score} / 100</strong>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9fb0ad" }}>
        <span>Evidence (30%)</span>
        <span>{point.evidence}%</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9fb0ad" }}>
        <span>Risk (40%)</span>
        <span>{point.risk}%</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#9fb0ad" }}>
        <span>Communication (30%)</span>
        <span>{point.communication}%</span>
      </div>
      <div style={{ marginTop: 6, fontSize: 10, color: "#738280" }}>
        {new Date(point.submittedAt).toLocaleString()}
      </div>
    </div>
  );
}

export function ScoreTrend({ data, mode = "overall" }: ScoreTrendProps) {
  if (data.length === 0) {
    return (
      <div className="chart-wrap" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: 12 }}>
        Complete an assessment to plot your performance trend.
      </div>
    );
  }

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        {mode === "competencies" ? (
          <LineChart data={data} margin={{ top: 10, right: 12, left: -24, bottom: 0 }}>
            <CartesianGrid stroke="#1e2b2d" strokeDasharray="3 5" vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#738280", fontSize: 11 }} />
            <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "#738280", fontSize: 10 }} />
            <Tooltip content={<TrendTooltip />} />
            <Line type="monotone" dataKey="evidence" name="Evidence" stroke="#43c7bd" strokeWidth={2} dot={{ r: 3.5, fill: "#43c7bd", stroke: "#081011", strokeWidth: 1.5 }} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="risk" name="Risk" stroke="#f5a524" strokeWidth={2} dot={{ r: 3.5, fill: "#f5a524", stroke: "#081011", strokeWidth: 1.5 }} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="communication" name="Communication" stroke="#6ea8fe" strokeWidth={2} dot={{ r: 3.5, fill: "#6ea8fe", stroke: "#081011", strokeWidth: 1.5 }} activeDot={{ r: 5 }} />
          </LineChart>
        ) : (
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#43c7bd" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#43c7bd" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e2b2d" strokeDasharray="3 5" vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#738280", fontSize: 11 }} />
            <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "#738280", fontSize: 10 }} />
            <Tooltip content={<TrendTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#43c7bd"
              strokeWidth={2}
              fill="url(#scoreFill)"
              dot={{ r: 4, fill: "#43c7bd", stroke: "#081011", strokeWidth: 2 }}
              activeDot={{ r: 5, fill: "#43c7bd", stroke: "#081011", strokeWidth: 2 }}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
