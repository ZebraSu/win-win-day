import { CalcSummary, ComputedDay, DailyRecord, PhaseStats, Settings, StrategyPhase } from "@/lib/types";

const PHASES: StrategyPhase[] = ["8-basket", "2-rolling"];

function safePow(base: number, exp: number) {
  if (base <= 0) {
    return 0;
  }
  return Math.pow(base, exp);
}

export function sortRecords(records: DailyRecord[]) {
  return [...records].sort((a, b) => {
    if (a.date === b.date) {
      return a.id.localeCompare(b.id);
    }
    return a.date.localeCompare(b.date);
  });
}

function phaseMetrics(phase: StrategyPhase, days: ComputedDay[]): PhaseStats {
  if (days.length === 0) {
    return {
      phase,
      days: 0,
      geoDaily: 0,
      volatility: 0,
      maxDrawdown: 0,
      leadRatio: 0,
      lagRatio: 0,
      violations: 0
    };
  }

  const returns = days.map((d) => d.r);
  const compounded = returns.reduce((acc, r) => acc * (1 + r), 1);
  const geoDaily = safePow(compounded, 1 / days.length) - 1;

  const mean = returns.reduce((acc, v) => acc + v, 0) / returns.length;
  const variance = returns.reduce((acc, v) => acc + (v - mean) ** 2, 0) / returns.length;
  const volatility = Math.sqrt(variance);

  let curve = 1;
  let peak = 1;
  let maxDrawdown = 0;
  for (const r of returns) {
    curve *= 1 + r;
    peak = Math.max(peak, curve);
    const dd = peak === 0 ? 0 : curve / peak - 1;
    maxDrawdown = Math.min(maxDrawdown, dd);
  }

  const leadDays = days.filter((d) => d.deltaAbs >= 0).length;
  const lagDays = days.length - leadDays;
  const violations =
    phase === "2-rolling" ? days.filter((d) => (d.positions_count ?? 0) > 2).length : 0;

  return {
    phase,
    days: days.length,
    geoDaily,
    volatility,
    maxDrawdown,
    leadRatio: leadDays / days.length,
    lagRatio: lagDays / days.length,
    violations
  };
}

export function calculateSummary(settings: Settings, records: DailyRecord[]): CalcSummary {
  const sorted = sortRecords(records);
  const computed: ComputedDay[] = [];

  let prevE = settings.equity0;
  let V = 1;
  let previousT = settings.equity0;
  let peakA = settings.equity0;
  let cumulativeMdd = 0;

  sorted.forEach((rec, index) => {
    const t = index + 1;
    const netCashFlow = rec.cash_in - rec.cash_out;
    const r = prevE > 0 ? (rec.eod_equity - prevE - netCashFlow) / prevE : 0;

    V = V * (1 + r);
    const A = settings.equity0 * V;
    const T =
      settings.targetMode === "fixed"
        ? settings.equity0 * safePow(1 + settings.targetDaily, t)
        : previousT * (1 + settings.targetDaily) + netCashFlow;

    const deltaAbs = A - T;
    const deltaRel = T === 0 ? 0 : A / T - 1;

    peakA = Math.max(peakA, A);
    const drawdown = peakA === 0 ? 0 : A / peakA - 1;
    cumulativeMdd = Math.min(cumulativeMdd, drawdown);

    computed.push({
      ...rec,
      t,
      netCashFlow,
      r,
      V,
      A,
      T,
      deltaAbs,
      deltaRel,
      drawdown
    });

    prevE = rec.eod_equity;
    previousT = T;
  });

  const t = computed.length;
  const last = computed[computed.length - 1];
  const currentA = last?.A ?? settings.equity0;
  const currentT = last?.T ?? settings.equity0;
  const currentPhase = last?.strategy_phase ?? "8-basket";

  const rGeo = t > 0 ? safePow(last.V, 1 / t) - 1 : 0;
  const remaining = settings.targetDays - t;

  const TFinal =
    settings.targetMode === "fixed"
      ? settings.equity0 * safePow(1 + settings.targetDaily, settings.targetDays)
      : currentT * safePow(1 + settings.targetDaily, Math.max(remaining, 0));

  const rNeed =
    remaining > 0 && currentA > 0 && TFinal > 0
      ? safePow(TFinal / currentA, 1 / remaining) - 1
      : null;

  const phaseStats = PHASES.map((phase) =>
    phaseMetrics(
      phase,
      computed.filter((d) => d.strategy_phase === phase)
    )
  );

  return {
    computed,
    currentA,
    currentT,
    currentPhase,
    rGeo,
    rNeed,
    cumulativeMdd,
    t,
    TFinal,
    phaseStats,
    violationDays: phaseStats.find((p) => p.phase === "2-rolling")?.violations ?? 0
  };
}
