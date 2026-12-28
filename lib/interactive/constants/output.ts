export const carriageReturn = '\r';
export const clearBelowCode = '\x1b[J';
export const moveUpCode = (rows: number) => `\x1b[${rows}A`;
export const moveRightCode = (cols: number) => `\x1b[${cols}C`;
export const defaultColumns = 80;
export const tabWidth = 4;
