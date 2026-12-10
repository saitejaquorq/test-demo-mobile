// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";

const { Button, Input, Label, Checkbox, Badge, Empty } = UI;

const { Check, X, ChevronRight, FileText, Clock, Download, ArrowRight, AlertCircle, CheckCircle } =
  Icons;

// Transcripta - Create account (route: signup). Serves US-001 and US-007 only.
const PRODUCT = "Transcripta";

const RULES = [
  { key: "len", label: "8 characters or more", test: (v) => v.length >= 8 },
  { key: "letter", label: "Has a letter", test: (v) => /[a-zA-Z]/.test(v) },
  { key: "number", label: "Has a number", test: (v) => /[0-9]/.test(v) },
];

const BENEFITS = [
  "Finished translations are saved here, ready to reopen.",
  "Download a plain copy whenever an application asks for one.",
  "Delete any translation you no longer want kept.",
];

const SAMPLE = {
  from: { lang: "Spanish (Colombia)", line: "Álgebra Lineal I — 9,2 — Sobresaliente" },
  to: { lang: "English (UK)", line: "Linear Algebra I — 9,2 — Outstanding" },
};

const GLASS =
  "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset, rgba(109, 108, 103, 0.15) 0px -18px 28px -24px";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPw, setShowPw] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [status, setStatus] = React.useState("idle"); // idle | submitting | created
  const [banner, setBanner] = React.useState(null); // { kind: 'taken' | 'service' }
  const emailRef = React.useRef(null);
  const pwRef = React.useRef(null);

  const busy = status === "submitting";
  const fg = "var(--brand-fg)";
  const muted = "var(--brand-fg-muted)";
  const shownEmail = email.trim() || "ana.rezende@usp.br";

  const panel = (extra) => ({
    background: "rgba(255, 255, 255, 0.66)",
    border: "1px solid rgba(23, 23, 23, 0.10)",
    borderRadius: 50,
    boxShadow: GLASS,
    ...extra,
  });

  const fieldStyle = (bad) => ({
    height: 48,
    width: "100%",
    fontSize: 16,
    padding: "0 21px",
    borderRadius: 99,
    color: fg,
    background: bad ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.78)",
    border: bad ? "1px solid rgba(23, 23, 23, 0.55)" : "1px solid rgba(23, 23, 23, 0.14)",
    boxShadow: "rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset",
    transition:
      "border-color 200ms cubic-bezier(0.2, 0.75, 0.2, 1), background 200ms cubic-bezier(0.2, 0.75, 0.2, 1)",
  });

  function validate() {
    const next = {};
    const value = email.trim();
    if (!value) next.email = "Enter the email address you want to sign in with.";
    else if (!EMAIL_RE.test(value))
      next.email = "That is not a complete email address. Check the @ and the part after it.";
    const missing = RULES.filter((r) => !r.test(password)).map((r) => r.label.toLowerCase());
    if (!password) next.password = "Choose a password of 8 characters or more.";
    else if (missing.length)
      next.password = "Your password still needs: " + missing.join(", ") + ".";
    return next;
  }

  async function submit(e) {
    if (e) e.preventDefault();
    const next = validate();
    setErrors(next);
    setBanner(null);
    if (next.email) {
      if (emailRef.current) emailRef.current.focus();
      return;
    }
    if (next.password) {
      if (pwRef.current) pwRef.current.focus();
      return;
    }
    setStatus("submitting");
    try {
      const { data, error, response } = await api.POST("/auth/signup", {
        body: { email: email.trim(), password },
      });
      if (error || !data) {
        setStatus("idle");
        if (response && response.status === 409) {
          setBanner({ kind: "taken" });
        } else if (response && response.status === 422) {
          setBanner({ kind: "invalid" });
        } else {
          setBanner({ kind: "service" });
        }
        return;
      }
      setSessionToken(data.token);
      setStatus("created");
    } catch {
      setStatus("idle");
      setBanner({ kind: "service" });
    }
  }

  function preview(key) {
    if (key === "form") {
      setStatus("idle");
      setBanner(null);
    }
    if (key === "submitting") {
      setStatus("submitting");
      setBanner(null);
    }
    if (key === "taken") {
      setStatus("idle");
      setBanner({ kind: "taken" });
    }
    if (key === "service") {
      setStatus("idle");
      setBanner({ kind: "service" });
    }
    if (key === "created") {
      setStatus("created");
      setBanner(null);
    }
  }

  const linkBtn = {
    fontSize: 15,
    color: fg,
    textDecoration: "underline",
    textUnderlineOffset: 3,
    background: "transparent",
    borderRadius: 99,
    padding: "7px 12px",
    minHeight: 44,
  };

  return (
    <div
      className="min-h-screen w-full"
      style={{
        "--brand-bg": brand.backgroundColor,
        "--brand-fg": brand.primaryColor,
        "--brand-fg-muted": brand.neutralColor,
        background:
          "radial-gradient(120% 70% at 50% -10%, rgba(255,255,255,0.9) 0%, rgba(243,243,241,0) 60%), " +
          brand.backgroundColor,
        color: brand.primaryColor,
        fontFamily: brand.fontBody,
      }}
    >
      <style>{`
        @keyframes tr-rise { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: none; } }
        .tr-rise { animation: tr-rise 360ms cubic-bezier(0.2, 0.75, 0.2, 1) both; }
        .tr-focus:focus-visible { outline: 2px solid ${brand.primaryColor}; outline-offset: 2px; }
        .tr-press { transition: transform 200ms cubic-bezier(0.2, 0.75, 0.2, 1), opacity 200ms cubic-bezier(0.2, 0.75, 0.2, 1); }
        .tr-press:hover { opacity: 0.88; }
        .tr-press:active { transform: scale(0.985); }
        @media (prefers-reduced-motion: reduce) {
          .tr-rise { animation: none; }
          .tr-press, .tr-press:active { transition-duration: 1ms; transform: none; }
        }
      `}</style>

      <header className="mx-auto flex w-full max-w-[920px] flex-wrap items-center justify-between gap-[12px] px-[21px] py-[16px]">
        <div className="flex items-center gap-[12px]">
          <span
            className="flex h-[36px] w-[36px] items-center justify-center"
            style={{
              borderRadius: 99,
              background: brand.primaryColor,
              color: brand.backgroundColor,
            }}
          >
            <FileText size={16} aria-hidden="true" />
          </span>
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
        </div>
        <div className="flex items-center gap-[7px]">
          <span style={{ fontSize: 15, color: muted }} className="hidden sm:inline">
            Already registered?
          </span>
          <button
            type="button"
            className="tr-focus tr-press"
            style={linkBtn}
            onClick={() => navigate("login")}
          >
            Log in
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[560px] px-[21px] pb-[36px] pt-[16px]">
        <div className="mb-[21px]">
          <Badge
            style={{
              borderRadius: 99,
              fontSize: 15,
              padding: "4px 12px",
              background: "rgba(23, 23, 23, 0.06)",
              color: fg,
              border: "1px solid rgba(23, 23, 23, 0.10)",
            }}
          >
            Free to use
          </Badge>
          <h1
            className="mt-[12px]"
            style={{
              fontFamily: brand.fontHeading,
              fontSize: 32,
              lineHeight: 1.15,
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            Create your {PRODUCT} account
          </h1>
          <p className="mt-[12px]" style={{ fontSize: 16, lineHeight: 1.55, color: muted }}>
            Translations of your transcript are saved to this account and are visible only to you.
            No card details, no subscription, no trial.
          </p>
        </div>

        {status === "created" ? (
          <section className="tr-rise p-[36px]" style={panel()} aria-labelledby="done-heading">
            <span
              className="flex h-[36px] w-[36px] items-center justify-center"
              style={{
                borderRadius: 99,
                background: brand.primaryColor,
                color: brand.backgroundColor,
              }}
            >
              <CheckCircle size={18} aria-hidden="true" />
            </span>
            <h2
              id="done-heading"
              className="mt-[16px]"
              style={{ fontFamily: brand.fontHeading, fontSize: 16, fontWeight: 600 }}
            >
              Account created, you are signed in
            </h2>
            <p className="mt-[7px]" style={{ fontSize: 16, lineHeight: 1.55, color: muted }}>
              We saved your account for <span style={{ color: fg }}>{shownEmail}</span>. Your
              password is stored hashed, never as plain text.
            </p>
            <div className="mt-[21px] flex flex-wrap gap-[12px]">
              <Button
                className="tr-focus tr-press"
                style={{
                  borderRadius: 99,
                  minHeight: 48,
                  padding: "0 21px",
                  fontSize: 16,
                  background: brand.primaryColor,
                  color: brand.backgroundColor,
                  border: "1px solid " + brand.primaryColor,
                }}
                onClick={() => navigate("translate")}
              >
                Translate a transcript
              </Button>
              <Button
                className="tr-focus tr-press"
                style={{
                  borderRadius: 99,
                  minHeight: 48,
                  padding: "0 21px",
                  fontSize: 16,
                  background: "rgba(255, 255, 255, 0.78)",
                  color: fg,
                  border: "1px solid rgba(23, 23, 23, 0.14)",
                }}
                onClick={() => navigate("history")}
              >
                My translations
              </Button>
            </div>
          </section>
        ) : (
          <section style={panel({ padding: 36 })} aria-labelledby="form-heading">
            <h2
              id="form-heading"
              style={{ fontFamily: brand.fontHeading, fontSize: 16, fontWeight: 600 }}
            >
              Your sign-in details
            </h2>

            {banner ? (
              <div
                role="alert"
                className="tr-rise mt-[16px] flex gap-[12px] p-[16px]"
                style={{
                  borderRadius: 36,
                  border: "1px solid rgba(23, 23, 23, 0.35)",
                  background: "rgba(255, 255, 255, 0.9)",
                }}
              >
                <AlertCircle size={16} aria-hidden="true" className="mt-[2px] shrink-0" />
                <div>
                  <p style={{ fontSize: 15, lineHeight: 1.5 }}>
                    {banner.kind === "taken"
                      ? shownEmail + " already has an account, so we did not create another one."
                      : banner.kind === "invalid"
                        ? "That email or password is not valid. Check the email address and the password requirements, then try again."
                        : "We could not reach the accounts service, so nothing was created. Your details are still here."}
                  </p>
                  <div className="mt-[7px]">
                    {banner.kind === "taken" ? (
                      <button
                        type="button"
                        className="tr-focus tr-press"
                        style={linkBtn}
                        onClick={() => navigate("login")}
                      >
                        Log in with this email
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="tr-focus tr-press"
                        style={linkBtn}
                        onClick={() => submit()}
                      >
                        Try creating the account again
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : null}

            <form className="mt-[21px]" onSubmit={submit} noValidate>
              <div>
                <Label
                  htmlFor="signup-email"
                  style={{ fontSize: 15, fontWeight: 600, display: "block" }}
                >
                  Email address
                </Label>
                <p id="email-hint" className="mt-[4px]" style={{ fontSize: 15, color: muted }}>
                  Use the address your university writes to.
                </p>
                <Input
                  id="signup-email"
                  ref={emailRef}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  disabled={busy}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={errors.email ? "true" : "false"}
                  aria-describedby={errors.email ? "email-hint email-error" : "email-hint"}
                  className="tr-focus mt-[7px]"
                  style={fieldStyle(!!errors.email)}
                />
                {errors.email ? (
                  <p
                    id="email-error"
                    className="tr-rise mt-[7px] flex items-start gap-[7px]"
                    style={{ fontSize: 15, color: fg }}
                  >
                    <X size={14} aria-hidden="true" className="mt-[3px] shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                ) : null}
              </div>

              <div className="mt-[21px]">
                <Label
                  htmlFor="signup-password"
                  style={{ fontSize: 15, fontWeight: 600, display: "block" }}
                >
                  Password
                </Label>
                <p id="pw-hint" className="mt-[4px]" style={{ fontSize: 15, color: muted }}>
                  Stored hashed. We can never read it back to you.
                </p>
                <Input
                  id="signup-password"
                  ref={pwRef}
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  disabled={busy}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={errors.password ? "true" : "false"}
                  aria-describedby={
                    errors.password ? "pw-hint pw-rules pw-error" : "pw-hint pw-rules"
                  }
                  className="tr-focus mt-[7px]"
                  style={fieldStyle(!!errors.password)}
                />
                {errors.password ? (
                  <p
                    id="pw-error"
                    className="tr-rise mt-[7px] flex items-start gap-[7px]"
                    style={{ fontSize: 15, color: fg }}
                  >
                    <X size={14} aria-hidden="true" className="mt-[3px] shrink-0" />
                    <span>{errors.password}</span>
                  </p>
                ) : null}

                <ul id="pw-rules" className="mt-[12px] flex flex-wrap gap-x-[16px] gap-y-[7px]">
                  {RULES.map((r) => {
                    const met = r.test(password);
                    return (
                      <li
                        key={r.key}
                        className="flex items-center gap-[7px]"
                        style={{ fontSize: 15, color: met ? fg : muted }}
                      >
                        {met ? (
                          <Check size={14} aria-hidden="true" />
                        ) : (
                          <ChevronRight size={14} aria-hidden="true" />
                        )}
                        <span>
                          {r.label}
                          <span className="sr-only">{met ? ": met" : ": not met yet"}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-[16px] flex items-center gap-[12px]">
                  <Checkbox
                    id="show-password"
                    checked={showPw}
                    disabled={busy}
                    onChange={(e) => setShowPw(e && e.target ? e.target.checked : !showPw)}
                    className="tr-focus"
                  />
                  <Label htmlFor="show-password" style={{ fontSize: 15, color: muted }}>
                    Show password
                  </Label>
                </div>
              </div>

              <Button
                type="submit"
                disabled={busy}
                aria-busy={busy ? "true" : "false"}
                className="tr-focus tr-press mt-[21px] w-full justify-center"
                style={{
                  borderRadius: 99,
                  minHeight: 48,
                  fontSize: 16,
                  fontWeight: 600,
                  background: brand.primaryColor,
                  color: brand.backgroundColor,
                  border: "1px solid " + brand.primaryColor,
                  opacity: busy ? 0.7 : 1,
                  cursor: busy ? "not-allowed" : "pointer",
                }}
              >
                {busy ? (
                  <span className="flex items-center gap-[7px]">
                    <Clock size={15} aria-hidden="true" />
                    Creating your account
                  </span>
                ) : (
                  "Create account"
                )}
              </Button>

              <p className="mt-[16px] text-center" style={{ fontSize: 15, color: muted }}>
                Already have an account?{" "}
                <button
                  type="button"
                  className="tr-focus"
                  style={linkBtn}
                  onClick={() => navigate("login")}
                >
                  Log in
                </button>
              </p>
            </form>
          </section>
        )}

        <section className="mt-[21px] p-[36px]" style={panel()} aria-labelledby="sample-heading">
          <h2
            id="sample-heading"
            style={{ fontFamily: brand.fontHeading, fontSize: 16, fontWeight: 600 }}
          >
            What an account keeps for you
          </h2>
          <ul className="mt-[12px]">
            {BENEFITS.map((b, i) => (
              <li
                key={b}
                className="flex items-start gap-[12px]"
                style={{ paddingTop: i === 0 ? 0 : 7 }}
              >
                <Check size={15} aria-hidden="true" className="mt-[4px] shrink-0" />
                <span style={{ fontSize: 15, lineHeight: 1.55, color: muted }}>{b}</span>
              </li>
            ))}
          </ul>

          <div className="my-[21px]" style={{ borderTop: "1px solid rgba(23, 23, 23, 0.10)" }} />

          <div
            className="p-[16px]"
            style={{
              borderRadius: 36,
              background: "rgba(23, 23, 23, 0.04)",
              border: "1px solid rgba(23, 23, 23, 0.08)",
            }}
          >
            <p style={{ fontSize: 15, color: muted }}>{SAMPLE.from.lang}</p>
            <p
              className="mt-[4px]"
              style={{ fontSize: 16, color: fg, fontVariantNumeric: "tabular-nums" }}
            >
              {SAMPLE.from.line}
            </p>
            <div className="mt-[12px] flex items-center gap-[7px]" style={{ color: muted }}>
              <ArrowRight size={14} aria-hidden="true" />
              <span style={{ fontSize: 15 }}>{SAMPLE.to.lang}</span>
            </div>
            <p
              className="mt-[4px]"
              style={{ fontSize: 16, color: fg, fontVariantNumeric: "tabular-nums" }}
            >
              {SAMPLE.to.line}
            </p>
          </div>
          <p className="mt-[12px]" style={{ fontSize: 15, lineHeight: 1.5, color: muted }}>
            Wording is translated. Marks stay exactly as your university issued them.
          </p>
        </section>

        <footer className="mt-[36px]">
          <p style={{ fontSize: 15, lineHeight: 1.55, color: muted }}>
            {PRODUCT} is free for students. Signing up, translating, saving and downloading never
            ask for payment or card details.
          </p>
          <div
            role="group"
            aria-label="Preview a state of this page"
            className="mt-[16px] flex flex-wrap items-center gap-[7px]"
          >
            <span style={{ fontSize: 15, color: muted }}>Preview:</span>
            {[
              { key: "form", label: "Empty form" },
              { key: "submitting", label: "Creating" },
              { key: "taken", label: "Email taken" },
              { key: "service", label: "Service down" },
              { key: "created", label: "Created" },
            ].map((s) => (
              <button
                key={s.key}
                type="button"
                className="tr-focus tr-press"
                onClick={() => preview(s.key)}
                style={{
                  fontSize: 15,
                  minHeight: 44,
                  padding: "0 16px",
                  borderRadius: 99,
                  color: fg,
                  background: "rgba(255, 255, 255, 0.7)",
                  border: "1px solid rgba(23, 23, 23, 0.12)",
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}
