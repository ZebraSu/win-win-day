import { FormEvent, useEffect, useState } from "react";
import { DailyRecord, StrategyPhase } from "@/lib/types";
import { todayISO } from "@/lib/utils";
import { PenLine, Save, XCircle } from "lucide-react";

export type FormState = {
  date: string;
  eod_equity: string;
  cash_flow_net: string;
  strategy_phase: StrategyPhase;
  positions_count: string;
};

export function newForm(): FormState {
  return {
    date: todayISO(),
    eod_equity: "",
    cash_flow_net: "0",
    strategy_phase: "8-basket",
    positions_count: ""
  };
}

export function recordToForm(record: DailyRecord): FormState {
  return {
    date: record.date,
    eod_equity: String(record.eod_equity),
    cash_flow_net: String(record.cash_in - record.cash_out),
    strategy_phase: record.strategy_phase,
    positions_count: record.positions_count === undefined ? "" : String(record.positions_count)
  };
}

interface AddRecordViewProps {
  initialForm: FormState;
  editingId: string | null;
  onSubmit: (form: FormState) => void;
  onCancel: () => void;
  error: string;
  notice: string;
}

export function AddRecordView({ initialForm, editingId, onSubmit, onCancel, error, notice }: AddRecordViewProps) {
  const [form, setForm] = useState<FormState>(initialForm);

  // Sync form when initialForm changes (e.g. user clicks Edit from History)
  useEffect(() => {
    setForm(initialForm);
  }, [initialForm]);

  function handleChange<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

  return (
    <div className="max-w-2xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-brand-400" />
        
        <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
          <div className="p-3 bg-primary/10 text-primary rounded-2xl">
            <PenLine className="w-6 h-6" />
          </div>
          {editingId ? "编辑记录" : "记录今日交易"}
        </h2>

        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-muted-foreground">日期</label>
              <input
                className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                type="date"
                value={form.date}
                onChange={(e) => handleChange("date", e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-muted-foreground">收盘总资产 (必填)</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-muted-foreground font-bold">¥</span>
                <input
                  className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 pl-9 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold"
                  placeholder="0.00"
                  type="number"
                  min={0.0001}
                  step="0.01"
                  required
                  value={form.eod_equity}
                  onChange={(e) => handleChange("eod_equity", e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                资金进出
                <span className="text-xs font-normal opacity-60 bg-muted px-2 py-0.5 rounded-full">正入负出</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-muted-foreground font-bold">¥</span>
                <input
                  className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 pl-9 pr-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold"
                  placeholder="0.00"
                  type="number"
                  step="0.01"
                  value={form.cash_flow_net}
                  onChange={(e) => handleChange("cash_flow_net", e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-muted-foreground">持仓数</label>
              <input
                className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold"
                placeholder="0"
                type="number"
                min={0}
                value={form.positions_count}
                onChange={(e) => handleChange("positions_count", e.target.value)}
              />
            </div>
            
            <div className="flex flex-col gap-2 md:col-span-2">
              <label className="text-sm font-bold text-muted-foreground">策略阶段</label>
              <div className="grid grid-cols-2 gap-4">
                <label className={`cursor-pointer border-2 rounded-2xl p-4 flex items-center justify-center font-bold transition-all ${form.strategy_phase === '8-basket' ? 'border-primary bg-primary/5 text-primary' : 'border-border/50 text-muted-foreground hover:bg-muted/30'}`}>
                  <input type="radio" className="hidden" name="phase" value="8-basket" checked={form.strategy_phase === '8-basket'} onChange={() => handleChange('strategy_phase', '8-basket')} />
                  8只小篮子
                </label>
                <label className={`cursor-pointer border-2 rounded-2xl p-4 flex items-center justify-center font-bold transition-all ${form.strategy_phase === '2-rolling' ? 'border-brand-500 bg-brand-500/5 text-brand-600' : 'border-border/50 text-muted-foreground hover:bg-muted/30'}`}>
                  <input type="radio" className="hidden" name="phase" value="2-rolling" checked={form.strategy_phase === '2-rolling'} onChange={() => handleChange('strategy_phase', '2-rolling')} />
                  2只滚动
                </label>
              </div>
            </div>
          </div>

          {error && <div className="p-4 bg-destructive/10 text-destructive rounded-2xl text-sm font-bold">{error}</div>}
          {notice && <div className="p-4 bg-emerald-500/10 text-emerald-600 rounded-2xl text-sm font-bold">{notice}</div>}

          <div className="flex gap-4 mt-4 pt-6 border-t border-border/50">
            <button
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-black py-4 px-6 rounded-2xl transition-all shadow-lg shadow-primary/30 flex items-center justify-center gap-2 hover:-translate-y-1"
              type="submit"
            >
              <Save className="w-5 h-5" />
              {editingId ? "更新记录" : "保存记录"}
            </button>
            {editingId && (
              <button
                className="bg-muted hover:bg-muted/80 text-foreground font-bold py-4 px-6 rounded-2xl transition-all flex items-center justify-center gap-2"
                type="button"
                onClick={onCancel}
              >
                <XCircle className="w-5 h-5" />
                取消
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
