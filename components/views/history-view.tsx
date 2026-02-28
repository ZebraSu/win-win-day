import { History, Edit3, Trash2, Download } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { DailyRecord, ComputedDay } from "@/lib/types";

interface HistoryViewProps {
  historyWithComputed: { record: DailyRecord; computed?: ComputedDay }[];
  editingId: string | null;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onExportCsv: () => void;
}

export function HistoryView({ historyWithComputed, editingId, onEdit, onDelete, onExportCsv }: HistoryViewProps) {
  function phaseName(phase: string) {
    return phase === "8-basket" ? "8只小篮子" : "2只滚动";
  }

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex-1 bg-card rounded-3xl border border-border/50 shadow-sm flex flex-col overflow-hidden">
        <div className="p-6 border-b border-border/50 flex justify-between items-center bg-muted/10">
          <h3 className="text-xl font-black text-foreground flex items-center gap-2">
            <History className="w-6 h-6 text-primary" />
            历史记录
          </h3>
          <button
            onClick={onExportCsv}
            className="text-sm font-bold text-primary hover:text-primary/80 flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full transition-colors"
          >
            <Download className="w-4 h-4" />
            导出 CSV
          </button>
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto flex-1 max-h-[60vh] overflow-y-auto custom-scrollbar">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-muted/30 text-muted-foreground font-bold sticky top-0 z-10 backdrop-blur-md">
              <tr>
                <th className="px-6 py-4">天数</th>
                <th className="px-6 py-4">日期</th>
                <th className="px-6 py-4 text-right">总资产</th>
                <th className="px-6 py-4 text-right">日涨跌</th>
                <th className="px-6 py-4 text-center">阶段</th>
                <th className="px-6 py-4 text-center">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {historyWithComputed.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground font-medium">
                    暂无记录
                  </td>
                </tr>
              ) : (
                historyWithComputed.map(({ record: item, computed: c }) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-muted/20 transition-colors group ${
                      editingId === item.id ? "bg-primary/5" : ""
                    }`}
                  >
                    <td className="px-6 py-4 text-foreground font-black">
                      {c ? String(c.t).padStart(2, "0") : "-"}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground font-medium">{item.date}</td>
                    <td className="px-6 py-4 text-right text-foreground font-black text-base">
                      {formatCurrency(item.eod_equity)}
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${
                      c && c.r >= 0 ? "text-brand-600 dark:text-brand-400" : "text-destructive"
                    }`}>
                      {c ? (c.r >= 0 ? "+" : "") + formatPercent(c.r) : "-"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                          item.strategy_phase === "8-basket"
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {phaseName(item.strategy_phase)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEdit(item.id)}
                          className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(item.id)}
                          className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="block sm:hidden flex-1 p-4 flex flex-col gap-4 overflow-y-auto max-h-[65vh]">
          {historyWithComputed.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground font-medium">暂无记录</div>
          ) : (
            historyWithComputed.map(({ record: item, computed: c }) => (
              <div
                key={item.id}
                className={`p-5 rounded-3xl border flex flex-col gap-4 shadow-sm ${
                  editingId === item.id
                    ? "bg-primary/5 border-primary/30"
                    : "bg-card border-border/50"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="text-xs text-muted-foreground font-medium mb-1.5">
                      {item.date}
                      {c && (
                        <span className="ml-2 text-primary/70 font-bold bg-primary/10 px-2 py-0.5 rounded-full">#{String(c.t).padStart(2, "0")}</span>
                      )}
                    </div>
                    <div className="text-xl font-black text-foreground">
                      {formatCurrency(item.eod_equity)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-base font-black ${
                        c && c.r >= 0 ? "text-brand-600 dark:text-brand-400" : "text-destructive"
                      }`}
                    >
                      {c ? (c.r >= 0 ? "+" : "") + formatPercent(c.r) : "-"}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center border-t border-border/50 pt-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      item.strategy_phase === "8-basket"
                        ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {phaseName(item.strategy_phase)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEdit(item.id)}
                      className="p-2 text-muted-foreground hover:text-primary bg-muted/50 rounded-xl transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-2 text-muted-foreground hover:text-destructive bg-muted/50 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
