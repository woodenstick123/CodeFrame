import { BACKGROUNDS, FONT_FAMILIES } from '../data/presets';
import type { BackgroundPreset, CardConfig, CodeTheme, ExportScale, TokenLine, TokenSpan } from '../types/card';
import { parseHighlightedLines, resolveScopeColor } from './highlighter';

export interface RenderResult {
  canvas: HTMLCanvasElement;
  logicalWidth: number;
  logicalHeight: number;
  pixelWidth: number;
  pixelHeight: number;
}

export function getActiveBackground(config: CardConfig): BackgroundPreset {
  if (config.backgroundId === 'custom') {
    if (config.customBgMode === 'gradient') {
      return {
        id: 'custom',
        name: '自訂漸層',
        kind: 'gradient',
        angle: config.customGradientAngle,
        colors: [config.customColor, config.customGradientEnd],
        css: `linear-gradient(${config.customGradientAngle}deg, ${config.customColor} 0%, ${config.customGradientEnd} 100%)`,
      };
    }
    return {
      id: 'custom',
      name: '自訂純色',
      kind: 'solid',
      colors: [config.customColor],
      css: config.customColor,
    };
  }
  return BACKGROUNDS.find((b) => b.id === config.backgroundId) ?? BACKGROUNDS[0];
}

export function getFontCss(config: CardConfig): string {
  return FONT_FAMILIES.find((f) => f.id === config.fontFamily)?.css ?? FONT_FAMILIES[0].css;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

export function getContrastTextForBackground(bg: BackgroundPreset, themeIsLight: boolean): string {
  if (bg.kind === 'transparent') {
    return themeIsLight ? 'rgba(15, 23, 42, 0.72)' : 'rgba(248, 250, 252, 0.85)';
  }
  if (bg.colors.length === 0) return 'rgba(255, 255, 255, 0.85)';

  // Average luminance of background colors
  let totalLum = 0;
  let count = 0;
  for (const hex of bg.colors) {
    const rgb = hexToRgb(hex);
    if (rgb) {
      const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
      totalLum += lum;
      count++;
    }
  }
  const avgLum = count > 0 ? totalLum / count : 0.2;
  return avgLum > 0.62 ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.85)';
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGradientBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  bg: BackgroundPreset
) {
  if (bg.kind === 'transparent') {
    return;
  }
  if (bg.kind === 'solid') {
    ctx.fillStyle = bg.colors[0] || '#0F172A';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  const angleRad = ((bg.angle ?? 135) - 90) * (Math.PI / 180);
  const cx = width / 2;
  const cy = height / 2;
  const halfDiag = Math.sqrt(width * width + height * height) / 2;
  const x0 = cx - Math.cos(angleRad) * halfDiag;
  const y0 = cy - Math.sin(angleRad) * halfDiag;
  const x1 = cx + Math.cos(angleRad) * halfDiag;
  const y1 = cy + Math.sin(angleRad) * halfDiag;

  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  const colors = bg.colors;
  colors.forEach((color, idx) => {
    grad.addColorStop(colors.length === 1 ? 0 : idx / (colors.length - 1), color);
  });
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawGitHubIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 24;
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  const path = new Path2D(
    'M12 0.297C5.37 0.297 0 5.67 0 12.297c0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'
  );
  ctx.fill(path);
  ctx.restore();
}

function drawTwitterXIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  const scale = size / 24;
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  const path = new Path2D(
    'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'
  );
  ctx.fill(path);
  ctx.restore();
}

interface WrappedVisualLine {
  lineNumber: number | null;
  sourceLineNumber: number;
  spans: TokenSpan[];
}

