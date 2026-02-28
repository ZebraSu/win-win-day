import { useMemo, useState } from "react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown } from "lucide-react";
import { ComputedDay } from "@/lib/types";
import { formatCurrency, formatPercent } from "@/lib/utils";

export function CalendarView({ computed }: { computed: ComputedDay[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentDate), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(currentDate), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [currentDate]);

  const computedMap = useMemo(() => {
    const map = new Map<string, ComputedDay>();
    for (const d of computed) {
      map.set(d.date, d);
    }
    return map;
  }, [computed]);

  function nextMonth() {
    setCurrentDate(addMonths(currentDate, 1));
  }
  function prevMonth() {
    setCurrentDate(subMonths(currentDate, 1));
  }

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between bg-card p-6 rounded-3xl shadow-sm border border-border/50">
        <div>
          <h2 className="text-3xl font-black tracking-tight">{format(currentDate, "yyyy")}</h2>
          <p className="text-muted-foreground font-medium">{format(currentDate, "MMMM")}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-3 rounded-full hover:bg-muted transition-colors text-foreground">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={nextMonth} className="p-3 rounded-full hover:bg-muted transition-colors text-foreground">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="bg-card rounded-3xl shadow-sm border border-border/50 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-border/50 bg-muted/30">
          {["一", "二", "三", "四", "五", "六", "日"].map((day) => (
            <div key={day} className="py-4 text-center text-sm font-bold text-muted-foreground">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day, i) => {
            const dateStr = format(day, "yyyy-MM-dd");
            const data = computedMap.get(dateStr);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isToday = isSameDay(day, new Date());

            return (
              <div 
                key={day.toString()} 
                className={`min-h-[100px] p-2 border-b border-r border-border/30 relative flex flex-col gap-1 transition-colors
                  ${!isCurrentMonth ? "bg-muted/10 opacity-50" : "hover:bg-muted/20"}
                  ${i % 7 === 6 ? "border-r-0" : ""}
                `}
              >
                <div className={`text-xs font-semibold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30' : 'text-foreground/70'}`}>
                  {format(day, "d")}
                </div>
                {data && (
                  <div className="flex flex-col gap-1 mt-1">
                    <div className="text-[10px] text-muted-foreground truncate">{formatCurrency(data.A)}</div>
                    <div className={`text-[11px] font-bold flex items-center gap-0.5 ${data.r >= 0 ? "text-brand-600 dark:text-brand-400" : "text-destructive"}`}>
                      {data.r >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {formatPercent(data.r)}
                    </div>
                    {data.strategy_phase && (
                      <div className="w-1.5 h-1.5 rounded-full absolute top-3 right-3" style={{ backgroundColor: data.strategy_phase === '8-basket' ? '#3b82f6' : '#970ad9' }} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
