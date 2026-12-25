import { theme as siteTheme } from '../../app/theme';
import { plain, type Line } from '../line';
import type { CommandHandler } from './types';
import { out } from './types';

const ACCENT = siteTheme.accent;
const DANGER = siteTheme.danger;
const WARN = siteTheme.warn;

const FORTUNES = [
  'There is no Cloud. It is just someone else’s computer, probably on fire.',
  'A watched build never finishes compiling.',
  '99 little bugs in the code, 99 little bugs. Take one down, patch it around — 127 little bugs in the code.',
  'Real engineers test in prod. Good engineers never admit to it.',
  "It's not a bug, it's an undocumented feature of the universe.",
  'Soldering iron temperature is directly proportional to how badly you need the part to work.',
];

const COW = (msg: string): Line[] => {
  const bubble = ` ${'_'.repeat(msg.length + 2)} \n< ${msg} >\n ${'-'.repeat(msg.length + 2)} `;
  const cow = [
    '        \\   ^__^',
    '         \\  (oo)\\_______',
    '            (__)\\       )\\/\\',
    '                ||----w |',
    '                ||     ||',
  ];
  return [...bubble.split('\n').map((l) => plain(l)), ...cow.map((l) => plain(l))];
};

const sudo: CommandHandler = (env) => {
  const rest = env.args.join(' ').toLowerCase();
  if (rest === 'hire-me') {
    return out([
      plain('[sudo] password for recruiter: ', ACCENT),
      plain('access granted. resume is already in your hands — the rest is formality.', ACCENT),
      plain("type 'resume' to make it official."),
    ]);
  }
  return out([plain(`sudo: ${env.args[0] ?? ''}: permission denied (this is a portfolio, not a shell).`)]);
};

const rm: CommandHandler = (env) => {
  const rest = env.args.join(' ');
  if (rest === '-rf /' || rest === '-rf/') {
    return out([
      plain('rm: deleting /...', DANGER),
      plain('rm: just kidding. nice try though.', ACCENT),
    ]);
  }
  return out([plain(`rm: ${rest || 'missing operand'}: no such file`)]);
};

const coffee: CommandHandler = () =>
  out([
    plain('       ( (', WARN),
    plain('        ) )', WARN),
    plain('     ........', WARN),
    plain('     |      |]', WARN),
    plain('     \\      /', WARN),
    plain('      `----\'', WARN),
    plain('brewing... done. caffeine levels: optimal.', ACCENT),
  ]);

const make: CommandHandler = (env) => {
  if (env.args[0]?.toLowerCase() === 'coffee') return coffee(env);
  return out([plain(`make: *** No rule to make target '${env.args.join(' ')}'.`)]);
};

const cowsay: CommandHandler = (env) => out(COW(env.args.join(' ') || 'moo.'));

const fortune: CommandHandler = () => out([plain(FORTUNES[Math.floor(Math.random() * FORTUNES.length)], ACCENT)]);

const ping: CommandHandler = (env) => {
  if (env.args[0]?.toLowerCase() === 'recruiter') {
    return out([
      plain('PING recruiter (127.0.0.1): 56 data bytes'),
      plain('64 bytes from recruiter: icmp_seq=0 ttl=64 time=0.1 ms', ACCENT),
      plain("recruiter is reachable. try 'resume' or 'contact'."),
    ]);
  }
  return out([plain(`ping: cannot resolve ${env.args[0] ?? ''}: unknown host`)]);
};

const whois: CommandHandler = (env) => {
  if (env.args[0]?.toLowerCase() === 'zhangir') {
    return out([
      plain('Zhangir Meirbek', ACCENT),
      plain('BASc Electrical Engineering, UBC Okanagan'),
      plain('developer + electrical engineer, building on both sides of the wire.'),
    ]);
  }
  return out([plain(`whois: no match for ${env.args[0] ?? ''}`)]);
};

const git: CommandHandler = (env) => {
  if (env.args[0]?.toLowerCase() === 'blame') {
    return out([plain('commit 1a2b3c4: "it works on my machine" — blame: the intern.', ACCENT)]);
  }
  return out([plain(`git: '${env.args[0] ?? ''}' is not a git command.`)]);
};

const uptime: CommandHandler = () => out([plain('up since 2006, 0 crashes (that I\'ll admit to).', ACCENT)]);

const konami: CommandHandler = () =>
  out([
    plain('↑ ↑ ↓ ↓ ← → ← → B A', ACCENT),
    plain('turbo mode unlocked. the fan would be spinning like a jet engine right about now.'),
  ]);

export const easterEggCommands: Record<string, CommandHandler> = {
  sudo,
  rm,
  coffee,
  make,
  cowsay,
  fortune,
  ping,
  whois,
  git,
  uptime,
  konami,
};
