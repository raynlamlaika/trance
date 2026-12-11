export function groupNotifications(notifications) {
  const rows = [];
  const messageGroups = new Map();

  for (const notification of notifications) {
    if (notification.type !== "CIRCLE_MESSAGE" || !notification.link) {
      rows.push(notification);
      continue;
    }

    // Older notifications only identify the circle.
    const key = JSON.stringify([notification.link, notification.senderId ?? null]);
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
