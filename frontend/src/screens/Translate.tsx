// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataList } from "@/blocks";
import { api } from "@/api/client";
import { clearSessionToken, getSessionToken, triggerFileDownload } from "@/lib/api";

const { Button, Textarea, Label, Select, Badge, Empty } = UI;

const { Check, Clock, Download, ArrowRight, AlertCircle } = Icons;

const PRODUCT = "Test-demo-mobile";

const LANGUAGES = [
  "Arabic",
  "Bengali",
  "Chinese (Simplified)",
  "Chinese (Traditional)",
  "Dutch",
  "English",
  "French",
  "German",
  "Hindi",
  "Italian",
  "Japanese",
  "Korean",
  "Persian",
  "Polish",
  "Portuguese",
  "Romanian",
  "Russian",
  "Spanish",
  "Swahili",
  "Turkish",
  "Ukrainian",
  "Vietnamese",
];

const SAMPLE_SOURCE = `UNIVERSIDAD NACIONAL DE COLOMBIA
Facultad de Ingeniería, Bogotá
Certificado de calificaciones

Estudiante: Mariana Restrepo Gaviria
Documento: CC 1.014.887
Programa: Ingeniería Civil
Periodo: 2024-II

Cálculo Diferencial, 4 créditos, 4.3
Física Mecánica, 4 créditos, 3.8
Geología para Ingenieros, 3 créditos, 4.5
Dibujo Técnico I, 2 créditos, 4.0
Promedio del periodo: 4.15`;