function wrapLinesForWidth(
  ctx: CanvasRenderingContext2D,
  lines: TokenLine[],
  maxTextWidth: number,
  fontSize: number,
  fontCss: string
): WrappedVisualLine[] {
  const result: WrappedVisualLine[] = [];

  lines.forEach((lineSpans, idx) => {
    const lineNum = idx + 1;
    if (lineSpans.length === 0) {
      result.push({ lineNumber: lineNum, sourceLineNumber: lineNum, spans: [] });
      return;
    }

    let currentLineSpans: TokenSpan[] = [];
    let currentWidth = 0;
    let isFirstRow = true;

    for (const span of lineSpans) {
      const stylePrefix = `${span.italic ? 'italic ' : ''}${span.bold ? '600 ' : '400 '}`;
      ctx.font = `${stylePrefix}${fontSize}px ${fontCss}`;

      const fullWidth = ctx.measureText(span.text).width;
      if (currentWidth + fullWidth <= maxTextWidth) {
        currentLineSpans.push(span);
        currentWidth += fullWidth;
      } else {
        let buffer = '';
        for (const char of span.text) {
          const charW = ctx.measureText(char).width;
          if (currentWidth + charW > maxTextWidth && (buffer.length > 0 || currentLineSpans.length > 0)) {
            if (buffer.length > 0) {
              currentLineSpans.push({ ...span, text: buffer });
              buffer = '';
            }
            result.push({
              lineNumber: isFirstRow ? lineNum : null,
              sourceLineNumber: lineNum,
              spans: currentLineSpans,
            });
            isFirstRow = false;
            currentLineSpans = [];
            currentWidth = 0;
          }
          buffer += char;
          currentWidth += charW;
        }
        if (buffer.length > 0) {
          currentLineSpans.push({ ...span, text: buffer });
        }
      }
    }

    result.push({
      lineNumber: isFirstRow ? lineNum : null,
      sourceLineNumber: lineNum,
      spans: currentLineSpans,
    });
  });

  return result;
}

export function computeAspectRatioCanvasSize(
  baseWidth: number,
  baseHeight: number,
  aspectRatio: CardConfig['aspectRatio']
): { width: number; height: number } {
  if (aspectRatio === 'auto') {
    return { width: baseWidth, height: baseHeight };
  }

  let targetRatio = 1;
  if (aspectRatio === '16:9') targetRatio = 16 / 9;
  else if (aspectRatio === '4:3') targetRatio = 4 / 3;
  else if (aspectRatio === '1:1') targetRatio = 1;

  const currentRatio = baseWidth / baseHeight;
  if (currentRatio > targetRatio) {
    return {
      width: Math.round(baseWidth),
      height: Math.round(baseWidth / targetRatio),
    };
  }
  return {
    width: Math.round(baseHeight * targetRatio),
    height: Math.round(baseHeight),
  };
}

