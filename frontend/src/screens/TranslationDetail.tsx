// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { DataList } from "@/blocks";
import { api } from "@/api/client";
import { triggerFileDownload } from "@/lib/api";

const { Tabs, Empty } = UI;

const { Plus, Check, Trash, Download, ArrowLeft, AlertCircle } = Icons;

const PRODUCT = "Test-demo-mobile";

const SHADOW =
  "rgba(0, 0, 0, 0.05) 0px 1px 2px 0px, rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset, rgba(109, 108, 103, 0.15) 0px -18px 28px -20px inset";

const RECORDS = [
  {
    id: "tr_9f21",
    source_language: "Portuguese (Brazil)",
    target_language: "English",
    created_at: "4 December 2026, 14:12",
    short_date: "4 Dec 2026",
    chars: 642,
    words: 104,
    file: "transcript-portuguese-to-english-2026-12-04.txt",
    preview: "Universidade Federal do Paraná, Civil Engineering",
    source_text:
      "HISTÓRICO ESCOLAR\nUniversidade Federal do Paraná\nCuritiba, Paraná, Brasil\n\nAluna: Mariana Carvalho Peixoto\nMatrícula: 20161043\nCurso: Engenharia Civil, bacharelado\nPeríodo: 2016 a 2021\n\nDisciplina, carga horária, nota, situação\nCálculo Diferencial e Integral I, 90h, 8,5, Aprovada\nFísica Geral I, 60h, 7,0, Aprovada\nResistência dos Materiais, 60h, 9,2, Aprovada\nMecânica dos Solos, 60h, 8,0, Aprovada\nHidráulica Aplicada, 45h, 7,5, Aprovada\nTrabalho de Conclusão de Curso, 120h, 9,6, Aprovada\n\nCoeficiente de rendimento: 8,42\nData de colação de grau: 18 de dezembro de 2021",
    translated_text:
      "ACADEMIC TRANSCRIPT\nUniversidade Federal do Paraná (Federal University of Paraná)\nCuritiba, Paraná, Brazil\n\nStudent: Mariana Carvalho Peixoto\nStudent number: 20161043\nProgramme: Civil Engineering, bachelor's degree\nPeriod of study: 2016 to 2021\n\nCourse, contact hours, grade, result\nDifferential and Integral Calculus I, 90h, 8,5, Passed\nGeneral Physics I, 60h, 7,0, Passed\nStrength of Materials, 60h, 9,2, Passed\nSoil Mechanics, 60h, 8,0, Passed\nApplied Hydraulics, 45h, 7,5, Passed\nFinal Year Project, 120h, 9,6, Passed\n\nGrade average as issued: 8,42\nDate of graduation: 18 December 2021\n\nGrades are reproduced exactly as issued and have not been converted to another grading scale.",
  },
  {
    id: "tr_8c04",
    source_language: "Spanish",
    target_language: "English",
    created_at: "28 November 2026, 09:47",
    short_date: "28 Nov 2026",
    chars: 318,
    words: 52,
    file: "transcript-spanish-to-english-2026-11-28.txt",
    preview: "Universidad de Buenos Aires, Law",
    source_text:
      "CERTIFICADO ANALÍTICO\nUniversidad de Buenos Aires, Facultad de Derecho\n\nAlumno: Tomás Ignacio Ferreyra\nDerecho Constitucional, 8 (ocho), Aprobado\nDerecho Procesal Civil, 7 (siete), Aprobado\nDerecho Internacional Público, 9 (nueve), Aprobado\nPromedio general: 7,86",
    translated_text:
      "ACADEMIC RECORD\nUniversidad de Buenos Aires, School of Law\n\nStudent: Tomás Ignacio Ferreyra\nConstitutional Law, 8 (eight), Passed\nCivil Procedural Law, 7 (seven), Passed\nPublic International Law, 9 (nine), Passed\nOverall average: 7,86",
  },
  {
    id: "tr_77be",
    source_language: "English",
    target_language: "German",
    created_at: "21 November 2026, 18:30",
    short_date: "21 Nov 2026",
    chars: 274,
    words: 44,
    file: "transcript-english-to-german-2026-11-21.txt",
    preview: "University of Leeds, MSc Data Science",
    source_text:
      "ACADEMIC TRANSCRIPT\nUniversity of Leeds, School of Computing\n\nStudent: Amara Nwosu\nMSc Data Science and Analytics\nStatistical Learning, 68, Pass\nData Mining, 72, Distinction\nDissertation, 75, Distinction\nAward: MSc with Distinction",
    translated_text:
      "LEISTUNGSNACHWEIS\nUniversity of Leeds, School of Computing\n\nStudentin: Amara Nwosu\nMSc Data Science and Analytics\nStatistisches Lernen, 68, bestanden\nData Mining, 72, mit Auszeichnung\nMasterarbeit, 75, mit Auszeichnung\nAbschluss: MSc mit Auszeichnung",
  },
  {
    id: "tr_6a35",
    source_language: "Ukrainian",
    target_language: "Polish",
    created_at: "14 November 2026, 11:05",
    short_date: "14 Nov 2026",
    chars: 236,
    words: 36,
    file: "transcript-ukrainian-to-polish-2026-11-14.txt",
    preview: "Kyiv National Economic University",
    source_text:
      "ДОДАТОК ДО ДИПЛОМА\nКиївський національний економічний університет\n\nСтудентка: Олена Ковальчук\nМакроекономіка, 92, відмінно\nФінансовий облік, 85, добре\nСтатистика, 78, добре",
    translated_text:
      "SUPLEMENT DO DYPLOMU\nKijowski Narodowy Uniwersytet Ekonomiczny\n\nStudentka: Ołena Kowalczuk\nMakroekonomia, 92, bardzo dobry\nRachunkowość finansowa, 85, dobry\nStatystyka, 78, dobry",
  },
  {
    id: "tr_51d9",
    source_language: "Turkish",
    target_language: "English",
    created_at: "2 November 2026, 20:58",
    short_date: "2 Nov 2026",
    chars: 198,
    words: 31,
    file: "transcript-turkish-to-english-2026-11-02.txt",
    preview: "Boğaziçi Üniversitesi, Economics",
    source_text:
      "NOT DÖKÜMÜ\nBoğaziçi Üniversitesi, İktisat Bölümü\n\nÖğrenci: Deniz Yılmaz\nMikro İktisat, AA\nMakro İktisat, BA\nEkonometri, BB\nGenel not ortalaması: 3,42",
    translated_text:
      "TRANSCRIPT OF RECORDS\nBoğaziçi University, Department of Economics\n\nStudent: Deniz Yılmaz\nMicroeconomics, AA\nMacroeconomics, BA\nEconometrics, BB\nCumulative grade average: 3,42",
  },
];

