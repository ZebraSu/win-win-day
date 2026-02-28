import { useRef } from "react";
import { Settings } from "@/lib/types";
import { Settings2, Download, Upload, Zap } from "lucide-react";

interface SettingsViewProps {
  settings: Settings;
  onUpdateSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
}

export function SettingsView({ settings, onUpdateSetting, onExportJson, onImportJson }: SettingsViewProps) {
  const importInputRef = useRef<HTMLInputElement | null>(null);

  function numOr(value: string, fallback: number) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return (
    <div className="max-w-2xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col gap-6">
      
      <div className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm">
        <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
          <div className="p-3 bg-muted rounded-2xl text-foreground">
            <Settings2 className="w-6 h-6" />
          </div>
          系统设置
        </h2>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-muted-foreground">起始资金 (equity0)</label>
            <input
              className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold"
              type="number"
              min={1}
              value={settings.equity0}
              onChange={(e) => onUpdateSetting("equity0", Math.max(1, numOr(e.target.value, 200000)))}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-muted-foreground">目标天数 (targetDays)</label>
            <input
              className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold"
              type="number"
              min={1}
              value={settings.targetDays}
              onChange={(e) => onUpdateSetting("targetDays", Math.max(1, Math.round(numOr(e.target.value, 150))))}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
              目标日复利 (targetDaily)
              <Zap className="w-4 h-4 text-amber-500 fill-amber-500/20" />
            </label>
            <input
              className="w-full bg-muted/50 border border-border/50 rounded-2xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-bold"
              type="number"
              step="0.0001"
              value={settings.targetDaily}
              onChange={(e) => onUpdateSetting("targetDaily", numOr(e.target.value, 0.03))}
            />
          </div>
        </div>
      </div>

      <div className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm flex flex-col gap-4">
        <h3 className="text-lg font-bold text-foreground">数据管理</h3>
        <p className="text-sm text-muted-foreground">导入或导出您的所有配置和历史数据备份 (JSON格式)。</p>
        
        <div className="grid grid-cols-2 gap-4 mt-2">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void onImportJson(file);
              e.currentTarget.value = "";
            }}
          />
          <button
            onClick={() => importInputRef.current?.click()}
            className="w-full bg-muted hover:bg-muted/80 text-foreground font-bold py-4 px-4 rounded-2xl transition-all flex items-center justify-center gap-2"
          >
            <Upload className="w-5 h-5" />
            导入备份
          </button>
          <button
            onClick={onExportJson}
            className="w-full bg-primary/10 hover:bg-primary/20 text-primary font-bold py-4 px-4 rounded-2xl transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-5 h-5" />
            导出备份
          </button>
        </div>
      </div>

    </div>
  );
}
