export const neNum = (n: string | number) =>
  String(n).replace(/\d/g, d => String.fromCharCode(0x0966 + Number(d)));
