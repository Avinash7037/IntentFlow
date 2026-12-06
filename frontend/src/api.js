let renewing;
export async function api(path, body, again = true) {
  const res = await fetch('/api/' + path, {
    credentials: 'same-origin',
    method: body === undefined ? 'GET' : 'POST',
    ...(body !== undefined
      ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : {}),
  });
  if (res.status === 401 && again && !path.startsWith('auth/')) {
    renewing ??= api('auth/refresh', {}, false).finally(() => (renewing = null));
    await renewing;
    return api(path, body, false);
  }
  const data = await res.json();
  if (!res.ok) throw Error(data.error || 'Request failed.');
  return data;
}
export const money = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: n % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format((n || 0) / 100);
export const when = (date) =>
  new Date(date).toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
