import React, { useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useAuthStore, isStrictSuperAdmin } from "../features/auth/authStore";
import { useAppStore } from "../stores/appStore";
import {
  extractBrhTokenOnly,
  fetchGokarnaAuditFindings,
  fetchGokarnaYearlyIndex,
  type GokarnaAuditFinding,
  type GokarnaYearlyIndexDoc,
} from "../services/gokarnaPanchangaDbService";
import {
  buildBhaggonaPanchangaBook,
  buildBookCsv,
  buildPrintableBookHtml,
  buildSouthIndianChakraSvg,
  DEFAULT_SECTION_SELECTION,
  type BhaggonaBookPayload,
  type CreationSectionSelection,
  type CreationSourceMode,
  type GrahaCellInfo,
} from "../core/bhaggonaCreationEngine";
import { KN_SAMVATSARAS } from "../core/VedicCalculations";

const QUICK_YEARS = [
  { key: "2025_26", label: "2025–26 ವಿಶ್ವಾವಸು" },
  { key: "2026_27", label: "2026–27 ಪರಾಭವ (ಅಧಿಕ)" },
  { key: "2027_28", label: "2027–28 ಪ್ಲವಂಗ" },
  { key: "2028_29", label: "2028–29 ಕೀಲಕ" },
];

const SECTION_LABELS: Array<{ key: keyof CreationSectionSelection; label: string; tag: string }> = [
  { key: "cover", label: "Cover Page (ಮುಖಪುಟ)", tag: "Dynamic" },
  { key: "tocAndRahuKaal", label: "TOC + Rahu/Gulika/Yamaganda (p.1)", tag: "Dynamic + Static" },
  { key: "samvatsaraNavadhipati", label: "Yuga/Shaka/Ahargana & Navadhipati (p.12)", tag: "Computed" },
  { key: "ardraSankramanaAstodayaEclipses", label: "Ardra, Sankramana, Maudhya & Eclipses (p.13–14, 32)", tag: "Drik + Archive" },
  { key: "hunnimeAmavasyeSankashti", label: "Annual Festivals, Hunnime, Amavasye & Sankashti (p.4, 8, 18)", tag: "Computed" },
  { key: "varshaBhavishya", label: "12-Rashi Varshabhavishya & Aaya/Vyaya (p.20–23)", tag: "Engine" },
  { key: "pakshaSpreads", label: "All 24/26 Paksha Dual-Page Spreads + SVG Chakra & Lagna (p.38–85)", tag: "Gokarna DB" },
  { key: "gokarnaLagnaTable", label: "Gokarna 14°32′ Lagna Sphuta Table (p.89)", tag: "Gokarna DB" },
  { key: "staticReferences", label: "Ashaucha, Vimshottari Dasha & Kuta Summary (p.26–27, 37, 86)", tag: "Static" },
  { key: "muhurthaPlaceholder", label: "Muhurtha Placeholder Slot (awaiting your separate input)", tag: "Placeholder" },
  { key: "adsTempleShrimukhaPlaceholders", label: "Ads / Shrimukha / Temple Festival Slots", tag: "Placeholder" },
];

function buildFallbackYearOptions(): Array<{ key: string; label: string; flags: string[] }> {
  const out: Array<{ key: string; label: string; flags: string[] }> = [];
  for (let y = 1976; y <= 2201; y++) {
    const shaka = y - 78;
    const idx = ((shaka - 1909) % 60 + 60) % 60;
    const yy = String((y + 1) % 100).padStart(2, "0");
    out.push({
      key: `${y}_${yy}`,
      label: `${y}–${y + 1} · ಶ್ರೀ ${KN_SAMVATSARAS[idx]} (ಶಕ ${shaka})`,
      flags: y === 2053 || y === 2054 ? ["ADHIKA_MASA_ROW_SHIFT_BUG_IN_PANCH_1_INPUT"] : y === 2201 ? ["TRUNCATED_YEAR_ENDS_2201_12_31"] : [],
    });
  }
  return out;
}

