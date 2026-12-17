export const carriageReturn = '\r';
export const clearBelowCode = '\x1b[J';
export const moveUpCode = (rows: number) => `\x1b[${rows}A`;
export const defaultColumns = 80;
