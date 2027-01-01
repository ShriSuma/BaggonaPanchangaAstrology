import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import { APP_VERSION, bumpDeploymentVersion } from "../config/appVersion";
import { KundliPortal3DLoader } from "../components/loaders/KundliPortal3DLoader";
import { KundliActionsDrawer } from "../components/kundli/KundliActionsDrawer";
import KundliPage from "../pages/KundliPage";
import Layout from "../components/Layout";
import { useAppStore } from "../stores/appStore";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import { calculateKundli } from "../core/KundliEngine";
import { db } from "../db/indexedDb";
import * as SunApi from "../core/sunriseSunsetApi";
import * as locationApi from "../services/locationApi";
import "../i18n";

describe("Deployment Version Scheme (1.0.0.0 with base-10 rollover)", () => {
  it("starts at 1.0.0.0", () => {
    expect(APP_VERSION).toBe("1.0.0.0");
  });

  it("increments rightmost digit and rolls over every place at 9", () => {
    expect(bumpDeploymentVersion("1.0.0.0")).toBe("1.0.0.1");
    expect(bumpDeploymentVersion("1.0.0.8")).toBe("1.0.0.9");
    expect(bumpDeploymentVersion("1.0.0.9")).toBe("1.0.1.0");
    expect(bumpDeploymentVersion("1.0.9.9")).toBe("1.1.0.0");
    expect(bumpDeploymentVersion("1.9.9.9")).toBe("2.0.0.0");
  });

  it("rejects malformed version strings", () => {
    expect(() => bumpDeploymentVersion("1.0.0")).toThrow();
    expect(() => bumpDeploymentVersion("1.0.10.0")).toThrow();
  });

  it("displays version badge in Layout header", () => {
    render(
      <Layout>
        <div>Content</div>
      </Layout>
    );
    const badge = screen.getByTestId("app-version-badge");
    expect(badge.textContent).toBe(`v${APP_VERSION}`);
  });
});

describe("Interactive 3D Dive-In Kundali Loader", () => {
  afterEach(() => cleanup());

  it("renders nothing when closed", () => {
    const { container } = render(<KundliPortal3DLoader isOpen={false} />);
    expect(container.innerHTML).toBe("");
  });

  it("renders interactive portal with devotee name and responds to tap pulse", () => {
    render(<KundliPortal3DLoader isOpen devoteeName="Aarav Sharma" lang="en" />);
    const loader = screen.getByTestId("kundli-3d-loader");
    expect(loader).toBeInTheDocument();
    expect(screen.getByText("Aarav Sharma")).toBeInTheDocument();
    expect(screen.getByText(/Drag to rotate 3D cosmos/i)).toBeInTheDocument();

    fireEvent.pointerDown(loader, { clientX: 120, clientY: 200 });
    expect(screen.getByText(/· ✦ 1/)).toBeInTheDocument();
  });
});