export const BhaggonaPanchangaCreationPage: React.FC = () => {
  const role = useAuthStore((s) => s.role);
  const currentUser = useAuthStore((s) => s.currentUser);
  const setPage = useAppStore((s) => s.setPage);
  const strictSuperAdmin = isStrictSuperAdmin(role, currentUser);

  const [yearIndex, setYearIndex] = useState<GokarnaYearlyIndexDoc[]>([]);
  const [auditFindings, setAuditFindings] = useState<GokarnaAuditFinding[]>([]);
  const [selectedYearKey, setSelectedYearKey] = useState<string>("2027_28");
  const [customGregYear, setCustomGregYear] = useState<string>("2027");
  const [sourceMode, setSourceMode] = useState<CreationSourceMode>("firestore_fixed");
  const [sections, setSections] = useState<CreationSectionSelection>(DEFAULT_SECTION_SELECTION);

  const [book, setBook] = useState<BhaggonaBookPayload | null>(null);
  const [previewPageIdx, setPreviewPageIdx] = useState<number>(0);
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [buildProgress, setBuildProgress] = useState<{ msg: string; pct: number }>({ msg: "", pct: 0 });
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfProgress, setPdfProgress] = useState<{ pct: number; label: string }>({ pct: 0, label: "" });
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [showAuditModal, setShowAuditModal] = useState<boolean>(false);
  const hiddenPrintRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!strictSuperAdmin) return;
    let active = true;
    Promise.all([fetchGokarnaYearlyIndex(), fetchGokarnaAuditFindings()])
      .then(([idx, audits]) => {
        if (!active) return;
        setYearIndex(idx);
        setAuditFindings(audits);
      })
      .catch((err) => {
        console.warn("Could not preload Gokarna index:", err);
      });
    return () => {
      active = false;
    };
  }, [strictSuperAdmin]);

  const yearOptions = useMemo(() => {
    if (yearIndex.length > 0) {
      return yearIndex.map((d) => {
        const greg = Number(d.yearKey.split("_")[0]);
        const shaka = greg - 78;
        const knName = extractBrhTokenOnly(d.launcherLabelRawBrh);
        const hasPlus = String(d.launcherLabelRawBrh || "").includes("+");
        return {
          key: d.yearKey,
          label: `${greg}–${greg + 1} · ಶ್ರೀ ${knName} (ಶಕ ${shaka})${hasPlus ? " [ಅಧಿಕ]" : ""}`,
          flags: d.flags || [],
        };
      });
    }
    return buildFallbackYearOptions();
  }, [yearIndex]);

  const activeYearKey = useMemo(() => {
    if (sourceMode === "live_drik") {
      const y = parseInt(customGregYear, 10);
      if (Number.isFinite(y) && y >= 1500 && y <= 2600) {
        return `${y}_${String((y + 1) % 100).padStart(2, "0")}`;
      }
    }
    return selectedYearKey;
  }, [sourceMode, customGregYear, selectedYearKey]);

  const handleGenerate = async (overrideKey?: string) => {
    const targetKey = overrideKey || activeYearKey;
    setIsBuilding(true);
    setStatusMsg(null);
    setBuildProgress({ msg: "Initializing...", pct: 2 });
    try {
      const payload = await buildBhaggonaPanchangaBook({
        yearKey: targetKey,
        sourceMode,
        sections,
        onProgress: (msg, pct) => setBuildProgress({ msg, pct }),
      });
      setBook(payload);
      setPreviewPageIdx(0);
      setStatusMsg({
        type: "ok",
        text: `Generated ಶ್ರೀ ${payload.meta.samvatsaraKn} (${payload.gregStartYear}–${payload.gregEndYear}) · ${payload.totalDays} days · ${payload.pakshaSpreads.length} Pakshas · ${payload.pagePlan.length} pages ready to download.`,
      });
    } catch (err: any) {
      console.error("Failed building book:", err);
      setStatusMsg({ type: "err", text: `Generation failed: ${err?.message || String(err)}` });
    } finally {
      setIsBuilding(false);
    }
  };

  // Auto-generate when first loaded for Super Admin? Keep on-demand click so Firestore reads stay intentional & instant.
  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const handleOpenVectorPrintPdf = () => {
    if (!book) return;
    const html = buildPrintableBookHtml(book);
    const win = window.open("", "_blank");
    if (!win) {
      // Fallback: download standalone printable HTML file
      triggerBlobDownload(
        new Blob([html], { type: "text/html;charset=utf-8" }),
        `Bhaggona_Panchanga_${book.meta.samvatsaraEn}_${book.gregStartYear}_${book.gregEndYear}_Print.html`
      );
      setStatusMsg({ type: "ok", text: "Popup blocked — downloaded standalone printable HTML (open in browser → Ctrl/Cmd+P → Save as PDF, 11×8.5 in Landscape)." });
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
      try {
        win.focus();
        win.print();
      } catch {
        // user can print manually
      }
    }, 600);
  };

  const handleDownloadDirectPdf = async () => {
    if (!book || !hiddenPrintRef.current) return;
    setIsExportingPdf(true);
    setPdfProgress({ pct: 0, label: "Preparing US Letter Landscape pages..." });
    try {
      await new Promise((r) => setTimeout(r, 120));
      const nodes = hiddenPrintRef.current.querySelectorAll(".pdf-page");
      if (nodes.length === 0) throw new Error("No pages rendered for export.");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: [279.4, 215.9], // Exact US Letter Landscape (11 × 8.5 in) matching plavang final.pdf
      });
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i] as HTMLElement;
        // Guard rule 2.1: explicitly force block display
        el.style.display = "block";
        setPdfProgress({
          pct: Math.round(((i + 1) / nodes.length) * 100),
          label: `Rendering page ${i + 1} / ${nodes.length}`,
        });
        await new Promise((r) => setTimeout(r, 10));
        const canvas = await html2canvas(el, {
          scale: 1.5,
          useCORS: true,
          logging: false,
          backgroundColor: "#FFFFFF",
          width: 1056,
          height: 816,
        });
        const img = canvas.toDataURL("image/jpeg", 0.92);
        if (i > 0) pdf.addPage([279.4, 215.9], "landscape");
        pdf.addImage(img, "JPEG", 0, 0, 279.4, 215.9);
        canvas.width = 0;
        canvas.height = 0;
      }
      const blob = pdf.output("blob");
      const filename = `Bhaggona_Panchanga_${book.meta.samvatsaraEn}_${book.gregStartYear}_${book.gregEndYear}_${book.pagePlan.length}p.pdf`;
      triggerBlobDownload(blob, filename);
      setStatusMsg({ type: "ok", text: `Downloaded ${filename} (${(blob.size / 1024 / 1024).toFixed(2)} MB).` });
    } catch (err: any) {
      console.error("Direct PDF export failed:", err);
      setStatusMsg({ type: "err", text: `PDF export error: ${err?.message || String(err)}` });
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!book) return;
    const csv = buildBookCsv(book);
    const filename = `Bhaggona_Panchanga_${book.meta.samvatsaraEn}_${book.gregStartYear}_${book.gregEndYear}.csv`;
    triggerBlobDownload(new Blob([csv], { type: "text/csv;charset=utf-8" }), filename);
    setStatusMsg({ type: "ok", text: `Downloaded ${filename}` });
  };

  const handleDownloadJson = () => {
    if (!book) return;
    const filename = `Bhaggona_Panchanga_${book.meta.samvatsaraEn}_${book.gregStartYear}_${book.gregEndYear}.json`;
    triggerBlobDownload(
      new Blob([JSON.stringify(book, null, 2)], { type: "application/json;charset=utf-8" }),
      filename
    );
    setStatusMsg({ type: "ok", text: `Downloaded ${filename}` });
  };

  const handleDownloadHtml = () => {
    if (!book) return;
    const html = buildPrintableBookHtml(book);
    const filename = `Bhaggona_Panchanga_${book.meta.samvatsaraEn}_${book.gregStartYear}_${book.gregEndYear}.html`;
    triggerBlobDownload(new Blob([html], { type: "text/html;charset=utf-8" }), filename);
    setStatusMsg({ type: "ok", text: `Downloaded ${filename}` });
  };

  if (!strictSuperAdmin) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4 bg-slate-950 border border-rose-500/30 rounded-3xl my-6 text-slate-100">
        <div className="text-5xl">🔒</div>
        <h2 className="text-xl font-black text-rose-400">Super Admin Only — Bhaggona Panchanga Creation</h2>
        <p className="text-xs text-slate-400 max-w-md leading-relaxed">
          This page is strictly restricted to verified <strong>Super Administrator</strong> accounts. Current role: <strong className="text-amber-400">{role || "unauthorized"}</strong>.
        </p>
        <button
          type="button"
          onClick={() => setPage("home")}
          className="px-5 py-2.5 bg-amber-500 text-slate-950 font-black text-xs rounded-xl cursor-pointer"
        >
          Return to Home
        </button>
      </div>
    );
  }

  const currentPlanItem = book?.pagePlan[previewPageIdx] || book?.pagePlan[0];

  const renderPageContent = (item: BhaggonaBookPayload["pagePlan"][number], b: BhaggonaBookPayload) => {
    if (item.kind === "cover") {
      return (
        <div className="h-full flex flex-col items-center justify-center text-center border-4 border-double border-black p-8 bg-white text-black">
          <div className="text-sm font-bold mb-2">॥ ಶ್ರೀ ಕುಲದೇವತಾ ಪ್ರಸನ್ನ ॥</div>
          <div className="text-sm mb-4">ಶ್ರೀ ಶಾಲಿವಾಹನ ಗತಶಕ {b.meta.shakaYear} · {b.gregStartYear}–{b.gregEndYear}</div>
          <h1 className="text-4xl font-black leading-snug mb-4">ಶ್ರೀ {b.meta.samvatsaraKn} ಸಂವತ್ಸರಸ್ಯ<br />ಬಗ್ಗೋಣ ಪಂಚಾಂಗಂ</h1>
          <div className="text-sm font-bold flex flex-wrap gap-3 justify-center mb-4">
            <span>ಆವೃತ್ತಿ: {b.meta.editionNumber}ನೇ ವರ್ಷ</span>
            <span>•</span>
            <span>{b.isAdhikaDetected ? `ಅಧಿಕ ಮಾಸ ಸಹಿತ (${b.adhikaMasaDetectedKn})` : "೧೨ ಮಾಸಗಳ ಸಾಮಾನ್ಯ ವರ್ಷ"}</span>
            <span>•</span>
            <span>ಗೋಕರ್ಣ (14°32′N, 74°19′E)</span>
          </div>
          <div className="text-xs text-stone-700 leading-relaxed">
            {b.startIso} → {b.endIso} · {b.totalDays} ದಿನಗಳು · {b.pakshaSpreads.length} ಪಕ್ಷಗಳು · Source: {b.sourceMode}
          </div>
        </div>
      );
    }
    if (item.kind === "toc") {
      return (
        <div className="h-full text-black bg-white text-[10px]">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1 mb-2">ಅವತರಣಿಕೆ (ಪರಿವಿಡಿ) — {b.meta.samvatsaraKn} {b.gregStartYear}–{b.gregEndYear}</h2>
          <div className="grid grid-cols-2 gap-3">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-stone-100"><th className="border border-black px-1 py-0.5">#</th><th className="border border-black px-1 py-0.5 text-left">ವಿಷಯ</th><th className="border border-black px-1 py-0.5">ಪುಟ</th></tr>
              </thead>
              <tbody>
                {b.pagePlan.filter((x) => x.kind !== "paksha_right").slice(0, 20).map((x, idx) => (
                  <tr key={x.pageNo}><td className="border border-black px-1 text-center">{idx + 1}</td><td className="border border-black px-1">{x.titleKn}</td><td className="border border-black px-1 text-right font-bold">{x.pageNo}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="space-y-2">
              <div className="font-bold text-xs">ನಿತ್ಯ ರಾಹುಕಾಲ · ಗುಳಿಕಕಾಲ · ಯಮಗಂಡಕಾಲ</div>
              <table className="w-full border-collapse text-[9px]">
                <thead><tr className="bg-stone-100"><th className="border border-black p-0.5">ವಾರ</th><th className="border border-black p-0.5">ರಾಹು</th><th className="border border-black p-0.5">ಗುಳಿಕ</th><th className="border border-black p-0.5">ಯಮಗಂಡ</th></tr></thead>
                <tbody>
                  {[["ಭಾನು", "4:30–6:00", "3:00–4:30", "12:00–1:30"], ["ಸೋಮ", "7:30–9:00", "1:30–3:00", "10:30–12:00"], ["ಮಂಗಳ", "3:00–4:30", "12:00–1:30", "9:00–10:30"], ["ಬುಧ", "12:00–1:30", "10:30–12:00", "7:30–9:00"], ["ಗುರು", "1:30–3:00", "9:00–10:30", "6:00–7:30"], ["ಶುಕ್ರ", "10:30–12:00", "7:30–9:00", "3:00–4:30"], ["ಶನಿ", "9:00–10:30", "6:00–7:30", "1:30–3:00"]].map((r) => (
                    <tr key={r[0]}>{r.map((c, ci) => <td key={ci} className="border border-black p-0.5 text-center">{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
              <div className="border border-black p-2 bg-stone-50 text-[9px] space-y-0.5">
                <div className="font-bold">Data Quality Notes:</div>
                {b.dataQualityNotes.map((n, i) => <div key={i}>• {n}</div>)}
                <div>• Shraddha BUG-03 edge-case fixes applied: <strong>{b.shraddhaFixesCount}</strong></div>
                <div>• Raw Excel error cells sanitized: <strong>{b.rawErrorCellsCount}</strong></div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    if (item.kind === "placeholders") {
      return (
        <div className="h-full text-black bg-white space-y-3">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1">ಪ್ರತ್ಯೇಕ ಇನ್‌ಪುಟ್ ನಿರೀಕ್ಷೆಯಲ್ಲಿರುವ ವಿಭಾಗಗಳು (Ads / Shrimukha / Temple Lists)</h2>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="border-2 border-dashed border-stone-500 p-4 rounded"><strong>ಶ್ರೀಮುಖ (ಕಂಚಿ & ಸ್ವರ್ಣವಲ್ಲೀ)</strong><p className="mt-1 text-stone-600">Current Samvatsara blessing letter text/scan needed.</p></div>
            <div className="border-2 border-dashed border-stone-500 p-4 rounded"><strong>ಪ್ರಸ್ತಾವನೆ (p.9)</strong><p className="mt-1 text-stone-600">Annual editorial intro note.</p></div>
            <div className="border-2 border-dashed border-stone-500 p-4 rounded"><strong>ದೇವಸ್ಥಾನ ಉತ್ಸವ ಪಟ್ಟಿಗಳು</strong><p className="mt-1 text-stone-600">Bangaramakki, Swarnavalli, Idagunji, Gokarna Mahabaleshwara, Chitrapura Math, Malemavina Math.</p></div>
            <div className="border-2 border-dashed border-stone-500 p-4 rounded"><strong>ಜಾಹೀರಾತುಗಳು (Ads)</strong><p className="mt-1 text-stone-600">Sponsor images/copy for pages 2–3, 5, 7, 14–16, 25, 34–37.</p></div>
          </div>
        </div>
      );
    }
    if (item.kind === "navadhipati") {
      return (
        <div className="h-full text-black bg-white text-[10px]">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1 mb-2">॥ ಶ್ರೀ {b.meta.samvatsaraKn} ಸಂವತ್ಸರ ಫಲಂ & ನವಾಧಿಪತಿಗಳು ॥</h2>
          <div className="border border-black bg-stone-50 p-2 mb-2 text-[10px]">
            ಗತಶಕಾಬ್ದಾ: <strong>{b.meta.shakaYear}</strong> · ಸದ್ಯಶಕಾಬ್ದಾ: <strong>{b.meta.eshyaShakabda}</strong> · ಗತಕಲ್ಯಬ್ದಾ: <strong>{b.meta.gataKalyabda}</strong> · ಸದ್ಯಕಲ್ಯಬ್ದಾ: <strong>{b.meta.eshyaKalyabda}</strong> · ಕಲ್ಪಾದ್ಯಹರ್ಗಣಃ: <strong>{b.meta.kalyadyahargana}</strong> · ಯುಗಾದಿ ವಾರ (ರಾಜ): <strong>{b.ugadiWeekdayLordKn}</strong>
          </div>
          <table className="w-full border-collapse text-[9.5px]">
            <thead><tr className="bg-stone-100"><th className="border border-black p-1">ಅಧಿಪತಿ</th><th className="border border-black p-1">ಗ್ರಹ</th><th className="border border-black p-1 text-left">ಫಲ</th></tr></thead>
            <tbody>
              {Object.values(b.navanayakagalu).map((n) => (
                <tr key={n.titleEn}><td className="border border-black p-1 font-bold text-center">{n.titleKn}</td><td className="border border-black p-1 text-center">{n.lordKn}</td><td className="border border-black p-1">{n.phalaKn}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (item.kind === "astro") {
      const periods = [...b.astodayaGuru, ...b.astodayaShukra];
      return (
        <div className="h-full text-black bg-white text-[10px] space-y-3">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1">ಮೇಷ ಸಂಕ್ರಮಣ, ಆರ್ದ್ರಾ ಪ್ರವೇಶ & ಗುರು-ಶುಕ್ರ ಅಸ್ತೋದಯ ({b.gregStartYear}–{b.gregEndYear})</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="border border-black p-2 bg-stone-50">
              <div className="font-bold mb-1">ಮೇಷ ಸಂಕ್ರಮಣ</div>
              {b.meshaSankramana ? <><div>ದಿನಾಂಕ: <strong>{b.meshaSankramana.isoDate}</strong> ({b.meshaSankramana.weekdayKn}ವಾರ)</div><div>ಸಮಯ: <strong>{b.meshaSankramana.timeIst}</strong></div><div>{b.meshaSankramana.tithiText} · {b.meshaSankramana.nakshatraText}</div></> : "—"}
            </div>
            <div className="border border-black p-2 bg-stone-50">
              <div className="font-bold mb-1">ಆರ್ದ್ರಾ ಪ್ರವೇಶ</div>
              {b.ardraPravesha ? <><div>ದಿನಾಂಕ: <strong>{b.ardraPravesha.isoDate}</strong> ({b.ardraPravesha.weekdayKn}ವಾರ)</div><div>ಸಮಯ: <strong>{b.ardraPravesha.timeIst}</strong></div><div>{b.ardraPravesha.tithiText} · {b.ardraPravesha.nakshatraText}</div></> : "—"}
            </div>
          </div>
          <div>
            <div className="font-bold mb-1">ಗುರು-ಶುಕ್ರ ಮೌಢ್ಯ (AstodayaGrahanaEngine)</div>
            <table className="w-full border-collapse">
              <thead><tr className="bg-stone-100"><th className="border border-black p-1">ಗ್ರಹ</th><th className="border border-black p-1">ದಿಕ್ಕು</th><th className="border border-black p-1">ಅಸ್ತ ದಿನಾಂಕ</th><th className="border border-black p-1">ಉದಯ ದಿನಾಂಕ</th><th className="border border-black p-1">ದಿನಗಳು</th></tr></thead>
              <tbody>
                {periods.length === 0 ? <tr><td colSpan={5} className="border border-black p-2 text-center">ಯಾವುದೇ ಮೌಢ್ಯ ಅವಧಿ ಇಲ್ಲ</td></tr> : periods.map((a, idx) => (
                  <tr key={idx}><td className="border border-black p-1 text-center font-bold">{a.planet === "Jupiter" ? "ಗುರು" : "ಶುಕ್ರ"}</td><td className="border border-black p-1 text-center">{a.direction.kn || a.direction.en}</td><td className="border border-black p-1 text-center">{a.astaDateStr}</td><td className="border border-black p-1 text-center">{a.udayaDateStr}</td><td className="border border-black p-1 text-center">{a.durationDays}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }
    if (item.kind === "eclipses") {
      return (
        <div className="h-full text-black bg-white text-[9.5px] space-y-2">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1">ಸೂರ್ಯ & ಚಂದ್ರ ಗ್ರಹಣಗಳು ({b.gregStartYear}–{b.gregEndYear})</h2>
          <div className="font-bold">ಗೋಕರ್ಣ / ಕರ್ನಾಟಕ ದೃಶ್ಯ (AstodayaGrahanaEngine)</div>
          <table className="w-full border-collapse">
            <thead><tr className="bg-stone-100"><th className="border border-black p-1">ವಿಧ</th><th className="border border-black p-1">ದಿನಾಂಕ</th><th className="border border-black p-1">ಮಧ್ಯ (IST)</th><th className="border border-black p-1">ಗೋಚರತೆ</th><th className="border border-black p-1">ರಾಶಿ / ನಕ್ಷತ್ರ</th></tr></thead>
            <tbody>
              {b.eclipsesDrik.length === 0 ? <tr><td colSpan={5} className="border border-black p-2 text-center">ಯಾವುದೇ ಗ್ರಹಣ ಇಲ್ಲ</td></tr> : b.eclipsesDrik.map((e) => (
                <tr key={e.id}><td className="border border-black p-1 font-bold">{e.type === "surya" ? "ಸೂರ್ಯ" : "ಚಂದ್ರ"} ({e.subTypeLabel.kn || e.subType})</td><td className="border border-black p-1 text-center">{e.peakDateStr}</td><td className="border border-black p-1 text-center">{e.peakTimeIst}</td><td className="border border-black p-1 text-center">{e.visibility.statusBadge.kn || e.visibility.visibilityState}</td><td className="border border-black p-1 text-center">{e.rashi.kn} / {e.nakshatra.kn}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="font-bold pt-2">Swiss Ephemeris Archive (gokarna_eclipses · {b.eclipsesArchive.length} matched)</div>
          <table className="w-full border-collapse text-[8.5px]">
            <thead><tr className="bg-stone-100"><th className="border border-black p-0.5">ವಿಧ</th><th className="border border-black p-0.5">ದಿನಾಂಕ</th><th className="border border-black p-0.5">UT Max</th><th className="border border-black p-0.5">Saros</th></tr></thead>
            <tbody>
              {b.eclipsesArchive.slice(0, 10).map((r, i) => (
                <tr key={i}><td className="border border-black p-0.5">{r.type}</td><td className="border border-black p-0.5 text-center">{r.date}</td><td className="border border-black p-0.5 text-center">{r.timeUT}</td><td className="border border-black p-0.5 text-center">{r.saros}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (item.kind === "festivals") {
      return (
        <div className="h-full text-black bg-white text-[9px]">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1 mb-2">ವಾರ್ಷಿಕ ಹಬ್ಬ-ಹರಿದಿನಗಳು ({b.annualFestivals.length}) · ಹುಣ್ಣಿಮೆ ({b.hunnimeList.length}) · ಅಮಾವಾಸ್ಯೆ ({b.amavasyeList.length}) · ಸಂಕಷ್ಟಿ ({b.sankashtiList.length})</h2>
          <table className="w-full border-collapse text-[8.5px]">
            <thead><tr className="bg-stone-100"><th className="border border-black p-0.5">ದಿನಾಂಕ</th><th className="border border-black p-0.5 text-left">ಹಬ್ಬ / ವ್ರತ</th><th className="border border-black p-0.5">ಮಾಸ</th><th className="border border-black p-0.5">ಪಕ್ಷ</th><th className="border border-black p-0.5">ತಿಥಿ</th><th className="border border-black p-0.5">ವಾರ</th></tr></thead>
            <tbody>
              {b.annualFestivals.map((f, i) => (
                <tr key={i}><td className="border border-black p-0.5 text-center">{f.isoDate}</td><td className="border border-black p-0.5 font-semibold">{f.titleKn}</td><td className="border border-black p-0.5 text-center">{f.masaKn}</td><td className="border border-black p-0.5 text-center">{f.pakshaKn}</td><td className="border border-black p-0.5 text-center">{f.tithiDisplay}</td><td className="border border-black p-0.5 text-center">{f.weekdayKn}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (item.kind === "varsha_1" || item.kind === "varsha_2") {
      const slice = item.kind === "varsha_1" ? b.varshaBhavishya.rashis.slice(0, 6) : b.varshaBhavishya.rashis.slice(6, 12);
      return (
        <div className="h-full text-black bg-white">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1 mb-2">ದ್ವಾದಶ ರಾಶಿ ವರ್ಷಭವಿಷ್ಯ ({item.kind === "varsha_1" ? "ಮೇಷ – ಕನ್ಯಾ" : "ತುಲಾ – ಮೀನ"})</h2>
          <div className="grid grid-cols-2 gap-2 text-[8.5px]">
            {slice.map((r) => (
              <div key={r.rashiIndex} className="border border-black p-2 bg-stone-50">
                <div className="font-bold border-b border-stone-300 pb-0.5 mb-1">{r.rashiKn} ({r.rashiEn}) · ಆದಾಯ:{r.aaya} ವ್ಯಯ:{r.vyaya} ರಾಜಪೂಜ್ಯ:{r.rajapujya} ಅವಮಾನ:{r.avamana}</div>
                <p className="leading-snug">{r.bookParagraph1Kn}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }
    if (item.kind === "muhurtha_placeholder") {
      return (
        <div className="h-full flex items-center justify-center bg-white text-black">
          <div className="border-2 border-dashed border-stone-600 p-8 text-center max-w-lg rounded">
            <h2 className="text-base font-black mb-2">ಮುಹೂರ್ತ ವಿಭಾಗ (ಪ್ರತ್ಯೇಕ ಇನ್‌ಪುಟ್ ನಿರೀಕ್ಷೆಯಲ್ಲಿದೆ)</h2>
            <p className="text-xs text-stone-700 leading-relaxed">
              Chula, Akshararambha, Bodhayana / Rigvedi / Yajurvedi Upanayana, Vivaha, Navagara, and Devaprathishta Muhurthas will populate here once you provide the Muhurtha input/rules.
            </p>
          </div>
        </div>
      );
    }
    if (item.kind === "paksha_left" && item.spreadIndex !== undefined) {
      const sp = b.pakshaSpreads[item.spreadIndex];
      const chakraSvg = buildSouthIndianChakraSvg(sp.grahaChakraHouses, [sp.masaKn, sp.pakshaKn, "ಅಯನಾಂಶ", sp.lastDayAyanamsaDms]);
      return (
        <div className="h-full text-black bg-white">
          <div className="bg-black text-white text-[10px] font-black text-center py-0.5 mb-1">
            ಶ್ರೀ ಶಾ ಗತಶಕ {b.meta.shakaYear} {b.meta.samvatsaraKn} ಸಂವತ್ಸರಸ್ಯ {sp.masaKn} {sp.pakshaKn} ({sp.rituKn} ಋತು · {sp.gregorianMonthSpanKn} · {sp.ayanaKn})
          </div>
          <table className="w-full border-collapse text-[7.2px]">
            <thead>
              <tr className="bg-stone-100">
                {["ದಿನ", "ವಾ", "ತಿ", "ಘಂ.ವಿ", "ಗಂ.ನಿ", "ರ.ನ", "ಚ.ನ", "ಘಂ.ವಿ", "ಗಂ.ನಿ", "ಯೋಗ", "ಕರಣ", "ವಿಷ", "ಅಮೃತ", "ದಿ.ಪ್ರ", "ಸೂ.ಉ", "ಸೂ.ಅ", "ತಾ", "ಶ್ರಾದ್ಧ / ವಿಶೇಷ"].map((h) => (
                  <th key={h} className="border border-black px-0.5 py-0.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sp.rows.map((r) => (
                <tr key={r.isoDate}>
                  <td className="border border-black px-0.5 text-center">{r.solarDay}</td>
                  <td className="border border-black px-0.5 text-center">{r.weekdayShortKn}</td>
                  <td className="border border-black px-0.5 text-center font-bold">{r.tithiDisplay}</td>
                  <td className="border border-black px-0.5 text-center">{r.tithiGhati}</td>
                  <td className="border border-black px-0.5 text-center">{r.tithiHour}</td>
                  <td className="border border-black px-0.5 text-center">{r.raviNakshatraKn}-{r.raviPada}</td>
                  <td className="border border-black px-0.5 text-center">{r.chandraNakshatraShortKn}</td>
                  <td className="border border-black px-0.5 text-center">{r.chandraGhati}</td>
                  <td className="border border-black px-0.5 text-center">{r.chandraHour}</td>
                  <td className="border border-black px-0.5 text-center">{r.yogaShortKn} {r.yogaGhati}</td>
                  <td className="border border-black px-0.5 text-center">{r.karanaShortKn} {r.karanaGhati}</td>
                  <td className="border border-black px-0.5 text-center">{r.vishaGhati}</td>
                  <td className="border border-black px-0.5 text-center">{r.amritaGhati}</td>
                  <td className="border border-black px-0.5 text-center">{r.divaGhati}</td>
                  <td className="border border-black px-0.5 text-center">{r.sunrise}</td>
                  <td className="border border-black px-0.5 text-center">{r.sunset}</td>
                  <td className="border border-black px-0.5 text-center font-bold">{r.dayOfMonth}</td>
                  <td className="border border-black px-1 text-[6.6px]">{r.shraddha}{r.festivalNote ? ` · ${r.festivalNote}` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-start justify-between gap-3 mt-2">
            <div className="flex-1">
              <div className="text-[8px] font-bold mb-0.5">ಕೊನೆಯ ದಿನದ ಸೂರ್ಯೋದಯ ಸ್ಪುಟಗ್ರಹಾಃ ({sp.endIso})</div>
              <table className="w-full border-collapse text-[6.8px]">
                <thead><tr className="bg-stone-100"><th className="border border-black px-1">ಗ್ರಹ</th><th className="border border-black px-1">ರಾಶಿ</th><th className="border border-black px-1">ಅಂಶ</th><th className="border border-black px-1">ನಕ್ಷತ್ರ</th></tr></thead>
                <tbody>
                  {sp.lastDaySphuta.map((s) => (
                    <tr key={s.planetKn}><td className="border border-black px-1 font-bold text-center">{s.planetKn}</td><td className="border border-black px-1 text-center">{s.rashiKn}</td><td className="border border-black px-1 text-center">{s.deg}°{String(s.min).padStart(2, "0")}′</td><td className="border border-black px-1 text-center">{s.nakshatraKn}-{s.pada}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div dangerouslySetInnerHTML={{ __html: chakraSvg }} />
          </div>
        </div>
      );
    }
    if (item.kind === "paksha_right" && item.spreadIndex !== undefined) {
      const sp = b.pakshaSpreads[item.spreadIndex];
      const cell = (g: GrahaCellInfo) => `${g.nakshatraKn}-${g.pada}${g.isRetro ? "*" : ""} ${g.rashiKn} (${g.entryTime})`;
      return (
        <div className="h-full text-black bg-white space-y-1.5">
          <div className="bg-black text-white text-[10px] font-black text-center py-0.5">
            {sp.masaKn} {sp.pakshaKn} — ನಿತ್ಯ ಗ್ರಹಸ್ಪಷ್ಟ, ದ್ವಾದಶ ಲಗ್ನ ಸಮಾಪ್ತಿ & ಚಂದ್ರ ಚರಣ
          </div>
          <table className="w-full border-collapse text-[6.8px]">
            <thead><tr className="bg-stone-100"><th className="border border-black p-0.5">ತಾ</th><th className="border border-black p-0.5">ರವಿ</th><th className="border border-black p-0.5">ಕುಜ</th><th className="border border-black p-0.5">ಬುಧ</th><th className="border border-black p-0.5">ಗುರು</th><th className="border border-black p-0.5">ಶುಕ್ರ</th><th className="border border-black p-0.5">ಶನಿ</th><th className="border border-black p-0.5">ರಾಹು</th></tr></thead>
            <tbody>
              {sp.rows.map((r) => (
                <tr key={r.isoDate}>
                  <td className="border border-black px-0.5 text-center font-bold">{r.dayOfMonth}</td>
                  <td className="border border-black px-0.5 text-center">{cell(r.grahas.sun)}</td>
                  <td className="border border-black px-0.5 text-center">{cell(r.grahas.mars)}</td>
                  <td className="border border-black px-0.5 text-center">{cell(r.grahas.mercury)}</td>
                  <td className="border border-black px-0.5 text-center">{cell(r.grahas.jupiter)}</td>
                  <td className="border border-black px-0.5 text-center">{cell(r.grahas.venus)}</td>
                  <td className="border border-black px-0.5 text-center">{cell(r.grahas.saturn)}</td>
                  <td className="border border-black px-0.5 text-center">{cell(r.grahas.rahu)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-[7.5px] font-bold">ದಿವಾ & ರಾತ್ರಿ ಲಗ್ನಗಳ ಸಮಾಪ್ತಿ ಕಾಲ (ಗೋಕರ್ಣ ೧೪°೩೨′)</div>
          <table className="w-full border-collapse text-[6px]">
            <tbody>
              {sp.rows.map((r) => (
                <tr key={r.isoDate}>
                  <td className="border border-black px-0.5 font-bold text-center">{r.dayOfMonth}</td>
                  {r.lagnaEndings.map((l, i) => <td key={i} className="border border-black px-0.5 text-center">{l.labelKn} {l.time}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-[7.5px] font-bold">ಚಂದ್ರ ನಕ್ಷತ್ರ ಚರಣ ಸಮಾಪ್ತಿ (ಗಂಟೆ:ನಿಮಿಷ)</div>
          <table className="w-full border-collapse text-[6px]">
            <tbody>
              {sp.rows.slice(0, 16).map((r) => (
                <tr key={r.isoDate}>
                  <td className="border border-black px-0.5 font-bold text-center">{r.dayOfMonth}</td>
                  {[0, 1, 2, 3].map((k) => {
                    const m = r.moonPadas[k];
                    return (
                      <td key={k} className="border border-black px-0.5 text-center">
                        {m ? `${m.nakshatraShortKn}-${m.pada} (${m.endTime})` : ""}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (item.kind === "lagna_table") {
      return (
        <div className="h-full text-black bg-white text-[10px]">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1 mb-2">ಗೋಕರ್ಣ ಅಕ್ಷಾಂಶ ೧೪°೩೨′ ಲಗ್ನಸ್ಪುಟ ರಾಶಿಮಾನ ಸಾರಣಿ (60.0 Ghatis)</h2>
          <table className="w-full border-collapse">
            <thead><tr className="bg-stone-100"><th className="border border-black p-1">#</th><th className="border border-black p-1">ರಾಶಿ</th><th className="border border-black p-1">ಘಟಿ</th><th className="border border-black p-1">ವಿಘಟಿ</th><th className="border border-black p-1">ನಿಮಿಷಗಳು</th></tr></thead>
            <tbody>
              {b.gokarnaRashiMana.map((r, i) => (
                <tr key={r.rashiKn}><td className="border border-black p-1 text-center">{i + 1}</td><td className="border border-black p-1 font-bold text-center">{r.rashiKn}</td><td className="border border-black p-1 text-center">{r.ghati}</td><td className="border border-black p-1 text-center">{r.vighati}</td><td className="border border-black p-1 text-center">{r.totalMinutes}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (item.kind === "static_kuta") {
      return (
        <div className="h-full text-black bg-white text-[10px] space-y-2">
          <h2 className="text-sm font-black text-center border-b-2 border-black pb-1">ವಿಂಶೋತ್ತರೀ ದಶಾ & ಜಾತಕ ಕೂಟ ಸಾರಾವಳಿ</h2>
          <table className="w-full border-collapse">
            <thead><tr className="bg-stone-100">{["ಕೇತು", "ಶುಕ್ರ", "ರವಿ", "ಚಂದ್ರ", "ಕುಜ", "ರಾಹು", "ಗುರು", "ಶನಿ", "ಬುಧ"].map((p) => <th key={p} className="border border-black p-1">{p}</th>)}</tr></thead>
            <tbody><tr>{[7, 20, 6, 10, 7, 18, 16, 19, 17].map((v, i) => <td key={i} className="border border-black p-1 text-center font-bold">{v} yrs</td>)}</tr></tbody>
          </table>
          <div className="border border-black p-2 bg-stone-50">ಅಷ್ಟಕೂಟ (36 ಗುಣ): ವರ್ಣ (1), ವಶ್ಯ (2), ತಾರಾ (3), ಯೋನಿ (4), ಗ್ರಹಮೈತ್ರಿ (5), ಗಣ (6), ಭಕೂಟ (7), ನಾಡಿ (8).</div>
        </div>
      );
    }
    return (
      <div className="h-full text-black bg-white text-[8.5px]">
        <h2 className="text-sm font-black text-center border-b-2 border-black pb-1 mb-2">ಆಶೌಚ ನಿರ್ಣಯ (ಜನನ-ಮರಣ ಸೂತಕ ನಿಯಮಗಳು)</h2>
        <table className="w-full border-collapse">
          <thead><tr className="bg-stone-100"><th className="border border-black p-0.5">#</th><th className="border border-black p-0.5">ವರ್ಗ</th><th className="border border-black p-0.5 text-left">ನಿಯಮ</th></tr></thead>
          <tbody>
            {b.ashouchaRules.slice(0, 12).map((a) => (
              <tr key={a.ruleNumber}><td className="border border-black p-0.5 text-center">{a.ruleNumber}</td><td className="border border-black p-0.5 font-bold text-center">{a.categoryKn}</td><td className="border border-black p-0.5">{a.textKn}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="bg-[#FFFDF7] border-2 border-amber-500 rounded-3xl p-4 sm:p-6 shadow-xl space-y-5 font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 text-amber-50 rounded-2xl p-5 border-2 border-amber-400/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-[10px] font-black uppercase tracking-wider text-amber-200 mb-2">
            <span>👑 Super Admin Exclusive</span>
            <span>·</span>
            <span>US Letter Landscape 11×8.5&quot;</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight">Bhaggona Panchanga Creation</h1>
          <p className="text-xs text-amber-200/90 mt-1">
            Generate &amp; download any Samvatsara&apos;s Gokarna Panchanga book from the live Firestore <code>gokarna_*</code> archive (1976–2201) or pure Drik-Math (unlimited years). Muhurtha &amp; ads remain modular slots for your separate inputs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAuditModal(true)}
          className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400 text-xs font-black text-amber-100 whitespace-nowrap cursor-pointer"
        >
          🩺 Formula Audit ({auditFindings.length || 14} notes)
        </button>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 1. Samvatsara Picker */}
        <div className="bg-white border border-amber-300 rounded-2xl p-4 space-y-3 shadow-sm">
          <div className="text-xs font-black uppercase text-amber-900 tracking-wide">1. Select Samvatsara Year</div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_YEARS.map((q) => (
              <button
                key={q.key}
                type="button"
                onClick={() => {
                  setSelectedYearKey(q.key);
                  setCustomGregYear(q.key.split("_")[0]);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border transition cursor-pointer ${
                  activeYearKey === q.key
                    ? "bg-amber-600 text-white border-amber-700"
                    : "bg-amber-50 text-amber-950 border-amber-200 hover:bg-amber-100"
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>

          {sourceMode !== "live_drik" ? (
            <select
              value={selectedYearKey}
              onChange={(e) => setSelectedYearKey(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-amber-50/40 text-xs font-bold text-stone-900"
            >
              {yearOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}{o.flags.length ? " ⚠" : ""}
                </option>
              ))}
            </select>
          ) : (
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-700">Gregorian Start Year (1500–2600)</label>
              <input
                type="number"
                min={1500}
                max={2600}
                value={customGregYear}
                onChange={(e) => setCustomGregYear(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-amber-300 text-xs font-bold text-stone-900"
              />
            </div>
          )}

          {/* 2. Source Engine Mode */}
          <div className="pt-2 border-t border-amber-100 space-y-1.5">
            <div className="text-xs font-black uppercase text-amber-900 tracking-wide">2. Calculation Engine Mode</div>
            {[
              { id: "firestore_fixed" as const, title: "Gokarna Firestore DB + Bug-Fixed (1976–2201)", desc: "Authentic Hire archive with BUG-03 Shraddha & error sanitization + Drik Saturn/Rahu/Eclipses." },
              { id: "live_drik" as const, title: "Pure Live Drik-Math (Any Year)", desc: "Uses astronomy-engine + Lahiri Ayanamsa. Zero 1976/2130/2201 table limits." },
              { id: "firestore_raw" as const, title: "Raw Verbatim Firestore Dump", desc: "Preserves original Excel '-00:00/#VALUE!' markers for audit comparison." },
            ].map((m) => (
              <label
                key={m.id}
                className={`flex items-start gap-2 p-2 rounded-xl border cursor-pointer text-[11px] ${
                  sourceMode === m.id ? "bg-emerald-50 border-emerald-500 text-emerald-950" : "bg-white border-stone-200 text-stone-700"
                }`}
              >
                <input
                  type="radio"
                  name="sourceMode"
                  checked={sourceMode === m.id}
                  onChange={() => setSourceMode(m.id)}
                  className="mt-0.5"
                />
                <span>
                  <strong className="block">{m.title}</strong>
                  <span className="text-[10px] text-stone-600">{m.desc}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* 3. Section Selector */}
        <div className="bg-white border border-amber-300 rounded-2xl p-4 space-y-2 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs font-black uppercase text-amber-900 tracking-wide">3. Select Sections to Include</div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setSections(DEFAULT_SECTION_SELECTION)}
                className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-[10px] font-bold text-stone-800 cursor-pointer"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() =>
                  setSections({
                    cover: true,
                    tocAndRahuKaal: true,
                    samvatsaraNavadhipati: false,
                    ardraSankramanaAstodayaEclipses: false,
                    hunnimeAmavasyeSankashti: false,
                    varshaBhavishya: false,
                    pakshaSpreads: true,
                    gokarnaLagnaTable: true,
                    staticReferences: false,
                    muhurthaPlaceholder: false,
                    adsTempleShrimukhaPlaceholders: false,
                  })
                }
                className="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-[10px] font-bold text-amber-950 cursor-pointer"
              >
                Core Pakshas Only
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {SECTION_LABELS.map((s) => (
              <label
                key={s.key}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] cursor-pointer ${
                  sections[s.key] ? "bg-amber-50 border-amber-400 text-stone-900 font-semibold" : "bg-stone-50 border-stone-200 text-stone-500"
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={sections[s.key]}
                    onChange={(e) => setSections((prev) => ({ ...prev, [s.key]: e.target.checked }))}
                  />
                  <span>{s.label}</span>
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white border border-stone-200 text-[9px] font-bold text-stone-600 whitespace-nowrap">
                  {s.tag}
                </span>
              </label>
            ))}
          </div>

          {/* Primary Action & Download Bar */}
          <div className="pt-3 border-t border-amber-200 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBuilding}
              onClick={() => handleGenerate()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-black text-xs shadow-md disabled:opacity-50 cursor-pointer"
            >
              {isBuilding ? `⏳ Building (${buildProgress.pct}%)...` : `⚡ Generate ${activeYearKey.replace("_", "–")}`}
            </button>

            <button
              type="button"
              disabled={!book || isExportingPdf}
              onClick={handleOpenVectorPrintPdf}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md disabled:opacity-40 cursor-pointer"
            >
              🖨️ Vector Print PDF (11×8.5&quot;)
            </button>

            <button
              type="button"
              disabled={!book || isExportingPdf}
              onClick={handleDownloadDirectPdf}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs shadow-md disabled:opacity-40 cursor-pointer"
            >
              {isExportingPdf ? `⏳ PDF ${pdfProgress.pct}%` : "📥 Download .pdf File"}
            </button>

            <button
              type="button"
              disabled={!book}
              onClick={handleDownloadCsv}
              className="px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs disabled:opacity-40 cursor-pointer"
            >
              📊 CSV
            </button>

            <button
              type="button"
              disabled={!book}
              onClick={handleDownloadJson}
              className="px-3.5 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs disabled:opacity-40 cursor-pointer"
            >
              🧬 JSON
            </button>

            <button
              type="button"
              disabled={!book}
              onClick={handleDownloadHtml}
              className="px-3.5 py-2.5 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-900 font-bold text-xs disabled:opacity-40 cursor-pointer"
            >
              📄 HTML
            </button>
          </div>

          {isBuilding && (
            <div className="w-full bg-amber-100 rounded-full h-2 overflow-hidden">
              <div className="bg-amber-600 h-2 transition-all" style={{ width: `${buildProgress.pct}%` }} />
            </div>
          )}
          {isExportingPdf && (
            <div className="text-[11px] font-bold text-indigo-800">{pdfProgress.label} ({pdfProgress.pct}%)</div>
          )}
          {statusMsg && (
            <div
              className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                statusMsg.type === "ok"
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                  : "bg-rose-50 border-rose-300 text-rose-900"
              }`}
            >
              {statusMsg.text}
            </div>
          )}
        </div>
      </div>

      {/* Live Preview Panel */}
      {book && currentPlanItem && (
        <div className="bg-white border-2 border-stone-300 rounded-2xl p-4 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-black text-stone-900">
              Live Preview: ಶ್ರೀ {book.meta.samvatsaraKn} ({book.gregStartYear}–{book.gregEndYear}) · {book.pagePlan.length} pages · {book.totalDays} days
              {book.isAdhikaDetected && <span className="ml-2 px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-300 text-[10px]">{book.adhikaMasaDetectedKn}</span>}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={previewPageIdx <= 0}
                onClick={() => setPreviewPageIdx((p) => Math.max(0, p - 1))}
                className="px-3 py-1 rounded-lg bg-stone-200 hover:bg-stone-300 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                ← Prev
              </button>
              <select
                value={previewPageIdx}
                onChange={(e) => setPreviewPageIdx(Number(e.target.value))}
                className="px-2 py-1 rounded-lg border border-stone-300 text-xs font-bold max-w-[260px]"
              >
                {book.pagePlan.map((pi, idx) => (
                  <option key={pi.pageNo} value={idx}>
                    p.{pi.pageNo}: {pi.titleKn}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={previewPageIdx >= book.pagePlan.length - 1}
                onClick={() => setPreviewPageIdx((p) => Math.min(book.pagePlan.length - 1, p + 1))}
                className="px-3 py-1 rounded-lg bg-stone-200 hover:bg-stone-300 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Exact 11:8.5 aspect preview frame */}
          <div className="overflow-x-auto pb-2">
            <div
              className="mx-auto bg-white border-2 border-black shadow-lg p-3"
              style={{ width: 980, minHeight: 757 }}
            >
              <div className="flex justify-between text-[10px] font-bold border-b border-black pb-0.5 mb-2 text-black">
                <span>{currentPlanItem.pageNo}</span>
                <span>{currentPlanItem.titleKn}</span>
              </div>
              {renderPageContent(currentPlanItem, book)}
            </div>
          </div>
        </div>
      )}

      {/* Hidden off-screen vertical container strictly following baggona-pdf-layout-guard */}
      {book && (
        <div
          ref={hiddenPrintRef}
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 1056,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0,
          }}
        >
          {book.pagePlan.map((pi) => (
            <div
              key={pi.pageNo}
              className="pdf-page"
              style={{
                display: "block",
                width: 1056,
                height: 816,
                padding: 20,
                backgroundColor: "#FFFFFF",
                boxSizing: "border-box",
              }}
            >
              <div className="border-2 border-black p-2.5 h-full box-border bg-white">
                <div className="flex justify-between text-[10px] font-bold border-b border-black pb-0.5 mb-1.5 text-black">
                  <span>{pi.pageNo}</span>
                  <span>{pi.titleKn}</span>
                </div>
                {renderPageContent(pi, book)}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Formula Audit Modal */}
      {showAuditModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setShowAuditModal(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-5 space-y-3 border-2 border-amber-500" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-stone-900">Gokarna Archive Formula Audit ({auditFindings.length} findings)</h3>
              <button type="button" onClick={() => setShowAuditModal(false)} className="px-3 py-1 rounded-lg bg-stone-200 text-xs font-bold cursor-pointer">Close</button>
            </div>
            <div className="space-y-2">
              {auditFindings.map((f) => (
                <div key={f.id} className="border border-stone-300 rounded-xl p-2.5 text-xs">
                  <div className="flex items-center gap-2 font-black">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase ${f.severity === "critical" ? "bg-rose-100 text-rose-800" : f.severity === "high" ? "bg-amber-100 text-amber-800" : "bg-stone-100 text-stone-700"}`}>{f.severity}</span>
                    <span>{f.id}: {f.title}</span>
                  </div>
                  <div className="text-[10.5px] text-stone-600 mt-0.5"><code>{f.file}</code> · {f.location}</div>
                  <p className="text-[11px] text-stone-800 mt-1">{f.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BhaggonaPanchangaCreationPage;
