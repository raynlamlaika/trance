import { useEffect, useRef, useState } from "react";
import { circleApi, circleChatSocket } from "../components/CircleApi.jsx";

export function mergeMessages(current, incoming) {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

export default function useCircleChat(circleId, token, viewport, onCircleChanged) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("Connecting…");
  const [page, setPage] = useState({ loading: true, nextCursor: null, error: "" });
  const loadMore = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const limit = Math.min(100, Math.max(1, Math.ceil(viewport.current.clientHeight / 80)));
    const path = `/${circleId}/messages`;
    let cursor;
    let requestVersion = 0;
    let loading = false;
    let socket;
    let reconnect;
    let fallback;
    let received = [];
    let ready = false;

    async function load(reset = false) {
      if (!reset && (loading || cursor === null)) return;
      const version = ++requestVersion;
      const query = new URLSearchParams({ limit });
      if (!reset && cursor !== undefined) query.set("before", cursor);
      loading = true;
      setPage({ loading: true, nextCursor: null, error: "" });
      try {
        const data = await circleApi(`${path}?${query}`, token, { signal: controller.signal });
        if (controller.signal.aborted || version !== requestVersion) return;
        cursor = data.nextCursor;
        const liveMessages = received;
        received = [];
        setMessages((current) => mergeMessages(reset ? [] : current, [...data.messages, ...liveMessages]));
        setPage({ loading: false, nextCursor: cursor, error: "" });
      } catch (error) {
        if (controller.signal.aborted || version !== requestVersion) return;
        setPage({ loading: false, nextCursor: null, error: error.message });
      } finally {
        if (version === requestVersion) loading = false;
      }
    }

    function connect() {
      socket = circleChatSocket();
      socket.onopen = () => socket.send(JSON.stringify({ token, circleId }));
      socket.onmessage = ({ data }) => {
        const event = JSON.parse(data);
        if (event.type === "ready") {
          clearTimeout(fallback);
          if (ready) onCircleChanged();
          ready = true;
          received = [];
          cursor = undefined;
          setStatus("Live");
          load(true);
        }
        if (event.type === "message") {
          if (cursor === undefined) received.push(event.message);
          setMessages((current) => mergeMessages(current, [event.message]));
        }
        if (event.type === "circle-changed") onCircleChanged();
      };
      socket.onclose = ({ code }) => {
        if (controller.signal.aborted) return;
        setStatus(code === 1008 ? "Live updates unavailable" : "Reconnecting…");
        if (!ready && cursor === undefined && !loading) load();
        if (code !== 1008) reconnect = setTimeout(connect, 2000);
      };
    }

    loadMore.current = load;
    fallback = setTimeout(() => {
      if (!ready && cursor === undefined && !loading) load();
    }, 1500);
    connect();

    return () => {
      controller.abort();
      clearTimeout(fallback);
      clearTimeout(reconnect);
      socket.close();
      loadMore.current = null;
    };
  }, [circleId, token, viewport, onCircleChanged]);

  return { messages, setMessages, page, status, loadMore };
}
