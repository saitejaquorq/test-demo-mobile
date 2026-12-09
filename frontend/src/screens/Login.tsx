// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";

const { Button, Input, Label } = UI;

const { Check, X, FileText, Clock, AlertCircle, CheckCircle } = Icons;

// Log in - Test-demo-mobile. Pre-sign-in full page, Glass portfolio look.
const PRODUCT = "Test-demo-mobile";
const REMEMBERED_EMAIL = "lina.hartmann@stud.uni-mainz.de";
const LAST_SESSION = "Tue 9 Dec, 14:12";
const INACTIVITY = "30 minutes";

const OUTCOMES = [
  { key: "ok", label: "Success" },
  { key: "invalid", label: "Wrong details" },
  { key: "down", label: "Service down" },
];

const FAILURES = {
  invalid: {
    title: "Email or password is not correct",
    body: "We do not say which of the two, that keeps accounts safe. Check both and try again.",
  },
  down: {
    title: "We could not reach the sign-in service",
    body: "Nothing was sent. Your email is still in the field, try again in a moment.",
  },
};

const GLASS = {
  backgroundColor: "rgba(255,255,255,0.58)",
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
  border: "1px solid rgba(23,23,23,0.08)",
  boxShadow:
    "rgba(0,0,0,0.05) 0px 1px 2px 0px, rgba(255,255,255,0.35) 0px 1px 0px 0px inset, rgba(109,108,103,0.15) 0px -18px 28px -24px inset",
};

const FIELD = {
  borderRadius: 99,
  border: "1px solid rgba(23,23,23,0.12)",
  backgroundColor: "rgba(255,255,255,0.75)",
  boxShadow: "rgba(255,255,255,0.35) 0px 1px 0px 0px inset",
  fontSize: 16,
  height: 48,
  width: "100%",
  paddingLeft: 21,
  paddingRight: 21,
  transition:
    "border-color 200ms cubic-bezier(0.2,0.75,0.2,1), background-color 200ms cubic-bezier(0.2,0.75,0.2,1)",
};

