/** One visual line of a resume, in reading order. */
export interface Line {
  /** Columns on the same row (a title and its right-aligned date) are separated by a tab. */
  text: string;
  page: number;
  /** Left edge in points. 0 for DOCX. */
  x: number;
  /** Font size in points. */
  size: number;
  bold: boolean;
  /** True when the file itself marks this line as a list item. PDF lines only have the bullet character. */
  bullet: boolean;
}
