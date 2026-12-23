"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Send } from "lucide-react";
import { profile } from "@/lib/portfolio";

type Status =
  | { kind: "idle" | "sending" | "sent" }
  | { kind: "error"; text: string }
  | { kind: "mail"; href: string };

type Errors = Partial<Record<"name" | "email" | "message", string>>;

function validate(data: Record<string, string>): Errors {
  const errors: Errors = {};
  if (!data.name.trim()) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = "Enter an email address, like name@example.com.";
  if (data.message.trim().length < 10) errors.message = "Write at least 10 characters.";
  return errors;
}

export function Contact() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Errors>({});
  const form = useRef<HTMLFormElement>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const found = validate(data);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setStatus({ kind: "idle" });
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const mail = `mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio message from ${data.name}`)}&body=${encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`)}`;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus({ kind: "sent" });
        form.current?.reset();
      } else if (res.status === 429) {
        setStatus({ kind: "error", text: "You've sent several messages already. Please try again in an hour, or email Umar directly." });
      } else if (res.status === 400) {
        setStatus({ kind: "error", text: "Something in the form isn't valid. Check your email address and message, then send again." });
      } else {
        setStatus({ kind: "mail", href: mail });
      }
    } catch {
      setStatus({ kind: "mail", href: mail });
    }
  }

  const fields = [
    { name: "name", label: "Name", type: "text", autoComplete: "name", max: 100 },
    { name: "email", label: "Email", type: "email", autoComplete: "email", max: 200 },
  ] as const;

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-24 md:py-32">
      <div aria-hidden className="absolute -left-1/4 top-1/4 size-[60rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgb(124_61_255/0.2),transparent)]" />
      <div className="shell relative grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="contact-title" className="wide text-title">
            Let&apos;s build something that holds up
          </h2>
          <p className="mt-5 max-w-[30rem] text-lead text-soft">
            Building with agents, RAG or LLM evaluation? Send Umar a message, or write to him directly.
          </p>
          <p className="mt-10">
            <a href={`mailto:${profile.email}`} className="link break-all text-xl font-semibold sm:text-2xl">
              {profile.email}
            </a>
          </p>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-lead">
            {[
              ["GitHub", profile.github],
              ["LinkedIn", profile.linkedin],
            ].map(([label, href]) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-1">
                  {label} <ArrowUpRight size={18} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-soft">{profile.location}</p>
        </div>

        <form ref={form} onSubmit={submit} noValidate className="space-y-5 rounded-panel border border-line bg-deep p-6 sm:p-8">
          {fields.map((f) => (
            <div key={f.name}>
              <label htmlFor={f.name} className="mb-2 block font-medium">
                {f.label}
              </label>
              <input
                id={f.name}
                name={f.name}
                type={f.type}
                autoComplete={f.autoComplete}
                maxLength={f.max}
                required
                className="field"
                aria-invalid={Boolean(errors[f.name])}
                aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
              />
              {errors[f.name] && (
                <p id={`${f.name}-error`} className="mt-1.5 text-[#ff9fb0]">
                  {errors[f.name]}
                </p>
              )}
            </div>
          ))}
          <div>
            <label htmlFor="message" className="mb-2 block font-medium">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              maxLength={4000}
              required
              className="field resize-y"
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
            />
            {errors.message && (
              <p id="message-error" className="mt-1.5 text-[#ff9fb0]">
                {errors.message}
              </p>
            )}
          </div>
          <div hidden>
            <label>
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <button type="submit" className="btn btn-primary w-full disabled:opacity-60" disabled={status.kind === "sending"}>
            {status.kind === "sending" ? "Sending…" : "Send message"} <Send size={17} aria-hidden />
          </button>
          <div role="status" className="empty:hidden">
            {status.kind === "sent" && <p>Message sent. Umar will reply by email.</p>}
            {status.kind === "error" && <p className="text-[#ff9fb0]">{status.text}</p>}
            {status.kind === "mail" && (
              <p>
                The form can&apos;t send right now, but your message is ready.{" "}
                <a href={status.href} className="link font-semibold">
                  Send it from your email app
                </a>
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