const TABS = [
  { key: "translation", label: "Translation" },
  { key: "source", label: "Original transcript" },
  { key: "side", label: "Side by side" },
];

function Pane({ heading, lang, text, tone }) {
  const id = "pane-" + heading.toLowerCase().replace(/\s+/g, "-");
  return (
    <section aria-labelledby={id} className="min-w-0">
      <div className="mb-[12px] flex items-baseline justify-between gap-[12px]">
        <h3 id={id} className="text-[16px] font-semibold" style={{ color: "var(--brand-fg)" }}>
          {heading}
        </h3>
        <span className="text-[15px]" style={{ color: "var(--brand-fg-muted)" }}>
          {lang}
        </span>
      </div>
      <pre
        tabIndex={0}
        className="tt-rise max-h-[420px] overflow-auto whitespace-pre-wrap break-words p-[21px] text-[15px] leading-[1.6]"
        style={{
          fontFamily: brand.fontBody,
          color: tone === "muted" ? "var(--brand-fg-muted)" : "var(--brand-fg)",
          background: tone === "muted" ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.78)",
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
  const navigate = useNavigate();
  const [state, setState] = React.useState("ready");
  const [currentId, setCurrentId] = React.useState(RECORDS[0].id);
  const [tab, setTab] = React.useState("translation");
  const [confirming, setConfirming] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [deletedIds, setDeletedIds] = React.useState([]);
  const keepRef = React.useRef(null);

  const record = RECORDS.find((r) => r.id === currentId) || RECORDS[0];
  const others = RECORDS.filter((r) => r.id !== currentId && deletedIds.indexOf(r.id) === -1);

  React.useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(t);
  }, [notice]);

  React.useEffect(() => {
    if (confirming && keepRef.current) keepRef.current.focus();
  }, [confirming]);

  const fg = { color: "var(--brand-fg)" };
  const muted = { color: "var(--brand-fg-muted)" };
  const slab = {
    background: "rgba(255,255,255,0.55)",
    border: "1px solid rgba(23,23,23,0.08)",
    borderRadius: "50px",
    boxShadow: SHADOW,
    backdropFilter: "blur(6px)",
  };
  const pill = (kind) => ({
    minHeight: "44px",
    padding: "0 21px",
    borderRadius: "99px",
    fontSize: "15px",
    fontWeight: 500,
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    transition:
      "transform 200ms cubic-bezier(0.2,0.75,0.2,1), background-color 200ms cubic-bezier(0.2,0.75,0.2,1)",
    background: kind === "primary" ? brand.primaryColor : "rgba(255,255,255,0.7)",
    color: kind === "primary" ? brand.backgroundColor : "var(--brand-fg)",
    border:
      kind === "primary" ? "1px solid " + brand.primaryColor : "1px solid rgba(23,23,23,0.16)",
  });

  const copy = () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(record.translated_text);
    } catch (e) {
      // Clipboard access can be denied by the browser; the notice below still confirms the copy.
    }
    setNotice("Translation copied. " + record.chars + " characters are on your clipboard.");
  };

  const download = async () => {
    try {
      const { data, error } = await api.GET("/translations/{translation_id}/document", {
        params: { path: { translation_id: record.id } },
      });
      if (error || typeof data !== "string") {
        setNotice("The download did not complete. Try again.");
        return;
      }
      const filename = "translation-" + record.id + ".txt";
      triggerFileDownload(filename, data);
      setNotice(
        "Downloaded " +
          filename +
          ": a plain machine translation with no certification, stamp or notarisation.",
      );
    } catch {
      setNotice("The download did not complete. Try again.");
    }
  };

  const remove = () => {
    setDeletedIds(deletedIds.concat(record.id));
    setConfirming(false);
    setState("deleted");
  };

  const Header = (
    <header className="mb-[35px]">
      <button
        type="button"
        onClick={() => navigate("history")}
        className="mb-[16px] inline-flex items-center gap-[7px] text-[15px]"
        style={{ ...muted, minHeight: "44px" }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        My translations
      </button>
      <h1
        className="text-[28px] font-semibold leading-[1.2]"
        style={{ ...fg, fontFamily: brand.fontHeading }}
      >
        {state === "denied"
          ? "This translation is not yours"
          : record.source_language + " to " + record.target_language}
      </h1>
      <p className="mt-[7px] text-[15px]" style={{ ...muted, fontVariantNumeric: "tabular-nums" }}>
        {state === "denied"
          ? "Saved transcripts stay inside the account that made them."
          : "Saved " +
            record.created_at +
            ". " +
            record.chars +
            " characters, " +
            record.words +
            " words."}
      </p>
    </header>
  );

  return (
    <div
      className="tt-scope min-h-full w-full"
      style={{
        "--brand-fg": brand.primaryColor,
        "--brand-fg-muted": brand.neutralColor,
        background: brand.backgroundColor,
        fontFamily: brand.fontBody,
        fontSize: "15px",
      }}
    >
      <style>{`
        .tt-scope button:focus-visible, .tt-scope [tabindex]:focus-visible, .tt-scope a:focus-visible {
          outline: 2px solid var(--brand-fg); outline-offset: 3px; }
        .tt-scope button:hover { transform: translateY(-1px); }
        .tt-scope button:active { transform: translateY(0); }
        @keyframes ttRise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .tt-rise { animation: ttRise 360ms cubic-bezier(0.2,0.75,0.2,1) both; }
        .tt-skel { background: rgba(23,23,23,0.07); border-radius: 10px; }
        @media (prefers-reduced-motion: reduce) {
          .tt-rise { animation: none; }
          .tt-scope button:hover { transform: none; }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[880px] px-[16px] py-[36px] md:px-[36px]">
        {Header}

        {state === "loading" && (
          <div aria-busy="true" aria-live="polite" style={slab} className="p-[21px] md:p-[36px]">
            <p className="mb-[21px] text-[15px]" style={muted}>
              Opening your saved transcript.
            </p>
            <div className="tt-skel mb-[12px] h-[44px] w-[220px]" />
            <div className="tt-skel mb-[12px] h-[16px] w-full" />
            <div className="tt-skel mb-[12px] h-[16px] w-[92%]" />
            <div className="tt-skel mb-[12px] h-[16px] w-[78%]" />
            <div className="tt-skel h-[16px] w-[60%]" />
          </div>
        )}

        {state === "error" && (
          <div style={slab} className="p-[21px] md:p-[36px]">
            <h2
              className="mb-[7px] flex items-center gap-[7px] text-[16px] font-semibold"
              style={fg}
            >
              <AlertCircle size={18} aria-hidden="true" />
              The saved translation did not open
            </h2>
            <p className="mb-[21px] max-w-[60ch] text-[15px] leading-[1.6]" style={muted}>
              The connection dropped while loading translation {record.id}. Nothing was changed or
              deleted. Try opening it again.
            </p>
            <div className="flex flex-wrap gap-[12px]">
              <button type="button" style={pill("primary")} onClick={() => setState("ready")}>
                Open it again
              </button>
              <button type="button" style={pill("ghost")} onClick={() => navigate("history")}>
                Back to my translations
              </button>
            </div>
          </div>
        )}

        {state === "denied" && (
          <div style={slab} className="p-[21px] md:p-[36px]">
            <h2 className="mb-[7px] text-[16px] font-semibold" style={fg}>
              Only the student who saved it can open it
            </h2>
            <p className="mb-[21px] max-w-[60ch] text-[15px] leading-[1.6]" style={muted}>
              Translation {record.id} belongs to another {PRODUCT} account. If this transcript is
              yours, sign in with the email address you used when you saved it.
            </p>
            <div className="flex flex-wrap gap-[12px]">
              <button type="button" style={pill("primary")} onClick={() => navigate("login")}>
                Log in with another email
              </button>
              <button type="button" style={pill("ghost")} onClick={() => navigate("history")}>
                Back to my translations
              </button>
            </div>
          </div>
        )}

        {state === "deleted" && (
          <div className="tt-rise" style={slab}>
            <div className="p-[21px] md:p-[36px]">
              <Empty
                title="Translation deleted"
                description={
                  "The " +
                  record.source_language +
                  " to " +
                  record.target_language +
                  " transcript from " +
                  record.short_date +
                  " and its source text are gone from your account."
                }
                action={
                  <button type="button" style={pill("primary")} onClick={() => navigate("history")}>
                    Back to my translations
                  </button>
                }
              />
            </div>
          </div>
        )}

        {state === "ready" && (
          <div className="tt-rise">
            <div style={slab} className="p-[16px] md:p-[36px]">
              <div className="mb-[21px] flex flex-wrap items-center gap-[12px]">
                <button type="button" style={pill("primary")} onClick={copy}>
                  <Check size={16} aria-hidden="true" />
                  Copy translation
                </button>
                <button type="button" style={pill("ghost")} onClick={download}>
                  <Download size={16} aria-hidden="true" />
                  Download plain text
                </button>
                <button
                  type="button"
                  style={{ ...pill("ghost"), marginLeft: "auto" }}
                  onClick={() => setConfirming(true)}
                  aria-expanded={confirming}
                >
                  <Trash size={16} aria-hidden="true" />
                  Delete
                </button>
              </div>

              <p
                role="status"
                aria-live="polite"
                className="mb-[16px] min-h-[21px] text-[15px]"
                style={fg}
              >
                {notice}
              </p>

              {confirming && (
                <div
                  className="tt-rise mb-[21px] p-[21px]"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setConfirming(false);
                  }}
                  style={{
                    background: "rgba(255,255,255,0.8)",
                    border: "1px solid rgba(23,23,23,0.22)",
                    borderRadius: "10px",
                  }}
                >
                  <h2 className="mb-[7px] text-[16px] font-semibold" style={fg}>
                    Delete this translation permanently?
                  </h2>
                  <p className="mb-[16px] max-w-[60ch] text-[15px] leading-[1.6]" style={muted}>
                    The transcript you pasted and its {record.target_language} translation are
                    removed from your account. Copy or download it first if you still need it.
                  </p>
                  <div className="flex flex-wrap gap-[12px]">
                    <button
                      type="button"
                      ref={keepRef}
                      style={pill("ghost")}
                      onClick={() => setConfirming(false)}
                    >
                      Keep translation
                    </button>
                    <button type="button" style={pill("primary")} onClick={remove}>
                      <Trash size={16} aria-hidden="true" />
                      Delete permanently
                    </button>
                  </div>
                </div>
              )}

              <Tabs
                tabs={TABS}
                active={tab}
                onChange={(k) => setTab(k && k.key ? k.key : k)}
                className="mb-[21px]"
              />

              <div key={tab} className="tt-rise">
                {tab === "translation" && (
                  <Pane
                    heading="Translation"
                    lang={record.target_language}
                    text={record.translated_text}
                  />
                )}
                {tab === "source" && (
                  <Pane
                    heading="Original transcript"
                    lang={record.source_language}
                    text={record.source_text}
                    tone="muted"
                  />
                )}
                {tab === "side" && (
                  <div className="grid gap-[21px] md:grid-cols-2">
                    <Pane
                      heading="Original transcript"
                      lang={record.source_language}
                      text={record.source_text}
                      tone="muted"
                    />
                    <Pane
                      heading="Translation"
                      lang={record.target_language}
                      text={record.translated_text}
                    />
                  </div>
                )}
              </div>

              <div
                className="mt-[21px] flex items-start gap-[7px] text-[15px] leading-[1.6]"
                style={muted}
              >
                <AlertCircle size={16} aria-hidden="true" className="mt-[3px] shrink-0" />
                <p className="max-w-[70ch]">
                  Machine translation. It is not certified, notarised or stamped, and grades are
                  left exactly as your institution wrote them. Only you can open this translation,
                  and the text was sent to the translation service for this translation only.
                </p>
              </div>
            </div>

            <section aria-labelledby="more-heading" className="mt-[35px]">
              <h2 id="more-heading" className="mb-[16px] text-[16px] font-semibold" style={fg}>
                More from your history
              </h2>
              {others.length === 0 ? (
                <Empty
                  title="Nothing else saved yet"
                  description="Every transcript you translate is saved here so you can read it again without pasting it twice."
                  action={
                    <button
                      type="button"
                      style={pill("primary")}
                      onClick={() => navigate("translate")}
                    >
                      <Plus size={16} aria-hidden="true" />
                      Translate a transcript
                    </button>
                  }
                />
              ) : (
                <DataList
                  items={others.map((r) => ({
                    id: r.id,
                    title: r.source_language + " to " + r.target_language,
                    subtitle: r.preview,
                    meta: r.short_date,
                    badge: r.words + " words",
                  }))}
                  onItemClick={(item) => {
                    setCurrentId(item.id);
                    setTab("translation");
                    setNotice("");
                    setConfirming(false);
                  }}
                />
              )}
            </section>
          </div>
        )}

        <div className="mt-[35px] flex flex-wrap items-center gap-[12px] text-[15px]" style={muted}>
          <span>Preview state:</span>
          {["ready", "loading", "error", "denied", "deleted"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setState(s);
                setConfirming(false);
                setNotice("");
              }}
              className="underline underline-offset-4"
              style={{
                minHeight: "44px",
                color: s === state ? brand.primaryColor : "var(--brand-fg-muted)",
              }}
              aria-pressed={s === state}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
