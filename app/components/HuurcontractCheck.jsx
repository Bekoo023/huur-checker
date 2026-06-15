"use client";

import { useState, useEffect, useRef } from "react";
import {
  FileText,
  ScanLine,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  Shield,
  ChevronDown,
  ChevronUp,
  Hash,
  Clipboard,
  Check,
  Upload,
  Download,
  Sparkles,
  ChevronsDownUp,
  ChevronsUpDown,
} from "lucide-react";

const SEVERITY = {
  hoog: { label: "Let op", bg: "#FEF2F2", border: "#FECACA", text: "#DC2626", bar: "#DC2626", Icon: AlertTriangle },
  midden: { label: "Aandachtspunt", bg: "#FFFBEB", border: "#FDE68A", text: "#D97706", bar: "#D97706", Icon: AlertCircle },
  laag: { label: "Kleine notitie", bg: "#F0FDF4", border: "#BBF7D0", text: "#059669", bar: "#059669", Icon: CheckCircle2 },
};

const SAMPLE = `HUUROVEREENKOMST WOONRUIMTE

De ondergetekenden:
Verhuurder: J. de Vries, en
Huurder: [naam], hierna te noemen "huurder".

Artikel 1 — Het gehuurde
Verhuurder verhuurt aan huurder de woonruimte gelegen aan de Voorbeeldstraat 12-2 te Amsterdam.

Artikel 2 — Duur
De overeenkomst wordt aangegaan voor onbepaalde tijd, ingaande op 1 juli. Huurder kan de huur niet opzeggen binnen de eerste 12 maanden.

Artikel 3 — Huurprijs en kosten
De kale huurprijs bedraagt EUR 1.450 per maand. Daarnaast betaalt huurder EUR 250 per maand aan servicekosten (waaronder een opslag voor administratie en "algemeen beheer"). De huurprijs wordt jaarlijks verhoogd met de inflatie plus 5%.

Artikel 4 — Waarborgsom
Huurder betaalt bij aanvang een waarborgsom van EUR 4.350 (drie maanden huur). De waarborgsom wordt niet terugbetaald indien huurder de woning voor het einde van het tweede jaar verlaat.

Artikel 5 — Onderhoud
Alle onderhoud, inclusief vervanging van de cv-ketel en herstel van constructieve gebreken, komt voor rekening van de huurder.

Artikel 6 — Boetebeding
Bij te late betaling van de huur is huurder een direct opeisbare boete van EUR 50 per dag verschuldigd, zonder maximum.

Artikel 7 — Bezichtiging
Verhuurder mag de woning te allen tijde betreden voor bezichtiging zonder voorafgaande aankondiging.`;

function scoreFor(vlaggen = []) {
  const hoog = vlaggen.filter((v) => v.ernst === "hoog").length;
  const midden = vlaggen.filter((v) => v.ernst === "midden").length;
  const laag = vlaggen.filter((v) => v.ernst === "laag").length;
  const score = vlaggen.length === 0 ? 100 : Math.max(0, 100 - hoog * 20 - midden * 8 - laag * 2);
  const color = score >= 80 ? "#059669" : score >= 50 ? "#D97706" : "#DC2626";
  const label = score >= 80 ? "Laag risico" : score >= 50 ? "Matig risico" : "Hoog risico";
  return { score, color, label, hoog, midden, laag };
}

function buildReport(result) {
  const { score, label } = scoreFor(result.vlaggen);
  const lines = [];
  lines.push("HUURCONTRACT-ANALYSE");
  lines.push("");
  lines.push(`Risicoscore: ${score}/100 (${label})`);
  lines.push("");
  lines.push("SAMENVATTING");
  lines.push(result.samenvatting || "");
  lines.push("");
  if (result.vlaggen?.length) {
    lines.push(`AANDACHTSPUNTEN (${result.vlaggen.length})`);
    lines.push("");
    result.vlaggen.forEach((v, i) => {
      const sev = SEVERITY[v.ernst]?.label || "Aandachtspunt";
      lines.push(`${i + 1}. [${sev.toUpperCase()}] ${v.titel}`);
      if (v.clausule) lines.push(`   Clausule: ${v.clausule}`);
      if (v.uitleg) lines.push(`   Uitleg: ${v.uitleg}`);
      if (v.advies) lines.push(`   Wat je kunt doen: ${v.advies}`);
      lines.push("");
    });
  }
  if (result.algemeen) {
    lines.push(result.algemeen);
    lines.push("");
  }
  lines.push("— Dit is een AI-hulpmiddel, geen juridisch advies.");
  return lines.join("\n");
}

