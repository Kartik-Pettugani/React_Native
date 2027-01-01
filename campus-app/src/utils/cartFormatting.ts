export function formatPrice(rupees: number) {
  return `₹${rupees.toFixed(2)}`;
}

export function formatItemCount(count: number) {
  return `${count} ${count === 1 ? 'item' : 'items'}`;
}
