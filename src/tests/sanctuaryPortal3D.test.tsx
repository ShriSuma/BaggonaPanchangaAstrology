import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { SanctuaryPortal3D, canRenderWebGLPortal } from "../features/consultation/SanctuaryPortal3D";
import {
  formatLatLngShort,
  latLngToSphereXYZ,
  resolvePlaceCoordinates
} from "../features/consultation/celestialTextures";

describe("SanctuaryPortal3D & Celestial Coordinates", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("reports WebGL portal unavailable in jsdom test environment", () => {
    expect(canRenderWebGLPortal()).toBe(false);
  });

  it("resolves exact session coordinates and known city fallbacks accurately", () => {
    const exact = resolvePlaceCoordinates(12.9716, 77.5946, "Bengaluru");
    expect(exact).toEqual({ lat: 12.9716, lng: 77.5946, isExact: true });

    const byCity = resolvePlaceCoordinates(0, 0, "Sri Kshetra Gokarna");
    expect(byCity.isExact).toBe(true);
    expect(byCity.lat).toBeCloseTo(14.5479, 3);
    expect(byCity.lng).toBeCloseTo(74.3188, 3);

    const gokarnaDefault = resolvePlaceCoordinates(undefined, undefined, "Unknown Village");
    expect(gokarnaDefault.isExact).toBe(false);
    expect(formatLatLngShort(14.5479, 74.3188)).toBe("14.55°N, 74.32°E");
  });

  it("rotates Gokarna spherical coordinates precisely onto +Z camera axis", () => {
    const r = 2.65;
    const p = latLngToSphereXYZ(14.5479, 74.3188, r);
    const mag = Math.hypot(p.x, p.y, p.z);
    expect(mag).toBeCloseTo(r, 5);

    const rotY = -Math.atan2(p.x, p.z);
    const rotatedX = p.x * Math.cos(rotY) + p.z * Math.sin(rotY);
    const rotatedZ = -p.x * Math.sin(rotY) + p.z * Math.cos(rotY);
    expect(rotatedX).toBeCloseTo(0, 5);
    expect(rotatedZ).toBeGreaterThan(0);
  });

  it("renders personalized devotee details in Kannada with fallback Janma Patrika card", () => {
    const onEnter = vi.fn();
    render(
      <SanctuaryPortal3D
        isOpen
        devoteeName="ವಿನಾಯಕ್ ಕೆರೆಮಾರ್ಕಾಂಡೆ"
        birthPlace="Gokarna"
        lat={14.5479}
        lng={74.3188}
        dobFormatted="16 Sep 1991"
        tobFormatted="08:55 AM"
        lagna="ತುಲಾ"
        moonRashi="ಧನುಸ್ಸು"
        nakshatra="ಮೂಲ"
        pada={2}
        tithi="ಅಷ್ಟಮಿ"
        paksha="ಶುಕ್ಲ"
        yoga="ಆಯುಷ್ಮಾನ್"
        vaara="ಸೋಮವಾರ"
        runningDasha="ಚಂದ್ರ ಮಹಾದಶಾ"
        language="kn"
        autoCloseMs={0}
        onEnter={onEnter}
      />
    );

    const dialog = screen.getByTestId("sanctuary-3d-portal");
    expect(dialog).toBeInTheDocument();
    expect(dialog.textContent).toContain("ವಿನಾಯಕ್ ಕೆರೆಮಾರ್ಕಾಂಡೆ");
    expect(dialog.textContent).toContain("16 Sep 1991 • 08:55 AM • Gokarna");
    expect(dialog.textContent).toContain("ಲಗ್ನ: ತುಲಾ");
    expect(dialog.textContent).toContain("ಚಂದ್ರ ರಾಶಿ: ಧನುಸ್ಸು");
    expect(dialog.textContent).toContain("ನಕ್ಷತ್ರ: ಮೂಲ (2)");
    expect(dialog.textContent).toContain("॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥");
  });

  it("closes smoothly via Skip button and Enter button without double-firing", () => {
    const onEnter = vi.fn();
    render(
      <SanctuaryPortal3D
        isOpen
        devoteeName="Vinayak"
        language="en"
        autoCloseMs={0}
        onEnter={onEnter}
      />
    );

    fireEvent.click(screen.getByTestId("sanctuary-3d-skip-btn"));
    fireEvent.click(screen.getByTestId("sanctuary-3d-enter-btn"));
    expect(onEnter).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(onEnter).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape and cancels pending exit callback if unmounted mid-fade", () => {
    const onEnter = vi.fn();
    const { unmount } = render(
      <SanctuaryPortal3D
        isOpen
        devoteeName="Anand"
        language="en"
        autoCloseMs={0}
        onEnter={onEnter}
      />
    );

    fireEvent.keyDown(window, { key: "Escape" });
    unmount();

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(onEnter).not.toHaveBeenCalled();
  });

  it("auto-closes after autoCloseMs elapses when configured", () => {
    const onEnter = vi.fn();
    render(
      <SanctuaryPortal3D
        isOpen
        devoteeName="Meera"
        language="hi"
        autoCloseMs={2000}
        onEnter={onEnter}
      />
    );

    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(onEnter).toHaveBeenCalledTimes(1);
  });
});
