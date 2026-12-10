// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataList } from "@/blocks";
import { api } from "@/api/client";
import { getSessionToken } from "@/lib/api";

const { Button, Empty } = UI;

const { Plus, FileText, AlertCircle, Trash } = Icons;

const PRODUCT = "Test-demo-mobile";

function formatSavedDate(iso) {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

export default function Screen() {
  const navigate = useNavigate();
  const [view, setView] = React.useState(() => (getSessionToken() ? "loading" : "locked"));
  const [rows, setRows] = React.useState([]);
  const [pendingDelete, setPendingDelete] = React.useState(null);
  const [deleting, setDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState(null);

  const load = React.useCallback(async () => {
    if (!getSessionToken()) {
      setView("locked");
      return;
    }
    setView("loading");
    try {
      const { data, error } = await api.GET("/translations");
      if (error || !data) {
        setView("error");
        return;
      }
      setRows(data);
      setView("ready");
    } catch {
      setView("error");
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  function requestDelete(item) {
    setDeleteError(null);
    setPendingDelete(item);
  }

  function cancelDelete() {
    setPendingDelete(null);
    setDeleteError(null);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const { error } = await api.DELETE("/translations/{translation_id}", {
        params: { path: { translation_id: pendingDelete.id } },
      });
      if (error) {
        setDeleteError("This translation could not be deleted. Try again.");
        setDeleting(false);
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== pendingDelete.id));
      setPendingDelete(null);
      setDeleting(false);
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

  const items = rows.map((r) => ({
    id: r.id,
    title: r.sourceLanguage + " to " + r.targetLanguage,
    subtitle: (r.sourceText || "").trim().split("\n")[0].slice(0, 80) || "Transcript text",
    meta: "Saved " + formatSavedDate(r.createdAt),
  }));

  const listState = view === "loading" ? "loading" : items.length === 0 ? "empty" : "ready";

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
              Every translation you finish is saved to your account with its languages and date,
              private to you.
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

      {view === "locked" ? (
        <section className="tdm-rise p-[35px] text-center" style={{ ...glass, borderRadius: 50 }}>
          <h2 className="font-semibold" style={{ fontSize: 16 }}>
            Your session has ended
          </h2>
          <p
            className="mx-auto mt-[7px] max-w-sm"
            style={{ fontSize: 15, color: brand.neutralColor }}
          >
            Saved translations stay hidden while you are signed out, including on a shared computer.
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
              onClick={() => navigate("translate")}
              className="min-h-[44px]"
              style={{ borderRadius: 99, fontSize: 15, paddingInline: 21 }}
            >
              Translate a transcript
            </Button>
          </div>
        </section>
      ) : view === "ready" && items.length === 0 ? (
        <section className="tdm-rise p-[21px] sm:p-[35px]" style={{ ...glass, borderRadius: 50 }}>
          <Empty
            title="Nothing saved yet"
            description="Every translation you finish is kept here with its languages and date, so you never have to paste the same transcript twice."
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
          <div className="mb-[12px] flex flex-wrap items-center justify-between gap-[12px]">
            <h2 className="font-semibold" style={{ fontSize: 16 }}>
              {view === "loading" ? (
                "Loading your saved translations"
              ) : (
                <>
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>{rows.length}</span> saved,
                  newest first
                </>
              )}
            </h2>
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
              emptyText="Nothing saved yet. Finished translations land here."
              onItemClick={(item) => navigate("translation-detail/" + item.id)}
              actions={[{ key: "delete", label: "Delete" }]}
              onAction={(key, item) => {
                if (key === "delete") requestDelete(item);
              }}
            />
          </div>

          <p
            className="mt-[16px] flex items-start gap-[7px]"
            style={{ fontSize: 15, color: brand.neutralColor }}
          >
            <FileText size={16} aria-hidden="true" className="mt-[3px] shrink-0" />
            Only your account can open these saved transcripts and translations in {PRODUCT}.
          </p>
        </>
      )}

      {pendingDelete ? (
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
              {pendingDelete.title} will be removed from your account and will no longer appear in
              your history. This cannot be undone.
            </p>
            {deleteError ? (
              <p role="alert" className="mt-[12px]" style={{ fontSize: 15, color: "#b42318" }}>
                {deleteError}
              </p>
            ) : null}
            <div className="mt-[21px] flex flex-wrap justify-end gap-[12px]">
              <Button
                variant="secondary"
                onClick={cancelDelete}
                disabled={deleting}
                className="min-h-[44px]"
                style={{ borderRadius: 99, fontSize: 15, paddingInline: 21 }}
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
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
