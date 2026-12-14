export function formatMony(amountCents) {
  return (`$${(amountCents / 100).toFixed(2)}`);
};