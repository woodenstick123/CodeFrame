import { useState } from 'react';
import type { CardConfig, CodeTheme, ExportScale, StageBackdrop, TokenLine } from '../types/card';
import {
  getActiveBackground,
  getContrastTextForBackground,
  getFontCss,
} from '../utils/canvasRenderer';
import { parseHighlightedLines, resolveScopeColor } from '../utils/highlighter';

type PreviewZoom = 'fit' | 0.75 | 1;

interface CardPreviewProps {
  config: CardConfig;
  theme: CodeTheme;
  tokenLines: TokenLine[];
  stageBackdrop: StageBackdrop;
  onChangeStageBackdrop: (backdrop: StageBackdrop) => void;
  exportScale: ExportScale;
  dimensions: {
    logicalWidth: number;
    logicalHeight: number;
    pixelWidth: number;
    pixelHeight: number;
  } | null;
  onToggleHighlightLine: (lineNumber: number) => void;
}

export function CardPreview({
  config,
  theme,
  tokenLines,
  stageBackdrop,
  onChangeStageBackdrop,
  exportScale,
  dimensions,
  onToggleHighlightLine,
}: CardPreviewProps) {
  const [zoom, setZoom] = useState<PreviewZoom>('fit');

  const activeBg = getActiveBackground(config);
  const lineHeight = Math.round(config.fontSize * 1.65);
  const fontCss = getFontCss(config);
  const highlightedLines = parseHighlightedLines(config.highlightedLinesInput);

  const hasHeaderContent =
    config.windowStyle !== 'none' ||
    config.filename.trim().length > 0 ||
    (config.showLanguageLabel && config.languageLabel.trim().length > 0);

  const hasWatermark = config.watermark.trim().length > 0;
  const showWindowFooter = hasWatermark && config.watermarkPlacement === 'window';
  const showCanvasFooter = hasWatermark && config.watermarkPlacement === 'canvas';
  const canvasWatermarkColor = getContrastTextForBackground(activeBg, theme.isLight);

  const shadowAlpha = (0.18 + (config.shadowIntensity / 100) * 0.42).toFixed(2);
  const shadowBlur = Math.round(12 + (config.shadowIntensity / 100) * 52);
  const shadowY = Math.round(6 + (config.shadowIntensity / 100) * 22);
  const boxShadow =
    config.shadowIntensity > 0
      ? `0 ${shadowY}px ${shadowBlur}px rgba(2, 6, 23, ${shadowAlpha})`
      : 'none';

  const windowWidthStyle =
    config.widthMode === 'compact'
      ? '540px'
      : config.widthMode === 'wide'
      ? '840px'
      : undefined;

  const stageBgClass =
    stageBackdrop === 'dark'
      ? 'studio-dot-grid-dark'
      : stageBackdrop === 'checker'
      ? 'studio-checkerboard'
      : 'studio-dot-grid-light';

  const stageTextClass = stageBackdrop === 'dark' ? 'text-slate-400' : 'text-slate-500';

  const outerMinSizeStyle =
    config.aspectRatio !== 'auto' && dimensions
      ? {
          width: `${dimensions.logicalWidth}px`,
          height: `${dimensions.logicalHeight}px`,
        }
      : undefined;

  const zoomStyle =
    zoom === 'fit'
      ? undefined
      : {
          transform: `scale(${zoom})`,
          transformOrigin: 'center center',
        };

  return (
    <main
      className={`flex-1 min-w-0 flex flex-col lg:h-[calc(100vh-3.5rem)] ${stageBgClass} transition-colors duration-200`}
    >
      {/* Stage Top Utility Row */}
      <div className="px-5 pt-4 pb-2 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className={`text-xs flex items-center gap-2 tabular-nums ${stageTextClass}`}>
          <span>即時預覽</span>
          {dimensions && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                輸出 {dimensions.pixelWidth} × {dimensions.pixelHeight} px ({exportScale}x)
              </span>
            </>
          )}
          {config.showLineNumbers && (
            <>
              <span aria-hidden="true" className="hidden xl:inline">
                ·
              </span>
              <span className="hidden xl:inline">點擊行號可標記重點行</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-0.5 p-0.5 bg-white/90 backdrop-blur-xs rounded-lg border border-slate-200/90 shadow-2xs"
            role="group"
            aria-label="預覽縮放比例"
          >
            {(
              [
                { id: 'fit', label: '適應' },
                { id: 0.75, label: '75%' },
                { id: 1, label: '100%' },
              ] as { id: PreviewZoom; label: string }[]
            ).map((z) => (
              <button
                key={String(z.id)}
                type="button"
                onClick={() => setZoom(z.id)}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  zoom === z.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>

          <div
            className="flex items-center gap-0.5 p-0.5 bg-white/90 backdrop-blur-xs rounded-lg border border-slate-200/90 shadow-2xs"
            role="group"
            aria-label="預覽畫布背景"
          >
            {(
              [
                { id: 'light', label: '淺色畫布' },
                { id: 'dark', label: '深色畫布' },
                { id: 'checker', label: '透明格紋' },
              ] as { id: StageBackdrop; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeStageBackdrop(item.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  stageBackdrop === item.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Centered Card Viewport */}
      <div className="flex-1 overflow-auto thin-scrollbar p-4 sm:p-8 flex items-center justify-center">
        <div
          className={`relative shrink-0 flex items-center justify-center transition-all duration-150 ${
            activeBg.kind === 'transparent' ? 'ring-1 ring-dashed ring-slate-400/50' : ''
          } ${zoom === 'fit' ? 'max-w-full' : ''}`}
          style={{
            padding: config.aspectRatio === 'auto' ? `${config.padding}px` : undefined,
            borderRadius: `${config.outerRadius}px`,
            background: activeBg.kind === 'transparent' ? 'transparent' : activeBg.css,
            ...outerMinSizeStyle,
            ...zoomStyle,
          }}
        >
          {/* Inner Code Window */}
          <div
            className="overflow-hidden transition-shadow duration-150"
            style={{
              backgroundColor: theme.windowBg,
              borderRadius: `${config.borderRadius}px`,
              boxShadow,
              border: `1px solid ${theme.windowBorder}`,
              width: windowWidthStyle,
              minWidth: config.widthMode === 'auto' ? '460px' : undefined,
              maxWidth: config.widthMode === 'auto' ? '880px' : undefined,
            }}
          >
            {/* Window Title Bar */}
            {hasHeaderContent && (
              <div
                className="relative h-11 px-4 flex items-center justify-between select-none"
                style={{
                  backgroundColor: theme.headerBg,
                  borderBottom: `1px solid ${theme.headerBorder}`,
                }}
              >
                <div className="flex items-center gap-2 min-w-[64px]">
                  {config.windowStyle === 'mac' && (
                    <>
                      <span className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                      <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                      <span className="w-3 h-3 rounded-full bg-[#27C93F]" />
                    </>
                  )}
                </div>

                {config.filename.trim().length > 0 && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 text-[12.5px] font-medium truncate max-w-[45%]"
                    style={{ color: theme.titleColor }}
                  >
                    {config.filename.trim()}
                  </div>
                )}

                <div className="flex items-center gap-3">
                  {config.showLanguageLabel && config.languageLabel.trim().length > 0 && (
                    <span
                      className="px-2 py-0.5 rounded-md font-mono text-[11px] font-medium leading-tight"
                      style={{
                        backgroundColor: theme.langLabelBg,
                        color: theme.langLabelText,
                      }}
                    >
                      {config.languageLabel.trim()}
                    </span>
                  )}

                  {config.windowStyle === 'windows' && (
                    <div
                      className="flex items-center gap-4 pl-2"
                      style={{ color: theme.titleColor }}
                      aria-hidden="true"
                    >
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <line x1="0" y1="5" x2="10" y2="5" stroke="currentColor" strokeWidth="1.3" />
                      </svg>
                      <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                        <rect x="0.7" y="0.7" width="7.6" height="7.6" stroke="currentColor" strokeWidth="1.3" />
                      </svg>
                      <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                        <line x1="0.8" y1="0.8" x2="8.2" y2="8.2" stroke="currentColor" strokeWidth="1.3" />
                        <line x1="8.2" y1="0.8" x2="0.8" y2="8.2" stroke="currentColor" strokeWidth="1.3" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Code Body */}
            <div className="py-5 overflow-x-auto thin-scrollbar">
              <div
                style={{
                  fontFamily: fontCss,
                  fontSize: `${config.fontSize}px`,
                  lineHeight: `${lineHeight}px`,
                  fontVariantLigatures: config.fontLigatures ? 'normal' : 'none',
                }}
              >
                {tokenLines.map((line, lineIdx) => {
                  const lineNumber = lineIdx + 1;
                  const isHighlighted = highlightedLines.has(lineNumber);

                  return (
                    <div
                      key={lineIdx}
                      className="relative flex items-start px-6 transition-colors"
                      style={{
                        backgroundColor: isHighlighted ? theme.highlightBg : undefined,
                      }}
                    >
                      {isHighlighted && (
                        <span
                          className="absolute left-0 top-0 bottom-0 w-[3px]"
                          style={{ backgroundColor: theme.highlightAccent }}
                          aria-hidden="true"
                        />
                      )}

                      {config.showLineNumbers && (
                        <button
                          type="button"
                          onClick={() => onToggleHighlightLine(lineNumber)}
                          title={`點擊${isHighlighted ? '取消' : '標記'}第 ${lineNumber} 行高亮`}
                          className="select-none shrink-0 text-right pr-5 tabular-nums cursor-pointer hover:opacity-80 focus:outline-none"
                          style={{
                            color: isHighlighted ? theme.highlightAccent : theme.lineNumberColor,
                            minWidth: `${Math.max(2, String(tokenLines.length).length) + 1.4}ch`,
                          }}
                        >
                          {lineNumber}
                        </button>
                      )}

                      <div className="flex-1 min-w-0 whitespace-pre-wrap break-all">
                        {line.length === 0 ? (
                          <span>{'\u00A0'}</span>
                        ) : (
                          line.map((span, spanIdx) => (
                            <span
                              key={spanIdx}
                              style={{
                                color: resolveScopeColor(span.scope, theme),
                                fontStyle: span.italic ? 'italic' : 'normal',
                                fontWeight: span.bold ? 600 : 400,
                              }}
                            >
                              {span.text}
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer Watermark inside Window */}
            {showWindowFooter && (
              <div className="px-6">
                <div
                  className="h-9 flex items-center justify-end gap-1.5 text-xs font-medium"
                  style={{
                    borderTop: `1px solid ${theme.headerBorder}`,
                    color: theme.watermarkColor,
                  }}
                >
                  {config.watermarkPlatform === 'github' && (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 0.297C5.37 0.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                    </svg>
                  )}
                  {config.watermarkPlatform === 'twitter' && (
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  )}
                  <span>{config.watermark.trim()}</span>
                </div>
              </div>
            )}
          </div>

          {/* Canvas Corner Watermark */}
          {showCanvasFooter && (
            <div
              className="absolute flex items-center gap-1.5 text-xs font-semibold select-none pointer-events-none"
              style={{
                right: `${Math.max(16, Math.min(28, config.padding * 0.45))}px`,
                bottom: `${Math.max(10, Math.min(18, config.padding * 0.35))}px`,
                color: canvasWatermarkColor,
              }}
            >
              {config.watermarkPlatform === 'github' && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0.297C5.37 0.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
              )}
              {config.watermarkPlatform === 'twitter' && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              )}
              <span>{config.watermark.trim()}</span>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