export async function renderCardToCanvas(
  config: CardConfig,
  theme: CodeTheme,
  lines: TokenLine[],
  scale: ExportScale = 2
): Promise<RenderResult> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d')!;
  const fontSize = config.fontSize;
  const lineHeight = Math.round(fontSize * 1.65);
  const fontCss = getFontCss(config);

  mCtx.font = `400 ${fontSize}px ${fontCss}`;
  const digitWidth = mCtx.measureText('0').width;
  const lineNumDigits = Math.max(2, String(lines.length).length);
  const gutterWidth = config.showLineNumbers ? Math.ceil(lineNumDigits * digitWidth) + 22 : 0;

  let maxMeasuredLineWidth = 0;
  for (const line of lines) {
    let w = 0;
    for (const span of line) {
      const stylePrefix = `${span.italic ? 'italic ' : ''}${span.bold ? '600 ' : '400 '}`;
      mCtx.font = `${stylePrefix}${fontSize}px ${fontCss}`;
      w += mCtx.measureText(span.text).width;
    }
    if (w > maxMeasuredLineWidth) maxMeasuredLineWidth = w;
  }

  const horizontalCodePad = 24;
  const verticalCodePad = 20;

  let windowWidth: number;
  if (config.widthMode === 'compact') {
    windowWidth = 540;
  } else if (config.widthMode === 'wide') {
    windowWidth = 840;
  } else {
    const naturalWidth = Math.ceil(maxMeasuredLineWidth + gutterWidth + horizontalCodePad * 2 + 12);
    windowWidth = Math.max(460, Math.min(880, naturalWidth));
  }

  const maxTextWidth = Math.max(180, windowWidth - horizontalCodePad * 2 - gutterWidth);
  const wrappedLines = wrapLinesForWidth(mCtx, lines, maxTextWidth, fontSize, fontCss);
  const highlightedLines = parseHighlightedLines(config.highlightedLinesInput);

  const hasHeaderContent =
    config.windowStyle !== 'none' ||
    config.filename.trim().length > 0 ||
    (config.showLanguageLabel && config.languageLabel.trim().length > 0);
  const headerHeight = hasHeaderContent ? 44 : 0;

  const hasWatermark = config.watermark.trim().length > 0;
  const showWindowFooter = hasWatermark && config.watermarkPlacement === 'window';
  const footerHeight = showWindowFooter ? 36 : 0;

  const codeBlockHeight = Math.max(lineHeight, wrappedLines.length * lineHeight);
  const windowHeight = headerHeight + verticalCodePad * 2 + codeBlockHeight + footerHeight;

  const baseWidth = windowWidth + config.padding * 2;
  const baseHeight = windowHeight + config.padding * 2;
  const { width: logicalWidth, height: logicalHeight } = computeAspectRatioCanvasSize(
    baseWidth,
    baseHeight,
    config.aspectRatio
  );

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(logicalWidth * scale);
  canvas.height = Math.round(logicalHeight * scale);

  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  const bg = getActiveBackground(config);

  // Clip entire outer canvas if outerRadius > 0
  ctx.save();
  if (config.outerRadius > 0) {
    drawRoundedRectPath(ctx, 0, 0, logicalWidth, logicalHeight, config.outerRadius);
    ctx.clip();
  }

  // 1. Background
  drawGradientBackground(ctx, logicalWidth, logicalHeight, bg);

  const wx = Math.round((logicalWidth - windowWidth) / 2);
  const wy = Math.round((logicalHeight - windowHeight) / 2);

  // 2. Window Drop Shadow + Surface
  ctx.save();
  if (config.shadowIntensity > 0) {
    const ratio = config.shadowIntensity / 100;
    ctx.shadowColor = `rgba(2, 6, 23, ${(0.18 + ratio * 0.42).toFixed(2)})`;
    ctx.shadowBlur = Math.round(12 + ratio * 52);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.round(6 + ratio * 22);
  }
  drawRoundedRectPath(ctx, wx, wy, windowWidth, windowHeight, config.borderRadius);
  ctx.fillStyle = theme.windowBg;
  ctx.fill();
  ctx.restore();

  // 3. Clip inside rounded window for header, code, and footer
  ctx.save();
  drawRoundedRectPath(ctx, wx, wy, windowWidth, windowHeight, config.borderRadius);
  ctx.clip();

  // Header bar
  if (hasHeaderContent) {
    ctx.fillStyle = theme.headerBg;
    ctx.fillRect(wx, wy, windowWidth, headerHeight);

    ctx.fillStyle = theme.headerBorder;
    ctx.fillRect(wx, wy + headerHeight - 1, windowWidth, 1);

    const centerY = wy + headerHeight / 2;

    if (config.windowStyle === 'mac') {
      const dots = ['#FF5F56', '#FFBD2E', '#27C93F'];
      dots.forEach((dotColor, i) => {
        ctx.beginPath();
        ctx.arc(wx + 20 + i * 20, centerY, 6, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      });
    } else if (config.windowStyle === 'windows') {
      ctx.strokeStyle = theme.titleColor;
      ctx.lineWidth = 1.4;
      const rightStart = wx + windowWidth - 22;

      ctx.beginPath();
      ctx.moveTo(rightStart - 4, centerY - 4);
      ctx.lineTo(rightStart + 4, centerY + 4);
      ctx.moveTo(rightStart + 4, centerY - 4);
      ctx.lineTo(rightStart - 4, centerY + 4);
      ctx.stroke();

      const maxX = rightStart - 28;
      ctx.strokeRect(maxX - 4.5, centerY - 4.5, 9, 9);

      const minX = rightStart - 56;
      ctx.beginPath();
      ctx.moveTo(minX - 5, centerY);
      ctx.lineTo(minX + 5, centerY);
      ctx.stroke();
    }

    if (config.filename.trim().length > 0) {
      ctx.font = '500 12.5px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
      ctx.fillStyle = theme.titleColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(config.filename.trim(), wx + windowWidth / 2, centerY + 0.5);
    }

    if (config.showLanguageLabel && config.languageLabel.trim().length > 0) {
      const label = config.languageLabel.trim();
      ctx.font = `500 11px ${fontCss}`;
      const labelW = ctx.measureText(label).width + 16;
      const labelH = 22;
      const rightOffset = config.windowStyle === 'windows' ? 100 : 16;
      const lx = wx + windowWidth - rightOffset - labelW;
      const ly = centerY - labelH / 2;

      drawRoundedRectPath(ctx, lx, ly, labelW, labelH, 6);
      ctx.fillStyle = theme.langLabelBg;
      ctx.fill();

      ctx.fillStyle = theme.langLabelText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + labelW / 2, centerY + 0.5);
    }
  }

  // Code lines
  const codeStartY = wy + headerHeight + verticalCodePad;
  const codeStartX = wx + horizontalCodePad;

  wrappedLines.forEach((vLine, rowIdx) => {
    const rowTopY = codeStartY + rowIdx * lineHeight;
    const baselineY = rowTopY + lineHeight / 2;
    const isHighlighted = highlightedLines.has(vLine.sourceLineNumber);

    if (isHighlighted) {
      ctx.fillStyle = theme.highlightBg;
      ctx.fillRect(wx, rowTopY, windowWidth, lineHeight);
      ctx.fillStyle = theme.highlightAccent;
      ctx.fillRect(wx, rowTopY, 3, lineHeight);
    }

    if (config.showLineNumbers && vLine.lineNumber !== null) {
      ctx.font = `400 ${fontSize}px ${fontCss}`;
      ctx.fillStyle = isHighlighted ? theme.highlightAccent : theme.lineNumberColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(vLine.lineNumber), codeStartX + gutterWidth - 20, baselineY);
    }

    let cursorX = codeStartX + gutterWidth;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (const span of vLine.spans) {
      const stylePrefix = `${span.italic ? 'italic ' : ''}${span.bold ? '600 ' : '400 '}`;
      ctx.font = `${stylePrefix}${fontSize}px ${fontCss}`;
      ctx.fillStyle = resolveScopeColor(span.scope, theme);
      ctx.fillText(span.text, cursorX, baselineY);
      cursorX += ctx.measureText(span.text).width;
    }
  });

  // Footer watermark inside window
  if (showWindowFooter) {
    const footerY = wy + windowHeight - footerHeight;
    ctx.fillStyle = theme.headerBorder;
    ctx.fillRect(wx + horizontalCodePad, footerY, windowWidth - horizontalCodePad * 2, 1);

    const centerFooterY = footerY + footerHeight / 2;
    const text = config.watermark.trim();
    ctx.font = '500 12px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
    ctx.fillStyle = theme.watermarkColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const rightEdge = wx + windowWidth - horizontalCodePad;
    ctx.fillText(text, rightEdge, centerFooterY + 0.5);

    if (config.watermarkPlatform !== 'none') {
      const textWidth = ctx.measureText(text).width;
      const iconSize = 13;
      const iconX = rightEdge - textWidth - iconSize - 7;
      const iconY = centerFooterY - iconSize / 2;
      if (config.watermarkPlatform === 'github') {
        drawGitHubIcon(ctx, iconX, iconY, iconSize, theme.watermarkColor);
      } else if (config.watermarkPlatform === 'twitter') {
        drawTwitterXIcon(ctx, iconX, iconY, iconSize, theme.watermarkColor);
      }
    }
  }

  ctx.restore();

  // 4. Crisp 1px window border stroke
  ctx.save();
  drawRoundedRectPath(ctx, wx + 0.5, wy + 0.5, windowWidth - 1, windowHeight - 1, config.borderRadius);
  ctx.strokeStyle = theme.windowBorder;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // 5. Canvas-corner watermark (when placement === 'canvas')
  if (hasWatermark && config.watermarkPlacement === 'canvas') {
    const text = config.watermark.trim();
    const watermarkColor = getContrastTextForBackground(bg, theme.isLight);
    const marginX = Math.max(16, Math.min(28, config.padding * 0.45));
    const marginY = Math.max(14, Math.min(24, config.padding * 0.4));
    const rightEdge = logicalWidth - marginX;
    const centerY = logicalHeight - marginY;

    ctx.font = '600 12px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
    ctx.fillStyle = watermarkColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, rightEdge, centerY + 0.5);

    if (config.watermarkPlatform !== 'none') {
      const textWidth = ctx.measureText(text).width;
      const iconSize = 13;
      const iconX = rightEdge - textWidth - iconSize - 7;
      const iconY = centerY - iconSize / 2;
      if (config.watermarkPlatform === 'github') {
        drawGitHubIcon(ctx, iconX, iconY, iconSize, watermarkColor);
      } else if (config.watermarkPlatform === 'twitter') {
        drawTwitterXIcon(ctx, iconX, iconY, iconSize, watermarkColor);
      }
    }
  }

  ctx.restore();

  return {
    canvas,
    logicalWidth,
    logicalHeight,
    pixelWidth: canvas.width,
    pixelHeight: canvas.height,
  };
}

export async function exportCardAsPngBlob(
  config: CardConfig,
  theme: CodeTheme,
  lines: TokenLine[],
  scale: ExportScale
): Promise<{ blob: Blob; width: number; height: number }> {
  const result = await renderCardToCanvas(config, theme, lines, scale);
  return new Promise((resolve, reject) => {
    result.canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('無法生成 PNG 圖片檔案'));
          return;
        }
        resolve({ blob, width: result.pixelWidth, height: result.pixelHeight });
      },
      'image/png',
      1.0
    );
  });
}
