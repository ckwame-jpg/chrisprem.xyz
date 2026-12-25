"use client";

import { useRef, useState, type FormEvent } from "react";
import { EMAIL } from "@/lib/os/links";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE = 5000;

type Result =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; replyTo: string; status: number; requestId: string | null; payload: unknown }
  | { kind: "failed"; status: number | null; requestId: string | null; payload: unknown };

interface FieldErrors {
  from?: string;
  body?: string;
}

function buildRequest(from: string, body: string) {
  return { from, subject: "New message from my portfolio", body };
}

export default function ContactForm() {
  const [from, setFrom] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<Result>({ kind: "idle" });
  const fromRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const trapRef = useRef<HTMLInputElement>(null);

  const edited = () => {
    if (result.kind === "sent" || result.kind === "failed") setResult({ kind: "idle" });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (result.kind === "sending") return;

    const found: FieldErrors = {};
    if (!EMAIL_RE.test(from.trim())) found.from = "Enter your email so I can reply.";
    if (!body.trim()) found.body = "Write a message first.";
    else if (body.trim().length > MAX_MESSAGE)
      found.body = `Keep it under ${MAX_MESSAGE.toLocaleString("en-US")} characters.`;
    setErrors(found);
    if (found.from) return fromRef.current?.focus();
    if (found.body) return bodyRef.current?.focus();

    const replyTo = from.trim();
    setResult({ kind: "sending" });
    try {
      const trap = trapRef.current?.value;
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...buildRequest(replyTo, body.trim()), ...(trap ? { website: trap } : {}) }),
      });
      const requestId = res.headers.get("x-request-id");
      const payload: unknown = await res.json().catch(() => null);
      if (res.ok) {
        setResult({ kind: "sent", replyTo, status: res.status, requestId, payload });
        setBody("");
      } else {
        setResult({ kind: "failed", status: res.status, requestId, payload });
      }
    } catch {
      setResult({ kind: "failed", status: null, requestId: null, payload: null });
    }
  };

  const answered = result.kind === "sent" || result.kind === "failed" ? result : null;

  return (
    <div className="panel contact">
      <form onSubmit={submit} noValidate>
        <label>
          Your email
          <input
            ref={fromRef}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={from}
            aria-invalid={Boolean(errors.from)}
            aria-describedby={errors.from ? "from-error" : undefined}
            onChange={(e) => {
              setFrom(e.target.value);
              setErrors((prev) => ({ ...prev, from: undefined }));
              edited();
            }}
          />
          {errors.from && (
            <span className="field-error" id="from-error">
              {errors.from}
            </span>
          )}
        </label>
        <label>
          Message
          <textarea
            ref={bodyRef}
            name="message"
            value={body}
            aria-invalid={Boolean(errors.body)}
            aria-describedby={errors.body ? "body-error" : undefined}
            onChange={(e) => {
              setBody(e.target.value);
              setErrors((prev) => ({ ...prev, body: undefined }));
              edited();
            }}
          />
          {errors.body && (
            <span className="field-error" id="body-error">
              {errors.body}
            </span>
          )}
        </label>
        {/* Bots fill this in. People never see it. */}
        <input ref={trapRef} className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
        <div className="submit">
          <button className="btn primary" type="submit" disabled={result.kind === "sending"}>
            {result.kind === "sending" ? "Sending…" : "Send message"}
          </button>
          <p className={`status${result.kind === "sent" ? " sent" : ""}`} role="status">
            {result.kind === "sent" && <>Sent. I&apos;ll reply to {result.replyTo}.</>}
            {result.kind === "failed" && (
              <>
                {result.status === 429 ? "That's a lot of messages. " : "That didn't send. "}
                Email me at{" "}
                <a className="link" href={`mailto:${EMAIL}`}>
                  {EMAIL}
                </a>
                .
              </>
            )}
          </p>
        </div>
      </form>
      <details className="request">
        <summary>View API request</summary>
        <pre aria-label="The request this form sends">
          <em>POST</em> /api/contact{"\n"}
          content-type: application/json{"\n\n"}
          {JSON.stringify(buildRequest(from.trim() || "you@company.com", body.trim() || "…"), null, 2)}
          {answered && (
            <>
              {"\n\n"}
              <span className={answered.kind === "sent" ? "ok" : "bad"}>
                {answered.status === null ? "No response" : `HTTP ${answered.status}`}
              </span>
              {answered.requestId && `\nx-request-id: ${answered.requestId}`}
              {answered.payload !== null && `\n\n${JSON.stringify(answered.payload, null, 2)}`}
            </>
          )}
        </pre>
      </details>
    </div>
  );
}
