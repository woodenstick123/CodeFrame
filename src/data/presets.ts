import type {
  BackgroundPreset,
  CardConfig,
  CodeTheme,
  FontFamilyId,
  LanguageOption,
  StyleTemplate,
} from '../types/card';

export const FONT_FAMILIES: { id: FontFamilyId; label: string; css: string }[] = [
  {
    id: 'jetbrains',
    label: 'JetBrains Mono',
    css: '"JetBrains Mono", "Fira Code", ui-monospace, monospace',
  },
  {
    id: 'fira',
    label: 'Fira Code',
    css: '"Fira Code", "JetBrains Mono", ui-monospace, monospace',
  },
  {
    id: 'system',
    label: '系統等寬字體',
    css: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
];

export const LANGUAGES: LanguageOption[] = [
  {
    id: 'javascript',
    hljsId: 'javascript',
    label: 'JavaScript',
    defaultFilename: 'debounce.js',
    sampleCode: `// 高效能防抖函式實作
export function debounce(fn, delay = 250) {
  let timer = null;

  return function (...args) {
    if (timer) clearTimeout(timer);

    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };
}`,
  },
  {
    id: 'typescript',
    hljsId: 'typescript',
    label: 'TypeScript',
    defaultFilename: 'useFetch.ts',
    sampleCode: `interface FetchState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

export async function fetchJSON<T>(url: string): Promise<FetchState<T>> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return { data: await res.json(), loading: false, error: null };
  } catch (err) {
    return { data: null, loading: false, error: err as Error };
  }
}`,
  },
  {
    id: 'python',
    hljsId: 'python',
    label: 'Python',
    defaultFilename: 'cache_lru.py',
    sampleCode: `from functools import lru_cache
from dataclasses import dataclass

@dataclass(frozen=True)
class Vector2D:
    x: float
    y: float

    def magnitude(self) -> float:
        return (self.x ** 2 + self.y ** 2) ** 0.5

@lru_cache(maxsize=128)
def fibonacci(n: int) -> int:
    if n < 2:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)`,
  },
  {
    id: 'html',
    hljsId: 'xml',
    label: 'HTML',
    defaultFilename: 'card.html',
    sampleCode: `<article class="profile-card">
  <header class="card-header">
    <img src="/avatar.png" alt="Developer Avatar" />
    <div>
      <h2>林思翰 · Frontend Engineer</h2>
      <p>Crafting clean interfaces & design systems</p>
    </div>
  </header>
  <a href="#portfolio" class="cta-link">瀏覽作品集</a>
</article>`,
  },
  {
    id: 'css',
    hljsId: 'css',
    label: 'CSS',
    defaultFilename: 'glass.css',
    sampleCode: `.glass-surface {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 16px;
  box-shadow: 0 20px 45px -12px rgba(15, 23, 42, 0.25);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}`,
  },
  {
    id: 'cpp',
    hljsId: 'cpp',
    label: 'C++',
    defaultFilename: 'binary_search.cpp',
    sampleCode: `#include <vector>
#include <optional>

std::optional<size_t> binary_search(const std::vector<int>& nums, int target) {
    size_t left = 0, right = nums.size();
    while (left < right) {
        size_t mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid;
    }
    return std::nullopt;
}`,
  },
  {
    id: 'java',
    hljsId: 'java',
    label: 'Java',
    defaultFilename: 'RateLimiter.java',
    sampleCode: `import java.time.Instant;
import java.util.concurrent.atomic.AtomicInteger;

public class RateLimiter {
    private final int maxRequests;
    private final AtomicInteger count = new AtomicInteger(0);
    private Instant windowStart = Instant.now();

    public RateLimiter(int maxRequests) {
        this.maxRequests = maxRequests;
    }

    public synchronized boolean allowRequest() {
        return count.incrementAndGet() <= maxRequests;
    }
}`,
  },
  {
    id: 'sql',
    hljsId: 'sql',
    label: 'SQL',
    defaultFilename: 'monthly_revenue.sql',
    sampleCode: `SELECT
  DATE_TRUNC('month', created_at) AS billing_month,
  COUNT(DISTINCT user_id) AS active_customers,
  ROUND(SUM(amount_cents) / 100.0, 2) AS total_revenue
FROM invoices
WHERE status = 'paid'
  AND created_at >= CURRENT_DATE - INTERVAL '6 months'
GROUP BY 1
ORDER BY billing_month DESC;`,
  },
  {
    id: 'json',
    hljsId: 'json',
    label: 'JSON',
    defaultFilename: 'tsconfig.json',
    sampleCode: `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"]
}`,
  },
  {
    id: 'go',
    hljsId: 'go',
    label: 'Go',
    defaultFilename: 'worker.go',
    sampleCode: `package main

import (
	"context"
	"fmt"
	"time"
)

func runWorker(ctx context.Context, jobs <-chan int) {
	for {
		select {
		case <-ctx.Done():
			return
		case id := <-jobs:
			fmt.Printf("Processing job #%d at %s\\n", id, time.Now().Format(time.Kitchen))
		}
	}
}`,
  },
  {
    id: 'rust',
    hljsId: 'rust',
    label: 'Rust',
    defaultFilename: 'retry.rs',
    sampleCode: `use std::time::Duration;

pub async fn retry_with_backoff<F, Fut, T, E>(
    mut task: F,
    attempts: usize,
) -> Result<T, E>
where
    F: FnMut() -> Fut,
    Fut: std::future::Future<Output = Result<T, E>>,
{
    for i in 0..attempts {
        match task().await {
            Ok(val) => return Ok(val),
            Err(err) if i + 1 == attempts => return Err(err),
            Err(_) => tokio::time::sleep(Duration::from_millis(100 * (1 << i))).await,
        }
    }
    unreachable!()
}`,
  },
  {
    id: 'bash',
    hljsId: 'bash',
    label: 'Bash / Shell',
    defaultFilename: 'deploy.sh',
    sampleCode: `#!/usr/bin/env bash
set -euo pipefail

APP_ENV="\${1:-production}"
echo "Building bundle for \$APP_ENV..."

npm ci --silent
npm run build

rsync -az --delete ./dist/ deploy@server:/var/www/app/`,
  },
  {
    id: 'swift',
    hljsId: 'swift',
    label: 'Swift',
    defaultFilename: 'ImageLoader.swift',
    sampleCode: `import Foundation

actor ImageCache {
    private var storage: [URL: Data] = [:]

    func data(for url: URL) async throws -> Data {
        if let cached = storage[url] {
            return cached
        }
        let (data, _) = try await URLSession.shared.data(from: url)
        storage[url] = data
        return data
    }
}`,
  },
  {
    id: 'yaml',
    hljsId: 'yaml',
    label: 'YAML',
    defaultFilename: 'ci.yml',
    sampleCode: `name: Production CI
on:
  push:
    branches: [main]

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci && npm run build`,
  },
  {
    id: 'markdown',
    hljsId: 'markdown',
    label: 'Markdown',
    defaultFilename: 'CHANGELOG.md',
    sampleCode: `# Release v2.4.0

## Highlights
- Added **2x & 3x Retina PNG** export via Canvas renderer
- Improved syntax highlighting for \`TypeScript\` and \`Rust\`

> Tip: Click any line number in the preview to highlight key lines.`,
  },
];

export const THEMES: CodeTheme[] = [
  {
    id: 'one-dark-pro',
    name: 'One Dark Pro',
    isLight: false,
    windowBg: '#282C34',
    headerBg: '#242830',
    headerBorder: 'rgba(255, 255, 255, 0.07)',
    windowBorder: 'rgba(255, 255, 255, 0.11)',
    titleColor: '#9DA5B4',
    lineNumberColor: '#4B5263',
    watermarkColor: '#7F8796',
    langLabelBg: 'rgba(255, 255, 255, 0.08)',
    langLabelText: '#ABB2BF',
    highlightBg: 'rgba(97, 175, 239, 0.12)',
    highlightAccent: '#61AFEF',
    text: '#ABB2BF',
    tokens: {
      keyword: '#C678DD',
      builtIn: '#E5C07B',
      type: '#E5C07B',
      literal: '#D19A66',
      number: '#D19A66',
      string: '#98C379',
      regexp: '#56B6C2',
      variable: '#E06C75',
      params: '#ABB2BF',
      function: '#61AFEF',
      classTitle: '#E5C07B',
      comment: '#5C6370',
      meta: '#61AFEF',
      attr: '#D19A66',
      tag: '#E06C75',
      selector: '#E06C75',
      property: '#56B6C2',
      operator: '#56B6C2',
      punctuation: '#ABB2BF',
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    isLight: false,
    windowBg: '#282A36',
    headerBg: '#222430',
    headerBorder: 'rgba(255, 255, 255, 0.08)',
    windowBorder: 'rgba(255, 255, 255, 0.12)',
    titleColor: '#9599B3',
    lineNumberColor: '#6272A4',
    watermarkColor: '#8191C4',
    langLabelBg: 'rgba(189, 147, 249, 0.14)',
    langLabelText: '#BD93F9',
    highlightBg: 'rgba(189, 147, 249, 0.13)',
    highlightAccent: '#BD93F9',
    text: '#F8F8F2',
    tokens: {
      keyword: '#FF79C6',
      builtIn: '#8BE9FD',
      type: '#8BE9FD',
      literal: '#BD93F9',
      number: '#BD93F9',
      string: '#F1FA8C',
      regexp: '#FF5555',
      variable: '#F8F8F2',
      params: '#FFB86C',
      function: '#50FA7B',
      classTitle: '#8BE9FD',
      comment: '#6272A4',
      meta: '#FF79C6',
      attr: '#50FA7B',
      tag: '#FF79C6',
      selector: '#50FA7B',
      property: '#8BE9FD',
      operator: '#FF79C6',
      punctuation: '#F8F8F2',
    },
  },
  {
    id: 'vscode-dark',
    name: 'VS Code Dark+',
    isLight: false,
    windowBg: '#1E1E1E',
    headerBg: '#191919',
    headerBorder: 'rgba(255, 255, 255, 0.07)',
    windowBorder: 'rgba(255, 255, 255, 0.1)',
    titleColor: '#9CA3AF',
    lineNumberColor: '#6E7681',
    watermarkColor: '#8B949E',
    langLabelBg: 'rgba(255, 255, 255, 0.07)',
    langLabelText: '#9CDCFE',
    highlightBg: 'rgba(86, 156, 214, 0.14)',
    highlightAccent: '#569CD6',
    text: '#D4D4D4',
    tokens: {
      keyword: '#C586C0',
      builtIn: '#4EC9B0',
      type: '#4EC9B0',
      literal: '#569CD6',
      number: '#B5CEA8',
      string: '#CE9178',
      regexp: '#D16969',
      variable: '#9CDCFE',
      params: '#9CDCFE',
      function: '#DCDCAA',
      classTitle: '#4EC9B0',
      comment: '#6A9955',
      meta: '#569CD6',
      attr: '#9CDCFE',
      tag: '#569CD6',
      selector: '#D7BA7D',
      property: '#9CDCFE',
      operator: '#D4D4D4',
      punctuation: '#D4D4D4',
    },
  },
  {
    id: 'github-light',
    name: 'GitHub Light',
    isLight: true,
    windowBg: '#FFFFFF',
    headerBg: '#F6F8FA',
    headerBorder: 'rgba(15, 23, 42, 0.08)',
    windowBorder: 'rgba(15, 23, 42, 0.1)',
    titleColor: '#57606A',
    lineNumberColor: '#8C959F',
    watermarkColor: '#6E7781',
    langLabelBg: 'rgba(15, 23, 42, 0.06)',
    langLabelText: '#24292F',
    highlightBg: 'rgba(9, 105, 218, 0.08)',
    highlightAccent: '#0969DA',
    text: '#24292F',
    tokens: {
      keyword: '#CF222E',
      builtIn: '#953800',
      type: '#953800',
      literal: '#0550AE',
      number: '#0550AE',
      string: '#0A3069',
      regexp: '#116329',
      variable: '#24292F',
      params: '#24292F',
      function: '#8250DF',
      classTitle: '#953800',
      comment: '#6E7781',
      meta: '#0550AE',
      attr: '#0550AE',
      tag: '#116329',
      selector: '#116329',
      property: '#0550AE',
      operator: '#CF222E',
      punctuation: '#57606A',
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    isLight: false,
    windowBg: '#1A1B26',
    headerBg: '#16161E',
    headerBorder: 'rgba(255, 255, 255, 0.07)',
    windowBorder: 'rgba(122, 162, 247, 0.18)',
    titleColor: '#7982A9',
    lineNumberColor: '#414868',
    watermarkColor: '#737AA2',
    langLabelBg: 'rgba(122, 162, 247, 0.12)',
    langLabelText: '#7AA2F7',
    highlightBg: 'rgba(122, 162, 247, 0.13)',
    highlightAccent: '#7AA2F7',
    text: '#C0CAF5',
    tokens: {
      keyword: '#BB9AF7',
      builtIn: '#7DCFFF',
      type: '#2AC3DE',
      literal: '#FF9E64',
      number: '#FF9E64',
      string: '#9ECE6A',
      regexp: '#B4F9F8',
      variable: '#C0CAF5',
      params: '#E0AF68',
      function: '#7AA2F7',
      classTitle: '#2AC3DE',
      comment: '#565F89',
      meta: '#7DCFFF',
      attr: '#73DACA',
      tag: '#F7768E',
      selector: '#9ECE6A',
      property: '#73DACA',
      operator: '#89DDFF',
      punctuation: '#89DDFF',
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    isLight: false,
    windowBg: '#2E3440',
    headerBg: '#272C36',
    headerBorder: 'rgba(255, 255, 255, 0.07)',
    windowBorder: 'rgba(216, 222, 233, 0.12)',
    titleColor: '#81A1C1',
    lineNumberColor: '#4C566A',
    watermarkColor: '#7B88A1',
    langLabelBg: 'rgba(136, 192, 208, 0.12)',
    langLabelText: '#88C0D0',
    highlightBg: 'rgba(136, 192, 208, 0.12)',
    highlightAccent: '#88C0D0',
    text: '#D8DEE9',
    tokens: {
      keyword: '#81A1C1',
      builtIn: '#88C0D0',
      type: '#8FBCBB',
      literal: '#B48EAD',
      number: '#B48EAD',
      string: '#A3BE8C',
      regexp: '#EBCB8B',
      variable: '#D8DEE9',
      params: '#D8DEE9',
      function: '#88C0D0',
      classTitle: '#8FBCBB',
      comment: '#616E88',
      meta: '#5E81AC',
      attr: '#8FBCBB',
      tag: '#81A1C1',
      selector: '#8FBCBB',
      property: '#88C0D0',
      operator: '#81A1C1',
      punctuation: '#ECEFF4',
    },
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    isLight: false,
    windowBg: '#1E1E2E',
    headerBg: '#181825',
    headerBorder: 'rgba(205, 214, 244, 0.08)',
    windowBorder: 'rgba(203, 166, 247, 0.16)',
    titleColor: '#A6ADC8',
    lineNumberColor: '#585B70',
    watermarkColor: '#7F849C',
    langLabelBg: 'rgba(203, 166, 247, 0.14)',
    langLabelText: '#CBA6F7',
    highlightBg: 'rgba(203, 166, 247, 0.12)',
    highlightAccent: '#CBA6F7',
    text: '#CDD6F4',
    tokens: {
      keyword: '#CBA6F7',
      builtIn: '#F38BA8',
      type: '#F9E2AF',
      literal: '#FAB387',
      number: '#FAB387',
      string: '#A6E3A1',
      regexp: '#F5C2E7',
      variable: '#CDD6F4',
      params: '#EBA0AC',
      function: '#89B4FA',
      classTitle: '#F9E2AF',
      comment: '#6C7086',
      meta: '#89DCEB',
      attr: '#F9E2AF',
      tag: '#89B4FA',
      selector: '#94E2D5',
      property: '#89B4FA',
      operator: '#89DCEB',
      punctuation: '#9399B2',
    },
  },
  {
    id: 'monokai-pro',
    name: 'Monokai Pro',
    isLight: false,
    windowBg: '#2D2A2E',
    headerBg: '#252226',
    headerBorder: 'rgba(255, 255, 255, 0.08)',
    windowBorder: 'rgba(255, 255, 255, 0.1)',
    titleColor: '#939293',
    lineNumberColor: '#5B595C',
    watermarkColor: '#727072',
    langLabelBg: 'rgba(255, 216, 102, 0.12)',
    langLabelText: '#FFD866',
    highlightBg: 'rgba(255, 216, 102, 0.11)',
    highlightAccent: '#FFD866',
    text: '#FCFCFA',
    tokens: {
      keyword: '#FF6188',
      builtIn: '#78DCE8',
      type: '#78DCE8',
      literal: '#AB9DF2',
      number: '#AB9DF2',
      string: '#FFD866',
      regexp: '#A9DC76',
      variable: '#FCFCFA',
      params: '#FC9867',
      function: '#A9DC76',
      classTitle: '#78DCE8',
      comment: '#727072',
      meta: '#FF6188',
      attr: '#A9DC76',
      tag: '#FF6188',
      selector: '#A9DC76',
      property: '#78DCE8',
      operator: '#FF6188',
      punctuation: '#939293',
    },
  },
];

export const BACKGROUNDS: BackgroundPreset[] = [
  {
    id: 'sunset',
    name: 'Sunset',
    kind: 'gradient',
    angle: 135,
    colors: ['#FF6B6B', '#FFA06B', '#FECA57'],
    css: 'linear-gradient(135deg, #FF6B6B 0%, #FFA06B 50%, #FECA57 100%)',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    kind: 'gradient',
    angle: 135,
    colors: ['#0F4C81', '#1B8A9E', '#48CAE4'],
    css: 'linear-gradient(135deg, #0F4C81 0%, #1B8A9E 52%, #48CAE4 100%)',
  },
  {
    id: 'neon',
    name: 'Neon',
    kind: 'gradient',
    angle: 135,
    colors: ['#00F5D4', '#00BBF9', '#9B5DE5'],
    css: 'linear-gradient(135deg, #00F5D4 0%, #00BBF9 50%, #9B5DE5 100%)',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    kind: 'gradient',
    angle: 135,
    colors: ['#F72585', '#7209B7', '#3A0CA3'],
    css: 'linear-gradient(135deg, #F72585 0%, #7209B7 52%, #3A0CA3 100%)',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    kind: 'gradient',
    angle: 135,
    colors: ['#10B981', '#0EA5E9', '#6366F1'],
    css: 'linear-gradient(135deg, #10B981 0%, #0EA5E9 50%, #6366F1 100%)',
  },
  {
    id: 'amber',
    name: 'Amber Dusk',
    kind: 'gradient',
    angle: 135,
    colors: ['#F59E0B', '#EA580C', '#9A3412'],
    css: 'linear-gradient(135deg, #F59E0B 0%, #EA580C 52%, #9A3412 100%)',
  },
  {
    id: 'graphite',
    name: 'Graphite',
    kind: 'gradient',
    angle: 135,
    colors: ['#334155', '#0F172A'],
    css: 'linear-gradient(135deg, #334155 0%, #0F172A 100%)',
  },
  {
    id: 'rose',
    name: 'Rose Mist',
    kind: 'gradient',
    angle: 135,
    colors: ['#F43F5E', '#EC4899', '#A855F7'],
    css: 'linear-gradient(135deg, #F43F5E 0%, #EC4899 50%, #A855F7 100%)',
  },
  {
    id: 'solid-slate',
    name: '深邃墨藍',
    kind: 'solid',
    colors: ['#0F172A'],
    css: '#0F172A',
  },
  {
    id: 'solid-ivory',
    name: '極簡白灰',
    kind: 'solid',
    colors: ['#E2E8F0'],
    css: '#E2E8F0',
  },
  {
    id: 'solid-indigo',
    name: '暮光藍紫',
    kind: 'solid',
    colors: ['#312E81'],
    css: '#312E81',
  },
  {
    id: 'transparent',
    name: '透明底圖',
    kind: 'transparent',
    colors: [],
    css: 'transparent',
  },
];

export const STYLE_TEMPLATES: StyleTemplate[] = [
  {
    id: 'minimal-light',
    name: '極簡白晝簡報',
    description: '高對比淺色編輯器配白灰畫布，適合投影片與技術文章',
    patch: {
      themeId: 'github-light',
      backgroundId: 'solid-ivory',
      windowStyle: 'mac',
      padding: 48,
      borderRadius: 14,
      outerRadius: 16,
      shadowIntensity: 45,
      aspectRatio: '16:9',
      watermarkPlacement: 'canvas',
    },
  },
  {
    id: 'cyber-social',
    name: '霓虹社群貼文',
    description: '高飽和漸層搭配 Dracula 主題，在社群動態牆極具吸睛度',
    patch: {
      themeId: 'dracula',
      backgroundId: 'cyberpunk',
      windowStyle: 'mac',
      padding: 56,
      borderRadius: 18,
      outerRadius: 0,
      shadowIntensity: 80,
      aspectRatio: '1:1',
      watermarkPlacement: 'window',
    },
  },
  {
    id: 'tokyo-studio',
    name: '極光夜色工程',
    description: 'Tokyo Night 搭配 Aurora 漸層與圓潤邊角',
    patch: {
      themeId: 'tokyo-night',
      backgroundId: 'aurora',
      windowStyle: 'mac',
      padding: 52,
      borderRadius: 16,
      outerRadius: 20,
      shadowIntensity: 70,
      aspectRatio: 'auto',
      watermarkPlacement: 'window',
    },
  },
  {
    id: 'notion-embed',
    name: '無框文件嵌入',
    description: '透明背景與低陰影，方便直接貼入 Notion、部落格或筆記',
    patch: {
      themeId: 'one-dark-pro',
      backgroundId: 'transparent',
      windowStyle: 'none',
      padding: 16,
      borderRadius: 12,
      outerRadius: 0,
      shadowIntensity: 25,
      aspectRatio: 'auto',
      watermarkPlacement: 'window',
    },
  },
];

export const DEFAULT_CARD_CONFIG: CardConfig = {
  code: LANGUAGES[1].sampleCode,
  language: 'typescript',
  themeId: 'one-dark-pro',
  backgroundId: 'ocean',
  customBgMode: 'gradient',
  customColor: '#1E293B',
  customGradientEnd: '#4338CA',
  customGradientAngle: 135,
  padding: 56,
  outerRadius: 0,
  aspectRatio: 'auto',
  windowStyle: 'mac',
  borderRadius: 16,
  shadowIntensity: 65,
  fontFamily: 'jetbrains',
  fontSize: 14,
  fontLigatures: true,
  showLineNumbers: true,
  highlightedLinesInput: '',
  filename: 'useFetch.ts',
  languageLabel: 'TypeScript',
  showLanguageLabel: true,
  watermark: '@codeframe.dev',
  watermarkPlatform: 'github',
  watermarkPlacement: 'window',
  widthMode: 'auto',
};
