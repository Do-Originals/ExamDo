"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ScoreDistributionPoint = {
  range: string;
  count: number;
};

export type DailyAttemptPoint = {
  date: string;
  attempts: number;
};

export type SectionRadarPoint = {
  section: string;
  score: number;
};

const tooltipStyle = {
  background: "var(--surface-2)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 12,
  color: "var(--text-primary)",
};

export function ScoreChart({
  distribution,
  daily,
  sections,
}: {
  distribution: ScoreDistributionPoint[];
  daily: DailyAttemptPoint[];
  sections: SectionRadarPoint[];
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <section className="glass-card p-5">
        <h2 className="font-display text-xl font-bold">Score distribution</h2>
        <div className="mt-5 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distribution}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="range" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
              <Bar dataKey="count" fill="#F4622A" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="glass-card p-5">
        <h2 className="font-display text-xl font-bold">Daily attempts</h2>
        <div className="mt-5 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={daily}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="date" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend />
              <Line type="monotone" dataKey="attempts" stroke="#C4267A" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="glass-card p-5">
        <h2 className="font-display text-xl font-bold">Section radar</h2>
        <div className="mt-5 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={sections}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="section" stroke="var(--text-secondary)" />
              <Tooltip contentStyle={tooltipStyle} />
              <Radar dataKey="score" stroke="#E8353A" fill="#E8353A" fillOpacity={0.26} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