const CSS = `
.tdm *:focus-visible { outline: 2px solid var(--tdm-fg); outline-offset: 2px; border-radius: 99px; }
.tdm-rise { animation: tdm-rise 360ms cubic-bezier(0.2,0.75,0.2,1) both; }
@keyframes tdm-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.tdm-spin { width: 15px; height: 15px; border-radius: 99px; border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff; animation: tdm-spin 720ms linear infinite; }
@keyframes tdm-spin { to { transform: rotate(360deg); } }
.tdm-press { transition: transform 200ms cubic-bezier(0.2,0.75,0.2,1), opacity 200ms cubic-bezier(0.2,0.75,0.2,1); }
.tdm-press:active { transform: scale(0.985); }
@media (prefers-reduced-motion: reduce) {
  .tdm-rise, .tdm-spin { animation: none !important; }
  .tdm *, .tdm-press { transition-duration: 1ms !important; }
}
`;

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState(REMEMBERED_EMAIL);
  const [password, setPassword] = React.useState("");
  const [errors, setErrors] = React.useState({});
  const [status, setStatus] = React.useState("idle"); // idle | submitting | error | success
  const [failure, setFailure] = React.useState(null); // invalid | down
  const [notice, setNotice] = React.useState("session"); // session | history | null
  const [outcome, setOutcome] = React.useState("ok");
  const timers = React.useRef([]);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const busy = status === "submitting";
  const muted = brand.neutralColor;
  const ink = brand.primaryColor;

  function submit(e) {
    e.preventDefault();
    const next = {};
    if (!email.trim()) next.email = "Enter the email you signed up with.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "That address is missing an @ or a domain, like name@uni.de";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    setFailure(null);
    if (Object.keys(next).length) return;

    setStatus("submitting");
    later(() => {
      if (outcome === "ok") {
        setStatus("success");
        later(() => navigate("translate"), 700);
      } else {
        setStatus("error");
        setFailure(outcome);
      }
    }, 900);
  }

  return (
    <div
      className="tdm flex min-h-screen flex-col"
      style={{
        "--tdm-fg": ink,
        backgroundColor: brand.backgroundColor,
        color: ink,
        fontFamily: brand.fontBody,
        fontSize: 16,
        backgroundImage:
          "radial-gradient(60% 55% at 50% 0%, rgba(255,255,255,0.9) 0%, rgba(243,243,241,0) 70%)",
      }}
    >
      <style>{CSS}</style>

      <header
        className="flex items-center justify-between px-[21px] py-[12px]"
        style={{ borderBottom: "1px solid rgba(23,23,23,0.08)", backdropFilter: "blur(14px)" }}
      >
        <span
          style={{
            fontFamily: brand.fontHeading,
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: "-0.01em",
          }}
        >
          {PRODUCT}
        </span>
        <Button
          variant="secondary"
          className="tdm-press h-[44px] px-[21px]"
          style={{
            borderRadius: 99,
            fontSize: 15,
            border: "1px solid rgba(23,23,23,0.12)",
            backgroundColor: "rgba(255,255,255,0.7)",
            color: ink,
          }}
          onClick={() => navigate("signup")}
        >
          Create account
        </Button>
      </header>

      <main className="flex flex-1 justify-center px-[21px] py-[36px]">
        <div className="w-full" style={{ maxWidth: 440 }}>
          <h1
            style={{
              fontFamily: brand.fontHeading,
              fontSize: 32,
              lineHeight: 1.15,
              fontWeight: 600,
              letterSpacing: "-0.025em",
            }}
          >
            Log in
          </h1>
          <p className="mt-[7px]" style={{ fontSize: 16, color: muted, lineHeight: 1.5 }}>
            Pick up your transcript translations where you left them.
          </p>

          {notice === "session" && (
            <div
              className="tdm-rise mt-[21px] flex items-start gap-[12px] px-[21px] py-[16px]"
              style={{ ...GLASS, borderRadius: 50 }}
            >
              <Clock size={16} aria-hidden="true" className="mt-[3px] shrink-0" />
              <p style={{ fontSize: 15, lineHeight: 1.5 }}>
                Your session ended after {INACTIVITY} without activity. Last session: {LAST_SESSION}
                .
              </p>
              <button
                type="button"
                aria-label="Dismiss the session notice"
                onClick={() => setNotice(null)}
                className="tdm-press -mr-[7px] -mt-[4px] grid h-[44px] w-[44px] shrink-0 place-items-center"
                style={{ borderRadius: 99, color: muted }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          )}

          {notice === "history" && (
            <div
              className="tdm-rise mt-[21px] flex items-start gap-[12px] px-[21px] py-[16px]"
              style={{ ...GLASS, borderRadius: 50 }}
            >
              <AlertCircle size={16} aria-hidden="true" className="mt-[3px] shrink-0" />
              <p style={{ fontSize: 15, lineHeight: 1.5 }}>
                My translations is locked. Saved transcripts open only for the account that created
                them, so log in with that email first.
              </p>
              <button
                type="button"
                aria-label="Dismiss the saved translations notice"
                onClick={() => setNotice(null)}
                className="tdm-press -mr-[7px] -mt-[4px] grid h-[44px] w-[44px] shrink-0 place-items-center"
                style={{ borderRadius: 99, color: muted }}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          )}

          <form
            onSubmit={submit}
            noValidate
            className="mt-[16px] px-[35px] py-[35px]"
            style={{ ...GLASS, borderRadius: 50 }}
          >
            <h2 className="sr-only">Enter your details</h2>

            {failure && (
              <div
                role="alert"
                className="tdm-rise mb-[21px] flex items-start gap-[12px] px-[21px] py-[16px]"
                style={{
                  borderRadius: 50,
                  backgroundColor: "rgba(23,23,23,0.055)",
                  border: "1px solid rgba(23,23,23,0.14)",
                }}
              >
                <AlertCircle size={16} aria-hidden="true" className="mt-[3px] shrink-0" />
                <div>
                  <p style={{ fontSize: 15, fontWeight: 600 }}>{FAILURES[failure].title}</p>
                  <p className="mt-[4px]" style={{ fontSize: 15, color: muted, lineHeight: 1.5 }}>
                    {FAILURES[failure].body}
                  </p>
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="login-email" style={{ fontSize: 15, fontWeight: 600 }}>
                Email
              </Label>
              <Input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={errors.email ? "login-email-error" : undefined}
                className="mt-[7px]"
                style={{
                  ...FIELD,
                  borderColor: errors.email ? "rgba(23,23,23,0.45)" : "rgba(23,23,23,0.12)",
                }}
              />
              {errors.email && (
                <p
                  id="login-email-error"
                  className="mt-[7px] flex items-center gap-[7px]"
                  style={{ fontSize: 15 }}
                >
                  <AlertCircle size={14} aria-hidden="true" /> {errors.email}
                </p>
              )}
            </div>

            <div className="mt-[16px]">
              <Label htmlFor="login-password" style={{ fontSize: 15, fontWeight: 600 }}>
                Password
              </Label>
              <Input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="<your-password>"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={errors.password ? "true" : undefined}
                aria-describedby={errors.password ? "login-password-error" : "login-password-hint"}
                className="mt-[7px]"
                style={{
                  ...FIELD,
                  borderColor: errors.password ? "rgba(23,23,23,0.45)" : "rgba(23,23,23,0.12)",
                }}
              />
              {errors.password ? (
                <p
                  id="login-password-error"
                  className="mt-[7px] flex items-center gap-[7px]"
                  style={{ fontSize: 15 }}
                >
                  <AlertCircle size={14} aria-hidden="true" /> {errors.password}
                </p>
              ) : (
                <p
                  id="login-password-hint"
                  className="mt-[7px]"
                  style={{ fontSize: 15, color: muted }}
                >
                  Sessions close after {INACTIVITY} of inactivity, and signing out closes them at
                  once.
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={busy || status === "success"}
              aria-busy={busy || undefined}
              className="tdm-press mt-[21px] flex h-[48px] w-full items-center justify-center gap-[7px]"
              style={{
                borderRadius: 99,
                backgroundColor: ink,
                color: "#ffffff",
                fontSize: 16,
                fontWeight: 600,
                opacity: busy || status === "success" ? 0.72 : 1,
                cursor: busy || status === "success" ? "not-allowed" : "pointer",
              }}
            >
              {busy && <span className="tdm-spin" aria-hidden="true" />}
              {status === "success" && <Check size={16} aria-hidden="true" />}
              {busy
                ? "Checking your details"
                : status === "success"
                  ? "Logged in, opening your workspace"
                  : "Log in"}
            </Button>

            <p role="status" className="sr-only">
              {busy
                ? "Checking your details"
                : status === "success"
                  ? "Logged in. Opening your workspace."
                  : ""}
            </p>

            <div
              className="my-[21px]"
              style={{ height: 1, backgroundColor: "rgba(23,23,23,0.1)" }}
            />

            <p style={{ fontSize: 15, color: muted, lineHeight: 1.5 }}>
              First time here?{" "}
              <button
                type="button"
                onClick={() => navigate("signup")}
                className="tdm-press"
                style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: ink,
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                Create an account
              </button>{" "}
              to save your translations.
            </p>
          </form>

          <ul className="mt-[21px] space-y-[7px]">
            <li
              className="flex items-start gap-[7px]"
              style={{ fontSize: 15, color: muted, lineHeight: 1.5 }}
            >
              <CheckCircle size={14} aria-hidden="true" className="mt-[4px] shrink-0" />
              Your saved transcripts are readable only from this account. No other student can open
              them.
            </li>
            <li
              className="flex items-start gap-[7px]"
              style={{ fontSize: 15, color: muted, lineHeight: 1.5 }}
            >
              <FileText size={14} aria-hidden="true" className="mt-[4px] shrink-0" />
              <button
                type="button"
                onClick={() => setNotice("history")}
                className="tdm-press text-left"
                style={{
                  fontSize: 15,
                  color: ink,
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                Came here looking for My translations?
              </button>
            </li>
          </ul>

          <section
            className="mt-[36px] px-[21px] py-[16px]"
            style={{ borderRadius: 50, border: "1px dashed rgba(23,23,23,0.16)" }}
          >
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Preview the sign-in response</h2>
            <p className="mt-[4px]" style={{ fontSize: 15, color: muted, lineHeight: 1.5 }}>
              Demo control. Pick what the next log in attempt returns.
            </p>
            <div className="mt-[12px] flex flex-wrap gap-[7px]">
              {OUTCOMES.map((o) => {
                const on = outcome === o.key;
                return (
                  <button
                    key={o.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setOutcome(o.key)}
                    className="tdm-press h-[44px] px-[21px]"
                    style={{
                      borderRadius: 99,
                      fontSize: 15,
                      fontWeight: on ? 600 : 400,
                      color: on ? "#ffffff" : ink,
                      backgroundColor: on ? ink : "rgba(255,255,255,0.7)",
                      border: "1px solid rgba(23,23,23,0.12)",
                    }}
                  >
                    {on ? "Selected: " : ""}
                    {o.label}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <footer
        className="px-[21px] py-[21px] text-center"
        style={{ borderTop: "1px solid rgba(23,23,23,0.08)", fontSize: 15, color: muted }}
      >
        {PRODUCT} is free to use. No card, no subscription. Transcript text goes only to the
        translation service.
      </footer>
    </div>
  );
}
