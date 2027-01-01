import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import RamanBhavishyaPage from "../pages/RamanBhavishyaPage";
import Layout from "../components/Layout";
import { useAppStore } from "../stores/appStore";
import { useAuthStore } from "../features/auth/authStore";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import { calculateKundli } from "../core/KundliEngine";
import * as GeminiEngine from "../core/GeminiEngine";
import { APP_VERSION } from "../config/appVersion";
import "../i18n";

describe("Clean Responsive Header & Non-Overlapping Version Badge", () => {
  afterEach(() => cleanup());

  it("renders brand title, version badge, Jump button, and removes bloated shortcut pills", () => {
    useAuthStore.setState({ isAuthenticated: true, currentUser: "superadmin", role: "superadmin" });
    render(
      <Layout>
        <div>Page body</div>
      </Layout>
    );

    const badge = screen.getByTestId("app-version-badge");
    expect(badge.textContent).toBe(`v${APP_VERSION}`);
    expect(screen.getByTestId("header-quick-jump-btn")).toBeInTheDocument();

    // Old overlapping header pills are removed so mobile & desktop stay clean
    expect(screen.queryByTestId("nav-bhavishya-reels-btn")).toBeNull();
    expect(screen.queryByTestId("nav-janmaverse-btn")).toBeNull();
  });
});

describe("Divya Bhavishya Instant-Load Redesign (Zero API Calls on Mount)", () => {
  beforeEach(() => {
    const sampleInput = {
      name: "Shreeram Pandit",
      birthDate: "1993-05-31",
      birthTime: "09:25",
      latitude: 14.5479,
      longitude: 74.3188,
      pincode: "581326",
      gothra: "Vasishtha",
      gender: "Male" as const
    };
    const result = calculateKundli(sampleInput);
    useKundliViewerStore.getState().setSession({
      input: sampleInput,
      birthDateYmd: "1993-05-31",
      birthTimeHm: "09:25",
      placeLabel: "Gokarna (581326)",
      homePlaceName: "Gokarna",
      result,
      dailyPrediction: "Auspicious",
      dasha: []
    });
    useAppStore.setState({ currentPage: "ramanbhavishya", language: "en" });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders all options immediately with ZERO Gemini API calls on initial page load", () => {
    const batchSpy = vi.spyOn(GeminiEngine, "askGeminiBatch").mockResolvedValue({});
    const singleSpy = vi.spyOn(GeminiEngine, "askGemini").mockResolvedValue("");

    render(<RamanBhavishyaPage />);

    // Page displays all 4 core option cards immediately (no blocking spinner!)
    expect(screen.getByRole("button", { name: /Premium PDF V1/i })).toBeInTheDocument();
    expect(screen.getByTestId("bhavishya-generate-ai-btn")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Open ₹299 Hub/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Royal A4 PDF/i })).toBeInTheDocument();

    // Accordions collapsed by default
    expect(screen.getByRole("button", { name: /Personalize Marital/i })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: /More PDF Editions/i })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: /Custom Questions/i })).toHaveAttribute("aria-expanded", "false");

    // STRICT GUARANTEE: ZERO API calls triggered on page load!
    expect(batchSpy).not.toHaveBeenCalled();
    expect(singleSpy).not.toHaveBeenCalled();
  });

  it("triggers prediction engine only when user explicitly clicks Generate Live Readings", async () => {
    const batchSpy = vi.spyOn(GeminiEngine, "askGeminiBatch").mockResolvedValue({
      mindset: "A".repeat(500) + "\n\n" + "B".repeat(200),
      current_phase: "C".repeat(500) + "\n\n" + "D".repeat(200),
      ashirvada: "May divine grace bless you."
    });

    render(<RamanBhavishyaPage />);
    expect(batchSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("bhavishya-generate-ai-btn"));
    await waitFor(() => {
      expect(batchSpy).toHaveBeenCalled();
    });
  });
});
