import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { ChatComposer, ChatMessages } from "@/components/chat/ChatContent";
import { DEFAULT_AVATAR_URL } from "@/features/auth/defaultAvatar";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { mergeMessages } from "@/features/circles/hooks/useCircleChat";
import { AUTH_API_BASE_URL } from "@/lib/config";

const RECONNECT_DELAY = 2000;
const HANDSHAKE_TIMEOUT = 8000;

export default function FriendConversation({ friend, userId, request, onBack }) {
  const { accessToken } = useAuth();
  const friendId = friend.id;
  const endpoint = `/friends/${friend.id}/messages`;
  const [messages, setMessages] = useState([]);
  const [before, setBefore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [earlierError, setEarlierError] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [awayFromLatest, setAwayFromLatest] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(() => navigator.onLine ? "Connecting…" : "Offline");

  const viewport = useRef(null);
  const lastFetchedId = useRef(null);
  const requestScope = useRef(null);
  const token = useRef(accessToken);
  const liveSocket = useRef(null);
  const sendingRequest = useRef(null);
  const earlierRequest = useRef(false);
  const precedingScroll = useRef(null);
  const stickToBottom = useRef(true);

  useEffect(() => {
    token.current = accessToken;
  }, [accessToken]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    requestScope.current = controller;
    let socket;
    let reconnect;
    let handshake;
    let historyRequest = Promise.resolve();

    async function loadLatest() {
      if (signal.aborted || !navigator.onLine) return;
      let after = lastFetchedId.current;
      try {
        while (!signal.aborted) {
          const page = await request(after ? `${endpoint}?after=${after}` : endpoint, { signal });
          if (signal.aborted) return;
          if (!after) setBefore(page.nextCursor);
          if (page.messages.length) {
            lastFetchedId.current = page.messages.at(-1).id;
            setMessages((current) => mergeMessages(current, page.messages));
          }
          if (!after || !page.nextCursor) break;
          after = page.nextCursor;
        }
        setHistoryError("");
      } catch (error) {
        if (signal.aborted) return;
        setHistoryError(error.message);
        if (error.status === 403 || error.status === 404) {
          setUnavailable(true);
          setMessages([]);
          setBefore(null);
          setLoading(false);
          setConnectionStatus("Chat unavailable");
          controller.abort();
          disconnect();
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    function refreshHistory() {
      // A reconnect fetches anything missed while the socket was closed.
      historyRequest = historyRequest.then(loadLatest);
      return historyRequest;
    }

    function disconnect() {
      clearTimeout(reconnect);
      clearTimeout(handshake);
      liveSocket.current = null;
      const previous = socket;
      socket = null;
      previous?.close();
    }

    function connect() {
      if (signal.aborted || !navigator.onLine || socket) return;
      setConnectionStatus("Connecting…");
      const url = new URL(`${AUTH_API_BASE_URL}/auth/friends/chat/ws`, window.location.href);
      url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
      const connection = new WebSocket(url);
      socket = connection;
      handshake = setTimeout(() => connection.close(), HANDSHAKE_TIMEOUT);

      connection.onopen = () => {
        if (socket === connection && !signal.aborted) {
          connection.send(JSON.stringify({ token: token.current, friendId }));
        }
      };

      connection.onmessage = ({ data }) => {
        if (socket !== connection || signal.aborted) return;
        let event;
        try {
          event = JSON.parse(data);
        } catch {
          return;
        }

        if (event?.type === "ready") {
          clearTimeout(handshake);
          liveSocket.current = connection;
          setConnectionStatus("Live");
          void refreshHistory();
        } else if (event?.type === "message" && event.message && liveSocket.current === connection) {
          setMessages((current) => mergeMessages(current, [event.message]));
        }
      };

      connection.onerror = () => {
        if (socket === connection && !signal.aborted) {
          liveSocket.current = null;
          setConnectionStatus(navigator.onLine ? "Reconnecting…" : "Offline");
        }
      };

      connection.onclose = async ({ code }) => {
        if (socket !== connection || signal.aborted) return;
        clearTimeout(handshake);
        socket = null;
        liveSocket.current = null;
        setConnectionStatus(navigator.onLine ? "Reconnecting…" : "Offline");
        // History can still load when the live connection fails. A policy close
        // also checks the current friendship and can refresh an expired login.
        if (code === 1008 || lastFetchedId.current === null) await refreshHistory();
        if (!signal.aborted && navigator.onLine && !socket) {
          reconnect = setTimeout(connect, RECONNECT_DELAY);
        }
      };
    }

    function goOffline() {
      disconnect();
      setLoading(false);
      setConnectionStatus("Offline");
    }

    window.addEventListener("online", connect);
    window.addEventListener("offline", goOffline);
    if (navigator.onLine) connect();
    else goOffline();

    return () => {
      controller.abort();
      disconnect();
      window.removeEventListener("online", connect);
      window.removeEventListener("offline", goOffline);
    };
  }, [endpoint, friendId, request]);

  useLayoutEffect(() => {
    const element = viewport.current;
    if (precedingScroll.current) {
      const { height, top } = precedingScroll.current;
      precedingScroll.current = null;
      element.scrollTop = top + element.scrollHeight - height;
    } else if (stickToBottom.current) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages]);

  function trackScroll(event) {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
    stickToBottom.current = scrollHeight - scrollTop - clientHeight < 32;
    setAwayFromLatest(!stickToBottom.current);
  }

  function jumpToLatest() {
    stickToBottom.current = true;
    viewport.current.scrollTop = viewport.current.scrollHeight;
    setAwayFromLatest(false);
  }

  async function loadEarlier() {
    const signal = requestScope.current?.signal;
    if (!before || earlierRequest.current || !signal || signal.aborted) return;
    earlierRequest.current = true;
    setLoadingEarlier(true);
    setEarlierError("");
    try {
      const page = await request(`${endpoint}?before=${before}`, { signal });
      if (signal.aborted) return;
      if (page.messages.length) {
        const { scrollHeight, scrollTop } = viewport.current;
        precedingScroll.current = { height: scrollHeight, top: scrollTop };
        setMessages((current) => mergeMessages(current, page.messages));
      }
      setBefore(page.nextCursor);
    } catch (error) {
      if (!signal.aborted) setEarlierError(error.message);
    } finally {
      earlierRequest.current = false;
      if (!signal.aborted) setLoadingEarlier(false);
    }
  }

  async function send(event) {
    event.preventDefault();
    const draft = text.trim();
    const signal = requestScope.current?.signal;
    if (!draft || !signal || signal.aborted || sendingRequest.current?.inFlight
        || !navigator.onLine || liveSocket.current?.readyState !== WebSocket.OPEN) return;
    const current = sendingRequest.current;
    const clientMessageId = current?.text === draft ? current.clientMessageId : crypto.randomUUID();
    sendingRequest.current = { text: draft, clientMessageId, inFlight: true };
    setSending(true);
    setSendError("");
    try {
      const { message } = await request(endpoint, { body: { text: draft, clientMessageId }, signal });
      if (signal.aborted) return;
      jumpToLatest();
      setMessages((current) => mergeMessages(current, [message]));
      setText("");
      sendingRequest.current = null;
    } catch (error) {
      if (!signal.aborted) {
        setSendError(error.message);
        sendingRequest.current.inFlight = false;
      }
    } finally {
      if (!signal.aborted) setSending(false);
    }
  }

  return (
    <section className="relative mx-2 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl bg-background" aria-label={`Chat with ${friend.username}`}>
      <header className="flex shrink-0 items-center gap-3 px-4 py-3 sm:px-6">
        <button type="button" onClick={onBack} aria-label="Back to chats" className="rounded-lg p-2 text-slate-300 hover:bg-white/10 md:hidden">
          <ArrowLeft size={19} aria-hidden="true" />
        </button>
        <img src={friend.avatar_url || DEFAULT_AVATAR_URL} alt="" className="size-9 shrink-0 rounded-full object-cover" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold text-white">{friend.username}</h2>
          <p role="status" className={`text-xs ${connectionStatus === "Live" ? "text-emerald-300" : "text-muted-foreground"}`}>{connectionStatus}</p>
        </div>
        <Link to={`/users/${encodeURIComponent(friend.username)}`} className="shrink-0 rounded-lg px-2 py-1 text-xs text-blue-300 hover:bg-white/10 sm:px-3 sm:text-sm">View profile</Link>
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={viewport} onScroll={trackScroll} tabIndex={0} role="region" aria-label="Messages, oldest first" className="relative min-h-0 flex-1 overflow-y-auto px-4 py-4 outline-offset-[-2px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-6">
          <div className="flex min-h-full flex-col justify-end">
            {before && (
              <div className="self-center text-center text-xs">
                <button type="button" onClick={loadEarlier} disabled={loadingEarlier} className="rounded-full border border-border bg-surface px-3 py-1 text-blue-300 hover:bg-muted disabled:opacity-50">
                  {loadingEarlier ? "Loading…" : "Load earlier messages"}
                </button>
                {earlierError && <p role="alert" className="mt-1 text-red-300">{earlierError}</p>}
              </div>
            )}
            <ChatMessages messages={messages} userId={userId} friendName={friend.username} />
            {!loading && !historyError && !messages.length && (
              <p className="py-12 text-center text-sm text-muted-foreground">No messages yet. Send the first one.</p>
            )}
          </div>
        </div>
        {(loading || historyError) && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-2 text-sm">
            <p role={historyError ? "alert" : "status"} className="rounded-lg border border-border bg-surface px-3 py-1 text-muted-foreground">
              {loading ? "Loading messages…" : historyError}
            </p>
          </div>
        )}
        {awayFromLatest && !unavailable && (
          <button type="button" onClick={jumpToLatest} aria-label="Jump to latest messages" className="absolute bottom-3 right-4 grid size-10 place-items-center rounded-full bg-surface text-blue-300 shadow-lg ring-1 ring-primary/40 hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:right-6">
            <ArrowDown size={19} aria-hidden="true" />
          </button>
        )}
      </div>

      {sendError && !unavailable && <p role="alert" className="px-4 text-sm text-red-300 sm:px-6">{sendError}</p>}
      <ChatComposer recipient={friend.username} text={text} onChange={setText} onSubmit={send} sending={sending} disabled={loading || unavailable || connectionStatus !== "Live"} />
    </section>
  );
}
