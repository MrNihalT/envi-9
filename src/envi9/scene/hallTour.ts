/** Visit each wall in full before crossing the hall. The main event closes the tour. */
export function createHallRoute(count: number): number[] {
  const sidePosters = Array.from({ length: Math.max(0, count - 1) }, (_, i) => i + 1);
  return count > 0 ? [
    ...sidePosters.filter(index => index % 2 === 1),
    ...sidePosters.filter(index => index % 2 === 0),
    0,
  ] : [];
}
