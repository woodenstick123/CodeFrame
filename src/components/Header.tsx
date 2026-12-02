import { Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ExportScale } from '../types/card';

interface HeaderProps {
  exportScale: ExportScale;
  onChangeScale: (scale: ExportScale) => void;
  onReset: () => void;
  onCopyImage: () => void;
  onDownloadPng: () => void;
  copyState: 'idle' | 'copying' | 'copied' | 'error';
  isExporting: boolean;
}

export function Header({
  exportScale,
  onChangeScale,
  onReset,
  onCopyImage,
  onDownloadPng,
  copyState,
  isExporting,
}: HeaderProps) {
  return (
    <header className="h-14 shrink-0 border-b border-slate-200 bg-white px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2.5 shrink-0">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-slate-900 shrink-0"
        >
          <rect x="2" y="3" width="20" height="18" rx="4" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9.5 9L6.5 12L9.5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.5 9L17.5 12L14.5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          CodeFrame
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div
          className="hidden sm:flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-lg border border-slate-200/80"
          role="group"
          aria-label="匯出解析度倍率"
        >
          {([1, 2, 3] as ExportScale[]).map((scale) => (
            <button
              key={scale}
              type="button"
              onClick={() => onChangeScale(scale)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                exportScale === scale
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {scale}x
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onReset}
          title="重設為預設樣式"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden md:inline">重設</span>
        </button>

        <button
          type="button"
          onClick={onCopyImage}
          disabled={copyState === 'copying'}
          title="複製高解析度 PNG 至剪貼簿 (Ctrl/Cmd + Shift + C)"
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            copyState === 'copied'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : copyState === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-700'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          {copyState === 'copied' ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>已複製圖片</span>
            </>
          ) : copyState === 'error' ? (
            <span>複製失敗，請改用下載</span>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>{copyState === 'copying' ? '處理中...' : '複製圖片'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onDownloadPng}
          disabled={isExporting}
          title="下載高解析度 PNG 圖片 (Ctrl/Cmd + S)"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 active:bg-slate-950 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isExporting ? '匯出中...' : '下載 PNG'}</span>
        </button>
      </div>
    </header>
  );
}
