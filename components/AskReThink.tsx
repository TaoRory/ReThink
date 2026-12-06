"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { dict, localeFromPathname, stripLocale } from "@/lib/i18n";

/**
 * "Hỏi ReThink": a floating button that opens a small chat-style panel and
 * hands the visitor's question to the fanpage's Messenger.
 *
 * Meta shut down the embeddable Messenger chat plugin in 2024, so the panel is
 * ours and the conversation itself happens in Messenger (m.me opens the app on
 * phones and messenger.com on computers). The question is passed in `?text=`
 * and also copied to the clipboard, in case Messenger does not prefill it.
 */
const PAGE = "rethink.vinuni";
const messengerUrl = (text: string) =>
  `https://m.me/${PAGE}${text.trim() ? `?text=${encodeURIComponent(text.trim())}` : ""}`;

export function AskReThink() {
  const pathname = usePathname();
  const locale = localeFromPathname(pathname);
  const t = dict[locale].ask;
  const adm = stripLocale(pathname).startsWith("/theadmission");

  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const panelId = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const send = useRef<HTMLAnchorElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    field.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // a new page starts with the panel closed
  useEffect(() => setOpen(false), [pathname]);

  const onSend = () => {
    const q = text.trim();
    if (!q) return;
    navigator.clipboard?.writeText(q).then(
      () => setCopied(true),
      () => {},
    );
  };

  return (
    <div className={`ask ${adm ? "ask--adm" : ""} ${open ? "is-open" : ""}`}>
      <div
        id={panelId}
        role="dialog"
        aria-label={t.title}
        aria-hidden={!open}
        // closed panel stays in the DOM for the transition but out of the tab order
        inert={!open}
        className="ask-panel"
      >
        <div className="ask-head">
          <span className="ask-avatar" aria-hidden="true">
            R
          </span>
          <div className="min-w-0">
            <p className="ask-title">{t.title}</p>
            <p className="ask-sub">{t.sub}</p>
          </div>
          <button
            type="button"
            className="ask-close"
            aria-label={t.close}
            onClick={() => {
              setOpen(false);
              toggle.current?.focus();
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="ask-body">
          <p className="ask-bubble">{adm ? t.greetingAdm : t.greeting}</p>
          {copied && <p className="ask-bubble ask-bubble--note">{t.copied}</p>}
        </div>

        <div className="ask-compose">
          <label htmlFor={`${panelId}-q`} className="sr-only">
            {t.placeholder}
          </label>
          <textarea
            id={`${panelId}-q`}
            ref={field}
            rows={2}
            maxLength={500}
            value={text}
            placeholder={t.placeholder}
            onChange={(e) => {
              setText(e.target.value);
              setCopied(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (text.trim()) send.current?.click();
              }
            }}
          />
          <a
            ref={send}
            href={messengerUrl(text)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onSend}
            className="ask-send"
          >
            <MessengerIcon />
            {text.trim() ? t.send : t.openMessenger}
          </a>
        </div>
      </div>

      <button
        ref={toggle}
        type="button"
        className="ask-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <MessengerIcon />
        <span>{t.button}</span>
      </button>
    </div>
  );
}

function MessengerIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="shrink-0">
      <path
        fill="currentColor"
        d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.15.26.35.27.57l.05 1.78a.8.8 0 0 0 1.12.71l1.98-.87c.17-.08.36-.09.53-.04.91.25 1.88.38 2.91.38 5.64 0 10-4.13 10-9.7S17.64 2 12 2Zm6 7.46-2.94 4.66a1.5 1.5 0 0 1-2.17.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.16 2.4c-.42.32-.97-.18-.69-.63l2.94-4.66a1.5 1.5 0 0 1 2.17-.4l2.34 1.75a.6.6 0 0 0 .72 0l3.16-2.4c.42-.32.97.18.69.63Z"
      />
    </svg>
  );
}
