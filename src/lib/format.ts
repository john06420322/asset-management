export function formatCurrency(n: number): string {
  return `NT$ ${Math.round(n).toLocaleString()}`;
}
