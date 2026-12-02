/** Original abstract sleeve styles, generated on a canvas — never real album art (CLAUDE.md §3/§8). */
export type SleeveStyle = 'clouds' | 'glow' | 'wash' | 'stripes' | 'confetti' | 'minimal' | 'mask';

export interface Record {
  artist: string;
  title: string;
  /** Primary accent for the generated sleeve design. */
  color: string;
  style: SleeveStyle;
}

/** The record crate — CLAUDE.md §3. Hover shows "Now spinning: <title> — <artist>". */
export const records: Record[] = [
  { artist: 'Aphex Twin', title: 'Selected Ambient Works Volume II', color: '#cfe3ea', style: 'clouds' },
  { artist: 'The Microphones', title: 'The Glow Pt. 2', color: '#e8762c', style: 'glow' },
  { artist: 'My Bloody Valentine', title: 'Loveless', color: '#e37bbd', style: 'wash' },
  { artist: 'Twenty One Pilots', title: 'Blurryface', color: '#e8c33a', style: 'stripes' },
  { artist: 'The Avalanches', title: 'Since I Left You', color: '#5fb8d9', style: 'confetti' },
  // TODO: ask Zhangir which Kaneko Ayano album goes here.
  { artist: 'Kaneko Ayano', title: 'TODO: ask Zhangir', color: '#d9a7c7', style: 'minimal' },
  { artist: 'Madvillain', title: 'Madvillainy', color: '#39FF88', style: 'mask' },
];
