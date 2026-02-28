import { CalcSummary, Settings } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Wallet, Target, Activity, TrendingDown, ArrowUpRight, Flame } from "lucide-react";

export function DashboardView({ summary, settings }: { summary: CalcSummary; settings: Settings }) {
  const progress = settings.targetDays > 0 ? Math.min(100, (summary.t / settings.targetDays) * 100) : 0;
  const gapValue = summary.currentA - summary.currentT;
  const gapPercent = summary.currentT === 0 ? 0 : summary.currentA / summary.currentT - 1;

  function phaseName(phase: string) {
    return phase === "8-basket" ? "8只小篮子" : "2只滚动";
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-3 p-6 bg-card rounded-3xl shadow-sm border border-border/50 relative overflow-hidden group">
        <div className="absolute -right-6 -top-6 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />
        
        <div className="flex items-baseline justify-between z-10">
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
            <Flame className="w-8 h-8 text-primary" />
            概览看板
          </h1>
          <span className="text-sm font-bold text-muted-foreground bg-muted px-3 py-1 rounded-full">
            第 {summary.t} / {settings.targetDays} 天
          </span>
        </div>
        
        <div className="w-full h-4 bg-muted rounded-full overflow-hidden mt-2 z-10 p-0.5">
          <div
            className="h-full bg-primary rounded-full shadow-[0_0_10px_rgba(151,10,217,0.4)] transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-muted-foreground text-sm z-10 flex items-center gap-1.5 mt-1">
          当前处于 <span className="text-foreground font-bold">{phaseName(summary.currentPhase)}</span> 阶段
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard 
          title="当前资产 (A_t)" 
          value={formatCurrency(summary.currentA)} 
          icon={<Wallet className="w-5 h-5 text-primary" />}
          trend={summary.t > 0 ? `${gapValue >= 0 ? "+" : ""}${formatPercent(gapPercent)} 较目标` : undefined}
          trendPositive={gapValue >= 0}
        />
        <StatCard 
          title={`目标资产 (第${summary.t}天)`} 
          value={formatCurrency(summary.currentT)} 
          icon={<Target className="w-5 h-5 text-orange-500" />}
        />
        <StatCard 
          title="距离目标" 
          value={`${gapValue >= 0 ? "+" : ""}${formatCurrency(gapValue)}`} 
          icon={<Activity className="w-5 h-5 text-blue-500" />}
          valueColor={gapValue >= 0 ? "text-primary" : "text-destructive"}
        />
        <StatCard 
          title="实际几何日均" 
          value={formatPercent(summary.rGeo)} 
          icon={<ArrowUpRight className="w-5 h-5 text-emerald-500" />}
        />
        <StatCard 
          title={`追赶所需 (剩余${settings.targetDays - summary.t}天)`} 
          value={summary.rNeed === null ? "--" : formatPercent(summary.rNeed)} 
          icon={<Target className="w-5 h-5 text-indigo-500" />}
          valueColor="text-indigo-500"
        />
        <StatCard 
          title="最大回撤" 
          value={formatPercent(summary.cumulativeMdd)} 
          icon={<TrendingDown className="w-5 h-5 text-destructive" />}
          valueColor="text-destructive"
        />
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, trendPositive, valueColor = "text-foreground" }: any) {
  return (
    <div className="p-5 bg-card rounded-3xl border border-border/50 shadow-sm flex flex-col gap-2 relative overflow-hidden group hover:border-primary/30 transition-colors">
      <div className="flex justify-between items-start">
        <div className="text-sm font-medium text-muted-foreground">{title}</div>
        <div className="p-2 bg-muted/50 rounded-xl">{icon}</div>
      </div>
      <div className={`text-2xl sm:text-3xl font-black mt-2 tracking-tight ${valueColor}`}>
        {value}
      </div>
      {trend && (
        <div className={`text-xs font-bold mt-1 flex items-center gap-1 ${trendPositive ? "text-primary" : "text-destructive"}`}>
          {trendPositive ? <ArrowUpRight className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {trend}
        </div>
      )}
    </div>
  );
}