function formatSavedDate(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

const RECENT = [
  {
    id: "tr-4821",
    title: "Spanish to English",
    subtitle: "Universidad Nacional de Colombia, 2024-II",
    meta: "6 Dec 2026",
    badge: "1,284 characters",
  },
  {
    id: "tr-4790",
    title: "Portuguese to English",
    subtitle: "Universidade de São Paulo, bachelor degree record",
    meta: "2 Dec 2026",
    badge: "2,106 characters",
  },
  {
    id: "tr-4755",
    title: "English to German",
    subtitle: "University of Leeds, module results 2025/26",
    meta: "28 Nov 2026",
    badge: "931 characters",
  },
  {
    id: "tr-4712",
    title: "Ukrainian to English",
    subtitle: "Kyiv Polytechnic Institute, diploma supplement",
    meta: "24 Nov 2026",
    badge: "3,440 characters",
  },
  {
    id: "tr-4690",
    title: "French to English",
    subtitle: "Université de Montréal, relevé de notes",
    meta: "19 Nov 2026",
    badge: "1,702 characters",
  },
];

export default function Screen() {
  const navigate = useNavigate();
  const [sourceLang, setSourceLang] = React.useState("Spanish");
  const [targetLang, setTargetLang] = React.useState("English");
  const [text, setText] = React.useState(SAMPLE_SOURCE);
  const [phase, setPhase] = React.useState("idle"); // idle | translating | done | error-service | error-key
  const [fieldError, setFieldError] = React.useState(null);
  const [sameWarn, setSameWarn] = React.useState(false);
  const [result, setResult] = React.useState(null);
  const [resultId, setResultId] = React.useState(null);
  const [copied, setCopied] = React.useState(false);
  const [saved, setSaved] = React.useState(null);
  const [downloading, setDownloading] = React.useState(false);
  const [history, setHistory] = React.useState(RECENT);
  const [signOutOpen, setSignOutOpen] = React.useState(false);
  const [session, setSession] = React.useState(() => (getSessionToken() ? "active" : "expired"));
  const [signingOut, setSigningOut] = React.useState(false);

  const fg = brand.primaryColor;
  const muted = brand.neutralColor;
  const bg = brand.backgroundColor;
  const hair = "1px solid rgba(23,23,23,0.10)";

  const glass = {
    backgroundColor: "rgba(255,255,255,0.62)",
    border: hair,
    boxShadow: "rgba(0,0,0,0.05) 0px 1px 2px 0px, rgba(255,255,255,0.35) 0px 1px 0px 0px inset",
    borderRadius: "50px",
  };
  const pill = { borderRadius: "99px" };

  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(t);
  }, [copied]);

  async function startTranslation(skipSameCheck) {
    setSaved(null);
    if (!text.trim()) {
      setFieldError("Enter or paste your transcript text before translating.");
      setSameWarn(false);
      return;
    }
    if (!sourceLang || !targetLang) {
      setFieldError("Choose both a source and a target language.");
      setSameWarn(false);
      return;
    }
    if (sourceLang === targetLang && !skipSameCheck) {
      setFieldError(null);
      setSameWarn(true);
      return;
    }
    setFieldError(null);
    setSameWarn(false);
    setResult(null);
    setPhase("translating");

    try {
      const { data, error, response } = await api.POST("/translations", {
        body: {
          text: text.trim(),
          sourceLanguage: sourceLang,
          targetLanguage: targetLang,
        },
      });
      if (error || !data) {
        // AC-016 / AC-017 / NFR-006: nothing is saved and no partial result is shown;
        // a missing or rejected API key (503) gets the operator-facing message, any
        // other failure (service down, 502, network error) gets the retryable one.
        if (response && response.status === 503) {
          setPhase("error-key");
        } else {
          setPhase("error-service");
        }
        return;
      }
      setResult(data.translatedText);
      setResultId(data.id);
      setPhase("done");
      const savedDate = formatSavedDate(data.createdAt);
      setSaved(savedDate);
      setHistory((prev) => [
        {
          id: data.id,
          title: sourceLang + " to " + targetLang,
          subtitle: text.trim().split("\n")[0].slice(0, 54) || "Transcript text",
          meta: savedDate,
          badge: "Just saved",
        },
        ...prev,
      ]);
    } catch {
      setPhase("error-service");
    }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await api.POST("/auth/logout");
    } catch {
      // The local session still ends below even if the request did not reach the server.
    } finally {
      clearSessionToken();
      setSigningOut(false);
      setSignOutOpen(false);
      navigate("login");
    }
  }

  function swap() {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSameWarn(false);
  }

  function copyResult() {
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(result || "");
    } catch {
      // Clipboard unavailable: the copy confirmation still shows below.
    }
    setCopied(true);
  }

  async function downloadResult() {
    if (!resultId || downloading) return;
    setCopied(false);
    setDownloading(true);
    try {
      const { data, error } = await api.GET("/translations/{translation_id}/document", {
        params: { path: { translation_id: resultId } },
      });
      if (error || typeof data !== "string") return;
      const filename = "translation-" + resultId + ".txt";
      triggerFileDownload(filename, data);
      setDownloadNote(filename);
    } catch {
      // Download did not complete: no note is shown, the student can try again.
    } finally {
      setDownloading(false);
    }
  }
  const [downloadNote, setDownloadNote] = React.useState(null);

  function preview(kind) {
    if (kind === "service") {
      setPhase("error-service");
      setResult(null);
    }
    if (kind === "key") {
      setPhase("error-key");
      setResult(null);
    }
    if (kind === "expired") setSession("expired");
    if (kind === "no-history") setHistory([]);
    if (kind === "reset") {
      setPhase("idle");
      setResult(null);
      setSession("active");
      setHistory(RECENT);
      setFieldError(null);
      setSameWarn(false);
      setSaved(null);
      setDownloadNote(null);
      setResultId(null);
    }
  }

  const langOptions = [{ value: "", label: "Choose a language" }].concat(
    LANGUAGES.map((l) => ({ value: l, label: l })),
  );

  const labelCls = "block text-[15px] font-medium mb-[7px]";

  return (
    <div
      className="min-h-full w-full"
      style={{ backgroundColor: bg, color: fg, fontFamily: brand.fontBody }}
    >
      <style>{`
        .tt-focus:focus-visible{outline:2px solid ${fg};outline-offset:2px}
        .tt-enter{animation:tt-rise 360ms cubic-bezier(.2,.75,.2,1) both}
        @keyframes tt-rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
        .tt-skel{animation:tt-fade 1200ms cubic-bezier(.2,.75,.2,1) infinite alternate}
        @keyframes tt-fade{from{opacity:.35}to{opacity:.75}}
        .tt-swap{transition:transform 200ms cubic-bezier(.2,.75,.2,1)}
        .tt-swap:hover{transform:rotate(180deg)}
        @media (prefers-reduced-motion: reduce){.tt-enter,.tt-skel{animation-duration:1ms;animation-iteration-count:1}.tt-swap{transition-duration:1ms}.tt-swap:hover{transform:none}}
      `}</style>

      <div className="mx-auto w-full max-w-[920px] px-[16px] py-[35px]">
        <header className="flex flex-wrap items-end justify-between gap-[12px]">
          <div className="max-w-[46ch]">
            <h1
              className="text-[30px] font-semibold leading-tight tracking-tight"
              style={{ fontFamily: brand.fontHeading }}
            >
              Translate transcript
            </h1>
            <p className="mt-[7px] text-[16px] leading-[1.5]" style={{ color: muted }}>
              Paste the text of your academic transcript, pick the two languages, and read the
              translation beside it.
            </p>
          </div>
          <div className="flex items-center gap-[12px]">
            <Button
              variant="secondary"
              className="tt-focus min-h-[44px] px-[21px] text-[15px]"
              style={{
                ...pill,
                border: hair,
                backgroundColor: "rgba(255,255,255,0.62)",
                color: fg,
              }}
              onClick={() => navigate("history")}
            >
              My translations
            </Button>
            <Button
              variant="ghost"
              className="tt-focus min-h-[44px] px-[21px] text-[15px]"
              style={{ ...pill, color: fg }}
              onClick={() => setSignOutOpen(true)}
            >
              Sign out
            </Button>
          </div>
        </header>

        {signOutOpen && (
          <div
            role="group"
            aria-label="Confirm sign out"
            tabIndex={-1}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSignOutOpen(false);
            }}
            className="tt-enter mt-[21px] flex flex-wrap items-center justify-between gap-[12px] p-[21px]"
            style={{ ...glass, borderRadius: "50px" }}
          >
            <p className="text-[15px] leading-[1.5]" style={{ color: muted }}>
              Sign out of {PRODUCT}? Your session ends and any transcript text not yet translated is
              cleared from this device.
            </p>
            <div className="flex gap-[12px]">
              <Button
                variant="ghost"
                className="tt-focus min-h-[44px] px-[21px] text-[15px]"
                style={{ ...pill, color: fg }}
                onClick={() => setSignOutOpen(false)}
              >
                Stay signed in
              </Button>
              <Button
                autoFocus
                disabled={signingOut}
                className="tt-focus min-h-[44px] px-[21px] text-[15px]"
                style={{ ...pill, backgroundColor: fg, color: bg, opacity: signingOut ? 0.6 : 1 }}
                onClick={signOut}
              >
                Sign out
              </Button>
            </div>
          </div>
        )}

        {session === "expired" ? (
          <section
            className="tt-enter mt-[35px] p-[36px] text-center"
            style={glass}
            aria-labelledby="exp-h"
          >
            <Clock size={20} aria-hidden="true" className="mx-auto" />
            <h2 id="exp-h" className="mt-[12px] text-[16px] font-semibold">
              Your session has expired
            </h2>
            <p
              className="mx-auto mt-[7px] max-w-[52ch] text-[15px] leading-[1.6]"
              style={{ color: muted }}
            >
              You were signed out after a period without activity, so your saved translations are
              locked. Log in again to open them and to start a new translation.
            </p>
            <Button
              className="tt-focus mt-[21px] min-h-[44px] px-[36px] text-[16px]"
              style={{ ...pill, backgroundColor: fg, color: bg }}
              onClick={() => navigate("login")}
            >
              Log in again
            </Button>
          </section>
        ) : (
          <>
            <section
              aria-labelledby="ws-h"
              className="mt-[21px] p-[21px] sm:p-[36px]"
              style={glass}
            >
              <h2 id="ws-h" className="sr-only">
                Translation workspace
              </h2>

              <div className="flex flex-wrap items-end gap-[12px]">
                <div className="min-w-[180px] flex-1">
                  <Label htmlFor="src-lang" className={labelCls}>
                    Transcript is written in
                  </Label>
                  <Select
                    id="src-lang"
                    value={sourceLang}
                    onChange={(e) => {
                      setSourceLang(e.target.value);
                      setSameWarn(false);
                    }}
                    options={langOptions}
                    className="tt-focus w-full min-h-[44px] text-[16px]"
                    style={{
                      ...pill,
                      border: hair,
                      backgroundColor: "rgba(255,255,255,0.8)",
                      color: fg,
                      paddingLeft: 21,
                      paddingRight: 21,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={swap}
                  aria-label="Swap the source and target languages"
                  className="tt-focus tt-swap flex h-[44px] w-[44px] items-center justify-center self-end"
                  style={{
                    ...pill,
                    border: hair,
                    backgroundColor: "rgba(255,255,255,0.8)",
                    color: fg,
                  }}
                >
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <div className="min-w-[180px] flex-1">
                  <Label htmlFor="tgt-lang" className={labelCls}>
                    Translate into
                  </Label>
                  <Select
                    id="tgt-lang"
                    value={targetLang}
                    onChange={(e) => {
                      setTargetLang(e.target.value);
                      setSameWarn(false);
                    }}
                    options={langOptions}
                    className="tt-focus w-full min-h-[44px] text-[16px]"
                    style={{
                      ...pill,
                      border: hair,
                      backgroundColor: "rgba(255,255,255,0.8)",
                      color: fg,
                      paddingLeft: 21,
                      paddingRight: 21,
                    }}
                  />
                </div>
              </div>

              <div className="mt-[21px] grid gap-[21px] lg:grid-cols-2 lg:gap-[36px]">
                <div className="lg:pr-[36px]" style={{ borderRight: "none" }}>
                  <div className="hidden lg:block" />
                  <Label htmlFor="transcript" className="block text-[16px] font-semibold">
                    Your transcript
                  </Label>
                  <p className="mt-[7px] text-[15px] leading-[1.5]" style={{ color: muted }}>
                    Type or paste the text. There is no file upload here: scanned PDFs and photos
                    are not read.
                  </p>
                  <Textarea
                    id="transcript"
                    value={text}
                    rows={12}
                    onChange={(e) => {
                      setText(e.target.value);
                      if (fieldError) setFieldError(null);
                    }}
                    aria-describedby="transcript-count"
                    className="tt-focus mt-[12px] w-full resize-y text-[16px] leading-[1.6]"
                    style={{
                      borderRadius: "10px",
                      border: hair,
                      backgroundColor: "rgba(255,255,255,0.86)",
                      color: fg,
                      padding: 16,
                      minHeight: 260,
                    }}
                  />
                  <p
                    id="transcript-count"
                    className="mt-[7px] text-[15px]"
                    style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
                  >
                    {text.trim().length.toLocaleString("en-GB")} characters
                  </p>
                  {fieldError && (
                    <p
                      role="alert"
                      className="tt-enter mt-[7px] flex items-start gap-[7px] text-[15px] font-medium"
                      style={{ color: fg }}
                    >
                      <AlertCircle size={16} aria-hidden="true" className="mt-[2px] shrink-0" />
                      {fieldError}
                    </p>
                  )}
                </div>

                <div className="lg:pl-[36px]" style={{ borderTop: hair, paddingTop: 21 }}>
                  <div className="flex flex-wrap items-center justify-between gap-[7px]">
                    <h3 className="text-[16px] font-semibold">Translation</h3>
                    <Badge
                      className="text-[15px]"
                      style={{
                        ...pill,
                        border: hair,
                        backgroundColor: "rgba(255,255,255,0.8)",
                        color: fg,
                      }}
                    >
                      Machine translation
                    </Badge>
                  </div>

                  {phase === "translating" && (
                    <div aria-busy="true" className="mt-[12px]">
                      <p className="text-[15px]" style={{ color: muted }} role="status">
                        Translating {sourceLang} into {targetLang}.
                      </p>
                      <div className="mt-[12px] space-y-[12px]">
                        {[92, 74, 86, 60, 80, 48].map((w, i) => (
                          <div
                            key={i}
                            className="tt-skel h-[12px]"
                            style={{
                              width: w + "%",
                              borderRadius: "99px",
                              backgroundColor: "rgba(23,23,23,0.12)",
                              animationDelay: i * 90 + "ms",
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {phase === "error-service" && (
                    <div
                      role="alert"
                      className="tt-enter mt-[12px] p-[21px]"
                      style={{
                        borderRadius: "10px",
                        border: hair,
                        backgroundColor: "rgba(255,255,255,0.86)",
                      }}
                    >
                      <p className="flex items-start gap-[7px] text-[15px] font-semibold">
                        <AlertCircle size={16} aria-hidden="true" className="mt-[2px] shrink-0" />
                        The translation did not finish
                      </p>
                      <p className="mt-[7px] text-[15px] leading-[1.6]" style={{ color: muted }}>
                        The translation service did not answer. Nothing was saved to your history
                        and your transcript text is still in the box. Try again.
                      </p>
                      <Button
                        className="tt-focus mt-[12px] min-h-[44px] px-[21px] text-[15px]"
                        style={{ ...pill, backgroundColor: fg, color: bg }}
                        onClick={() => startTranslation(true)}
                      >
                        Try again
                      </Button>
                    </div>
                  )}

                  {phase === "error-key" && (
                    <div
                      role="alert"
                      className="tt-enter mt-[12px] p-[21px]"
                      style={{
                        borderRadius: "10px",
                        border: hair,
                        backgroundColor: "rgba(255,255,255,0.86)",
                      }}
                    >
                      <p className="flex items-start gap-[7px] text-[15px] font-semibold">
                        <AlertCircle size={16} aria-hidden="true" className="mt-[2px] shrink-0" />
                        Translation is switched off
                      </p>
                      <p className="mt-[7px] text-[15px] leading-[1.6]" style={{ color: muted }}>
                        {PRODUCT} has no working key for the translation service (OPENAI_API_KEY is
                        missing or was rejected). Your transcript was not sent anywhere and no
                        result was produced. The operator needs to set the key, then you can
                        translate again.
                      </p>
                    </div>
                  )}

                  {phase === "idle" && !result && (
                    <div className="mt-[12px]">
                      <Empty
                        title="Your translation appears here"
                        description="Pick the two languages, then choose Translate transcript. Your text is sent to the translation service only when you do."
                      />
                    </div>
                  )}

                  {phase === "done" && result && (
                    <div className="tt-enter mt-[12px]">
                      <pre
                        tabIndex={0}
                        aria-label="Translated transcript text"
                        className="tt-focus max-h-[320px] overflow-auto whitespace-pre-wrap text-[16px] leading-[1.6]"
                        style={{
                          fontFamily: brand.fontBody,
                          borderRadius: "10px",
                          border: hair,
                          backgroundColor: "rgba(255,255,255,0.86)",
                          padding: 16,
                          color: fg,
                        }}
                      >
                        {result}
                      </pre>
                      <p className="mt-[7px] text-[15px] leading-[1.5]" style={{ color: muted }}>
                        Wording only. Grades, GPA and scores are left exactly as written, and this
                        is not a certified or notarised translation.
                      </p>
                      <div className="mt-[12px] flex flex-wrap gap-[12px]">
                        <Button
                          variant="secondary"
                          className="tt-focus min-h-[44px] px-[21px] text-[15px]"
                          style={{
                            ...pill,
                            border: hair,
                            backgroundColor: "rgba(255,255,255,0.8)",
                            color: fg,
                          }}
                          onClick={copyResult}
                        >
                          {copied ? <Check size={15} aria-hidden="true" /> : null}{" "}
                          {copied ? "Copied" : "Copy translation"}
                        </Button>
                        <Button
                          variant="secondary"
                          className="tt-focus min-h-[44px] px-[21px] text-[15px]"
                          style={{
                            ...pill,
                            border: hair,
                            backgroundColor: "rgba(255,255,255,0.8)",
                            color: fg,
                          }}
                          onClick={downloadResult}
                        >
                          <Download size={15} aria-hidden="true" /> Download .txt
                        </Button>
                      </div>
                      <p
                        aria-live="polite"
                        className="mt-[12px] text-[15px]"
                        style={{ color: muted }}
                      >
                        {copied
                          ? "The full translation is on your clipboard."
                          : downloadNote
                            ? "Downloaded " +
                              downloadNote +
                              ", plain text with no stamp or certification."
                            : saved
                              ? "Saved to your history on " + saved + "."
                              : ""}
                      </p>
                      {saved && (
                        <Button
                          variant="ghost"
                          className="tt-focus mt-[7px] min-h-[44px] px-[12px] text-[15px] underline"
                          style={{ ...pill, color: fg }}
                          onClick={() => navigate("translation-detail")}
                        >
                          Open this saved translation
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {sameWarn && (
                <div
                  role="alert"
                  tabIndex={-1}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSameWarn(false);
                  }}
                  className="tt-enter mt-[21px] flex flex-wrap items-center justify-between gap-[12px] p-[21px]"
                  style={{
                    borderRadius: "50px",
                    border: hair,
                    backgroundColor: "rgba(255,255,255,0.86)",
                  }}
                >
                  <p className="flex items-start gap-[7px] text-[15px] leading-[1.5]">
                    <AlertCircle size={16} aria-hidden="true" className="mt-[2px] shrink-0" />
                    Source and target are both {sourceLang}. The text would come back in the same
                    language.
                  </p>
                  <div className="flex gap-[12px]">
                    <Button
                      variant="ghost"
                      className="tt-focus min-h-[44px] px-[21px] text-[15px]"
                      style={{ ...pill, color: fg }}
                      onClick={() => setSameWarn(false)}
                    >
                      Change language
                    </Button>
                    <Button
                      autoFocus
                      className="tt-focus min-h-[44px] px-[21px] text-[15px]"
                      style={{ ...pill, backgroundColor: fg, color: bg }}
                      onClick={() => startTranslation(true)}
                    >
                      Translate anyway
                    </Button>
                  </div>
                </div>
              )}

              <div
                className="mt-[21px] flex flex-wrap items-center justify-between gap-[12px]"
                style={{ borderTop: hair, paddingTop: 21 }}
              >
                <p className="max-w-[46ch] text-[15px] leading-[1.5]" style={{ color: muted }}>
                  Free to use. {PRODUCT} never asks for a card, a subscription or a payment.
                </p>
                <Button
                  className="tt-focus min-h-[52px] px-[36px] text-[16px] font-semibold"
                  style={{
                    ...pill,
                    backgroundColor: fg,
                    color: bg,
                    opacity: phase === "translating" ? 0.6 : 1,
                  }}
                  disabled={phase === "translating"}
                  onClick={() => startTranslation(false)}
                >
                  {phase === "translating" ? "Translating" : "Translate transcript"}
                </Button>
              </div>
            </section>

            <section aria-labelledby="recent-h" className="mt-[35px]">
              <div className="flex flex-wrap items-end justify-between gap-[12px]">
                <div>
                  <h2 id="recent-h" className="text-[16px] font-semibold">
                    Saved to your account
                  </h2>
                  <p className="mt-[7px] text-[15px]" style={{ color: muted }}>
                    Every finished translation is kept here with its languages and date, private to
                    you.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="tt-focus min-h-[44px] px-[21px] text-[15px]"
                  style={{ ...pill, color: fg }}
                  onClick={() => navigate("history")}
                >
                  See all translations
                </Button>
              </div>
              <div className="mt-[12px]">
                <DataList
                  items={history.slice(0, 5)}
                  layout="rows"
                  state={history.length ? "ready" : "empty"}
                  emptyText="No saved translations yet. Translate your first transcript above and it will be waiting here."
                  actions={[{ key: "open", label: "Open" }]}
                  onAction={() => navigate("translation-detail")}
                  onItemClick={() => navigate("translation-detail")}
                />
              </div>
            </section>

            <div
              className="mt-[36px] flex flex-wrap items-center gap-[12px]"
              style={{ borderTop: hair, paddingTop: 21 }}
            >
              <span className="text-[15px]" style={{ color: muted }}>
                Preview a state:
              </span>
              {[
                { k: "service", l: "Service error" },
                { k: "key", l: "Missing service key" },
                { k: "expired", l: "Session expired" },
                { k: "no-history", l: "No saved translations" },
                { k: "reset", l: "Reset" },
              ].map((p) => (
                <button
                  key={p.k}
                  type="button"
                  onClick={() => preview(p.k)}
                  className="tt-focus min-h-[44px] px-[16px] text-[15px]"
                  style={{
                    ...pill,
                    border: hair,
                    backgroundColor: "rgba(255,255,255,0.62)",
                    color: fg,
                  }}
                >
                  {p.l}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
