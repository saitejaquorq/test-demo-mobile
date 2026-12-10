// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataList } from "@/blocks";
import { getSessionToken } from "@/lib/api";

const { Button, Label, Select, Empty } = UI;

const { Plus, X, FileText, Clock, Trash, Filter, AlertCircle, CheckCircle } = Icons;

const PRODUCT = "Test-demo-mobile";

const LANG = {
  es: "Spanish",
  en: "English",
  fr: "French",
  de: "German",
  zh: "Chinese",
  pl: "Polish",
  pt: "Portuguese",
  it: "Italian",
  uk: "Ukrainian",
};

const TRANSLATIONS = [
  {
    id: "t-9142",
    title: "Expediente académico, Universidad de Salamanca",
    source_language: "es",
    target_language: "en",
    words: 1284,
    saved: "9 Dec 2026, 14:02",
  },
  {
    id: "t-9138",
    title: "Relevé de notes, Université Lumière Lyon 2",
    source_language: "fr",
    target_language: "en",
    words: 842,
    saved: "7 Dec 2026, 09:18",
  },
  {
    id: "t-9131",
    title: "Bachelorzeugnis, TU Darmstadt",
    source_language: "de",
    target_language: "en",
    words: 1106,
    saved: "5 Dec 2026, 20:44",
  },
  {
    id: "t-9127",
    title: "成绩单, Fudan University",
    source_language: "zh",
    target_language: "en",
    words: 968,
    saved: "3 Dec 2026, 11:07",
  },
  {
    id: "t-9120",
    title: "Suplement do dyplomu, Uniwersytet Jagielloński",
    source_language: "pl",
    target_language: "en",
    words: 1540,
    saved: "1 Dec 2026, 16:52",
  },
  {
    id: "t-9114",
    title: "Histórico escolar, Universidade de São Paulo",
    source_language: "pt",
    target_language: "es",
    words: 1018,
    saved: "28 Nov 2026, 08:31",
  },
  {
    id: "t-9109",
    title: "Attestato di laurea, Università di Bologna",
    source_language: "it",
    target_language: "en",
    words: 604,
    saved: "26 Nov 2026, 19:05",
  },
  {
    id: "t-9103",
    title: "Академічна довідка, КНУ імені Шевченка",
    source_language: "uk",
    target_language: "de",
    words: 1212,
    saved: "22 Nov 2026, 13:40",
  },
];

const STATES = [
  { value: "ready", label: "Saved list" },
  { value: "loading", label: "Loading" },
  { value: "first-run", label: "Nothing saved yet" },
  { value: "offline", label: "Last synced copy" },
  { value: "error", label: "History failed to load" },
  { value: "locked", label: "Session ended" },
];

