export async function notifyUser(userId, notification) {
  const baseUrl = process.env.NOTIFY_BASE_URL || 'http://localhost:3001';
  const response = await fetch(new URL('/api/internal/notify', baseUrl), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({ targetedUserId: String(userId), ...notification }),
  });
  if (!response.ok) throw new Error(`Notification service returned HTTP ${response.status}`);
}
