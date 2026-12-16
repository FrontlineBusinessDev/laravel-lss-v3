export interface TemplateTheme {
  id: string;
  label: string;
  main: string;
  accent: string;
  paper: string;
  ink: string;
  muted: string;
}

export const CUSTOM_THEME = 'custom';

export const THEMES: TemplateTheme[] = [
  { id: 'royal', label: 'Royal Blue & Gold', main: '#1E40AF', accent: '#B8912F', paper: '#FFFFFF', ink: '#0E1A3A', muted: '#5B6784' },
  { id: 'navy', label: 'Navy & Ivory', main: '#0B1F44', accent: '#B8912F', paper: '#FBF7EE', ink: '#101828', muted: '#6B6350' },
  { id: 'emerald', label: 'Emerald & Gold', main: '#065F46', accent: '#B8912F', paper: '#F9FCF8', ink: '#0F2A1E', muted: '#5A6B60' },
  { id: 'burgundy', label: 'Burgundy (FBS brand)', main: '#831843', accent: '#B8912F', paper: '#FFFAFB', ink: '#2A0F1E', muted: '#7A5C6A' },
  { id: 'amethyst', label: 'Amethyst & Gold', main: '#5B21B6', accent: '#B8912F', paper: '#FCFAFF', ink: '#1E1033', muted: '#6A5C80' },
  { id: 'teal', label: 'Teal & Silver', main: '#0F766E', accent: '#8A97A8', paper: '#F8FDFD', ink: '#0B2A30', muted: '#587078' },
  { id: 'rose', label: 'Rose Gold', main: '#9F1239', accent: '#C08A5B', paper: '#FFF9F8', ink: '#3B1020', muted: '#8A6672' },
  { id: 'midnight', label: 'Midnight & Gold (dark)', main: '#E8CC72', accent: '#C9A64A', paper: '#0B1220', ink: '#F6EBCB', muted: '#A9A184' },
  { id: 'graphite', label: 'Graphite & Silver', main: '#27272A', accent: '#A1A1AA', paper: '#FFFFFF', ink: '#18181B', muted: '#6B6B73' },
];

export const customTheme = (main: string, accent: string): TemplateTheme => ({
  id: CUSTOM_THEME, label: 'Custom colors', main, accent, paper: '#FFFFFF', ink: '#111827', muted: '#64748B',
});

export const PAPERS: Record<string, string> = { white: '#FFFFFF', ivory: '#FBF7EE', cream: '#FBF3E0', sand: '#F3EBDD', mist: '#EEF3F8' };

export interface DesignKeys {
  border: string;
  nameFont: string;
  headFont: string;
  bg: string;
  paper: string;
  seal: string;
  logo: string;
}

export const DESIGN_GROUPS: { label: string; key: keyof DesignKeys; items: [string, string][] }[] = [
  { label: 'Border', key: 'border', items: [['classic', 'Classic corners'], ['double', 'Double line'], ['single', 'Single line'], ['bold', 'Bold band'], ['minimal', 'Minimal'], ['ornate', 'Ornate corners'], ['gold', 'Gold edge'], ['inset', 'Inset frame'], ['frame', 'Trim frame']] },
  { label: 'Name style', key: 'nameFont', items: [["'Great Vibes', cursive", 'Script'], ["'Playfair Display', serif", 'Serif'], ["'Pinyon Script', cursive", 'Calligraphy'], ["'Cormorant Garamond', serif", 'Elegant serif'], ['Inter, Arial, sans-serif', 'Sans']] },
  { label: 'Heading font', key: 'headFont', items: [["'Cinzel', serif", 'Engraved caps'], ["'Playfair Display', serif", 'Classic serif'], ["'Cormorant Garamond', serif", 'Refined serif'], ["'Montserrat', sans-serif", 'Wide sans'], ['Inter, Arial, sans-serif', 'Modern sans']] },
  { label: 'Background pattern', key: 'bg', items: [['guilloche', 'Guilloche'], ['dots', 'Dots'], ['lines', 'Diagonal lines'], ['grid', 'Fine grid'], ['rings', 'Rings'], ['none', 'Plain']] },
  { label: 'Paper', key: 'paper', items: [['theme', 'Theme'], ['white', 'White'], ['ivory', 'Ivory'], ['cream', 'Cream'], ['sand', 'Sand'], ['mist', 'Mist']] },
  { label: 'Seal', key: 'seal', items: [['rosette', 'Gold rosette'], ['none', 'None']] },
  { label: 'Logo size', key: 'logo', items: [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']] },
];

export const DEFAULT_DESIGN: DesignKeys = {
  border: 'classic', nameFont: "'Great Vibes', cursive", headFont: "'Cinzel', serif", bg: 'guilloche', paper: 'theme', seal: 'rosette', logo: 'm',
};
