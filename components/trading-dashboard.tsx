"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalendarDays, LayoutDashboard, LineChart as ChartIcon, History as HistoryIcon, Settings2, Plus } from "lucide-react";

import { calculateSummary, sortRecords } from "@/lib/calc";
import { DailyRecord, Settings, StrategyPhase } from "@/lib/types";
import { formatCurrency, formatPercent, todayISO } from "@/lib/utils";

import { CalendarView } from "./views/calendar-view";
import { DashboardView } from "./views/dashboard-view";
import { ChartView } from "./views/chart-view";
import { AddRecordView, FormState, newForm, recordToForm } from "./views/add-record-view";
import { HistoryView } from "./views/history-view";
import { SettingsView } from "./views/settings-view";

const STORAGE_KEY = "win-win-day.tracker.v1";

const DEFAULT_SETTINGS: Settings = {
  equity0: 200000,
  targetDays: 150,
  targetDaily: 0.03,
  targetMode: "fixed"
};

type NavTab = "calendar" | "dashboard" | "chart" | "history" | "settings" | "add";

export function TradingDashboard() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [activeTab, setActiveTab] = useState<NavTab>("calendar");
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formInitial, setFormInitial] = useState<FormState>(newForm());
  const [error, setError] = useState<string>("");
  const [notice, setNotice] = useState<string>("");

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setHydrated(true);
      return;
    }
    try {
      const parsed = JSON.parse(raw) as { settings?: unknown; records?: unknown[] };
      const loadedSettings = (parsed.settings ?? {}) as Partial<Settings>;
      setSettings({
        equity0: loadedSettings.equity0 || DEFAULT_SETTINGS.equity0,
        targetDays: loadedSettings.targetDays || DEFAULT_SETTINGS.targetDays,
        targetDaily: loadedSettings.targetDaily || DEFAULT_SETTINGS.targetDaily,
        targetMode: loadedSettings.targetMode === "dynamic" ? "dynamic" : "fixed"
      });
      if (Array.isArray(parsed.records)) {
        setRecords(parsed.records.map((r: any) => ({
          ...r,
          strategy_phase: r.strategy_phase === "2-rolling" ? "2-rolling" : "8-basket"
        })));
      }
    } catch {
      console.error("Local data parse error");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, records }));
  }, [hydrated, settings, records]);

  const summary = useMemo(() => calculateSummary(settings, records), [settings, records]);

  const historyWithComputed = useMemo(() => {
    const computedMap = new Map(summary.computed.map((d) => [d.id, d]));
    return [...sortRecords(records)].reverse().map((r) => ({
      record: r,
      computed: computedMap.get(r.id)
    }));
  }, [records, summary.computed]);

  function handleUpdateSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function handleAddSubmit(form: FormState) {
    setError("");
    setNotice("");
    const eod = Number(form.eod_equity);
    if (!Number.isFinite(eod) || eod <= 0) {
      setError("收盘总资产 必填且必须大于 0。");
      return;
    }

    const netFlow = Number(form.cash_flow_net) || 0;
    const nextRecord: DailyRecord = {
      id: editingId ?? crypto.randomUUID(),
      date: form.date || todayISO(),
      eod_equity: eod,
      cash_in: Math.max(0, netFlow),
      cash_out: Math.max(0, -netFlow),
      strategy_phase: form.strategy_phase,
      positions_count: form.positions_count ? Number(form.positions_count) : undefined
    };

    setRecords((prev) => {
      if (editingId) {
        const removedCurrent = prev.filter((r) => r.id !== editingId);
        const sameDate = removedCurrent.find((r) => r.date === nextRecord.date);
        if (sameDate) {
          return removedCurrent.map((r) => (r.id === sameDate.id ? { ...nextRecord, id: sameDate.id } : r));
        }
        return [...removedCurrent, { ...nextRecord, id: editingId }];
      }
      const sameDate = prev.find((r) => r.date === nextRecord.date);
      if (sameDate) {
        return prev.map((r) => (r.id === sameDate.id ? { ...nextRecord, id: sameDate.id } : r));
      }
      return [...prev, nextRecord];
    });

    setNotice(editingId ? "已更新记录。" : "已保存记录。");
    setTimeout(() => {
      setNotice("");
      setEditingId(null);
      setFormInitial(newForm());
      setActiveTab("history"); // go back to history after save
    }, 1000);
  }

  function handleEdit(id: string) {
    const target = records.find((r) => r.id === id);
    if (!target) return;
    setEditingId(id);
    setFormInitial(recordToForm(target));
    setError("");
    setNotice("");
    setActiveTab("add");
  }

  function handleDelete(id: string) {
    if (!confirm("确定删除这条记录吗？")) return;
    setRecords((prev) => prev.filter((r) => r.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setFormInitial(newForm());
    }
  }

  function exportCsv() {
    const sorted = sortRecords(records);
    const computedMap = new Map(summary.computed.map((d) => [d.id, d]));
    const header = ["天数", "日期", "总资产", "日涨跌", "资金净流", "策略阶段", "持仓数"];
    const rows = sorted.map((r) => {
      const c = computedMap.get(r.id);
      return [
        c ? String(c.t) : "",
        r.date,
        String(r.eod_equity),
        c ? formatPercent(c.r) : "",
        String(r.cash_in - r.cash_out),
        r.strategy_phase === "8-basket" ? "8只小篮子" : "2只滚动",
        r.positions_count !== undefined ? String(r.positions_count) : ""
      ];
    });
    const csv = [header, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trading-records-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    const payload = { version: 1, exportedAt: new Date().toISOString(), settings, records: sortRecords(records) };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trading-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importJson(file: File) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
      }
      if (Array.isArray(parsed.records)) {
        setRecords(parsed.records.map((r: any) => ({
          ...r,
          strategy_phase: r.strategy_phase === "2-rolling" ? "2-rolling" : "8-basket"
        })));
      }
      setActiveTab("history");
    } catch {
      alert("导入失败：请确认 JSON 格式正确。");
    }
  }

  if (!hydrated) return null;

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-background pb-24 lg:pb-0 overflow-x-hidden selection:bg-primary/20">
      {/* Desktop Sidebar / Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border/50 bg-background/80 backdrop-blur-xl px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary to-brand-400 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
            <ChartIcon className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-black tracking-tight hidden sm:block">
            Win Win Day
          </h2>
        </div>
        
        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-2 bg-muted/50 p-1.5 rounded-2xl border border-border/50">
          <NavItem tab="calendar" icon={<CalendarDays className="w-4 h-4" />} label="日历" active={activeTab} onClick={setActiveTab} />
          <NavItem tab="dashboard" icon={<LayoutDashboard className="w-4 h-4" />} label="看板" active={activeTab} onClick={setActiveTab} />
          <NavItem tab="chart" icon={<ChartIcon className="w-4 h-4" />} label="图表" active={activeTab} onClick={setActiveTab} />
          <NavItem tab="history" icon={<HistoryIcon className="w-4 h-4" />} label="历史" active={activeTab} onClick={setActiveTab} />
          <NavItem tab="settings" icon={<Settings2 className="w-4 h-4" />} label="设置" active={activeTab} onClick={setActiveTab} />
        </nav>

        <div className="flex items-center gap-4">
          <div className="size-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-bold text-sm border border-border">
            Me
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col p-4 sm:p-6 lg:p-10 max-w-6xl mx-auto w-full">
        {activeTab === "calendar" && <CalendarView computed={summary.computed} />}
        {activeTab === "dashboard" && <DashboardView summary={summary} settings={settings} />}
        {activeTab === "chart" && <ChartView summary={summary} />}
        {activeTab === "history" && (
          <HistoryView
            historyWithComputed={historyWithComputed}
            editingId={editingId}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onExportCsv={exportCsv}
          />
        )}
        {activeTab === "settings" && (
          <SettingsView
            settings={settings}
            onUpdateSetting={handleUpdateSetting}
            onExportJson={exportJson}
            onImportJson={importJson}
          />
        )}
        {activeTab === "add" && (
          <AddRecordView
            initialForm={formInitial}
            editingId={editingId}
            onSubmit={handleAddSubmit}
            onCancel={() => {
              setEditingId(null);
              setFormInitial(newForm());
              setActiveTab("history");
            }}
            error={error}
            notice={notice}
          />
        )}
      </main>

      {/* Floating Action Button for Add (Mobile) */}
      {activeTab !== "add" && (
        <button
          onClick={() => {
            setEditingId(null);
            setFormInitial(newForm());
            setActiveTab("add");
          }}
          className="lg:hidden fixed bottom-[90px] right-6 z-50 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-xl shadow-primary/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
        >
          <Plus className="w-7 h-7" />
        </button>
      )}

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur-xl border-t border-border/50 pb-safe z-50">
        <div className="flex justify-around items-center h-16 px-2">
          <MobileNavItem tab="calendar" icon={<CalendarDays />} label="日历" active={activeTab} onClick={setActiveTab} />
          <MobileNavItem tab="dashboard" icon={<LayoutDashboard />} label="看板" active={activeTab} onClick={setActiveTab} />
          <MobileNavItem tab="chart" icon={<ChartIcon />} label="图表" active={activeTab} onClick={setActiveTab} />
          <MobileNavItem tab="history" icon={<HistoryIcon />} label="历史" active={activeTab} onClick={setActiveTab} />
          <MobileNavItem tab="settings" icon={<Settings2 />} label="设置" active={activeTab} onClick={setActiveTab} />
        </div>
      </nav>
    </div>
  );
}

function NavItem({ tab, icon, label, active, onClick }: { tab: NavTab; icon: React.ReactNode; label: string; active: NavTab; onClick: (t: NavTab) => void }) {
  const isActive = active === tab;
  return (
    <button
      onClick={() => onClick(tab)}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
        isActive ? "bg-background text-primary shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function MobileNavItem({ tab, icon, label, active, onClick }: { tab: NavTab; icon: React.ReactNode; label: string; active: NavTab; onClick: (t: NavTab) => void }) {
  const isActive = active === tab;
  return (
    <button
      onClick={() => onClick(tab)}
      className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
        isActive ? "text-primary" : "text-muted-foreground"
      }`}
    >
      <div className={`transition-transform ${isActive ? "scale-110" : "scale-100"}`}>
        {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: "w-5 h-5" })}
      </div>
      <span className="text-[10px] font-bold">{label}</span>
    </button>
  );
}
