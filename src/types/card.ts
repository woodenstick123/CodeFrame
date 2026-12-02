export type LanguageId =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'html'
  | 'css'
  | 'cpp'
  | 'java'
  | 'sql'
  | 'json'
  | 'go'
  | 'rust'
  | 'bash'
  | 'swift'
  | 'yaml'
  | 'markdown';

export type ThemeId =
  | 'one-dark-pro'
  | 'dracula'
  | 'vscode-dark'
  | 'github-light'
  | 'tokyo-night'
  | 'nord'
  | 'catppuccin-mocha'
  | 'monokai-pro';

export type WindowStyle = 'mac' | 'windows' | 'none';

export type WatermarkPlatform = 'github' | 'twitter' | 'none';

export type WatermarkPlacement = 'window' | 'canvas';

export type CardWidthMode = 'auto' | 'compact' | 'wide';

export type AspectRatioMode = 'auto' | '16:9' | '4:3' | '1:1';

export type FontFamilyId = 'jetbrains' | 'fira' | 'system';

export type CustomBackgroundMode = 'solid' | 'gradient';

export type StageBackdrop = 'light' | 'dark' | 'checker';

export type ExportScale = 1 | 2 | 3;

export interface LanguageOption {
  id: LanguageId;
  hljsId: string;
  label: string;
  defaultFilename: string;
  sampleCode: string;
}

export interface CodeTheme {
  id: ThemeId;
  name: string;
  isLight: boolean;
  windowBg: string;
  headerBg: string;
  headerBorder: string;
  windowBorder: string;
  titleColor: string;
  lineNumberColor: string;
  watermarkColor: string;
  langLabelBg: string;
  langLabelText: string;
  highlightBg: string;
  highlightAccent: string;
  text: string;
  tokens: {
    keyword: string;
    builtIn: string;
    type: string;
    literal: string;
    number: string;
    string: string;
    regexp: string;
    variable: string;
    params: string;
    function: string;
    classTitle: string;
    comment: string;
    meta: string;
    attr: string;
    tag: string;
    selector: string;
    property: string;
    operator: string;
    punctuation: string;
  };
}

export interface BackgroundPreset {
  id: string;
  name: string;
  kind: 'gradient' | 'solid' | 'transparent';
  css: string;
  colors: string[];
  angle?: number;
}

export interface StyleTemplate {
  id: string;
  name: string;
  description: string;
  patch: Partial<CardConfig>;
}

export interface CardConfig {
  code: string;
  language: LanguageId;
  themeId: ThemeId;
  backgroundId: string;
  customBgMode: CustomBackgroundMode;
  customColor: string;
  customGradientEnd: string;
  customGradientAngle: number;
  padding: number;
  outerRadius: number;
  aspectRatio: AspectRatioMode;
  windowStyle: WindowStyle;
  borderRadius: number;
  shadowIntensity: number;
  fontFamily: FontFamilyId;
  fontSize: number;
  fontLigatures: boolean;
  showLineNumbers: boolean;
  highlightedLinesInput: string;
  filename: string;
  languageLabel: string;
  showLanguageLabel: boolean;
  watermark: string;
  watermarkPlatform: WatermarkPlatform;
  watermarkPlacement: WatermarkPlacement;
  widthMode: CardWidthMode;
}

export interface TokenSpan {
  text: string;
  scope: string;
  italic?: boolean;
  bold?: boolean;
}

export type TokenLine = TokenSpan[];
