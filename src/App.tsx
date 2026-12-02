import { useCallback, useEffect, useMemo, useState } from 'react';
import { CardPreview } from './components/CardPreview';
import { ControlPanel } from './components/ControlPanel';
import { Header } from './components/Header';
import { DEFAULT_CARD_CONFIG, LANGUAGES, THEMES } from './data/presets';
import type { CardConfig, ExportScale, LanguageId, StageBackdrop } from './types/card';
import { exportCardAsPngBlob, renderCardToCanvas } from './utils/canvasRenderer';
import {
  dedentCode,
  formatHighlightedLines,
  parseHighlightedLines,
  tokenizeCode,
} from './utils/highlighter';

const STORAGE_CONFIG_KEY = 'codeframe_config_v2';
const STORAGE_SCALE_KEY = 'codeframe_scale_v2';

function loadSavedConfig(): CardConfig {
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return DEFAULT_CARD_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CardConfig>;
    return { ...DEFAULT_CARD_CONFIG, ...parsed };
  } catch {
    return DEFAULT_CARD_CONFIG;
  }
}

function loadSavedScale(): ExportScale {
  try {
    const raw = localStorage.getItem(STORAGE_SCALE_KEY);
    if (raw === '1' || raw === '2' || raw === '3') {
      return Number(raw) as ExportScale;
    }
    return 2;
  } catch {
    return 2;
  }
}

export default function App() {
  const [config, setConfig] = useState<CardConfig>(loadSavedConfig);
  const [exportScale, setExportScale] = useState<ExportScale>(loadSavedScale);
  const [stageBackdrop, setStageBackdrop] = useState<StageBackdrop>('light');
  const [copyState, setCopyState] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');
  const [isExporting, setIsExporting] = useState(false);
  const [dimensions, setDimensions] = useState<{
    logicalWidth: number;
    logicalHeight: number;
    pixelWidth: number;
    pixelHeight: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCALE_KEY, String(exportScale));
    } catch {
      // Ignore storage quota errors
    }
  }, [exportScale]);

  const activeTheme = useMemo(
    () => THEMES.find((t) => t.id === config.themeId) ?? THEMES[0],
    [config.themeId]
  );

  const tokenLines = useMemo(
    () => tokenizeCode(config.code, config.language),
    [config.code, config.language]
  );

  useEffect(() => {
    let cancelled = false;
    const updateDimensions = async () => {
      try {
        const res = await renderCardToCanvas(config, activeTheme, tokenLines, exportScale);
        if (!cancelled) {
          setDimensions({
            logicalWidth: res.logicalWidth,
            logicalHeight: res.logicalHeight,
            pixelWidth: res.pixelWidth,
            pixelHeight: res.pixelHeight,
          });
        }
      } catch {
        // Ignore transient font/canvas measurement errors
      }
    };
    updateDimensions();
    return () => {
      cancelled = true;
    };
  }, [config, activeTheme, tokenLines, exportScale]);

  const handleChangeConfig = useCallback((patch: Partial<CardConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectLanguage = useCallback((langId: LanguageId) => {
    const nextLang = LANGUAGES.find((l) => l.id === langId);
    if (!nextLang) return;

    setConfig((prev) => {
      const isDefaultSample = LANGUAGES.some((l) => l.sampleCode === prev.code) || !prev.code.trim();
      const isDefaultFilename =
        LANGUAGES.some((l) => l.defaultFilename === prev.filename) || !prev.filename.trim();
      return {
        ...prev,
        language: langId,
        languageLabel: nextLang.label,
        filename: isDefaultFilename ? nextLang.defaultFilename : prev.filename,
        code: isDefaultSample ? nextLang.sampleCode : prev.code,
        highlightedLinesInput: isDefaultSample ? '' : prev.highlightedLinesInput,
      };
    });
  }, []);

  const handleLoadSample = useCallback(() => {
    const currentLang = LANGUAGES.find((l) => l.id === config.language);
    if (!currentLang) return;
    setConfig((prev) => ({
      ...prev,
      code: currentLang.sampleCode,
      filename: currentLang.defaultFilename,
      languageLabel: currentLang.label,
      highlightedLinesInput: '',
    }));
  }, [config.language]);

  const handleDedentCode = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      code: dedentCode(prev.code),
    }));
  }, []);

  const handleToggleHighlightLine = useCallback((lineNumber: number) => {
    setConfig((prev) => {
      const set = parseHighlightedLines(prev.highlightedLinesInput);
      if (set.has(lineNumber)) {
        set.delete(lineNumber);
      } else {
        set.add(lineNumber);
      }
      return {
        ...prev,
        highlightedLinesInput: formatHighlightedLines(set),
      };
    });
  }, []);

  const handleReset = useCallback(() => {
    setConfig(DEFAULT_CARD_CONFIG);
    setExportScale(2);
    setStageBackdrop('light');
  }, []);

  const handleDownloadPng = useCallback(async () => {
    setIsExporting(true);
    try {
      const { blob } = await exportCardAsPngBlob(config, activeTheme, tokenLines, exportScale);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const baseName = config.filename.trim().replace(/\.[^.]+$/, '') || 'codeframe-card';
      link.href = url;
      link.download = `${baseName}-${exportScale}x.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setIsExporting(false);
    }
  }, [config, activeTheme, tokenLines, exportScale]);

  const handleCopyImage = useCallback(async () => {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
      setCopyState('error');
      setTimeout(() => setCopyState('idle'), 2600);
      return;
    }

    setCopyState('copying');
    try {
      const blobPromise = exportCardAsPngBlob(config, activeTheme, tokenLines, exportScale).then(
        (res) => res.blob
      );
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': blobPromise,
        }),
      ]);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2200);
    } catch {
      setCopyState('error');
      setTimeout(() => setCopyState('idle'), 2600);
    }
  }, [config, activeTheme, tokenLines, exportScale]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isMod = e.metaKey || e.ctrlKey;
      if (!isMod) return;

      if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleDownloadPng();
      } else if (e.shiftKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopyImage();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDownloadPng, handleCopyImage]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        exportScale={exportScale}
        onChangeScale={setExportScale}
        onReset={handleReset}
        onCopyImage={handleCopyImage}
        onDownloadPng={handleDownloadPng}
        copyState={copyState}
        isExporting={isExporting}
      />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <ControlPanel
          config={config}
          onChange={handleChangeConfig}
          onSelectLanguage={handleSelectLanguage}
          onLoadSample={handleLoadSample}
          onDedentCode={handleDedentCode}
        />

        <CardPreview
          config={config}
          theme={activeTheme}
          tokenLines={tokenLines}
          stageBackdrop={stageBackdrop}
          onChangeStageBackdrop={setStageBackdrop}
          exportScale={exportScale}
          dimensions={dimensions}
          onToggleHighlightLine={handleToggleHighlightLine}
        />
      </div>
    </div>
  );
}
