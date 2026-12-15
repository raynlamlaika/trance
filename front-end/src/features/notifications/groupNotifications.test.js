import assert from "node:assert/strict";
import test from "node:test";
import { groupNotifications } from "./groupNotifications.js";

test("groups friend messages from the same sender and conversation", () => {
  const notifications = [
    { id: 1, type: "FRIEND_MESSAGE", senderId: 7, link: "/social/chat?friendId=7", readAt: null },
    { id: 2, type: "FRIEND_MESSAGE", senderId: 7, link: "/social/chat?friendId=7", readAt: null },
    { id: 3, type: "FRIEND_MESSAGE", senderId: 8, link: "/social/chat?friendId=8", readAt: null },
  ];

  const grouped = groupNotifications(notifications);

  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].messageCount, 2);
  assert.deepEqual(grouped[0].notificationIds, [1, 2]);
  assert.equal(grouped[1].messageCount, 1);
});

test("keeps different message types and unrelated notifications separate", () => {
  const notifications = [
    { id: 1, type: "FRIEND_MESSAGE", senderId: 7, link: "/chat/7", readAt: null },
    { id: 2, type: "CIRCLE_MESSAGE", senderId: 7, link: "/chat/7", readAt: null },
    { id: 3, type: "FRIEND_REQUEST", senderId: 7, link: "/chat/7", readAt: null },
  ];

  assert.equal(groupNotifications(notifications).length, 3);
});
