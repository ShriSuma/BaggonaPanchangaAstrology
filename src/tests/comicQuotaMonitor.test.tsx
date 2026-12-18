import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ComicBookQuotaMonitorPanel } from "../features/admin/ComicBookQuotaMonitorPanel";
import {
  getUtcDateStr,
  recordComicBookGenerationCompleted,
  updateDailyComicBookLimit,
} from "../features/ai/comicQuotaService";

describe("Super Admin Comic Book Daily Capacity & Reset Countdown UI", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          utcDate: getUtcDateStr(),
          nextUtcResetIso: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
          providersConfigured: {
            cloudflare: true,
            geminiText: true,
            geminiImageEnabled: false,
            huggingface: true,
            groq: true,
            openrouter: false,
            aiHorde: true,
            openStudio: true,
          },
          models: {
            geminiText: "gemini-3.5-flash-lite",
            geminiImage: "gemini-3.1-flash-lite-image",
            hfImage: "black-forest-labs/FLUX.1-schnell",
            cloudflareFlux: "@cf/black-forest-labs/flux-1-schnell",
            cloudflareLucid: "@cf/leonardo/lucid-origin",
            groqText: "llama-3.3-70b-versatile",
            openrouterText: "google/gemma-4-31b-it:free",
          },
          openCircuitBreakers: [],
          serverBooksToday: 0,
          booksByImageProvider: {},
          booksByStoryProvider: {},
        }),
      })) as unknown as typeof fetch
    );
  });

  it("renders complete comic book daily limits per primary + backup model and downside reset clock", async () => {
    await recordComicBookGenerationCompleted({
      editionPages: 24,
      imageModelUsed: "cloudflare:flux-1-schnell/@cf/black-forest-labs/flux-1-schnell",
      storyProviderUsed: "gemini:free-text",
    });

    render(<ComicBookQuotaMonitorPanel geminiCallsToday={40} geminiDailyLimit={1500} />);

    await waitFor(() => {
      const panel = screen.getByTestId("super-admin-comic-quota-panel");
      expect(panel.textContent).toContain("Complete Comic Book Daily Capacity");
      expect(panel.textContent).toContain("Cloudflare FLUX.1-schnell");
      expect(panel.textContent).toContain("Hugging Face FLUX.1-schnell");
      expect(panel.textContent).toContain("AI Horde Volunteer GPU");
      expect(panel.textContent).toContain("Gemini 3.5 Flash-Lite");
      expect(panel.textContent).toContain("Groq Llama 3.3 70B Versatile");
      // 1 complete book used out of 3 Cloudflare primary -> 2 Complete Books Left
      expect(panel.textContent).toContain("2 Complete Books Left");
      // Downside countdown timer present in HH:MM:SS format
      const timer = screen.getByTestId("comic-reset-countdown-timer");
      expect(timer.textContent).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    });

    // Switching to 37-Page Deluxe updates model limits cleanly (e.g., 3 -> 2 CF books total -> 1 left)
    fireEvent.click(screen.getByRole("button", { name: /37-Page Deluxe/i }));
    await waitFor(() => {
      const panel = screen.getByTestId("super-admin-comic-quota-panel");
      expect(panel.textContent).toContain("37-Page Full Book Units");
      expect(panel.textContent).toContain("1 Complete Book Left");
    });

    // Admin custom limit override works cleanly
    await updateDailyComicBookLimit(12);
    expect(localStorage.getItem(`baggona_comic_quota_${getUtcDateStr()}`)).toContain('"customDailyBookLimit":12');
  });
});
