export type StrategyPhase = "8-basket" | "2-rolling";
export type TargetMode = "fixed" | "dynamic";

export type Settings = {
  equity0: number;
  targetDays: number;
  targetDaily: number;
  targetMode: TargetMode;
};

export type DailyRecord = {
  id: string;
  date: string;
  eod_equity: number;
  cash_in: number;
  cash_out: number;
  strategy_phase: StrategyPhase;
  positions_count?: number;
  trades?: number;
  mdd?: number;
  notes?: string;
};

export type ComputedDay = DailyRecord & {
  t: number;
  netCashFlow: number;
  r: number;
  V: number;
  A: number;
  T: number;
  deltaAbs: number;
  deltaRel: number;
  drawdown: number;
};

export type PhaseStats = {
  phase: StrategyPhase;
  days: number;
  geoDaily: number;
  volatility: number;
  maxDrawdown: number;
  leadRatio: number;
  lagRatio: number;
  violations: number;
};

export type CalcSummary = {
  computed: ComputedDay[];
  currentA: number;
  currentT: number;
  currentPhase: StrategyPhase;
  rGeo: number;
  rNeed: number | null;
  cumulativeMdd: number;
  t: number;
  TFinal: number;
  phaseStats: PhaseStats[];
  violationDays: number;
};
