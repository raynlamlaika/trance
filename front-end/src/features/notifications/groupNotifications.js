const MESSAGE_NOTIFICATION_TYPES = new Set(["CIRCLE_MESSAGE", "FRIEND_MESSAGE"]);

export function groupNotifications(notifications) {
  const rows = [];
  const messageGroups = new Map();

  for (const notification of notifications) {
    if (!MESSAGE_NOTIFICATION_TYPES.has(notification.type) || !notification.link) {
      rows.push(notification);
      continue;
    }

    const key = JSON.stringify([notification.type, notification.link, notification.senderId ?? null]);
    const group = messageGroups.get(key);
    if (group) {
      group.messageCount += 1;
      group.notificationIds.push(notification.id);
      if (!notification.readAt) group.readAt = null;
      continue;
    }

    const row = { ...notification, messageCount: 1, notificationIds: [notification.id] };
    messageGroups.set(key, row);
    rows.push(row);
  }

  return rows;
}
