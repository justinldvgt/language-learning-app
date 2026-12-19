/** The Christmas special is shown from 25 November to 6 January (Epiphany). */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth() + 1; // 1–12
  const day = date.getDate();
  return (month === 11 && day >= 25) || month === 12 || (month === 1 && day <= 6);
}
