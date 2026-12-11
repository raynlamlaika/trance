import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { circleApi, statusLabel } from "./CircleApi.jsx";
import ChatDoodles from "./ChatDoodles.jsx";
import CircleInfoMenu from "./CircleInfoMenu.jsx";
import CircleActions from "./CircleActions.jsx";
import useCircleChat, { mergeMessages } from "../hooks/useCircleChat.js";

const chatDateFormat = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function CircleChat({ circle, userId, token, onBack, onCircleChanged, onFirstMessage }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [lastReadId, setLastReadId] = useState(null);
  const viewport = useRef(null);
  const historyStart = useRef(null);
  const stickToBottom = useRef(true);
  const { messages, setMessages, status, page, loadMore } = useCircleChat(circle.id, token, viewport, onCircleChanged);
  const hasMessages = messages.length > 0;
  const listedInChats = circle._count?.messages > 0;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const todayKey = today.toDateString();
  const yesterdayKey = yesterday.toDateString();

  useEffect(() => {
    if (hasMessages && !listedInChats) onFirstMessage(circle.id);
  }, [circle.id, hasMessages, listedInChats, onFirstMessage]);

  const unreadCount = lastReadId === null
    ? 0
    : messages.filter(({ id }) => id > lastReadId).length;

  useEffect(() => {
    if (page.nextCursor === null || !historyStart.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMore.current?.();
    }, { root: viewport.current, rootMargin: "24px 0px 0px 0px" });
    observer.observe(historyStart.current);
    return () => observer.disconnect();
  }, [page.nextCursor, loadMore]);

  useLayoutEffect(() => {
    if (stickToBottom.current) {
      const element = viewport.current;
      element.scrollTop = element.scrollHeight;
    }
  }, [messages]);

  function trackScroll(event) {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
    stickToBottom.current = scrollHeight - scrollTop - clientHeight < 32;
    if (stickToBottom.current) {
      setLastReadId(null);
    } else {
      const latestId = messages.at(-1)?.id ?? 0;
      setLastReadId((lastRead) => lastRead ?? latestId);
    }
  }

  function jumpToLatest() {
    stickToBottom.current = true;
    const element = viewport.current;
    if (element) element.scrollTop = element.scrollHeight;
    setLastReadId(null);
  }

  async function send(event) {
    event.preventDefault();
    if (!text.trim() || sending || circle.deletedAt) return;
    setSending(true);
    try {
      const { message } = await circleApi(`/${circle.id}/messages`, token, {
        method: "POST",
        body: { text },
      });
      jumpToLatest();
      setMessages((current) => mergeMessages(current, [message]));
      setText("");
    } catch (error) {
      toast.error(error.message);
      onCircleChanged();
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface" aria-label={`${circle.name} chat`}>
      <div className="relative mx-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-background">
        <ChatDoodles className="text-primary/20" />
        <header className="relative z-20 flex shrink-0 items-center gap-3 bg-surface/80 px-4 py-3 backdrop-blur-sm sm:px-6">
          <button type="button" onClick={onBack} aria-label="Back to chats" className="rounded-lg p-2 text-slate-300 hover:bg-white/10 md:hidden">
            <ArrowLeft size={19} />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-semibold text-white">{circle.name}</h2>
            <p className="text-xs text-muted-foreground">{circle.deletedAt ? "Deleted" : statusLabel(circle.status)}</p>
          </div>
          <span role="status" className={`hidden text-xs sm:inline ${status === "Live" ? "text-emerald-300" : "text-muted-foreground"}`}>{status}</span>
          <div className="flex shrink-0 items-center gap-1">
            {!circle.deletedAt && <CircleActions circle={circle} userId={userId} token={token} onChanged={onCircleChanged} onLeft={onBack} />}
            <CircleInfoMenu circle={circle} userId={userId} token={token} onChanged={onCircleChanged} />
          </div>
        </header>
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div
            ref={viewport}
            onScroll={trackScroll}
            tabIndex={0}
            role="region"
            aria-label="Messages, oldest first"
            className="relative min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 py-4 outline-offset-[-2px] sm:px-6"
          >
            <div className="flex min-h-full flex-col justify-end">
              <div ref={historyStart} aria-hidden="true" className="h-px shrink-0 [overflow-anchor:none]" />
              {messages.map((message, index) => {
                const mine = String(message.senderId) === String(userId);
                const sentAt = new Date(message.createdAt);
                const day = sentAt.toDateString();
                const previous = messages[index - 1];
                const startsDay = !previous || day !== new Date(previous.createdAt).toDateString();
                return (
                  <Fragment key={message.id}>
                    {startsDay && (
                      <h3 className="mt-4 self-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground [overflow-anchor:none]">
                        {day === todayKey ? "Today" : day === yesterdayKey ? "Yesterday" : chatDateFormat.format(sentAt)}
                      </h3>
                    )}
                    <div className={`mt-3 flex ${mine ? "justify-end" : "justify-start"}`}>
                      <article className={`min-w-0 max-w-[90%] rounded-2xl px-4 py-2.5 text-sm sm:max-w-[78%] ${mine ? "rounded-br-sm bg-primary/20 text-foreground" : "rounded-bl-sm bg-surface text-slate-100"}`}>
                        <h4 className="mb-1 break-words text-xs font-semibold text-blue-300">{message.senderName}</h4>
                        <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{message.text}</p>
                        <time className="mt-1 block text-right text-[11px] text-muted-foreground" title={sentAt.toLocaleString()} dateTime={message.createdAt}>
                          {sentAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </time>
                      </article>
                    </div>
                  </Fragment>
                );
              })}
              {!circle.deletedAt && !messages.length && !page.loading && !page.error && (
                <p className="py-12 text-center text-sm text-muted-foreground">No messages yet. Send the first one.</p>
              )}
            </div>
          </div>
          {(page.loading || page.error) && (
            <div className="absolute inset-x-0 top-0 flex justify-center p-2 text-sm">
              <div className="rounded-lg border border-border bg-surface px-3 py-1 text-muted-foreground">
                {page.loading ? "Loading messages…" : (
                  <>
                    {page.error}{" "}
                    <button type="button" onClick={() => loadMore.current?.()} className="text-primary underline">Retry</button>
                  </>
                )}
              </div>
            </div>
          )}
          {lastReadId !== null && (
            <button
              type="button"
              onClick={jumpToLatest}
              aria-label={unreadCount ? `Jump to latest messages, ${unreadCount} unread` : "Jump to latest messages"}
              title="Jump to latest messages"
              className="absolute bottom-3 right-4 grid size-10 place-items-center rounded-full bg-surface text-blue-300 shadow-lg ring-1 ring-primary/40 hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:right-6"
            >
              <ArrowDown size={19} aria-hidden="true" />
              {unreadCount > 0 && (
                <span aria-hidden="true" className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-none text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          )}
        </div>
        {circle.deletedAt ? (
          <p role="status" className="relative shrink-0 p-3 text-center text-sm text-muted-foreground">This circle no longer exists.</p>
        ) : <form onSubmit={send} className="relative flex shrink-0 gap-2 p-3 sm:px-6">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={2000}
            readOnly={sending}
            aria-label="Message"
            placeholder={`Message ${circle.name}`}
            className="min-w-0 flex-1 rounded-xl bg-surface px-4 py-2 text-sm text-white placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          />
          <button type="submit" disabled={!text.trim() || sending} aria-label="Send message" className="rounded-xl bg-primary px-3 text-white hover:bg-blue-600 disabled:opacity-40">
            <Send size={18} />
          </button>
        </form>}
      </div>
    </section>
  );
}