function useCountUp(target, duration = 900) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setVal(target);
      return;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

function FlagCard({ v, index, open, onToggle }) {
  const s = SEVERITY[v.ernst] || SEVERITY.midden;
  const { Icon } = s;
  const panelId = `flag-panel-${index}`;

  return (
    <article
      className="rounded-xl overflow-hidden"
      style={{
        background: "#fff",
        border: "1px solid #E2E8F0",
        boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
        animation: `slideUp 0.4s ease ${index * 0.07}s both`,
      }}
    >
      <button
        type="button"
        className="w-full flex items-start gap-3 p-4 text-left"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <div
          className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-0.5"
          style={{ background: s.bg }}
        >
          <Icon size={15} style={{ color: s.text }} />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-widest block mb-0.5" style={{ color: s.text }}>
            {s.label}
          </span>
          <h3 className="text-sm font-semibold leading-snug" style={{ color: "#0D1117" }}>
            {v.titel}
          </h3>
        </div>
        <div className="flex-shrink-0 mt-1">
          {open ? <ChevronUp size={15} style={{ color: "#94A3B8" }} /> : <ChevronDown size={15} style={{ color: "#94A3B8" }} />}
        </div>
      </button>

      {open && (
        <div id={panelId} className="px-4 pb-4" style={{ borderTop: `1px solid ${s.border}` }}>
          {v.clausule && (
            <p
              className="text-xs mt-3 mb-2 font-mono px-3 py-2 rounded-md"
              style={{ background: s.bg, color: s.text, borderLeft: `3px solid ${s.bar}` }}
            >
              {v.clausule}
            </p>
          )}
          <p className="text-sm leading-relaxed mt-2" style={{ color: "#374151" }}>
            {v.uitleg}
          </p>
          {v.advies && (
            <div className="mt-3 p-3 rounded-lg text-sm leading-relaxed" style={{ background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
              <span className="font-semibold" style={{ color: "#0D1117" }}>Wat je kunt doen: </span>
              <span style={{ color: "#4B5563" }}>{v.advies}</span>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function RiskScore({ vlaggen = [] }) {
  const { score, color, label, hoog, midden, laag } = scoreFor(vlaggen);
  const shown = useCountUp(score);

  return (
    <div className="rounded-xl p-5 mb-4" style={{ background: "#fff", border: "1px solid #E2E8F0", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Risicoscore</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-5xl font-black tabular-nums" style={{ color }}>{shown}</span>
            <span className="text-xl" style={{ color: "#CBD5E1" }}>/100</span>
          </div>
          <span className="text-xs font-semibold mt-1 block" style={{ color }}>{label}</span>
        </div>

        <div className="flex gap-2">
          {[
            { count: hoog, label: "Let op", color: "#DC2626", bg: "#FEF2F2" },
            { count: midden, label: "Attentie", color: "#D97706", bg: "#FFFBEB" },
            { count: laag, label: "Notitie", color: "#059669", bg: "#F0FDF4" },
          ].map((item) => (
            <div key={item.label} className="rounded-xl px-3.5 py-2.5 text-center min-w-[56px]" style={{ background: item.bg, border: `1px solid ${item.color}20` }}>
              <div className="text-2xl font-black tabular-nums" style={{ color: item.color }}>{item.count}</div>
              <div className="text-[9px] font-semibold uppercase tracking-wide mt-0.5" style={{ color: item.color }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: "#F1F5F9" }}>
        <div className="h-full rounded-full" style={{ width: `${shown}%`, background: `linear-gradient(90deg, ${color}aa, ${color})`, transition: "width 0.3s ease" }} />
      </div>
    </div>
  );
}

export default function HuurcontractCheck() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [raw, setRaw] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(null); // 'summary' | 'report' | null
  const [dragOver, setDragOver] = useState(false);
  const [openMap, setOpenMap] = useState({});
  const [filters, setFilters] = useState({ hoog: true, midden: true, laag: true });
  const fileRef = useRef(null);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const canRun = text.trim().length > 40 && !loading;
  const hasOutput = result || raw || error;

  async function analyse() {
    if (!canRun) return;
    setLoading(true);
    setResult(null);
    setRaw(null);
    setError(null);
    setOpenMap({});
    setFilters({ hoog: true, midden: true, laag: true });

    try {
      const response = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await response.json();

      if (data.error) {
        setError(data.error);
        return;
      }

      const responseText = typeof data.text === "string" ? data.text : "";
      const clean = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
      if (!clean) {
        setError("Er kwam een leeg antwoord terug. Probeer het opnieuw.");
        return;
      }
      try {
        setResult(JSON.parse(clean));
      } catch {
        setRaw(clean);
      }
    } catch {
      setError("Er ging iets mis met de verbinding. Probeer het opnieuw.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setText("");
    setResult(null);
    setRaw(null);
    setError(null);
    setOpenMap({});
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      analyse();
    }
  }

  function readFile(file) {
    if (!file) return;
    const isText = file.type ? file.type.startsWith("text") : file.name.endsWith(".txt");
    if (!isText) {
      setError("Voorlopig worden alleen .txt-bestanden ondersteund. Voor een PDF: kopieer de tekst en plak die hier.");
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      setText(String(r.result || ""));
      setError(null);
    };
    r.readAsText(file);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    readFile(file);
  }

  async function copyText(content, key) {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* stil falen — kopiëren niet beschikbaar */
    }
  }

  function downloadReport() {
    const blob = new Blob([buildReport(result)], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "huurcontract-analyse.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  // Open/dicht-logica voor de kaarten
  const isOpen = (i) => openMap[i] !== false;
  const toggleCard = (i) => setOpenMap((m) => ({ ...m, [i]: m[i] === false ? true : false }));
  const allOpen = result?.vlaggen?.every((_, i) => isOpen(i));
  function toggleAll() {
    const next = {};
    (result?.vlaggen || []).forEach((_, i) => (next[i] = allOpen ? false : true));
    setOpenMap(next);
  }

  const visibleFlags = (result?.vlaggen || [])
    .map((v, i) => ({ v, i }))
    .filter(({ v }) => filters[v.ernst] !== false);

  return (
    <div style={{ background: "#EEF2F7", minHeight: "100vh" }} onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={onDrop}>
      <style>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        .skeleton { background: linear-gradient(90deg, #E2E8F0 25%, #F1F5F9 50%, #E2E8F0 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 0.75rem; }
        .hc-textarea:focus { outline: none; box-shadow: 0 0 0 3px rgba(37,99,235,0.15); border-color: #2563EB !important; }
        .analyse-btn { background: linear-gradient(135deg, #1E3A5F 0%, #2563EB 100%); color: #fff; transition: filter 0.15s, transform 0.1s, box-shadow 0.15s; box-shadow: 0 2px 8px rgba(37,99,235,0.35); }
        .analyse-btn:not(:disabled):hover { filter: brightness(1.08); transform: translateY(-1px); box-shadow: 0 4px 14px rgba(37,99,235,0.45); }
        .analyse-btn:not(:disabled):active { transform: translateY(0); }
        .analyse-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .ghost-btn:hover { background: #F1F5F9; color: #374151; }
        .chip { transition: all 0.12s ease; }
        @media (prefers-reduced-motion: reduce) { .skeleton { animation: none; } * { animation-duration: 0.01ms !important; } }
      `}</style>

      {/* ── Hero ── */}
      <div style={{ background: "linear-gradient(135deg, #0D1B2A 0%, #1A3558 55%, #0B1929 100%)", padding: "2.75rem 1.25rem 4.5rem" }}>
        <div className="max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide mb-5" style={{ background: "rgba(37,99,235,0.2)", border: "1px solid rgba(96,165,250,0.35)", color: "#93C5FD" }}>
            <ScanLine size={12} />
            AI-hulpmiddel voor huurders
          </div>
          <h1 className="text-3xl sm:text-[2.6rem] font-black leading-[1.08] mb-4 tracking-tight" style={{ color: "#F1F5F9" }}>
            Een tweede paar ogen{" "}
            <span style={{ background: "linear-gradient(90deg,#60A5FA,#818CF8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>op je huurcontract</span>
          </h1>
          <p className="text-[15px] leading-relaxed max-w-md" style={{ color: "#94A3B8" }}>
            Plak je contract, krijg direct een risicoscore en heldere uitleg in gewone taal — zonder juridisch jargon.
          </p>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-2xl mx-auto px-4 sm:px-5 pb-12" style={{ marginTop: "-2.25rem" }}>
        {/* Input card */}
        <div className="rounded-2xl overflow-hidden mb-5 relative" style={{ background: "#fff", boxShadow: "0 6px 32px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)", border: dragOver ? "2px dashed #2563EB" : "1px solid #E2E8F0" }}>
          {dragOver && (
            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none" style={{ background: "rgba(37,99,235,0.06)" }}>
              <span className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-lg" style={{ background: "#fff", color: "#2563EB", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
                <Upload size={15} /> Laat los om het bestand in te lezen
              </span>
            </div>
          )}

          <div className="flex items-center gap-2.5 px-5 py-3.5" style={{ background: "#F8FAFC", borderBottom: "1px solid #E2E8F0" }}>
            <FileText size={15} style={{ color: "#64748B" }} />
            <label htmlFor="contract" className="text-sm font-semibold" style={{ color: "#374151" }}>Tekst van je huurcontract</label>
            <div className="ml-auto flex items-center gap-1 text-[11px] font-mono tabular-nums" style={{ color: "#94A3B8" }}>
              <Hash size={11} />
              {wordCount.toLocaleString()} woorden
            </div>
          </div>

          <textarea
            id="contract"
            className="hc-textarea w-full px-5 py-4 text-sm leading-relaxed resize-y"
            style={{ background: "#fff", border: "1px solid transparent", minHeight: 220, display: "block", fontFamily: "inherit", color: "#1E293B", transition: "box-shadow 0.15s, border-color 0.15s" }}
            placeholder="Plak hier de volledige tekst van je huurcontract, of sleep een .txt-bestand hierheen…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
          />

          <div className="flex items-center justify-between gap-3 px-5 py-3.5 flex-wrap" style={{ background: "#F8FAFC", borderTop: "1px solid #E2E8F0" }}>
            <div className="flex items-center gap-2 flex-wrap">
              <button type="button" className="ghost-btn inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg font-medium transition-colors" style={{ color: "#64748B" }} onClick={() => fileRef.current?.click()}>
                <Upload size={12} /> Bestand
              </button>
              <button type="button" className="ghost-btn inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg font-medium transition-colors" style={{ color: "#64748B" }} onClick={() => { setText(SAMPLE); setError(null); }}>
                <Sparkles size={12} /> Voorbeeld
              </button>
              <input ref={fileRef} type="file" accept=".txt,text/plain" className="hidden" onChange={(e) => readFile(e.target.files?.[0])} />
            </div>

            <div className="flex items-center gap-2">
              {hasOutput && !loading && (
                <button type="button" className="ghost-btn inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg font-medium transition-colors" style={{ color: "#64748B" }} onClick={reset}>
                  <RotateCcw size={12} /> Opnieuw
                </button>
              )}
              <button type="button" className="analyse-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold" disabled={!canRun} aria-busy={loading} onClick={analyse}>
                {loading ? (<><Loader2 size={15} className="animate-spin" /> Aan het analyseren…</>) : (<><Shield size={15} /> Contract analyseren</>)}
              </button>
            </div>
          </div>
        </div>

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-3" style={{ animation: "slideUp 0.3s ease both" }}>
            <div className="skeleton" style={{ height: 128 }} />
            <div className="skeleton" style={{ height: 88 }} />
            <div className="skeleton" style={{ height: 108 }} />
          </div>
        )}

        {/* Error */}
        {error && (
          <div role="alert" className="rounded-xl p-4 text-sm flex items-start gap-3" style={{ background: "#FEF2F2", border: "1px solid #FECACA", color: "#DC2626", animation: "slideUp 0.3s ease both" }}>
            <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Results */}
        <div aria-live="polite">
          {result && !loading && (
            <section style={{ animation: "slideUp 0.4s ease both" }}>
              <RiskScore vlaggen={result.vlaggen} />

              {/* Summary card */}
              <div className="rounded-xl p-5 mb-5" style={{ background: "linear-gradient(135deg, #1A3558 0%, #2563EB 100%)", boxShadow: "0 4px 20px rgba(37,99,235,0.3)" }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#93C5FD" }}>Samenvatting</p>
                  <button type="button" className="inline-flex items-center gap-1.5 text-xs rounded-lg px-2.5 py-1 font-medium transition-colors" style={{ background: "rgba(255,255,255,0.12)", color: "#CBD5E1", border: "1px solid rgba(255,255,255,0.15)" }} onClick={() => copyText(result.samenvatting, "summary")}>
                    {copied === "summary" ? <Check size={11} /> : <Clipboard size={11} />}
                    {copied === "summary" ? "Gekopieerd!" : "Kopieer"}
                  </button>
                </div>
                <p className="text-[15px] leading-relaxed" style={{ color: "#E2E8F0" }}>{result.samenvatting}</p>
              </div>

              {/* Toolbar: filters + uitklappen + rapport */}
              {(result.vlaggen?.length || 0) > 0 && (
                <>
                  <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {["hoog", "midden", "laag"].map((sev) => {
                        const s = SEVERITY[sev];
                        const count = result.vlaggen.filter((v) => v.ernst === sev).length;
                        if (count === 0) return null;
                        const active = filters[sev] !== false;
                        return (
                          <button key={sev} type="button" className="chip inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full font-semibold" style={{ background: active ? s.bg : "#fff", color: active ? s.text : "#94A3B8", border: `1px solid ${active ? s.border : "#E2E8F0"}` }} onClick={() => setFilters((f) => ({ ...f, [sev]: !active }))} aria-pressed={active}>
                            {s.label} {count}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" className="ghost-btn inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-medium" style={{ color: "#64748B" }} onClick={toggleAll}>
                        {allOpen ? <ChevronsDownUp size={13} /> : <ChevronsUpDown size={13} />}
                        {allOpen ? "Inklappen" : "Uitklappen"}
                      </button>
                      <button type="button" className="ghost-btn inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-medium" style={{ color: "#64748B" }} onClick={() => copyText(buildReport(result), "report")}>
                        {copied === "report" ? <Check size={13} /> : <Clipboard size={13} />}
                        {copied === "report" ? "Gekopieerd!" : "Kopieer"}
                      </button>
                      <button type="button" className="ghost-btn inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-medium" style={{ color: "#64748B" }} onClick={downloadReport}>
                        <Download size={13} /> Download
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {visibleFlags.length > 0 ? (
                      visibleFlags.map(({ v, i }) => (
                        <FlagCard key={i} v={v} index={i} open={isOpen(i)} onToggle={() => toggleCard(i)} />
                      ))
                    ) : (
                      <p className="text-sm text-center py-6" style={{ color: "#94A3B8" }}>Geen punten in deze selectie. Zet een filter weer aan.</p>
                    )}
                  </div>
                </>
              )}

              {result.algemeen && (
                <p className="mt-5 text-sm leading-relaxed" style={{ color: "#64748B" }}>{result.algemeen}</p>
              )}
            </section>
          )}

          {raw && !loading && (
            <section style={{ animation: "slideUp 0.4s ease both" }}>
              <div className="rounded-xl p-5 text-sm leading-relaxed whitespace-pre-wrap" style={{ background: "#fff", border: "1px solid #E2E8F0", color: "#374151", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
                {raw}
              </div>
            </section>
          )}
        </div>

        {/* Footer disclaimer */}
        <footer className="mt-6 flex items-start gap-2.5 text-xs leading-relaxed rounded-xl p-4" style={{ background: "#fff", border: "1px solid #E2E8F0", color: "#94A3B8" }}>
          <Info size={13} className="flex-shrink-0 mt-0.5" style={{ color: "#CBD5E1" }} />
          <span>
            Dit is een AI-hulpmiddel, geen juridisch advies. Twijfel je over je rechten? Neem contact op met het{" "}
            <span className="font-medium" style={{ color: "#64748B" }}>Juridisch Loket</span> of een huurteam in je gemeente.
          </span>
        </footer>
      </div>
    </div>
  );
}