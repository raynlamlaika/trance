const PRESENCE_ENDPOINT = '/api/internal/presence';
const NOTIFY_ENDPOINT = '/api/internal/notify';
const REQUEST_TIMEOUT_MS = 5000;

function notificationServiceUrl(endpoint) {
  const baseUrl = process.env.NOTIFY_BASE_URL || 'http://notif-svc:3001';
  return `${baseUrl.replace(/\/+$/, '')}${endpoint}`;
}

export async function notifyUser(userId, notification) {
  const response = await fetch(notificationServiceUrl(NOTIFY_ENDPOINT), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetedUserId: String(userId), ...notification }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });

  if (!response.ok) {
    throw new Error(`Notification service returned HTTP ${response.status}`);
  }
}

export async function getUsersPresence(userIds) {
  const presence = new Map(userIds.map((userId) => [userId, false]));
  if (userIds.length === 0) return presence;

  const key = process.env.NOTIFICATION_PRESENCE_KEY;
  if (!key) {
    console.warn('NOTIFICATION_PRESENCE_KEY is not configured in Auth; returning offline status for all users');
    return presence;
  }

  const endpointUrl = notificationServiceUrl(PRESENCE_ENDPOINT);

  for (let offset = 0; offset < userIds.length; offset += 200) {
    const batch = userIds.slice(offset, offset + 200);
    try {
      const response = await fetch(endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`
        },
        body: JSON.stringify({ userIds: batch }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      });

      if (!response.ok) {
        throw new Error(`Notification service returned HTTP ${response.status}`);
      }

      const result = await response.json();
      for (const user of result.users ?? []) {
        if (presence.has(user.userId)) presence.set(user.userId, user.online === true);
      }
    } catch (error) {
      console.warn(`Could not fetch friend presence from ${endpointUrl}:`, error.message);
    }
  }

  return presence;
}
