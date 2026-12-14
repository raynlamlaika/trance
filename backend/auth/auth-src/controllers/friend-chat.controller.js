import { listFriendMessages, saveFriendMessage } from '../services/friend-chat.service.js';

const MAX_ID = 2147483647;
const MAX_MESSAGE_LENGTH = 2000;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function positiveId(value) {
    if (typeof value !== 'string' || !/^[1-9]\d{0,9}$/.test(value)) return undefined;
    const id = Number(value);
    return id <= MAX_ID ? id : undefined;
}

function sendChatError(res, error) {
    if (error.statusCode === 404 || error.statusCode === 409) {
        return res.status(error.statusCode).json({ message: error.message });
    }

    console.error('Friend chat request failed', { name: error.name, code: error.code });
    return res.status(500).json({ message: 'Friend chat is unavailable. Please try again.' });
}

export async function getFriendMessages(req, res) {
    res.set('Cache-Control', 'no-store');
    const friendId = positiveId(req.params.friendId);
    if (friendId === undefined || friendId === req.user.id) {
        return res.status(400).json({ message: 'A valid friend ID is required' });
    }

    const { before, after } = req.query;
    const beforeId = positiveId(before);
    const afterId = positiveId(after);
    if ((before !== undefined && beforeId === undefined)
        || (after !== undefined && afterId === undefined)
        || (beforeId !== undefined && afterId !== undefined)) {
        return res.status(400).json({ message: 'Provide at most one valid message cursor' });
    }

    try {
        const page = await listFriendMessages(req.user.id, friendId, { before: beforeId, after: afterId });
        return res.json(page);
    } catch (error) {
        return sendChatError(res, error);
    }
}

export async function postFriendMessage(req, res) {
    res.set('Cache-Control', 'no-store');
    const friendId = positiveId(req.params.friendId);
    if (friendId === undefined || friendId === req.user.id) {
        return res.status(400).json({ message: 'A valid friend ID is required' });
    }

    const { text, clientMessageId } = req.body ?? {};
    const messageText = typeof text === 'string' ? text.trim() : '';
    if (!messageText || messageText.length > MAX_MESSAGE_LENGTH || messageText.includes('\0')) {
        return res.status(400).json({ message: 'Enter a message of 1 to 2000 characters' });
    }
    if (typeof clientMessageId !== 'string' || !UUID.test(clientMessageId)) {
        return res.status(400).json({ message: 'A valid client message ID is required' });
    }

    try {
        const message = await saveFriendMessage(req.user.id, friendId, messageText, clientMessageId.toLowerCase());
        return res.json({ message });
    } catch (error) {
        return sendChatError(res, error);
    }
}
