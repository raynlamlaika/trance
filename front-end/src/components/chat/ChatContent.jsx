import { Fragment } from "react";
import { Send } from "lucide-react";

const chatDateFormat = new Intl.DateTimeFormat(undefined, {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function ChatMessages({ messages, userId, friendName }) {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const todayKey = today.toDateString();
  const yesterdayKey = yesterday.toDateString();

  return messages.map((message, index) => {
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
            <h4 className="mb-1 break-words text-xs font-semibold text-blue-300">{message.senderName ?? (mine ? "You" : friendName)}</h4>
            <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{message.text}</p>
            <time className="mt-1 block text-right text-[11px] text-muted-foreground" title={sentAt.toLocaleString()} dateTime={message.createdAt}>
              {sentAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </time>
          </article>
        </div>
      </Fragment>
    );
  });
}

export function ChatComposer({ recipient, text, onChange, onSubmit, sending, disabled = false }) {
  return (
    <form onSubmit={onSubmit} className="relative flex shrink-0 gap-2 p-3 sm:px-6">
      <input
        value={text}
        onChange={(event) => onChange(event.target.value)}
        maxLength={2000}
        disabled={disabled}
        readOnly={sending}
        aria-label="Message"
        placeholder={`Message ${recipient}`}
        className="min-w-0 flex-1 rounded-xl bg-surface px-4 py-2 text-sm text-white placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      />
      <button type="submit" disabled={disabled || sending || !text.trim()} aria-label="Send message" className="rounded-xl bg-primary px-3 text-white hover:bg-blue-600 disabled:opacity-40">
        <Send size={18} />
      </button>
    </form>
  );
}
