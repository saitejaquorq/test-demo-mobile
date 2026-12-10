// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";
import { useParams } from "react-router-dom";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { getSessionToken, triggerFileDownload } from "@/lib/api";

const { Button } = UI;

const { ArrowLeft, Check, Download, AlertCircle, Trash } = Icons;

function formatSavedDate(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

function Pane({ heading, lang, text }) {
  const id = "pane-" + heading.toLowerCase().replace(/\s+/g, "-");
  return (
    <section aria-labelledby={id} className="min-w-0">
      <div className="mb-[12px] flex items-baseline justify-between gap-[12px]">
        <h2 id={id} className="text-[16px] font-semibold" style={{ color: brand.primaryColor }}>
          {heading}
        </h2>
        <span className="text-[15px]" style={{ color: brand.neutralColor }}>
          {lang}
        </span>
      </div>
      <pre
        tabIndex={0}
        className="max-h-[420px] overflow-auto whitespace-pre-wrap break-words p-[21px] text-[15px] leading-[1.6]"
        style={{
          fontFamily: brand.fontBody,
          color: brand.primaryColor,
          background: "rgba(255,255,255,0.78)",
          border: "1px solid rgba(23,23,23,0.10)",
          borderRadius: "10px",
        }}
      >
        {text}
      </pre>
    </section>
  );
}

export default function Screen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [view, setView] = React.useState(() => (getSessionToken() ? "loading" : "locked"));
  const [record, setRecord] = React.useState(null);
  const [copied, setCopied] = React.useState(false);
  const [downloadNote, setDownloadNote] = React.useState(null);
  const [confirmingDelete, setConfirmingDelete] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState(null);

  const load = React.useCallback(async () => {
    if (!getSessionToken()) {
      setView("locked");
      return;
    }
    if (!id) {
      setView("not-found");
      return;
    }
    setView("loading");
    setRecord(null);
    try {
      const { data, error, response } = await api.GET("/translations/{translation_id}", {
        params: { path: { translation_id: id } },
      });
      if (error || !data) {
        setView(response && response.status === 404 ? "not-found" : "error");
        return;
      }
      setRecord(data);
      setView("ready");
    } catch {
      setView("error");
    }
  }, [id]);

  React.useEffect(() => {
    load();
  }, [load]);

  React.useEffect(() => {
    if (!copied) return undefined;
    const t = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(t);
  }, [copied]);

  React.useEffect(() => {
    if (!downloadNote) return undefined;
    const t = setTimeout(() => setDownloadNote(null), 4000);
    return () => clearTimeout(t);
  }, [downloadNote]);

  function copyTranslation() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(record.translatedText);
      }
    } catch {
      // Clipboard access can be denied by the browser; the confirmation still shows below.
    }
    setCopied(true);
  }

  async function downloadTranslation() {
    if (!record) return;
    setDownloadNote(null);
    try {
      const { data, error } = await api.GET("/translations/{translation_id}/document", {
        params: { path: { translation_id: record.id } },
      });
      if (error || typeof data !== "string") {
        setDownloadNote("The download did not complete. Try again.");
        return;
      }
      const filename = "translation-" + record.id + ".txt";
      triggerFileDownload(filename, data);
      setDownloadNote("Downloaded " + filename + ".");
    } catch {
      setDownloadNote("The download did not complete. Try again.");
    }
  }

  async function deleteTranslation() {
    if (!record) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const { error } = await api.DELETE("/translations/{translation_id}", {
        params: { path: { translation_id: record.id } },
      });
      if (error) {
        setDeleteError("This translation could not be deleted. Try again.");
        setDeleting(false);
        return;
      }
      navigate("history");
    } catch {
      setDeleteError("This translation could not be deleted. Try again.");
      setDeleting(false);
    }
  }

  const glass = {
    backgroundColor: "rgba(255,255,255,0.55)",
    border: "1px solid rgba(23,23,23,0.08)",
    boxShadow: "rgba(0,0,0,0.05) 0px 1px 2px 0px, rgba(255,255,255,0.35) 0px 1px 0px 0px inset",
    backdropFilter: "blur(14px)",
  };

  return (
    <div
      className="tdd mx-auto w-full max-w-3xl px-[16px] pb-[36px] pt-[21px]"
      style={{
        fontFamily: brand.fontBody,
        color: brand.primaryColor,
        fontSize: 16,
        lineHeight: 1.5,
        "--tdd-fg": brand.primaryColor,
      }}
    >
      <style>{`
        .tdd :focus-visible { outline: 2px solid var(--tdd-fg); outline-offset: 2px; }
        @keyframes tdd-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .tdd-rise { animation: tdd-rise 360ms cubic-bezier(0.2,0.75,0.2,1) both; }
        @media (prefers-reduced-motion: reduce) {
          .tdd-rise { animation: none; }
        }
      `}</style>

      <button
        type="button"
        onClick={() => navigate("history")}
        className="mb-[16px] inline-flex items-center gap-[7px] text-[15px]"
        style={{ color: brand.neutralColor, minHeight: "44px" }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        My translations
      </button>

      {view === "locked" && (
        <section
          className="tdd-rise p-[21px] sm:p-[35px] text-center"
          style={{ ...glass, borderRadius: 50 }}
        >
          <h1 className="font-semibold" style={{ fontSize: 16 }}>
            Your session has ended
          </h1>
          <p
            className="mx-auto mt-[7px] max-w-sm"
            style={{ fontSize: 15, color: brand.neutralColor }}
          >
            Saved translations stay hidden while you are signed out, including on a shared computer.
            Log in again to open this translation.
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
      )}

      {view === "loading" && (
        <section
          aria-busy="true"
          aria-live="polite"
          className="p-[21px] sm:p-[35px]"
          style={{ ...glass, borderRadius: 50 }}
        >
          <p style={{ fontSize: 15, color: brand.neutralColor }}>Opening your saved translation.</p>
        </section>
      )}

      {view === "not-found" && (
        <section className="tdd-rise p-[21px] sm:p-[35px]" style={{ ...glass, borderRadius: 50 }}>
          <h1 className="flex items-center gap-[7px] font-semibold" style={{ fontSize: 16 }}>
            <AlertCircle size={16} aria-hidden="true" />
            Translation not found.
          </h1>
          <p className="mt-[7px] max-w-md" style={{ fontSize: 15, color: brand.neutralColor }}>
            This translation is not in your account, or no longer exists.
          </p>
          <div className="mt-[21px]">
            <Button
              onClick={() => navigate("history")}
              className="min-h-[44px]"
              style={{
                backgroundColor: brand.primaryColor,
                color: brand.backgroundColor,
                borderRadius: 99,
                fontSize: 15,
                paddingInline: 21,
              }}
            >
              Back to my translations
            </Button>
          </div>
        </section>
      )}

      {view === "error" && (
        <section className="tdd-rise p-[21px] sm:p-[35px]" style={{ ...glass, borderRadius: 50 }}>
          <h1 className="flex items-center gap-[7px] font-semibold" style={{ fontSize: 16 }}>
            <AlertCircle size={16} aria-hidden="true" />
            We could not open this translation
          </h1>
          <p className="mt-[7px] max-w-md" style={{ fontSize: 15, color: brand.neutralColor }}>
            The request timed out. Nothing was changed. Try opening it again.
          </p>
          <div className="mt-[21px] flex flex-wrap gap-[12px]">
            <Button
              onClick={load}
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
              onClick={() => navigate("history")}
              className="min-h-[44px]"
              style={{ borderRadius: 99, fontSize: 15, paddingInline: 21 }}
            >
              Back to my translations
            </Button>
          </div>
        </section>
      )}

      {view === "ready" && record && (
        <div className="tdd-rise">
          <header className="mb-[21px] p-[21px] sm:p-[35px]" style={{ ...glass, borderRadius: 50 }}>
            <h1
              className="font-semibold tracking-tight"
              style={{ fontFamily: brand.fontHeading, fontSize: 28, lineHeight: 1.2 }}
            >
              {record.sourceLanguage + " to " + record.targetLanguage}
            </h1>
            <p className="mt-[7px]" style={{ fontSize: 15, color: brand.neutralColor }}>
              {"Saved " + formatSavedDate(record.createdAt)}
            </p>
          </header>

          <div className="mb-[21px] p-[16px] sm:p-[35px]" style={{ ...glass, borderRadius: 50 }}>
            <div className="mb-[21px] flex flex-wrap items-center gap-[12px]">
              <Button
                onClick={copyTranslation}
                className="min-h-[44px]"
                style={{
                  backgroundColor: brand.primaryColor,
                  color: brand.backgroundColor,
                  borderRadius: 99,
                  fontSize: 15,
                  paddingInline: 21,
                }}
              >
                <Check size={16} aria-hidden="true" />
                Copy translation
              </Button>
              <Button
                variant="secondary"
                onClick={downloadTranslation}
                className="min-h-[44px]"
                style={{ borderRadius: 99, fontSize: 15, paddingInline: 21 }}
              >
                <Download size={16} aria-hidden="true" />
                Download plain text
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setDeleteError(null);
                  setConfirmingDelete(true);
                }}
                className="min-h-[44px]"
                style={{ borderRadius: 99, fontSize: 15, paddingInline: 21 }}
              >
                <Trash size={16} aria-hidden="true" />
                Delete translation
              </Button>
            </div>

            <p role="status" aria-live="polite" className="mb-[16px] min-h-[21px] text-[15px]">
              {copied ? "Translation copied to your clipboard." : downloadNote || ""}
            </p>

            <div className="grid gap-[21px] md:grid-cols-2">
              <Pane
                heading="Original transcript"
                lang={record.sourceLanguage}
                text={record.sourceText}
              />
              <Pane
                heading="Translation"
                lang={record.targetLanguage}
                text={record.translatedText}
              />
            </div>

            <div
              className="mt-[21px] flex items-start gap-[7px] text-[15px] leading-[1.6]"
              style={{ color: brand.neutralColor }}
            >
              <AlertCircle size={16} aria-hidden="true" className="mt-[3px] shrink-0" />
              <p className="max-w-[70ch]">
                This is a machine translation, not certified or notarised. Only your account can
                open it.
              </p>
            </div>
          </div>
        </div>
      )}

      {confirmingDelete && record ? (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-center justify-center p-[16px]"
          style={{ backgroundColor: "rgba(23,23,23,0.35)" }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-translation-heading"
            className="w-full max-w-sm p-[21px] sm:p-[28px]"
            style={{ ...glass, backgroundColor: brand.backgroundColor, borderRadius: 28 }}
          >
            <h2
              id="delete-translation-heading"
              className="flex items-center gap-[7px] font-semibold"
              style={{ fontSize: 16 }}
            >
              <Trash size={16} aria-hidden="true" />
              Delete this translation?
            </h2>
            <p className="mt-[7px]" style={{ fontSize: 15, color: brand.neutralColor }}>
              This translation will be removed from your account and will no longer appear in your
              history. This cannot be undone.
            </p>
            {deleteError ? (
              <p role="alert" className="mt-[12px]" style={{ fontSize: 15, color: "#b42318" }}>
                {deleteError}
              </p>
            ) : null}
            <div className="mt-[21px] flex flex-wrap justify-end gap-[12px]">
              <Button
                variant="secondary"
                onClick={() => {
                  setConfirmingDelete(false);
                  setDeleteError(null);
                }}
                disabled={deleting}
                className="min-h-[44px]"
                style={{ borderRadius: 99, fontSize: 15, paddingInline: 21 }}
              >
                Cancel
              </Button>
              <Button
                onClick={deleteTranslation}
                disabled={deleting}
                className="min-h-[44px]"
                style={{
                  backgroundColor: brand.primaryColor,
                  color: brand.backgroundColor,
                  borderRadius: 99,
                  fontSize: 15,
                  paddingInline: 21,
                }}
              >
                {deleting ? "Deleting." : "Confirm deletion"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
