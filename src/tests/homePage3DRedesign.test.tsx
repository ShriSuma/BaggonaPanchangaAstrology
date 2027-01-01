import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import HomePage from "../pages/HomePage";
import { SunMoonCelestial3D } from "../components/home/SunMoonCelestial3D";
import { useAppStore } from "../stores/appStore";
import { db } from "../db/indexedDb";
import * as SunApi from "../core/sunriseSunsetApi";
import "../i18n";

describe("SunMoonCelestial3D (Interactive 3D Sun & Moon Movement)", () => {
  afterEach(() => cleanup());

  it("renders stage with telemetry and switches across Rise, Noon, Set, Night, and Live modes", () => {
    const sunrise = new Date("2026-05-12T00:34:45Z");
    const sunset = new Date("2026-05-12T13:23:25Z");
    render(
      <SunMoonCelestial3D
        sunrise={sunrise}
        sunset={sunset}
        timezone="Asia/Kolkata"
        now={new Date("2026-05-12T06:00:00Z")}
      />
    );

    expect(screen.getByTestId("sun-moon-3d-stage")).toBeInTheDocument();
    expect(screen.getByText(/Live Suryapatha/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Rise$/i }));
    expect(screen.getByText(/^Sunrise$/i, { selector: "span" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Noon$/i }));
    expect(screen.getByText(/Solar Noon/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Set$/i }));
    expect(screen.getByText(/^Sunset$/i, { selector: "span" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Night$/i }));
    expect(screen.getByText(/Night Transit/i)).toBeInTheDocument();
  });
});

describe("Redesigned Floating 3D HomePage", () => {
  let sunSpy: MockInstance;

  beforeEach(async () => {
    sunSpy = vi.spyOn(SunApi, "fetchSunriseSunsetUtc").mockResolvedValue({
      sunrise: new Date("2026-05-12T00:34:45+00:00"),
      sunset: new Date("2026-05-12T13:23:25+00:00")
    });
    await db.settings.clear();
    await db.panchangCache.clear();
    useAppStore.setState({
      currentPage: "home",
      language: "en",
      defaultLat: 14.5479,
      defaultLng: 74.3188,
      placeLabel: "Gokarna",
      pincode: "581326",
      locationConfirmed: true
    });
  });

  afterEach(() => {
    cleanup();
    sunSpy?.mockRestore();
  });

  it("displays all 10 required Panchanga, Muhurtha & Kala elements cleanly", async () => {
    render(<HomePage />);

    expect(await screen.findByTestId("panchang-card")).toBeInTheDocument();
    expect(screen.getByTestId("sun-moon-3d-stage")).toBeInTheDocument();

    // 5 Angas: Vara, Tithi, Nakshatra, Yoga, Karana
    expect(screen.getByText(/^Vara$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Tithi$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Nakshatra$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Yoga$/i)).toBeInTheDocument();
    expect(screen.getByText(/^Karana$/i)).toBeInTheDocument();

    // 2 Auspicious Muhurthas
    expect(screen.getByText(/Abhijit Muhurtha/i)).toBeInTheDocument();
    expect(screen.getByText(/Amrita Muhurtha/i)).toBeInTheDocument();

    // 3 Inauspicious Kalas
    expect(screen.getByText(/Rahu Kala/i)).toBeInTheDocument();
    expect(screen.getByText(/Gulika Kala/i)).toBeInTheDocument();
    expect(screen.getByText(/Yamaganda Kala/i)).toBeInTheDocument();

    // Easy on-page section navigation pills
    expect(screen.getByRole("navigation", { name: /Page Sections/i })).toBeInTheDocument();

    // Quick explore portal navigates in 1 click
    fireEvent.click(screen.getByRole("button", { name: /Janana Kundali/i }));
    await waitFor(() => {
      expect(useAppStore.getState().currentPage).toBe("kundli");
    });
  });
});
