import { useState, type KeyboardEvent } from 'react';
import {
  AlignLeft,
  ClipboardPaste,
  Code2,
  Eraser,
  Eye,
  EyeOff,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  BACKGROUNDS,
  FONT_FAMILIES,
  LANGUAGES,
  STYLE_TEMPLATES,
  THEMES,
} from '../data/presets';
import type {
  AspectRatioMode,
  CardConfig,
  CardWidthMode,
  CustomBackgroundMode,
  FontFamilyId,
  LanguageId,
  ThemeId,
  WatermarkPlacement,
  WatermarkPlatform,
  WindowStyle,
} from '../types/card';

type PanelTab = 'layout' | 'window' | 'meta';

interface ControlPanelProps {
  config: CardConfig;
  onChange: (patch: Partial<CardConfig>) => void;
  onSelectLanguage: (lang: LanguageId) => void;
  onLoadSample: () => void;
  onDedentCode: () => void;
}

export function ControlPanel({
  config,
  onChange,
  onSelectLanguage,
  onLoadSample,
  onDedentCode,
}: ControlPanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>('layout');
  const [pasteFeedback, setPasteFeedback] = useState(false);

  const lineCount = config.code.split('\n').length;
  const charCount = config.code.length;

  const handleCodeKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const value = config.code;

      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', start - 1) + 1;
        const selectedSegment = value.slice(lineStart, end);
        const updatedSegment = selectedSegment.replace(/^  /gm, '');
        const diff = selectedSegment.length - updatedSegment.length;
        const nextCode = value.slice(0, lineStart) + updatedSegment + value.slice(end);
        onChange({ code: nextCode });
        requestAnimationFrame(() => {
          target.selectionStart = Math.max(
            lineStart,
            start - (start > lineStart ? Math.min(2, diff) : 0)
          );
          target.selectionEnd = Math.max(lineStart, end - diff);
        });
      } else {
        const nextCode = value.slice(0, start) + '  ' + value.slice(end);
        onChange({ code: nextCode });
        requestAnimationFrame(() => {
          target.selectionStart = start + 2;
          target.selectionEnd = start + 2;
        });
      }
    }
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChange({ code: text });
        setPasteFeedback(true);
        setTimeout(() => setPasteFeedback(false), 1500);
      }
    } catch {
      // Clipboard read not permitted; user can paste directly into textarea
    }
  };

  return (
    <aside className="w-full lg:w-[430px] xl:w-[460px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 lg:h-[calc(100vh-3.5rem)] flex flex-col">
      {/* Upper Fixed Section: Language, Theme & Code Input */}
      <div className="p-5 pb-4 border-b border-slate-200 space-y-3.5 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-slate-500" />
            <span>程式碼與語法設定</span>
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePasteFromClipboard}
              title="從剪貼簿貼上程式碼"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>{pasteFeedback ? '已貼上' : '貼上'}</span>
            </button>
            <button
              type="button"
              onClick={onDedentCode}
              title="移除多餘前導空白並整理縮排"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <AlignLeft className="w-3.5 h-3.5" />
              <span>整理縮排</span>
            </button>
            <button
              type="button"
              onClick={onLoadSample}
              title="載入目前語言的範例程式碼"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>範例</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 block">程式語言</span>
            <select
              value={config.language}
              onChange={(e) => onSelectLanguage(e.target.value as LanguageId)}
              className="w-full h-9 px-2.5 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 block">語法主題</span>
            <select
              value={config.themeId}
              onChange={(e) => onChange({ themeId: e.target.value as ThemeId })}
              className="w-full h-9 px-2.5 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 cursor-pointer"
            >
              {THEMES.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium text-slate-600">程式碼內容</span>
            <div className="flex items-center gap-2.5">
              <span className="tabular-nums">
                {lineCount} 行 · {charCount} 字元
              </span>
              {config.code.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChange({ code: '' })}
                  className="inline-flex items-center gap-0.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                  title="清空程式碼"
                >
                  <Eraser className="w-3 h-3" />
                  <span>清空</span>
                </button>
              )}
            </div>
          </div>
          <textarea
            value={config.code}
            onChange={(e) => onChange({ code: e.target.value })}
            onKeyDown={handleCodeKeyDown}
            spellCheck={false}
            rows={7}
            placeholder="在此貼上或輸入您的程式碼（支援 Tab / Shift+Tab 縮排）..."
            className="w-full p-3 font-mono text-xs leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-lg resize-y min-h-[140px] max-h-[260px] focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 thin-scrollbar"
          />
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="px-5 pt-3.5 pb-2 border-b border-slate-200 bg-slate-50/70 shrink-0">
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/70 rounded-lg" role="tablist">
          {(
            [
              { id: 'layout', label: '背景與比例' },
              { id: 'window', label: '視窗與字體' },
              { id: 'meta', label: '標題與樣板' },
            ] as { id: PanelTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Tab Body */}
      <div className="flex-1 lg:overflow-y-auto thin-scrollbar p-5 space-y-5">
        {activeTab === 'layout' && (
          <>
            {/* Background Presets */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">背景色彩與漸層</span>
                <span className="text-xs text-slate-500">
                  {config.backgroundId === 'custom'
                    ? config.customBgMode === 'gradient'
                      ? '自訂漸層'
                      : '自訂純色'
                    : BACKGROUNDS.find((b) => b.id === config.backgroundId)?.name}
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {BACKGROUNDS.map((bg) => {
                  const isSelected = config.backgroundId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => onChange({ backgroundId: bg.id })}
                      title={bg.name}
                      aria-label={`背景：${bg.name}`}
                      className={`h-9 rounded-lg border transition-transform cursor-pointer ${
                        isSelected
                          ? 'border-slate-900 ring-2 ring-slate-900/20 scale-[1.03]'
                          : 'border-slate-200 hover:border-slate-300'
                      } ${bg.kind === 'transparent' ? 'studio-checkerboard' : ''}`}
                      style={bg.kind !== 'transparent' ? { background: bg.css } : undefined}
                    />
                  );
                })}

                <button
                  type="button"
                  onClick={() => onChange({ backgroundId: 'custom' })}
                  title="自訂背景顏色或漸層"
                  className={`relative h-9 rounded-lg border flex items-center justify-center cursor-pointer overflow-hidden transition-transform ${
                    config.backgroundId === 'custom'
                      ? 'border-slate-900 ring-2 ring-slate-900/20 scale-[1.03]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  style={{
                    background:
                      config.customBgMode === 'gradient'
                        ? `linear-gradient(${config.customGradientAngle}deg, ${config.customColor}, ${config.customGradientEnd})`
                        : config.customColor,
                  }}
                >
                  <span className="text-[10px] font-semibold px-1 py-0.5 rounded bg-white/90 text-slate-900 shadow-xs">
                    自訂
                  </span>
                </button>
              </div>

              {config.backgroundId === 'custom' && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                  <div className="grid grid-cols-2 gap-1 p-0.5 bg-slate-200/70 rounded-md">
                    {(
                      [
                        { id: 'solid', label: '單色背景' },
                        { id: 'gradient', label: '雙色漸層' },
                      ] as { id: CustomBackgroundMode; label: string }[]
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onChange({ customBgMode: mode.id })}
                        className={`py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                          config.customBgMode === mode.id
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex-1 flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="color"
                        value={config.customColor}
                        onChange={(e) => onChange({ customColor: e.target.value })}
                        className="w-7 h-7 rounded border border-slate-200 bg-white cursor-pointer"
                      />
                      <span className="font-mono text-[11px] uppercase">{config.customColor}</span>
                    </label>

                    {config.customBgMode === 'gradient' && (
                      <label className="flex-1 flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="color"
                          value={config.customGradientEnd}
                          onChange={(e) => onChange({ customGradientEnd: e.target.value })}
                          className="w-7 h-7 rounded border border-slate-200 bg-white cursor-pointer"
                        />
                        <span className="font-mono text-[11px] uppercase">
                          {config.customGradientEnd}
                        </span>
                      </label>
                    )}
                  </div>

                  {config.customBgMode === 'gradient' && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">漸層角度</span>
                        <span className="font-mono text-slate-700 tabular-nums">
                          {config.customGradientAngle}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        step={15}
                        value={config.customGradientAngle}
                        onChange={(e) =>
                          onChange({ customGradientAngle: Number(e.target.value) })
                        }
                        className="w-full studio-slider"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Aspect Ratio & Card Width */}
            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-100">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-600 block">社群比例預設</span>
                <div className="grid grid-cols-4 p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
                  {(
                    [
                      { id: 'auto', label: '自動' },
                      { id: '16:9', label: '16:9' },
                      { id: '4:3', label: '4:3' },
                      { id: '1:1', label: '1:1' },
                    ] as { id: AspectRatioMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ aspectRatio: opt.id })}
                      className={`py-1.5 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                        config.aspectRatio === opt.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-600 block">視窗寬度</span>
                <div className="grid grid-cols-3 p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
                  {(
                    [
                      { id: 'auto', label: '自動' },
                      { id: 'compact', label: '緊湊' },
                      { id: 'wide', label: '寬版' },
                    ] as { id: CardWidthMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ widthMode: opt.id })}
                      className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        config.widthMode === opt.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Padding & Outer Radius */}
            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="padding-range" className="font-medium text-slate-600">
                    外框內邊距 (Padding)
                  </label>
                  <span className="font-mono text-slate-700 tabular-nums">{config.padding} px</span>
                </div>
                <input
                  id="padding-range"
                  type="range"
                  min={16}
                  max={96}
                  step={4}
                  value={config.padding}
                  onChange={(e) => onChange({ padding: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="outer-radius-range" className="font-medium text-slate-600">
                    畫布外框圓角 (Outer Radius)
                  </label>
                  <span className="font-mono text-slate-700 tabular-nums">
                    {config.outerRadius} px
                  </span>
                </div>
                <input
                  id="outer-radius-range"
                  type="range"
                  min={0}
                  max={32}
                  step={2}
                  value={config.outerRadius}
                  onChange={(e) => onChange({ outerRadius: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'window' && (
          <>
            {/* Window Style & Font Family */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-600 block">視窗控制鈕</span>
                <div className="grid grid-cols-3 p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
                  {(
                    [
                      { id: 'mac', label: 'Mac' },
                      { id: 'windows', label: 'Win' },
                      { id: 'none', label: '隱藏' },
                    ] as { id: WindowStyle; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ windowStyle: opt.id })}
                      className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                        config.windowStyle === opt.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-600 block">程式碼字體</span>
                <select
                  value={config.fontFamily}
                  onChange={(e) => onChange({ fontFamily: e.target.value as FontFamilyId })}
                  className="w-full h-[34px] px-2.5 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 cursor-pointer"
                >
                  {FONT_FAMILIES.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Sliders */}
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="radius-range" className="font-medium text-slate-600">
                    視窗圓角 (Border Radius)
                  </label>
                  <span className="font-mono text-slate-700 tabular-nums">
                    {config.borderRadius} px
                  </span>
                </div>
                <input
                  id="radius-range"
                  type="range"
                  min={0}
                  max={32}
                  step={2}
                  value={config.borderRadius}
                  onChange={(e) => onChange({ borderRadius: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="shadow-range" className="font-medium text-slate-600">
                    外陰影深淺 (Drop Shadow)
                  </label>
                  <span className="font-mono text-slate-700 tabular-nums">
                    {config.shadowIntensity}%
                  </span>
                </div>
                <input
                  id="shadow-range"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={config.shadowIntensity}
                  onChange={(e) => onChange({ shadowIntensity: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="fontsize-range" className="font-medium text-slate-600">
                    程式碼字級 (Font Size)
                  </label>
                  <span className="font-mono text-slate-700 tabular-nums">{config.fontSize} px</span>
                </div>
                <input
                  id="fontsize-range"
                  type="range"
                  min={12}
                  max={20}
                  step={1}
                  value={config.fontSize}
                  onChange={(e) => onChange({ fontSize: Number(e.target.value) })}
                  className="w-full studio-slider"
                />
              </div>
            </div>

            {/* Line Numbers & Ligatures */}
            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between py-1">
                <span className="text-xs font-medium text-slate-700">顯示行號</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.showLineNumbers}
                  onClick={() => onChange({ showLineNumbers: !config.showLineNumbers })}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    config.showLineNumbers ? 'bg-slate-900' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                      config.showLineNumbers ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-xs font-medium text-slate-700">字體連字</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.fontLigatures}
                  onClick={() => onChange({ fontLigatures: !config.fontLigatures })}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    config.fontLigatures ? 'bg-slate-900' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                      config.fontLigatures ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Line Highlighting */}
            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label htmlFor="highlight-lines" className="text-xs font-medium text-slate-600">
                  重點行高亮 (例: 2, 5-8)
                </label>
                {config.highlightedLinesInput.trim() && (
                  <button
                    type="button"
                    onClick={() => onChange({ highlightedLinesInput: '' })}
                    className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    清除標記
                  </button>
                )}
              </div>
              <input
                id="highlight-lines"
                type="text"
                value={config.highlightedLinesInput}
                onChange={(e) => onChange({ highlightedLinesInput: e.target.value })}
                placeholder="輸入行號範圍，或直接點擊預覽區的行號"
                className="w-full h-9 px-3 font-mono text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
              />
            </div>
          </>
        )}

        {activeTab === 'meta' && (
          <>
            {/* Filename & Language Label */}
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-600 block">檔案名稱</span>
                <input
                  type="text"
                  value={config.filename}
                  onChange={(e) => onChange({ filename: e.target.value })}
                  placeholder="例如 app.js"
                  className="w-full h-9 px-3 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                />
              </label>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600">語言標籤</span>
                  <button
                    type="button"
                    onClick={() => onChange({ showLanguageLabel: !config.showLanguageLabel })}
                    title={config.showLanguageLabel ? '隱藏語言標籤' : '顯示語言標籤'}
                    className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                  >
                    {config.showLanguageLabel ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <input
                  type="text"
                  value={config.languageLabel}
                  disabled={!config.showLanguageLabel}
                  onChange={(e) => onChange({ languageLabel: e.target.value })}
                  placeholder="例如 TypeScript"
                  className="w-full h-9 px-3 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                />
              </div>
            </div>

            {/* Watermark */}
            <div className="space-y-2.5 pt-1 border-t border-slate-100">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-600 block">
                  個人署名 / 水印 (Twitter / GitHub)
                </span>
                <input
                  type="text"
                  value={config.watermark}
                  onChange={(e) => onChange({ watermark: e.target.value })}
                  placeholder="輸入 @username 或個人網址（留空則隱藏）"
                  className="w-full h-9 px-3 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-slate-500 block">圖示類型</span>
                  <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
                    {(
                      [
                        { id: 'github', label: 'GitHub' },
                        { id: 'twitter', label: 'X' },
                        { id: 'none', label: '無' },
                      ] as { id: WatermarkPlatform; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChange({ watermarkPlatform: opt.id })}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          config.watermarkPlatform === opt.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-slate-500 block">顯示位置</span>
                  <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg border border-slate-200/80">
                    {(
                      [
                        { id: 'window', label: '視窗內' },
                        { id: 'canvas', label: '畫布右下' },
                      ] as { id: WatermarkPlacement; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChange({ watermarkPlacement: opt.id })}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          config.watermarkPlacement === opt.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* One-Click Style Templates */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Wand2 className="w-3.5 h-3.5 text-slate-500" />
                <span>快速套用風格樣板</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STYLE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onChange(tpl.patch)}
                    className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-slate-400 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-slate-900">{tpl.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-snug">
                      {tpl.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
