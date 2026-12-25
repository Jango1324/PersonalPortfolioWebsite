import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { skillGroups } from '../../data/skills';
import { asciiLogo } from '../../data/asciiLogo';
import { theme as siteTheme } from '../../app/theme';
import { THEME_NAMES, getTheme } from '../themes';
import { plain, lineToString, type Line, type Span } from '../line';
import { COMMANDS, EASTER_EGGS } from './meta';
import type { CommandHandler } from './types';
import { out, clearScreen } from './types';

const ACCENT = siteTheme.accent;
const INFO_COL_WIDTH = 34;

function padLine(line: Line, width: number): Line {
  const len = lineToString(line).length;
  if (len >= width) return line;
  return [...line, { text: ' '.repeat(width - len) }];
}

function zip(left: Line[], right: Line[]): Line[] {
  const rows = Math.max(left.length, right.length);
  const lines: Line[] = [];
  for (let i = 0; i < rows; i++) {
    const l = padLine(left[i] ?? [], INFO_COL_WIDTH);
    const r = right[i] ?? [];
    lines.push([...l, ...r]);
  }
  return lines;
}

function composeNeofetch(): Line[] {
  const languages = skillGroups.find((g) => g.label === 'Languages')?.items.join(', ') ?? '';
  const header: Line = [
    { text: 'guest', color: ACCENT },
    { text: '@' },
    { text: 'zos', color: ACCENT },
  ];
  const rule = plain('-'.repeat(lineToString(header).length));
  // Keep every row inside INFO_COL_WIDTH so the logo zip (`zip`, below) stays aligned instead of
  // one long value (e.g. the full language list) pushing that row's logo columns off-canvas.
  const MAX_VALUE_LEN = INFO_COL_WIDTH - 12;
  const truncate = (value: string) =>
    value.length > MAX_VALUE_LEN ? `${value.slice(0, MAX_VALUE_LEN - 1)}…` : value;
  const field = (label: string, value: string): Line => [
    { text: `${label}: `, color: ACCENT },
    { text: truncate(value) },
  ];
  const info: Line[] = [
    header,
    rule,
    field('OS', 'ZhangirOS 1.0'),
    field('Host', 'UBC Okanagan'),
    field('Kernel', 'EE-2029'),
    field('Uptime', 'since 2006'),
    field('Shell', 'zsh'),
    field('Languages', languages),
    field('Location', 'Kelowna, BC'),
    field('Projects', String(projects.length)),
  ];

  const colorSwatchSpans: Span[] = THEME_NAMES.map((name) => ({
    text: '██',
    color: getTheme(name).accent,
  }));

  const lines = zip(info, asciiLogo);
  lines.push(plain(''));
  lines.push(colorSwatchSpans);
  return lines;
}

const help: CommandHandler = () => {
  const lines: Line[] = [plain('available commands:', ACCENT)];
  for (const c of COMMANDS) {
    lines.push([
      { text: `  ${c.usage.padEnd(22)}`, color: ACCENT },
      { text: c.summary },
    ]);
  }
  lines.push(plain(''));
  lines.push(plain('also (try them):', ACCENT));
  lines.push([{ text: '  ' + EASTER_EGGS.map((e) => e.name).join(', ') }]);
  return out(lines);
};

const man: CommandHandler = (env) => {
  const target = env.args[0];
  if (!target) return out([plain('usage: man <command>')]);
  const entry = COMMANDS.find((c) => c.name === target.toLowerCase());
  if (!entry) return out([plain(`no manual entry for ${target}`)]);
  return out([
    plain(entry.name.toUpperCase(), ACCENT),
    [{ text: 'usage: ', color: ACCENT }, { text: entry.usage }],
    plain(entry.summary),
  ]);
};

const neofetch: CommandHandler = () => out(composeNeofetch());

const historyCmd: CommandHandler = (env) => {
  if (env.history.length === 0) return out([plain('(empty)')]);
  return out(env.history.map((cmd, i) => [{ text: `${i + 1}  `, color: siteTheme.muted }, { text: cmd }] as Line));
};

const clearCmd: CommandHandler = () => clearScreen();

const pwd: CommandHandler = (env) => out([plain(env.cwd)]);

const resume: CommandHandler = () => {
  if (typeof window !== 'undefined') {
    const a = document.createElement('a');
    a.href = '/Zhangir_Meirbek_Resume.pdf';
    a.download = 'Zhangir_Meirbek_Resume.pdf';
    a.click();
  }
  return out([plain('downloading Zhangir_Meirbek_Resume.pdf…', ACCENT)]);
};

const github: CommandHandler = () => {
  if (typeof window !== 'undefined') window.open(profile.github, '_blank', 'noopener');
  return out([[{ text: 'opening ', }, { text: profile.github, color: ACCENT }]]);
};

const linkedin: CommandHandler = () => {
  if (typeof window !== 'undefined') window.open(profile.linkedin, '_blank', 'noopener');
  return out([[{ text: 'opening ' }, { text: profile.linkedin, color: ACCENT }]]);
};

const theme: CommandHandler = (env) => {
  const name = env.args[0]?.toLowerCase();
  if (!name) {
    return out([
      plain(`current theme: ${env.themeName}`, ACCENT),
      plain(`available: ${THEME_NAMES.join(', ')}`),
    ]);
  }
  if (!env.setTheme(name)) {
    return out([plain(`unknown theme: ${name}. available: ${THEME_NAMES.join(', ')}`)]);
  }
  return out([plain(`theme set to ${name}.`, ACCENT)]);
};

const crt: CommandHandler = (env) => {
  const arg = env.args[0]?.toLowerCase();
  if (arg === 'on' || arg === 'off') {
    env.setCrtOn(arg === 'on');
    return out([plain(`crt effect ${arg}.`)]);
  }
  return out([plain('usage: crt on|off')]);
};

const hardware: CommandHandler = (env) => {
  env.openHardware();
  return out([plain('switching to engineering mode…', ACCENT)]);
};

const exitCmd: CommandHandler = (env) => {
  env.exitTerminal();
  return out([]);
};

const startx: CommandHandler = (env) => {
  env.openDesktop();
  return out([plain('starting ZhangirOS 98…', ACCENT)]);
};

export const systemCommands: Record<string, CommandHandler> = {
  help,
  man,
  neofetch,
  history: historyCmd,
  clear: clearCmd,
  pwd,
  resume,
  github,
  linkedin,
  theme,
  crt,
  hardware,
  exit: exitCmd,
  shutdown: exitCmd,
  startx,
  desktop: startx,
  win: startx,
};

export { composeNeofetch };