export default function Screen() {
  const navigate = useNavigate();
  const [rows, setRows] = React.useState(TRANSLATIONS);
  const [target, setTarget] = React.useState("all");
  const [view, setView] = React.useState(() => (getSessionToken() ? "ready" : "locked"));
  const [pending, setPending] = React.useState(null);
  const [notice, setNotice] = React.useState(null);
  const cancelRef = React.useRef(null);

  React.useEffect(() => {
    if (pending && cancelRef.current) cancelRef.current.focus();
  }, [pending]);

  const glass = {
    backgroundColor: "rgba(255,255,255,0.55)",
    border: "1px solid rgba(23,23,23,0.08)",
    boxShadow: "rgba(0,0,0,0.05) 0px 1px 2px 0px, rgba(255,255,255,0.35) 0px 1px 0px 0px inset",
    backdropFilter: "blur(14px)",
  };

  const targets = Array.from(new Set(rows.map((r) => r.target_language)));
  const filtered = target === "all" ? rows : rows.filter((r) => r.target_language === target);

  const items = filtered.map((r) => ({
    id: r.id,
    title: r.title,
    subtitle:
      LANG[r.source_language] +
      " to " +
      LANG[r.target_language] +
      ", " +
      r.words.toLocaleString("en-GB") +
      " words",
    meta: "Saved " + r.saved,
    badge: r.source_language.toUpperCase() + " → " + r.target_language.toUpperCase(),
  }));

  const confirmDelete = () => {
    const gone = pending;
    setRows((prev) => prev.filter((r) => r.id !== gone.id));
    setPending(null);
    setNotice("Deleted. The transcript text and its translation are gone from your account.");
  };

  const listState = view === "loading" ? "loading" : items.length === 0 ? "empty" : "ready";
  const emptyText =
    target === "all"
      ? "Nothing saved yet. Finished translations land here."
      : "No translations into " +
        LANG[target] +
        " yet. Clear the filter to see every saved translation.";

  const chip = (active) => ({
    borderRadius: 99,
    minHeight: 44,
    fontSize: 15,
    backgroundColor: active ? brand.primaryColor : "rgba(255,255,255,0.55)",
    color: active ? brand.backgroundColor : brand.primaryColor,
    border: "1px solid " + (active ? brand.primaryColor : "rgba(23,23,23,0.10)"),
    boxShadow: active ? "none" : "rgba(255,255,255,0.35) 0px 1px 0px 0px inset",
    transition:
      "background-color 200ms cubic-bezier(0.2,0.75,0.2,1), color 200ms cubic-bezier(0.2,0.75,0.2,1)",
  });

  return (
    <div
      className="tdm mx-auto w-full max-w-3xl px-[16px] pb-[36px] pt-[21px]"
      style={{
        fontFamily: brand.fontBody,
        color: brand.primaryColor,
        fontSize: 16,
        lineHeight: 1.5,
        "--tdm-fg": brand.primaryColor,
      }}
    >
      <style>{`
        .tdm :focus-visible { outline: 2px solid var(--tdm-fg); outline-offset: 2px; }
        @keyframes tdm-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .tdm-rise { animation: tdm-rise 360ms cubic-bezier(0.2,0.75,0.2,1) both; }
        @media (prefers-reduced-motion: reduce) {
          .tdm-rise { animation: none; }
          .tdm * { transition-duration: 1ms !important; }
        }
      `}</style>

      <header className="mb-[21px] p-[21px] sm:p-[35px]" style={{ ...glass, borderRadius: 50 }}>
        <div className="flex flex-wrap items-end justify-between gap-[21px]">
          <div className="max-w-md">
            <h1
              className="font-semibold tracking-tight"
              style={{ fontFamily: brand.fontHeading, fontSize: 32, lineHeight: 1.15 }}
            >
              My translations
            </h1>
            <p className="mt-[7px]" style={{ fontSize: 15, color: brand.neutralColor }}>
              Signed in as l.ferrer@alumnos.usal.es. Only this account can open, download or delete
              these transcripts.
            </p>
          </div>
          <Button
            onClick={() => navigate("translate")}
            className="min-h-[44px]"
            style={{
              backgroundColor: brand.primaryColor,
              color: brand.backgroundColor,
              borderRadius: 99,
              fontSize: 15,
              paddingInline: 21,
            }}
          >
            <Plus size={16} aria-hidden="true" /> Translate a transcript
          </Button>
        </div>
      </header>

      {notice ? (
        <div
          role="status"
          className="tdm-rise mb-[16px] flex items-center gap-[12px] py-[12px] pl-[21px] pr-[12px]"
          style={{ ...glass, borderRadius: 99, fontSize: 15 }}
        >
          <CheckCircle size={16} aria-hidden="true" />
          <span className="flex-1">{notice}</span>
          <button
            type="button"
            aria-label="Dismiss this message"
            onClick={() => setNotice(null)}
            className="grid h-[44px] w-[44px] shrink-0 place-items-center"
            style={{ borderRadius: 99 }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {view === "locked" ? (
        <section className="tdm-rise p-[35px] text-center" style={{ ...glass, borderRadius: 50 }}>
          <h2 className="font-semibold" style={{ fontSize: 16 }}>
            Your session has ended
          </h2>
          <p
            className="mx-auto mt-[7px] max-w-sm"
            style={{ fontSize: 15, color: brand.neutralColor }}
          >
            Saved transcripts stay hidden while you are signed out, including on a shared computer.
            Log in again to open your history.
          </p>
          <div className="mt-[21px]">
            <Button
              onClick={() => navigate("login")}
              className="min-h-[44px]"
              style={{
                backgroundColor: brand.primaryColor,
                color: brand.backgroundColor,
                borderRadius: 99,
                fontSize: 15,
                paddingInline: 21,
              }}
            >
              Log in
            </Button>
          </div>
        </section>
      ) : view === "error" ? (
        <section className="tdm-rise p-[35px]" style={{ ...glass, borderRadius: 50 }}>
          <h2 className="flex items-center gap-[7px] font-semibold" style={{ fontSize: 16 }}>
            <AlertCircle size={16} aria-hidden="true" /> We could not load your history
          </h2>
          <p className="mt-[7px] max-w-md" style={{ fontSize: 15, color: brand.neutralColor }}>
            The request to your account timed out. Nothing was changed or deleted. Try again, or
            start a new translation while we reconnect.
          </p>
          <div className="mt-[21px] flex flex-wrap gap-[12px]">
            <Button
              onClick={() => setView("ready")}
              className="min-h-[44px]"
              style={{
                backgroundColor: brand.primaryColor,
                color: brand.backgroundColor,
                borderRadius: 99,
                fontSize: 15,
                paddingInline: 21,
              }}
            >
              Try again
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate("translate")}
              className="min-h-[44px]"
              style={{ borderRadius: 99, fontSize: 15, paddingInline: 21 }}
            >
              Translate a transcript
            </Button>
          </div>
        </section>
      ) : view === "first-run" || rows.length === 0 ? (
        <section className="tdm-rise p-[21px] sm:p-[35px]" style={{ ...glass, borderRadius: 50 }}>
          <Empty
            title="Nothing saved yet"
            description="Every translation you finish is kept here with its languages, word count and date, so you never have to paste the same transcript twice."
            action={
              <Button
                onClick={() => navigate("translate")}
                className="min-h-[44px]"
                style={{
                  backgroundColor: brand.primaryColor,
                  color: brand.backgroundColor,
                  borderRadius: 99,
                  fontSize: 15,
                  paddingInline: 21,
                }}
              >
                <Plus size={16} aria-hidden="true" /> Translate a transcript
              </Button>
            }
          />
        </section>
      ) : (
        <>
          {view === "offline" ? (
            <p
              className="mb-[16px] flex items-center gap-[7px] py-[12px] pl-[21px] pr-[21px]"
              style={{ ...glass, borderRadius: 99, fontSize: 15, color: brand.neutralColor }}
            >
              <Clock size={16} aria-hidden="true" />
              Showing your last synced list from 14:06. Anything you translate now appears here when
              the connection returns.
            </p>
          ) : null}

          <div className="mb-[12px] flex flex-wrap items-center justify-between gap-[12px]">
            <h2 className="font-semibold" style={{ fontSize: 16 }}>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{rows.length}</span> saved,
              newest first
            </h2>
            <p style={{ fontSize: 15, color: brand.neutralColor }}>Filter by target language</p>
          </div>

          <div
            className="mb-[16px] flex flex-wrap gap-[7px]"
            role="group"
            aria-label="Filter by target language"
          >
            <button
              type="button"
              aria-pressed={target === "all"}
              onClick={() => setTarget("all")}
              className="px-[21px]"
              style={chip(target === "all")}
            >
              All <span style={{ fontVariantNumeric: "tabular-nums" }}>{rows.length}</span>
            </button>
            {targets.map((code) => {
              const count = rows.filter((r) => r.target_language === code).length;
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={target === code}
                  onClick={() => setTarget(code)}
                  className="px-[21px]"
                  style={chip(target === code)}
                >
                  {LANG[code]} <span style={{ fontVariantNumeric: "tabular-nums" }}>{count}</span>
                </button>
              );
            })}
          </div>

          <div
            className="p-[12px] sm:p-[21px]"
            style={{ ...glass, borderRadius: 50, fontVariantNumeric: "tabular-nums" }}
          >
            <DataList
              items={items}
              layout="rows"
              searchable
              state={listState}
              emptyText={emptyText}
              actions={[{ key: "delete", label: "Delete" }]}
              onAction={(key, item) => {
                if (key === "delete") setPending(rows.find((r) => r.id === item.id));
              }}
              onItemClick={() => navigate("translation-detail")}
            />
          </div>

          <p
            className="mt-[16px] flex items-start gap-[7px]"
            style={{ fontSize: 15, color: brand.neutralColor }}
          >
            <FileText size={16} aria-hidden="true" className="mt-[3px] shrink-0" />
            Deleting a translation removes the transcript text and the translation from {
              PRODUCT
            }{" "}
            for good.
          </p>
        </>
      )}

      <div className="mt-[36px] flex flex-wrap items-center gap-[12px]">
        <Label htmlFor="state-preview" style={{ fontSize: 15, color: brand.neutralColor }}>
          Preview state
        </Label>
        <Select
          id="state-preview"
          value={view}
          onChange={(e) => setView(e.target.value)}
          options={STATES}
          className="w-[220px]"
          style={{ borderRadius: 99, fontSize: 15, minHeight: 44 }}
        />
      </div>

      {pending ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-[16px]"
          style={{ backgroundColor: "rgba(23,23,23,0.35)" }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPending(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setPending(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-desc"
            className="tdm-rise w-full max-w-md p-[21px] sm:p-[35px]"
            style={{
              backgroundColor: "rgba(255,255,255,0.94)",
              border: "1px solid rgba(23,23,23,0.08)",
              borderRadius: 50,
              boxShadow:
                "rgba(109,108,103,0.15) 0px -18px 28px 0px, rgba(0,0,0,0.05) 0px 1px 2px 0px",
              backdropFilter: "blur(14px)",
            }}
          >
            <h2 id="delete-title" className="font-semibold" style={{ fontSize: 16 }}>
              Delete this translation?
            </h2>
            <p
              id="delete-desc"
              className="mt-[7px]"
              style={{ fontSize: 15, color: brand.neutralColor }}
            >
              {pending.title} ({LANG[pending.source_language]} to {LANG[pending.target_language]},
              saved {pending.saved}) leaves your history and cannot be opened again. You can always
              translate the transcript once more.
            </p>
            <div className="mt-[21px] flex flex-wrap justify-end gap-[12px]">
              <Button
                ref={cancelRef}
                variant="secondary"
                onClick={() => setPending(null)}
                className="min-h-[44px]"
                style={{ borderRadius: 99, fontSize: 15, paddingInline: 21 }}
              >
                Keep it
              </Button>
              <Button
                onClick={confirmDelete}
                className="min-h-[44px]"
                style={{
                  backgroundColor: brand.primaryColor,
                  color: brand.backgroundColor,
                  borderRadius: 99,
                  fontSize: 15,
                  paddingInline: 21,
                }}
              >
                <Trash size={16} aria-hidden="true" /> Delete translation
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
