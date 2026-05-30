"use client";

import type { AdminStats } from "@/lib/types";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PRIMARY = "#1a4d8c";
const PRIMARY_LIGHT = "#2d6cb5";

function truncateLabel(titre: string, max = 36): string {
  const t = titre.trim();
  return t.length <= max ? t : `${t.slice(0, max - 1)}…`;
}

type ChartRow = {
  livreId: string;
  titre: string;
  titreCourt: string;
  ventes: number;
};

function buildChartData(topVentes: AdminStats["topVentes"]): ChartRow[] {
  return [...topVentes]
    .sort((a, b) => b.ventes - a.ventes)
    .map((v) => ({
      livreId: v.livreId,
      titre: v.titre,
      titreCourt: truncateLabel(v.titre),
      ventes: v.ventes,
    }));
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: ChartRow }[];
}) {
  if (!active || !payload?.[0]) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm shadow-md">
      <p className="max-w-[220px] font-medium text-foreground">{row.titre}</p>
      <p className="mt-1 text-primary">
        {row.ventes} vente{row.ventes > 1 ? "s" : ""}
      </p>
    </div>
  );
}

export function TopVentesChart({
  topVentes,
}: {
  topVentes: AdminStats["topVentes"];
}) {
  const data = buildChartData(topVentes);
  const chartHeight = Math.max(220, data.length * 48 + 48);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-full min-w-0" style={{ height: chartHeight }} aria-hidden />;
  }

  return (
    <div className="w-full min-w-0" style={{ height: chartHeight }}>
      <ResponsiveContainer width="100%" height={chartHeight} minWidth={0}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 24, left: 8, bottom: 8 }}
          barCategoryGap="20%"
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e7e0d5" />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: "#78716c", fontSize: 12 }}
            axisLine={{ stroke: "#e7e0d5" }}
            tickLine={{ stroke: "#e7e0d5" }}
          />
          <YAxis
            type="category"
            dataKey="titreCourt"
            width={140}
            tick={{ fill: "#1c1917", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(26, 77, 140, 0.06)" }} />
          <Bar dataKey="ventes" radius={[0, 6, 6, 0]} maxBarSize={28}>
            {data.map((entry, index) => (
              <Cell
                key={entry.livreId}
                fill={index === 0 ? PRIMARY : PRIMARY_LIGHT}
                fillOpacity={1 - index * 0.08}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
