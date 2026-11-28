"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

export type WellRoundednessPoint = {
  domain: string;
  baseline: number;
  assessment?: number | null;
  current: number;
};

export function WellRoundednessRadar({ data }: { data: WellRoundednessPoint[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-wrap" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: 12 }}>
        Complete the baseline diagnostic or an assessment to view your capability radar.
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: 265 }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="74%" data={data}>
          <PolarGrid stroke="rgba(72, 169, 245, 0.22)" />
          <PolarAngleAxis
            dataKey="domain"
            tick={{ fill: "#cbe2df", fontSize: 10, fontWeight: 700 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: "#6e8684", fontSize: 9 }}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "#0d1618",
              border: "1px solid #2b4a4e",
              borderRadius: 10,
              color: "#e8f0ef",
              fontSize: 12,
            }}
          />
          <Radar
            name="Foundational Baseline"
            dataKey="baseline"
            stroke="#48A9F5"
            fill="#48A9F5"
            fillOpacity={0.22}
            strokeWidth={2}
          />
          <Radar
            name="Current Mastery"
            dataKey="current"
            stroke="#35D5CD"
            fill="#35D5CD"
            fillOpacity={0.3}
            strokeWidth={2.4}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
