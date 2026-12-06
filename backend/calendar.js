export function day(date, tz = 'Asia/Kolkata') {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(date));
}
export function inPeriod(date, period = 'all', tz = 'Asia/Kolkata', now = new Date()) {
  const d = day(date, tz),
    today = day(now, tz);
  if (period === 'yesterday') {
    const y = new Date(today + 'T12:00:00Z');
    y.setUTCDate(y.getUTCDate() - 1);
    return d === y.toISOString().slice(0, 10);
  }
  if (period === 'today') return d === today;
  if (['lastMonth', 'previousMonth', 'thisMonth'].includes(period)) {
    const month = new Date(today.slice(0, 7) + '-01T12:00:00Z');
    month.setUTCMonth(
      month.getUTCMonth() - { lastMonth: 1, previousMonth: 2, thisMonth: 0 }[period],
    );
    return d.slice(0, 7) === month.toISOString().slice(0, 7);
  }
  return (
    period === 'all' ||
    d >=
      new Date(new Date(today + 'T00:00:00Z').getTime() - (Number(period) || 30) * 86400000)
        .toISOString()
        .slice(0, 10)
  );
}
