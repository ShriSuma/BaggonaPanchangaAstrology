import React, { useEffect, useRef, useState } from "react";
import {
  searchOfflinePlaces,
  searchPlacesHybrid,
  type CitySearchResult
} from "../../services/locationApi";

export type CityAutocompleteProps = {
  value: string;
  onChange: (value: string) => void;
  onSelect: (place: CitySearchResult) => void;
  selectedLabel?: string;
  isKn?: boolean;
  placeholder?: string;
  inputId?: string;
};

const SOURCE_BADGE: Record<CitySearchResult["source"], { label: string; cls: string }> = {
  india: { label: "IN", cls: "bg-amber-100 text-amber-900 border-amber-300/70" },
  germany: { label: "DE", cls: "bg-sky-100 text-sky-900 border-sky-300/70" },
  global: { label: "GL", cls: "bg-indigo-100 text-indigo-900 border-indigo-300/70" },
  online: { label: "Live", cls: "bg-emerald-100 text-emerald-900 border-emerald-300/70" }
};

export const CityAutocomplete: React.FC<CityAutocompleteProps> = ({
  value,
  onChange,
  onSelect,
  selectedLabel,
  isKn = false,
  placeholder,
  inputId = "kundli-city-autocomplete"
}) => {
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoadingOnline, setIsLoadingOnline] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const skipNextSearchRef = useRef(false);

  // Instant offline suggestions + debounced live Nominatim enrichment once user types 3+ characters
  useEffect(() => {
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }

    const q = value.trim();
    if (q.length < 3) {
      setResults([]);
      setIsOpen(false);
      setIsLoadingOnline(false);
      abortRef.current?.abort();
      return;
    }

    const instant = searchOfflinePlaces(q, 12);
    setResults(instant);
    setHighlightIdx(0);
    setIsOpen(true);

    const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
    const isJsdom = typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);
    if (isOffline || isJsdom || instant.length >= 8) {
      setIsLoadingOnline(false);
      return;
    }

    setIsLoadingOnline(true);
    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    const timer = window.setTimeout(() => {
      void searchPlacesHybrid(q, 12, controller.signal)
        .then((merged) => {
          if (controller.signal.aborted) return;
          setResults(merged);
          setHighlightIdx(0);
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoadingOnline(false);
        });
    }, 380);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  // Close popup when clicking outside
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const choose = (place: CitySearchResult) => {
    skipNextSearchRef.current = true;
    const label =
      place.countryCode === "IN"
        ? `${place.name}, ${place.region}`
        : `${place.name}, ${place.country}`;
    onChange(label);
    onSelect(place);
    setIsOpen(false);
    setIsLoadingOnline(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIdx((idx) => (idx + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIdx((idx) => (idx - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = results[highlightIdx];
      if (chosen) choose(chosen);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <span
          className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm text-amber-700/70"
          aria-hidden="true"
        >
          🔎
        </span>
        <input
          id={inputId}
          type="text"
          data-testid="kundli-city-input"
          autoComplete="off"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={`${inputId}-listbox`}
          placeholder={
            placeholder ||
            (isKn
              ? "ಊರು / ನಗರದ ಹೆಸರು ಟೈಪ್ ಮಾಡಿ (ಕನಿಷ್ಠ 3 ಅಕ್ಷರ)..."
              : "Type city or town name (3+ letters)...")
          }
          value={value}
          onFocus={() => {
            if (value.trim().length >= 3 && results.length > 0) setIsOpen(true);
          }}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full min-h-[3rem] rounded-xl border border-amber-200/80 bg-white pl-10 pr-9 py-2.5 text-sm sm:text-base font-medium text-indigo-950 placeholder-slate-400 shadow-xs focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-400/15 transition"
        />
        {value && (
          <button
            type="button"
            aria-label={isKn ? "ನಗರ ಅಳಿಸಿ" : "Clear city"}
            onClick={() => {
              onChange("");
              setResults([]);
              setIsOpen(false);
            }}
            className="absolute inset-y-0 right-2.5 flex items-center px-1.5 text-xs font-bold text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      {/* Selected confirmation chip */}
      {selectedLabel && !isOpen && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
          <span>✓</span>
          <span className="truncate">{selectedLabel}</span>
        </p>
      )}

      {/* Autocomplete Suggestions Dropdown */}
      {isOpen && (
        <div
          id={`${inputId}-listbox`}
          role="listbox"
          data-testid="kundli-city-suggestions"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-72 overflow-y-auto rounded-2xl border border-amber-300/80 bg-[#fffdf8] p-1.5 shadow-[0_18px_48px_-12px_rgba(15,23,42,0.3)] backdrop-blur-xl animate-fadeIn"
        >
          {results.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-slate-500">
              {isLoadingOnline
                ? isKn
                  ? "ಆನ್‌ಲೈನ್ ನಗರಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ..."
                  : "Searching cities worldwide..."
                : isKn
                ? "ಹೊಂದುವ ನಗರ ಕಂಡುಬಂದಿಲ್ಲ — ಪಿನ್ ಕೋಡ್ ಅಥವಾ ನಕ್ಷೆ ಬಳಸಿ."
                : "No matching city found yet — try full spelling, PIN code, or Map."}
            </div>
          ) : (
            <div className="space-y-0.5">
              {results.map((place, idx) => {
                const badge = SOURCE_BADGE[place.source];
                const isActive = idx === highlightIdx;
                return (
                  <button
                    key={place.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => choose(place)}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition cursor-pointer ${
                      isActive
                        ? "bg-amber-100/80 text-indigo-950"
                        : "hover:bg-amber-50/70 text-slate-800"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-indigo-950 truncate">
                          {place.name}
                        </span>
                        <span
                          className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {place.region}
                        {place.countryCode !== "IN" && place.region !== place.country
                          ? ` • ${place.country}`
                          : ""}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      {place.pincode && (
                        <span className="block rounded-lg border border-amber-300/60 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-amber-900">
                          {place.pincode}
                        </span>
                      )}
                      <span className="block font-mono text-[9px] text-slate-400 mt-0.5">
                        {place.lat.toFixed(2)}°, {place.lng.toFixed(2)}°
                      </span>
                    </div>
                  </button>
                );
              })}
              {isLoadingOnline && (
                <div className="px-3 py-2 text-center text-[10px] font-semibold text-amber-800/80">
                  {isKn ? "ಇನ್ನಷ್ಟು ನಗರಗಳನ್ನು ಹುಡುಕುತ್ತಿದೆ..." : "Checking live global locations..."}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CityAutocomplete;
