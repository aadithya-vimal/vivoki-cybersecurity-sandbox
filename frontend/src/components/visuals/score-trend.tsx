"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const data = [
  { label: "W1", score: 42 }, { label: "W2", score: 56 }, { label: "W3", score: 51 },
  { label: "W4", score: 68 }, { label: "W5", score: 73 }, { label: "W6", score: 77 },
];

export function ScoreTrend() {
  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
          <defs><linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#43c7bd" stopOpacity={0.22} /><stop offset="100%" stopColor="#43c7bd" stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid stroke="#1e2b2d" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#738280", fontSize: 11 }} />
          <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "#738280", fontSize: 10 }} />
          <Tooltip contentStyle={{ background: "#10191a", border: "1px solid #2a3b3b", borderRadius: 10, color: "#e8f0ef" }} />
          <Area type="monotone" dataKey="score" stroke="#43c7bd" strokeWidth={2} fill="url(#scoreFill)" activeDot={{ r: 4, fill: "#43c7bd", stroke: "#081011", strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
