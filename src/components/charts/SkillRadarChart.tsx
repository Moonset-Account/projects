"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import { getSkillLabel } from "@/lib/utils";

interface SkillScores {
  creativity: number;
  technique: number;
  expression: number;
  colorSense: number;
  composition: number;
  attention: number;
}

interface SkillRadarChartProps {
  scores: SkillScores;
  title?: string;
  height?: number;
  width?: number;
}

export default function SkillRadarChart({
  scores,
  title,
  height = 300,
}: SkillRadarChartProps) {
  const data = [
    { skill: getSkillLabel("creativity"), score: scores.creativity },
    { skill: getSkillLabel("technique"), score: scores.technique },
    { skill: getSkillLabel("expression"), score: scores.expression },
    { skill: getSkillLabel("colorSense"), score: scores.colorSense },
    { skill: getSkillLabel("composition"), score: scores.composition },
    { skill: getSkillLabel("attention"), score: scores.attention },
  ];

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-sm font-medium text-gray-700 mb-3">{title}</h3>
      )}
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="#e5e7eb" />
            <PolarAngleAxis
              dataKey="skill"
              tick={{
                fontSize: 12,
                fill: "#6b7280",
              }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{
                fontSize: 10,
                fill: "#9ca3af",
              }}
              axisLine={false}
            />
            <Radar
              name="技能评分"
              dataKey="score"
              stroke="#0ea5e9"
              fill="#0ea5e9"
              fillOpacity={0.2}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function MultipleRadarChart({
  datasets,
  title,
  height = 300,
}: {
  datasets: { name: string; scores: SkillScores }[];
  title?: string;
  height?: number;
}) {
  const colors = ["#0ea5e9", "#d946ef", "#22c55e", "#f59e0b"];

  const allData = [
    { skill: getSkillLabel("creativity") },
    { skill: getSkillLabel("technique") },
    { skill: getSkillLabel("expression") },
    { skill: getSkillLabel("colorSense") },
    { skill: getSkillLabel("composition") },
    { skill: getSkillLabel("attention") },
  ];

  const chartData = allData.map((item) => {
    const result: Record<string, string | number> = { skill: item.skill };
    datasets.forEach((ds, idx) => {
      const keyMap: Record<string, keyof SkillScores> = {
        [getSkillLabel("creativity")]: "creativity",
        [getSkillLabel("technique")]: "technique",
        [getSkillLabel("expression")]: "expression",
        [getSkillLabel("colorSense")]: "colorSense",
        [getSkillLabel("composition")]: "composition",
        [getSkillLabel("attention")]: "attention",
      };
      const skillKey = keyMap[item.skill as string];
      result[ds.name] = ds.scores[skillKey];
    });
    return result;
  });

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-sm font-medium text-gray-700 mb-3">{title}</h3>
      )}
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="#e5e7eb" />
            <PolarAngleAxis
              dataKey="skill"
              tick={{
                fontSize: 12,
                fill: "#6b7280",
              }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{
                fontSize: 10,
                fill: "#9ca3af",
              }}
              axisLine={false}
            />
            {datasets.map((ds, idx) => (
              <Radar
                key={ds.name}
                name={ds.name}
                dataKey={ds.name}
                stroke={colors[idx % colors.length]}
                fill={colors[idx % colors.length]}
                fillOpacity={idx === 0 ? 0.2 : 0.1}
                strokeWidth={2}
              />
            ))}
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-center gap-4 mt-3">
        {datasets.map((ds, idx) => (
          <div key={ds.name} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: colors[idx % colors.length] }}
            />
            <span className="text-xs text-gray-600">{ds.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
