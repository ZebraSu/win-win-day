import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalcSummary, StrategyPhase } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { LineChart as ChartIcon } from "lucide-react";

export function ChartView({ summary }: { summary: CalcSummary }) {
  const chartData = useMemo(
    () =>
      summary.computed.map((d) => ({
        date: d.date,
        actual: d.A,
        target: d.T,
        phase: d.strategy_phase
      })),
    [summary.computed]
  );

  const phaseRanges = useMemo(() => {
    type Range = { phase: StrategyPhase; x1: string; x2: string };
    const ranges: Range[] = [];
    if (chartData.length === 0) return ranges;

    let currentPhase = chartData[0].phase;
    let rangeStart = chartData[0].date;

    for (let i = 1; i < chartData.length; i++) {
      if (chartData[i].phase !== currentPhase) {
        ranges.push({ phase: currentPhase, x1: rangeStart, x2: chartData[i - 1].date });
        currentPhase = chartData[i].phase;
        rangeStart = chartData[i].date;
      }
    }
    ranges.push({ phase: currentPhase, x1: rangeStart, x2: chartData[chartData.length - 1].date });
    return ranges;
  }, [chartData]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-full bg-card rounded-3xl border border-border/50 shadow-sm flex flex-col overflow-hidden">
        <div className="p-6 border-b border-border/50 flex justify-between items-center bg-muted/10">
          <h3 className="text-xl font-black text-foreground flex items-center gap-2">
            <ChartIcon className="w-6 h-6 text-primary" />
            资产曲线
          </h3>
          <div className="flex gap-4 text-xs font-medium">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-muted-foreground">实际</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-muted-foreground" />
              <span className="text-muted-foreground">目标</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-blue-500/30" />
              <span className="text-muted-foreground">小篮子</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-brand-500/30" />
              <span className="text-muted-foreground">滚动</span>
            </div>
          </div>
        </div>
        
        <div className="h-[60vh] min-h-[400px] w-full p-4 pt-8">
          {chartData.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4">
              <div className="p-6 bg-muted/30 rounded-full">
                <ChartIcon className="w-10 h-10 opacity-50" />
              </div>
              <span className="text-sm font-medium">暂无数据，添加每日记录后显示曲线</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.1} vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "currentColor", fontSize: 12, opacity: 0.5 }}
                  tickMargin={12}
                  tickFormatter={(v) => v.slice(5)}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "currentColor", fontSize: 12, opacity: 0.5 }}
                  tickFormatter={(v) => `${Math.round(v / 10000)}w`}
                  tickMargin={12}
                  domain={["auto", "auto"]}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    color: "hsl(var(--foreground))",
                    borderRadius: "16px",
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)"
                  }}
                  itemStyle={{ color: "hsl(var(--foreground))", fontWeight: "bold" }}
                  formatter={(value: unknown, name: string) => [
                    formatCurrency(typeof value === "number" ? value : Number(value)),
                    name === "target" ? "目标资产" : "实际资产"
                  ]}
                />
                {phaseRanges.map((range, i) => (
                  <ReferenceArea
                    key={i}
                    x1={range.x1}
                    x2={range.x2}
                    fill={range.phase === "8-basket" ? "#3b82f6" : "#970ad9"}
                    fillOpacity={0.05}
                    strokeOpacity={0}
                  />
                ))}
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="hsl(var(--primary))"
                  strokeWidth={4}
                  dot={false}
                  activeDot={{ r: 8, fill: "hsl(var(--primary))", stroke: "hsl(var(--background))", strokeWidth: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth={2}
                  strokeDasharray="6 6"
                  dot={false}
                  opacity={0.5}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
