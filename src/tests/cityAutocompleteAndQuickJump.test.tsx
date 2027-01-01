import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { searchOfflinePlaces } from "../services/locationApi";
import { CityAutocomplete } from "../components/kundli/CityAutocomplete";
import { QuickJumpPalette, recordRecentPage, getRecentPages } from "../components/navigation/QuickJumpPalette";
import Layout from "../components/Layout";
import KundliPage from "../pages/KundliPage";
import { useAppStore } from "../stores/appStore";
import { useAuthStore } from "../features/auth/authStore";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import { db } from "../db/indexedDb";
import * as SunApi from "../core/sunriseSunsetApi";
import "../i18n";

describe("Instant City & Place Search (3+ chars, India + Global)", () => {
  it("finds Bengaluru when typing 'ben' or alias 'ban'", () => {
    const ben = searchOfflinePlaces("ben");
    expect(ben.some((c) => c.name === "Bengaluru" && c.pincode === "560001")).toBe(true);

    const ban = searchOfflinePlaces("ban");
    expect(ban.some((c) => c.name === "Bengaluru")).toBe(true);
  });

  it("finds Gokarna, Mysuru, London, and Munich from 3-letter prefixes", () => {
    expect(searchOfflinePlaces("gok").some((c) => c.name === "Gokarna")).toBe(true);
    expect(searchOfflinePlaces("mys").some((c) => c.name === "Mysuru")).toBe(true);
    expect(searchOfflinePlaces("lon").some((c) => c.name === "London")).toBe(true);
    expect(searchOfflinePlaces("mun").some((c) => c.name === "Munich")).toBe(true);
  });

  it("returns empty array for fewer than 2 characters", () => {
    expect(searchOfflinePlaces("b")).toEqual([]);
  });

  it("renders suggestions at 3+ characters and calls onSelect with full city details", () => {
    const onSelect = vi.fn();
    let currentValue = "";
    const { rerender } = render(
      <CityAutocomplete value={currentValue} onChange={(v) => { currentValue = v; }} onSelect={onSelect} />
    );

    // 2 chars -> no dropdown
    rerender(<CityAutocomplete value="go" onChange={vi.fn()} onSelect={onSelect} />);
    expect(screen.queryByTestId("kundli-city-suggestions")).toBeNull();

    // 3 chars -> live dropdown
    rerender(<CityAutocomplete value="gok" onChange={vi.fn()} onSelect={onSelect} />);
    expect(screen.getByTestId("kundli-city-suggestions")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Gokarna/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("option", { name: /Gokarna/i }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatchObject({
      name: "Gokarna",
      pincode: "581326",
      countryCode: "IN"
    });
  });
});

describe("Global Quick-Jump Navigation Palette (⌘K / Ctrl+K)", () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({ currentPage: "home", language: "en" });
    useAuthStore.setState({ isAuthenticated: true, currentUser: "normal_devotee", role: "devotee" });
  });

  afterEach(() => cleanup());

  it("records and returns recently visited pages without duplicates", () => {
    recordRecentPage("kundli");
    recordRecentPage("calendar");
    recordRecentPage("kundli");
    expect(getRecentPages()).toEqual(["kundli", "calendar"]);
  });

  it("filters pages by keyword and respects non-admin permissions", () => {
    render(
      <QuickJumpPalette
        isOpen
        onClose={vi.fn()}
        language="en"
        isMasterOrSuperAdmin={false}
        hasPanchanga
        hasSankhya
        hasDiksuchi
        hasPurvaJanma
        hasPublicKundli
      />
    );

    const input = screen.getByTestId("quick-jump-input");
    fireEvent.change(input, { target: { value: "superadmin" } });
    expect(screen.getByText(/No pages match/i)).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "dosha" } });
    expect(screen.getByRole("button", { name: /Dosha/i })).toBeInTheDocument();
  });

  it("opens from Layout header Jump button and Ctrl+K shortcut, and navigates on click", async () => {
    useAuthStore.setState({ isAuthenticated: true, currentUser: "superadmin", role: "superadmin" });
    render(
      <Layout>
        <div>Body</div>
      </Layout>
    );

    // Open via Ctrl+K
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.getByTestId("quick-jump-palette")).toBeInTheDocument();

    // Navigate to Birth Chart
    fireEvent.change(screen.getByTestId("quick-jump-input"), { target: { value: "kundli" } });
    fireEvent.click(screen.getByRole("button", { name: /Birth Chart/i }));
    await waitFor(() => {
      expect(useAppStore.getState().currentPage).toBe("kundli");
    });

    // Home pill appears on non-home pages
    expect(screen.getByRole("button", { name: /←.*Home/i })).toBeInTheDocument();
  });
});

describe("KundliPage City-Only Generation Flow (no PIN needed)", () => {
  let sunSpy: MockInstance;

  beforeEach(async () => {
    sunSpy = vi.spyOn(SunApi, "fetchSunriseSunsetUtc").mockResolvedValue({
      sunrise: new Date("2026-05-12T00:34:45+00:00"),
      sunset: new Date("2026-05-12T13:23:25+00:00")
    });
    await db.settings.clear();
    await db.kundlis.clear();
    useKundliViewerStore.getState().clearSession();
    useAppStore.setState({
      currentPage: "kundli",
      language: "en",
      defaultLat: 19.076,
      defaultLng: 72.8777,
      placeLabel: "Mumbai",
      pincode: ""
    });
  });

  afterEach(() => {
    cleanup();
    sunSpy?.mockRestore();
    vi.restoreAllMocks();
  });

  it("populates coordinates and PIN when selecting a city from 3+ char autocomplete", async () => {
    render(<KundliPage />);

    const cityInput = screen.getByTestId("kundli-city-input") as HTMLInputElement;
    fireEvent.change(cityInput, { target: { value: "mys" } });

    const option = await screen.findByRole("option", { name: /Mysuru/i });
    fireEvent.click(option);

    const pinInput = screen.getByTestId("kundli-pincode-input") as HTMLInputElement;
    expect(pinInput.value).toBe("570001");
    expect(cityInput.value).toMatch(/Mysuru/i);
  });
});
