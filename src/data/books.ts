export interface Book {
  title: string;
  spineColor: string;
  textColor: string;
}

/** Bookshelf spines — plain text over an original generic design, no real cover art (CLAUDE.md §3/§8). */
export const books: Book[] = [
  { title: 'The Art of Electronics', spineColor: '#8a3b3b', textColor: '#f0e6cf' },
  { title: "Competitive Programmer's Handbook", spineColor: '#2f5f8a', textColor: '#f0f4f8' },
  { title: 'Designing Data-Intensive Applications', spineColor: '#3b6b4a', textColor: '#eef5ee' },
  { title: 'Circuits & Systems', spineColor: '#6b4a8a', textColor: '#f0e6f8' },
  { title: 'Data Structures & Algorithms', spineColor: '#8a6b2f', textColor: '#f8f0e0' },
];
