export function deliveryDuration(order) {
  if (Number.isInteger(order.deliveryDays) && order.deliveryDays > 0) return order.deliveryDays;
  if (!order.estimatedDelivery) return null;
  // Older orders recorded the duration only in the dispatch notification.
  const notes = [...(order.notifications || [])].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  for (const note of notes) {
    const match = String(note.message || '').match(/Estimated delivery:\s*(\d+)\s*days?\b/i);
    if (match && Number(match[1]) > 0) return Number(match[1]);
  }
  return null;
}
