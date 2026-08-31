export async function storeRequest<T = Record<string, unknown>>(
  resource: string,
  action: 'list' | 'get' | 'create' | 'update' | 'delete' | 'stats' = 'list',
  extra?: { id?: string; payload?: unknown }
): Promise<T> {
  const response = await fetch('/api/store', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      resource,
      action,
      id: extra?.id,
      payload: extra?.payload,
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data as T;
}
