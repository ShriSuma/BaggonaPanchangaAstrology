import React from "react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import {
  generateVoiceSlugId,
  getActiveSelectedVoiceId,
  getLocalCloudVoiceProfiles,
  removeCloudPriestVoice,
  sanitizeVoiceId,
  saveCloudPriestVoice,
  setActiveSelectedVoiceId
} from "../features/audio/priestVoiceCloudService";
import { MASTER_DEFAULT_VOICE_ID } from "../features/audio/priestVoiceDatabase";
import VoiceStudioPage from "../pages/VoiceStudioPage";

describe("Priest Voice ID Studio & Cloud Service", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/voice-studio");
  });

  afterEach(() => {
    cleanup();
  });

  it("generates clean URL-safe Voice IDs", () => {
    expect(generateVoiceSlugId("Pandit Shreeram!", "ab123")).toBe("voice_pandit_shreeram_ab123");
    expect(sanitizeVoiceId("My Custom Voice #01")).toBe("my_custom_voice_01");
  });

  it("saves a custom Priest Voice ID, sets it active, and protects master default", async () => {
    const saved = await saveCloudPriestVoice({
      voiceId: "voice_acharya_test",
      name: "Acharya Test",
      referenceLanguage: "kn",
      referenceTranscript: "ನಮಸ್ಕಾರ ಗೋಕರ್ಣ",
      cloneBackend: "indicf5_selfhosted",
      setAsDefault: true
    });

    expect(saved.voiceId).toBe("voice_acharya_test");
    expect(getActiveSelectedVoiceId()).toBe("voice_acharya_test");
    expect(getLocalCloudVoiceProfiles().some((p) => p.voiceId === "voice_acharya_test")).toBe(true);

    // Shareable link override ?voiceId=...
    window.history.replaceState({}, "", "/?voiceId=voice_link_override");
    expect(getActiveSelectedVoiceId()).toBe("voice_link_override");
    window.history.replaceState({}, "", "/voice-studio");

    // Delete custom voice resets active to master default
    await removeCloudPriestVoice("voice_acharya_test");
    expect(getLocalCloudVoiceProfiles().some((p) => p.voiceId === "voice_acharya_test")).toBe(false);
    expect(getActiveSelectedVoiceId()).toBe(MASTER_DEFAULT_VOICE_ID);

    // Master default cannot be deleted
    await removeCloudPriestVoice(MASTER_DEFAULT_VOICE_ID);
    expect(getLocalCloudVoiceProfiles().some((p) => p.voiceId === MASTER_DEFAULT_VOICE_ID)).toBe(true);
    setActiveSelectedVoiceId(MASTER_DEFAULT_VOICE_ID);
  });

  it("renders VoiceStudioPage cleanly with recorder, engine selector, and Voice Library", async () => {
    render(React.createElement(VoiceStudioPage));
    expect(screen.getByText(/Baggona Priest Voice ID Studio/i)).toBeInTheDocument();
    expect(screen.getByTestId("voice-name-input")).toBeInTheDocument();
    expect(screen.getByTestId("save-voice-id-btn")).toBeInTheDocument();
    expect(await screen.findByTestId(`voice-card-${MASTER_DEFAULT_VOICE_ID}`)).toBeInTheDocument();
  });
});
