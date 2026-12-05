/** Small original blocky/retro icon set for ZhangirOS 98 — CLAUDE.md §5 Phase 4: "original
 * names and art only", never a Microsoft/Windows logo. Plain inline SVG, no external assets. */
import type { SVGProps } from 'react';

function Base({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" width={props.width ?? 28} height={props.height ?? 28} {...props}>
      {children}
    </svg>
  );
}

export function ProjectsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <rect x="3" y="9" width="26" height="18" fill="#e8c76b" stroke="#6b4f16" strokeWidth="1.5" />
      <path d="M3 9 L10 9 L13 6 L29 6 L29 9" fill="#f3d98a" stroke="#6b4f16" strokeWidth="1.5" />
      <rect x="8" y="14" width="6" height="5" fill="#39a06a" />
      <rect x="18" y="14" width="6" height="5" fill="#3a7bd5" />
    </Base>
  );
}

export function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <circle cx="16" cy="16" r="13" fill="#20232a" stroke="#000" strokeWidth="1" />
      <path
        d="M16 7c-5 0-9 4-9 9 0 4 2.6 7.3 6.2 8.5.4.1.6-.2.6-.4v-1.6c-2.5.5-3-1.1-3-1.1-.4-1-1-1.3-1-1.3-.8-.6.1-.6.1-.6.9.1 1.4.9 1.4.9.8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.3-2-.2-4.1-1-4.1-4.4 0-1 .3-1.7.9-2.4-.1-.2-.4-1.2.1-2.5 0 0 .7-.2 2.4.9a8 8 0 0 1 4.4 0c1.7-1.1 2.4-.9 2.4-.9.5 1.3.2 2.3.1 2.5.6.7.9 1.5.9 2.4 0 3.4-2.1 4.2-4.1 4.4.3.3.6.8.6 1.7v2.5c0 .2.2.5.6.4C22.4 23.3 25 20 25 16c0-5-4-9-9-9Z"
        fill="#e8e8e8"
      />
    </Base>
  );
}

export function ResumeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <path d="M8 3h12l4 4v22H8Z" fill="#f4f1e8" stroke="#555" strokeWidth="1.5" />
      <path d="M20 3v4h4" fill="none" stroke="#555" strokeWidth="1.5" />
      <rect x="11" y="13" width="10" height="1.6" fill="#39ff88" />
      <rect x="11" y="17" width="10" height="1.6" fill="#888" />
      <rect x="11" y="21" width="7" height="1.6" fill="#888" />
    </Base>
  );
}

export function TerminalIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <rect x="3" y="5" width="26" height="22" rx="1" fill="#0c1f16" stroke="#39ff88" strokeWidth="1.5" />
      <path d="M7 11 L12 15 L7 19" fill="none" stroke="#39ff88" strokeWidth="2" strokeLinecap="square" />
      <rect x="14" y="18" width="8" height="2" fill="#39ff88" />
    </Base>
  );
}

export function RecycleBinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <path d="M9 10h14l-1.5 17h-11Z" fill="#b8c2cc" stroke="#555" strokeWidth="1.5" />
      <rect x="7" y="7" width="18" height="3" fill="#8f9aa5" stroke="#555" strokeWidth="1" />
      <rect x="13" y="4" width="6" height="3" fill="#8f9aa5" stroke="#555" strokeWidth="1" />
      <line x1="13" y1="13" x2="14" y2="24" stroke="#555" strokeWidth="1.2" />
      <line x1="16" y1="13" x2="16" y2="24" stroke="#555" strokeWidth="1.2" />
      <line x1="19" y1="13" x2="18" y2="24" stroke="#555" strokeWidth="1.2" />
    </Base>
  );
}

export function GamesIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <rect x="3" y="10" width="26" height="15" rx="4" fill="#b23a6b" stroke="#5e1a38" strokeWidth="1.5" />
      <circle cx="11" cy="17.5" r="2.4" fill="#fff" />
      <rect x="9.3" y="15.8" width="3.4" height="1" fill="#b23a6b" />
      <rect x="10.3" y="14.8" width="1" height="3.4" fill="#b23a6b" />
      <circle cx="22" cy="15.5" r="1.6" fill="#fff" />
      <circle cx="25" cy="19.5" r="1.6" fill="#fff" />
    </Base>
  );
}

export function ChessIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <rect x="4" y="4" width="24" height="24" fill="#e8e3d3" stroke="#333" strokeWidth="1.5" />
      {[0, 1, 2, 3].flatMap((r) =>
        [0, 1, 2, 3].map(
          (c) =>
            (r + c) % 2 === 0 && (
              <rect key={`${r}-${c}`} x={4 + c * 6} y={4 + r * 6} width={6} height={6} fill="#333" />
            ),
        ),
      )}
      <text x="16" y="23" fontSize="18" textAnchor="middle" fill="#b23a3a">
        ♞
      </text>
    </Base>
  );
}

export function MinesIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <circle cx="16" cy="17" r="9" fill="#2a2a2a" stroke="#000" strokeWidth="1" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <line
          key={deg}
          x1="16"
          y1="17"
          x2={16 + 11 * Math.cos((deg * Math.PI) / 180)}
          y2={17 + 11 * Math.sin((deg * Math.PI) / 180)}
          stroke="#000"
          strokeWidth="2"
        />
      ))}
      <circle cx="13" cy="14" r="2" fill="#fff" opacity="0.6" />
      <rect x="13" y="5" width="6" height="3" fill="#cc3333" />
    </Base>
  );
}

export function ChompIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <path d="M16 16 L29 9 A13 13 0 1 0 29 23 Z" fill="#ffd34d" stroke="#8a6d00" strokeWidth="1" />
      <circle cx="18" cy="11" r="1.4" fill="#000" />
    </Base>
  );
}

export function RaidersIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <rect x="14" y="5" width="4" height="10" fill="#9adfff" />
      <rect x="9" y="15" width="14" height="4" fill="#9adfff" />
      <rect x="6" y="19" width="20" height="4" fill="#5cc8ff" />
      <rect x="4" y="23" width="6" height="3" fill="#39ff88" />
      <rect x="22" y="23" width="6" height="3" fill="#39ff88" />
    </Base>
  );
}

export function ComputerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Base {...props}>
      <rect x="4" y="6" width="24" height="16" fill="#0c1f16" stroke="#555" strokeWidth="1.5" />
      <rect x="6" y="8" width="20" height="12" fill="#39ff88" opacity="0.25" />
      <rect x="12" y="24" width="8" height="2" fill="#888" />
      <rect x="9" y="26" width="14" height="2" fill="#888" />
    </Base>
  );
}