describe("KundliActionsDrawer (Right-Side Chat-Box Style Popup)", () => {
  afterEach(() => cleanup());

  it("shows floating launcher, opens right-hand popup with staggered buttons, and closes on Escape", () => {
    const onOpen = vi.fn();
    const onClose = vi.fn();
    const onAction = vi.fn();

    const { rerender } = render(
      <KundliActionsDrawer
        isOpen={false}
        onOpen={onOpen}
        onClose={onClose}
        isKn={false}
        devoteeName="Meera Rao"
        activeView="jataka"
        pdfLanguage="en"
        onChangePdfLanguage={vi.fn()}
        pdfLanguages={[{ code: "en", label: "English" }]}
        items={[
          {
            id: "v-jataka",
            group: "views",
            icon: "📜",
            title: "Jataka Details",
            active: true,
            onClick: onAction
          }
        ]}
      />
    );

    const launcher = screen.getByTestId("kundli-actions-launcher");
    fireEvent.click(launcher);
    expect(onOpen).toHaveBeenCalledTimes(1);

    rerender(
      <KundliActionsDrawer
        isOpen
        onOpen={onOpen}
        onClose={onClose}
        isKn={false}
        devoteeName="Meera Rao"
        activeView="jataka"
        pdfLanguage="en"
        onChangePdfLanguage={vi.fn()}
        pdfLanguages={[{ code: "en", label: "English" }]}
        items={[
          {
            id: "v-jataka",
            group: "views",
            icon: "📜",
            title: "Jataka Details",
            active: true,
            onClick: onAction
          }
        ]}
      />
    );

    expect(screen.getByTestId("kundli-actions-drawer")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Jataka Details/i }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("Redesigned KundliPage (Clean Form + Custom Gotra + Action Hub)", () => {
  let sunSpy: MockInstance;

  beforeEach(async () => {
    sunSpy = vi.spyOn(SunApi, "fetchSunriseSunsetUtc").mockResolvedValue({
      sunrise: new Date("2026-05-12T00:34:45+00:00"),
      sunset: new Date("2026-05-12T13:23:25+00:00")
    });
    vi.spyOn(locationApi, "resolvePlaceFromPincode").mockResolvedValue({
      villageName: "Gokarna",
      districtCode: "UK",
      stateCode: "KA",
      lat: 14.5479,
      lng: 74.3188,
      pincode: "581326"
    });
    vi.spyOn(locationApi, "fetchVillagesByPincode").mockResolvedValue([
      {
        name: "Gokarna",
        districtCode: "UK",
        lat: 14.5479,
        lng: 74.3188,
        pincode: "581326"
      }
    ]);
    await db.settings.clear();
    await db.kundlis.clear();
    useKundliViewerStore.getState().clearSession();
    useAppStore.setState({
      currentPage: "kundli",
      language: "en",
      defaultLat: 14.5479,
      defaultLng: 74.3188,
      placeLabel: "Gokarna",
      pincode: "581326"
    });
  });

  afterEach(() => {
    cleanup();
    sunSpy?.mockRestore();
    vi.restoreAllMocks();
  });

  it("removes cluttered live narration box, keeps optional details collapsed, and supports custom Other gotra", () => {
    render(<KundliPage />);

    // Live narration preview clutter is gone from Page 1
    expect(screen.queryByText(/Live Dynamic Narration Preview/i)).toBeNull();

    // Optional preferences collapsed by default
    const optionalToggle = screen.getByRole("button", { name: /Optional Details/i });
    expect(optionalToggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(optionalToggle);
    expect(optionalToggle).toHaveAttribute("aria-expanded", "true");

    // Gotra "Other" reveals custom input box
    const gotraSelect = screen.getByTestId("kundli-gotra-select");
    fireEvent.change(gotraSelect, { target: { value: "__OTHER__" } });
    const customInput = screen.getByTestId("kundli-gotra-custom-input") as HTMLInputElement;
    fireEvent.change(customInput, { target: { value: "Suryavamsha" } });
    expect(customInput.value).toBe("Suryavamsha");

    // Switching back to preset hides custom input
    fireEvent.change(gotraSelect, { target: { value: "Vasishtha" } });
    expect(screen.queryByTestId("kundli-gotra-custom-input")).toBeNull();
  });

  it("shows clean generated Kundali view and generalizes actions inside right-hand popup", async () => {
    const sampleInput = {
      name: "Meera Kulkarni",
      birthDate: "1994-07-12",
      birthTime: "07:45",
      latitude: 14.5479,
      longitude: 74.3188,
      pincode: "581326",
      gothra: "Suryavamsha",
      gender: "Female" as const
    };
    const computed = calculateKundli(sampleInput);
    useKundliViewerStore.getState().setSession({
      input: sampleInput,
      birthDateYmd: "1994-07-12",
      birthTimeHm: "07:45",
      placeLabel: "Gokarna (581326)",
      homePlaceName: "Gokarna",
      result: computed,
      dailyPrediction: "Bright day ahead",
      dasha: [],
      includePriestCalendar: false
    });

    render(<KundliPage />);

    // Clean hero header displays name, custom gotra & version
    expect(screen.getByRole("heading", { name: "Meera Kulkarni" })).toBeInTheDocument();
    expect(screen.getAllByText("Suryavamsha").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(`v${APP_VERSION}`)).toBeInTheDocument();

    // Cluttered standalone action buttons are NOT spilled over the page before opening drawer
    expect(screen.queryByTestId("kundli-actions-drawer")).toBeNull();
    expect(screen.queryByRole("button", { name: /View Bhagyodaya Dossier/i })).toBeNull();

    // Click floating launcher to open right-hand slide-over popup
    fireEvent.click(screen.getByTestId("kundli-actions-launcher"));
    await waitFor(() => {
      expect(screen.getByTestId("kundli-actions-drawer")).toBeInTheDocument();
    });

    // All key actions live cleanly inside the right-hand popup
    expect(screen.getByRole("button", { name: /Jataka Details/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Complete Dasha Bhukti/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Divine Remedies/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /View Bhagyodaya Dossier/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Premium Download/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Edit Details/i })).toBeInTheDocument();
  });
});
