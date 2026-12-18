import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { buildAstrologyDataJSON } from "../src/comic/astrologyEngineWrapper";
import { buildCharacterDNA } from "../src/comic/characterDna";
import { applySecurityHeaders, checkComicRateLimit, resetComicRateLimiter, sanitizeErrorMessageForClient } from "../src/comic/comicPipelineServer";
import { deriveKundaliHeroIdentity } from "../src/comic/heroIdentityService";
import { applyPanelChoreographerAcrossBook } from "../src/comic/panelChoreographer";
import {
  getCircuitBreakerSnapshot,
  isProviderCircuitOpen,
  resetAllCircuitBreakers,
} from "../src/comic/providers/circuitBreaker";
import { generateImageWithFailover } from "../src/comic/providers/imageRouter";
import { generateStoryboardBatchWithFailover } from "../src/comic/providers/storyRouter";
import {
  escapeHtml,
  exportComicBookPdfAndShareCard,
  launchPlaywrightBrowser,
  lockPlaywrightPageNetwork,
  renderComicHtmlDocument,
  sanitizeDataImageUri,
} from "../src/comic/pdfExportService";
import { ComicBookScriptSchema } from "../src/comic/schemas";
import { readVerifiedSignedArtifact, saveSignedArtifact } from "../src/comic/security/artifactCache";
import {
  anonymizeTextForExternalLLM,
  detectRemainingPii,
  redactSecrets,
  scrubPIIForImagePrompt,
  type UserPiiProfile,
} from "../src/comic/security/piiScrubber";
import { sanitizeUntrustedImageBuffer, validateSafeProviderUrl } from "../src/comic/security/safeFetch";
import { sanitizeScriptLocalization7L } from "../src/comic/localizationGuard";
import { calculateKundli } from "../src/core/KundliEngine";

async function runFailoverAndSecurityVerification() {
  const started = Date.now();
  resetAllCircuitBreakers();
  resetComicRateLimiter();

  // 1. Verify Circuit Breaker & Seamless Image Failover (Gemini 429 limit: 0 -> Cloudflare FLUX -> Sharp-verified JPEG)
  const validPng512 = await sharp({
    create: { width: 512, height: 512, channels: 3, background: { r: 218, g: 132, b: 36 } },
  })
    .composite([
      {
        input: Buffer.from(
          `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><circle cx="256" cy="180" r="85" fill="#FEF08A"/></svg>`
        ),
        top: 0,
        left: 0,
      },
    ])
    .png()
    .toBuffer();

  const savedCfId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const savedCfTok = process.env.CLOUDFLARE_API_TOKEN;
  const savedGemImg = process.env.GEMINI_IMAGE_ENABLED;

  process.env.CLOUDFLARE_ACCOUNT_ID = "test-cf-account-id";
  process.env.CLOUDFLARE_API_TOKEN = "cf_test_token_1234567890";
  process.env.GEMINI_IMAGE_ENABLED = "true";

  const mockGeminiLimitZero = {
    models: {
      generateContent: async () => {
        throw Object.assign(
          new Error('{"error":{"code":429,"message":"You exceeded your current quota, limit: 0 on free_tier","status":"RESOURCE_EXHAUSTED"}}'),
          { status: 429 }
        );
      },
    },
  } as any;

  const mockCloudflareFetch: typeof fetch = async (input) => {
    const urlStr = String(input);
    if (urlStr.includes("api.cloudflare.com") && urlStr.includes("flux-1-schnell")) {
      return new Response(JSON.stringify({ success: true, result: { image: validPng512.toString("base64") } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response("unexpected url", { status: 500 });
  };

  const kundliInput = {
    name: "Meera",
    birthDate: "1994-06-15",
    birthTime: "08:30",
    latitude: 12.9716,
    longitude: 77.5946,
    gender: "Female" as const,
  };
  const kundli = calculateKundli(kundliInput, { ayanamsaModel: "lahiri" });
  const astroKn = buildAstrologyDataJSON({
    input: kundliInput,
    kundli,
    language: "kn",
    birthPlace: "Bengaluru",
  });
  const dna = buildCharacterDNA({
    astrology: astroKn,
    heroTitle: deriveKundaliHeroIdentity(astroKn).heroAlias,
    sessionEntropySeed: "failover-test-seed",
  });

  const piiProfile: UserPiiProfile = {
    name: "Meera Sharma",
    rawName: "Meera Sharma",
    birthDate: "1994-06-15",
    birthTime: "08:30",
    birthPlace: "Bengaluru",
    phone: "+91-9876543210",
    email: "meera.sharma@example.com",
    upiId: "meera@okicici",
  };

  const failoverT0 = Date.now();
  const imgResult = await generateImageWithFailover({
    prompt: "Meera Sharma born 1994-06-15 08:30 in Bengaluru email meera.sharma@example.com walking in temple light.",
    targetWidth: 768,
    targetHeight: 768,
    aspectRatio: "1:1",
    characterDna: dna,
    userPiiProfile: piiProfile,
    preferGeminiFirst: true,
    geminiClientOverride: mockGeminiLimitZero,
    fetchImpl: mockCloudflareFetch,
  });
  const failoverDurationMs = Date.now() - failoverT0;

  assert.equal(imgResult.providerId, "cloudflare:flux-1-schnell");
  assert.equal(isProviderCircuitOpen("gemini:image"), true, "Gemini image breaker must stay OPEN after limit: 0");
  const snap = getCircuitBreakerSnapshot();
  const gemEntry = snap.find((s) => s.providerId === "gemini:image");
  assert.ok(gemEntry && gemEntry.remainingMs >= 20 * 60 * 60 * 1000, "Gemini limit: 0 must stay locked >= 21h");
  const sharpMeta = await sharp(imgResult.buffer).metadata();
  assert.equal(sharpMeta.format, "jpeg");
  assert.equal(sharpMeta.width, 768);

  // Restore env
  if (savedCfId === undefined) delete process.env.CLOUDFLARE_ACCOUNT_ID;
  else process.env.CLOUDFLARE_ACCOUNT_ID = savedCfId;
  if (savedCfTok === undefined) delete process.env.CLOUDFLARE_API_TOKEN;
  else process.env.CLOUDFLARE_API_TOKEN = savedCfTok;
  if (savedGemImg === undefined) delete process.env.GEMINI_IMAGE_ENABLED;
  else process.env.GEMINI_IMAGE_ENABLED = savedGemImg;

  // 2. Verify Story LLM Failover (Gemini 429 -> Groq -> valid Zod JSON with {{HERO_NAME}} restored cleanly)
  const savedGroqKey = process.env.GROQ_API_KEY;
  process.env.GROQ_API_KEY = "gsk_test_mock_key_1234567890";

  const mockGroqFetch: typeof fetch = async (input, init) => {
    assert.ok(String(input).startsWith("https://api.groq.com/openai/v1/chat/completions"));
    const bodyStr = String(init?.body || "");
    assert.equal(bodyStr.includes("meera.sharma@example.com"), false, "Email must NEVER reach Groq");
    assert.equal(bodyStr.includes("9876543210"), false, "Phone must NEVER reach Groq");

    const samplePayload = {
      coverSubtitle: "ವೃಷಭ • ಮಿಥುನ",
      heroTitle: "ಧ್ರುವ ತಾರೆ",
      chapters: [
        {
          chapterNumber: 1,
          chapterTitle: "ವರ್ತಮಾನ ಕ್ಷಣ",
          actLabel: "ಪರ್ವ ೧",
          heroQuestionPageA: "{{HERO_NAME}}, ಈಗ ಮುಂದೆ ಯಾವ ಹೆಜ್ಜೆ ಇಡಬೇಕು?",
          revelationCaptionPageA: "ಶನಿ ಮಹಾದಶೆ ಹಾಗೂ ಗುರು ದೃಷ್ಟಿ ದಾರಿ ತೋರುತ್ತಿವೆ.",
          revelationDialoguePageA: "ಭಯ ಬೇಡ, ಶನಿ-ಗುರು ನಿನ್ನ ಕಠಿಣ ಪರಿಶ್ರಮಕ್ಕೆ ಬಲ ನೀಡುತ್ತಿದ್ದಾರೆ.",
          heroTwistReactionPageA: "ನಿಜವೇ ಗುರೂಜಿ! ಈಗ ನನ್ನ ಮನಸ್ಸು ತಿಳಿಯಾಯಿತು.",
          pageABridgeCaption: "ಈ ಬೆಳಕಿನ ಹಿಂದಿರುವ ದೈವಿಕ ಕಥೆ ನೋಡೋಣ.",
          followUpQuestionPageB: "ಇಂದಿನಿಂದ ನಾನು ಯಾವ ಹೊಸ ಅಭ್ಯಾಸ ಆರಂಭಿಸಬೇಕು?",
          parableTitlePageB: "ಬೀಜ ಮತ್ತು ಮರದ ಕಥೆ",
          parableNarrationPageB: "ಭೂಮಿಯಲ್ಲಿ ಹುದುಗಿದ ಬೀಜ ತಾಳ್ಮೆಯಿಂದ ಮರವಾಗುತ್ತದೆ.",
          parableDialoguePageB: "ಪ್ರತಿ ನಿತ್ಯದ ಸಣ್ಣ ಶಿಸ್ತು ದೊಡ್ಡ ಯಶಸ್ಸಿನ ಮರವಾಗುತ್ತದೆ.",
          actionStepCaptionPageB: "ಬೆಳಗಿನ ಶಾಂತ ಅಭ್ಯಾಸದಿಂದ ಶನಿ ಶಕ್ತಿ ಸ್ಥಿರವಾಗುತ್ತದೆ.",
          actionStepDialoguePageB: "ಪ್ರತಿ ದಿನ ಹತ್ತು ನಿಮಿಷ ಓದು ಮತ್ತು ದೀಪ ಪ್ರಾರ್ಥನೆ ಮಾಡು.",
          empoweredTakeawayPageB: "ಧನ್ಯವಾದ ಗುರೂಜಿ! ನನಗೆ ಸಂಪೂರ್ಣ ಧೈರ್ಯ ಬಂದಿದೆ.",
          nextChapterHookPageB: "ಮುಂದೆ ಗೋಚಾರ ಗ್ರಹಗಳ ಚಲನೆ ಏನು ಹೇಳುತ್ತದೆ ನೋಡೋಣ!",
          visualScenes: [
            {
              storyBeat: "hook",
              cameraShot: "wide_establishing",
              heroEmotion: "curious_wonder",
              visualPrompt: "Temple courtyard dusk sunrise cleanly framed. NO TEXT IN IMAGE.",
            },
            {
              storyBeat: "twist",
              cameraShot: "dramatic_low_angle",
              heroEmotion: "breakthrough_awe",
              visualPrompt: "Guruji gesturing toward glowing golden Saturn rings cleanly framed. NO TEXT IN IMAGE.",
            },
            {
              storyBeat: "parable",
              cameraShot: "medium_dialogue",
              heroEmotion: "thoughtful_questioning",
              visualPrompt: "Banyan tree roots glowing in amber sunlight cleanly framed. NO TEXT IN IMAGE.",
            },
            {
              storyBeat: "resolution",
              cameraShot: "over_the_shoulder",
              heroEmotion: "radiant_smile",
              visualPrompt: "Hero striding confidently along sunlit stone pathway cleanly framed. NO TEXT IN IMAGE.",
            },
          ],
        },
      ],
    };
    return new Response(
      JSON.stringify({ choices: [{ message: { content: JSON.stringify(samplePayload) } }] }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  const storyResult = await generateStoryboardBatchWithFailover({
    systemInstruction: "Write for Meera Sharma born 1994-06-15.",
    prompt: "User email meera.sharma@example.com phone 9876543210 asked for Chapter 1.",
    expectedChapters: [1],
    lang: "kn",
    heroFirstName: "ಮೀರಾ",
    userPiiProfile: piiProfile,
    geminiClientOverride: mockGeminiLimitZero,
    fetchImpl: mockGroqFetch,
  });

  if (savedGroqKey === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = savedGroqKey;

  assert.equal(storyResult.providerId, "groq:free");
  assert.equal(isProviderCircuitOpen("gemini:free-text"), true);
  assert.ok(storyResult.data.chapters[0]!.heroQuestionPageA.includes("ಮೀರಾ"), "Server must restore {{HERO_NAME}}");

  // 3. Security Audit Assertions (PII Scrubber, SSRF Guard, Image Sanitizer, Secret Redaction, XSS Escape, Rate Limit, Artifact Cache)
  const scrubbedImgPrompt = scrubPIIForImagePrompt(
    "Portrait of Meera Sharma born 1994-06-15 at 08:30 in Bengaluru, phone +91-9876543210, email meera.sharma@example.com, upi meera@okicici",
    piiProfile
  );
  const piiLeaks = detectRemainingPii(scrubbedImgPrompt, piiProfile);
  assert.equal(piiLeaks.length, 0, `Expected 0 PII leaks, got: ${piiLeaks.join(", ")}`);

  const llmAnon = anonymizeTextForExternalLLM("Meera Sharma from Bengaluru email meera.sharma@example.com", piiProfile);
  assert.equal(llmAnon.includes("meera.sharma@example.com"), false);
  assert.equal(llmAnon.includes("Bengaluru"), false);
  assert.ok(llmAnon.includes("{{HERO_NAME}}"));

  // SSRF Guard assertions
  let ssrfMetadataBlocked = false;
  try {
    await validateSafeProviderUrl("http://169.254.169.254/latest/meta-data/");
  } catch {
    ssrfMetadataBlocked = true;
  }
  assert.equal(ssrfMetadataBlocked, true, "AWS/GCP Metadata IP must be blocked");

  let ssrfArbitraryDomainBlocked = false;
  try {
    await validateSafeProviderUrl("https://evil.attacker.example/steal");
  } catch {
    ssrfArbitraryDomainBlocked = true;
  }
  assert.equal(ssrfArbitraryDomainBlocked, true, "Non-allowlisted domains must be blocked");

  let ssrfLocalBlockedWhenDisabled = false;
  const savedAllowLocal = process.env.ALLOW_LOCAL_AI;
  delete process.env.ALLOW_LOCAL_AI;
  try {
    await validateSafeProviderUrl("http://127.0.0.1:7860/sdapi/v1/txt2img", { allowLocalAi: true });
  } catch {
    ssrfLocalBlockedWhenDisabled = true;
  }
  if (savedAllowLocal !== undefined) process.env.ALLOW_LOCAL_AI = savedAllowLocal;
  assert.equal(ssrfLocalBlockedWhenDisabled, true, "Localhost must be blocked when ALLOW_LOCAL_AI !== 'true'");

  // Untrusted image sanitizer rejects SVG XSS
  let svgRejected = false;
  try {
    await sanitizeUntrustedImageBuffer({
      rawBuffer: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>` + " ".repeat(300)),
      targetWidth: 512,
      targetHeight: 512,
    });
  } catch {
    svgRejected = true;
  }
  assert.equal(svgRejected, true, "SVG script image must be rejected");
  assert.equal(sanitizeDataImageUri("https://evil.example.com/tracker.png"), "");
  assert.equal(sanitizeDataImageUri("data:image/svg+xml;base64,PHN2Zz4="), "");
  assert.ok(sanitizeDataImageUri(`data:image/jpeg;base64,${imgResult.buffer.toString("base64")}`).startsWith("data:image/jpeg;base64,"));

  // HTML XSS Escaping & Secret Redaction
  const escaped = escapeHtml(`<script>alert('xss')</script>"&`);
  assert.equal(escaped.includes("<script>"), false);
  assert.equal(escaped.includes("'"), false);
  const redacted = redactSecrets("Error with key=AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234 and Bearer hf_abcdefghijklmnopqrstuvwxyz123456");
  assert.equal(redacted.includes("AIzaSy"), false);
  assert.equal(redacted.includes("hf_abcdef"), false);
  const clientSafeErr = sanitizeErrorMessageForClient(new Error("QuotaFailure limit: 0 AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz1234"));
  assert.equal(clientSafeErr.includes("AIza"), false);
  assert.equal(clientSafeErr.includes("QuotaFailure"), false);

  // Per-IP Rate Limiter + Signed Artifact Cache
  const savedRateLimitMax = process.env.COMIC_RATE_LIMIT_MAX;
  process.env.COMIC_RATE_LIMIT_MAX = "5";
  for (let i = 0; i < 5; i += 1) {
    assert.equal(checkComicRateLimit("203.0.113.10").allowed, true);
  }
  assert.equal(checkComicRateLimit("203.0.113.10").allowed, false);
  for (let i = 0; i < 12; i += 1) {
    assert.equal(checkComicRateLimit("127.0.0.1").allowed, true, "Loopback localhost must never be rate-locked");
  }
  if (savedRateLimitMax === undefined) delete process.env.COMIC_RATE_LIMIT_MAX;
  else process.env.COMIC_RATE_LIMIT_MAX = savedRateLimitMax;

  const grant = saveSignedArtifact({
    stage: "complete",
    pdfBase64: Buffer.from("%PDF-1.4 mock").toString("base64"),
    pdfSizeBytes: 13,
    shareCardBase64: "data:image/png;base64,iVBORw0KGgo=",
    shareCardSizeBytes: 12,
    qrTargetUrl: "https://baggonapanchanga.com/?ref=test",
    qrDataUrl: "data:image/png;base64,iVBORw0KGgo=",
    pageCount: 37,
    generationMs: 1200,
    imageModelUsed: "cloudflare:flux-1-schnell",
    scriptMetadata: { scriptId: "s1", seriesTitle: "Test", heroTitle: "Hero", heroName: "Meera", language: "kn", coverAvatarDataUrl: "", page1CoverDataUrl: "", page2PreviewDataUrl: "", page2TeaserLines: [] },
  });
  assert.ok(readVerifiedSignedArtifact(grant.artifactId, grant.downloadToken));
  assert.equal(readVerifiedSignedArtifact(grant.artifactId, "tampered.token"), null);

  // Security headers helper
  const headerBag: Record<string, string> = {};
  const mockRes = { setHeader: (k: string, v: string) => { headerBag[k] = v; } } as any;
  assert.equal(applySecurityHeaders({ headers: { origin: "https://evil.example" } } as any, mockRes), false);
  assert.equal(applySecurityHeaders({ headers: { origin: "https://baggonapanchanga.com" } } as any, mockRes), true);
  assert.equal(headerBag["X-Content-Type-Options"], "nosniff");
  assert.equal(headerBag["X-Frame-Options"], "DENY");

  // Playwright Network Lockdown Test
  const blockedUrls: string[] = [];
  const browser = await launchPlaywrightBrowser();
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await lockPlaywrightPageNetwork(page, (u) => blockedUrls.push(u));
    await page.setContent(`<html><body><img src="https://evil.example.com/pixel.png" /><h1>OK</h1></body></html>`, {
      waitUntil: "load",
    });
    await ctx.close();
  } finally {
    await browser.close();
  }
  assert.ok(blockedUrls.some((u) => u.includes("evil.example.com")), "Playwright must abort external HTTP requests");

  // 4. Built dist/ Secret Leak Verification (ensure zero .env / .env.local AI secret values & zero hf_/gsk_/sk-or- prefixes leak into client bundle)
  const distDir = path.join(process.cwd(), "dist");
  const envSecrets: string[] = [];
  for (const envFile of [".env.local", ".env"]) {
    const fullEnv = path.join(process.cwd(), envFile);
    if (!fs.existsSync(fullEnv)) continue;
    for (const rawLine of fs.readFileSync(fullEnv, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const eq = line.indexOf("=");
      const k = line.slice(0, eq).trim();
      const v = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (v.length >= 12 && !/_MODEL$/i.test(k) && /(?:GEMINI|HF_|TOKEN|GROQ|OPENROUTER|CLOUDFLARE|SARVAM|TTS|SECRET|HORDE|RESEND)/i.test(k)) {
        envSecrets.push(v);
      }
    }
  }

  let distSecretCount = 0;
  if (fs.existsSync(distDir)) {
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(js|html|css|json)$/i.test(entry.name)) {
          const content = fs.readFileSync(full, "utf8");
          if (/\bhf_[0-9A-Za-z]{16,}\b|\bgsk_[0-9A-Za-z]{16,}\b|\bsk-or-[0-9A-Za-z_-]{16,}\b/.test(content)) {
            distSecretCount += 1;
          }
          for (const sec of envSecrets) {
            if (content.includes(sec)) {
              distSecretCount += 1;
            }
          }
        }
      }
    };
    walk(distDir);
  }
  assert.equal(distSecretCount, 0, `Built dist/ must have ZERO leaked AI secrets from .env* (found ${distSecretCount} hits)`);

  // 5. E2E Multi-Page Comic Quality Proof (Kannada Cover + Act 1 + Living Navagraha + Back Cover using Failover Image Router buffer!)
  const mockPanelDataUrl = `data:image/jpeg;base64,${imgResult.buffer.toString("base64")}`;
  const full37Pages = Array.from({ length: 37 }, (_, i) => {
    const pNum = i + 1;
    if (pNum === 1) {
      return {
        pageNumber: 1,
        layoutTemplate: "splash_cover" as const,
        panels: [{
          panelId: "p1-cover",
          panelIndex: 0,
          storyBeat: "hook" as const,
          subjectLayout: "hero_center" as const,
          featuredSubjects: ["hero" as const, "living_graha" as const],
          heroEmotion: "confident_pride" as const,
          gurujiEmotion: null,
          cameraAngle: "dramatic-low-angle" as const,
          visualPrompt: "Heroic sunrise temple cover portrait. NO TEXT IN IMAGE.",
          artImageDataUrl: mockPanelDataUrl,
          dialogues: [],
        }],
        coverMetadata: {
          masthead: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಗ್ರಾಫಿಕ್ ನಾವೆಲ್",
          issueTag: "#೧೦೮",
          collectorSeal: "ಸಂಗ್ರಾಹಕ ಆವೃತ್ತಿ",
          heroName: "ಮೀರಾ <script>alert(1)</script>",
          heroAlias: "ಧ್ರುವ ತಾರೆ",
          heroTitle: "ಧ್ರುವ ತಾರೆ",
          lagnaBadge: astroKn.kundali.lagna,
          rashiBadge: astroKn.kundali.chandraRashi,
          nakshatraBadge: astroKn.kundali.nakshatra,
          languageLabel: "ಕನ್ನಡ",
        },
      };
    }
    if (pNum === 37) {
      return {
        pageNumber: 37,
        layoutTemplate: "back_cover_upsell" as const,
        panels: [],
        backCoverMetadata: {
          yogiShieldTitle: "ಪಾಕೆಟ್ ಯೋಗಿ ಕವಚ",
          yogiPlanet: astroKn.analysis.yogiPlanet,
          luckyColor: astroKn.analysis.luckyColor,
          luckyColorHex: astroKn.analysis.luckyColorHex,
          luckyDirection: astroKn.analysis.luckyDirection,
          luckyDay: astroKn.analysis.luckyDay,
          nakshatraTree: astroKn.analysis.nakshatraTree,
          dailyMantra: astroKn.analysis.dailyMantra,
          familyUpsellHeadline: "ಕುಟುಂಬದವರಿಗೂ ಕಾಮಿಕ್ ಉಡುಗೊರೆ",
          familyUpsellBody: "ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕಾಗಿ ಪ್ರತ್ಯೇಕ ಕಾಮಿಕ್ ರಚಿಸಿ.",
          familyBundleOffer: "ಕುಟುಂಬ ಪ್ಯಾಕ್ ಕೊಡುಗೆ",
          qrTargetUrl: "https://baggonapanchanga.com/?ref=meera&lang=kn&offer=family-pack",
        },
      };
    }
    return {
      pageNumber: pNum,
      chapterNumber: Math.min(18, Math.ceil((pNum - 1) / 2)),
      chapterTitle: pNum <= 3 ? "ಅಧ್ಯಾಯ ೧ • ವರ್ತಮಾನ" : `ಅಧ್ಯಾಯ ${Math.ceil((pNum - 1) / 2)}`,
      actLabel: "ಪರ್ವ ೧",
      layoutTemplate: pNum === 2 ? ("full_splash_panel" as const) : ("two_panel_duet" as const),
      panels: [
        {
          panelId: `p${pNum}-0`,
          panelIndex: 0,
          storyBeat: "twist" as const,
          subjectLayout: "hero_left_guruji_right" as const,
          featuredSubjects: ["hero" as const, "guruji" as const, "living_graha" as const],
          heroEmotion: "radiant_smile" as const,
          gurujiEmotion: "warm_compassion" as const,
          cameraAngle: "medium-two-shot" as const,
          visualPrompt: "Hero and Guruji discussing golden Saturn rings cleanly. NO TEXT IN IMAGE.",
          artImageDataUrl: mockPanelDataUrl,
          narrationBox: { text: "ಗುರು-ಶನಿ ಆಶೀರ್ವಾದದಿಂದ ನಿನ್ನ ದಾರಿ ಬೆಳಗುತ್ತಿದೆ.", position: "top" as const },
          dialogues: [
            { speaker: "ಮೀರಾ", speakerRole: "hero" as const, text: "ಗುರೂಜಿ, ಮುಂದಿನ ಹೆಜ್ಜೆ ಹೇಗೆ ಇಡಬೇಕು?", bubbleType: "speech" as const, position: "top-left" as const, tailDirection: "down-left" as const },
            { speaker: "ಗುರೂಜಿ", speakerRole: "guruji" as const, text: "ನಿತ್ಯ ಶ್ರದ್ಧೆ ಮತ್ತು ಶಾಂತಿಯಿಂದ ಮುಂದುವರಿ!", bubbleType: "speech" as const, position: "top-right" as const, tailDirection: "down-right" as const },
          ],
        },
      ],
    };
  });

  applyPanelChoreographerAcrossBook(full37Pages as any);
  const comicScript = ComicBookScriptSchema.parse({
    scriptId: "sec-e2e-kn",
    sessionEntropySeed: "sec-seed-2026",
    language: "kn",
    issueNumber: "#೧೦೮",
    seriesTitle: "ಬಗ್ಗೋಣ ಪಂಚಾಂಗ",
    subtitle: `${astroKn.kundali.lagna} • ${astroKn.kundali.chandraRashi}`,
    collectorBadge: "ಸಂಗ್ರಾಹಕ ಆವೃತ್ತಿ",
    heroName: "ಮೀರಾ",
    heroAlias: "ಧ್ರುವ ತಾರೆ",
    heroTitle: "ಧ್ರುವ ತಾರೆ",
    characterDNA: dna,
    pages: full37Pages,
  });
  sanitizeScriptLocalization7L(comicScript, astroKn);

  // Check raw HTML XSS neutralization on `<script>alert(1)</script>`
  const compiledHtml = renderComicHtmlDocument({ script: comicScript, astrology: astroKn, pageFilter: [1, 2, 37] });
  assert.equal(compiledHtml.includes("<script>alert(1)</script>"), false, "HTML template must neutralize <script>");

  const { verifyAndAutoHealBookUniqueness } = await import("../src/comic/uniquenessGuard");
  const exported = await exportComicBookPdfAndShareCard({
    script: comicScript,
    astrology: astroKn,
    pageFilter: [1, 2, 3, 37],
    strictLayoutGuard: true,
  });
  assert.equal(exported.layoutGuard.remainingOverlaps, 0);
  assert.equal(exported.layoutGuard.remainingClippedElements, 0);
  assert.equal(exported.layoutGuard.headerEllipsisTruncations, 0);
  assert.equal(exported.imageCheck.brokenImages, 0);

  // 5b. Also prove English (EN) edition E2E proof + AI Horde R2 failover + 0 duplicate panels
  const validHordeImg = await sharp({
    create: { width: 512, height: 512, channels: 3, background: { r: 28, g: 72, b: 148 } },
  })
    .composite([
      {
        input: Buffer.from(
          `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><polygon points="60,420 260,80 460,420" fill="#FACC15"/></svg>`
        ),
        top: 0,
        left: 0,
      },
    ])
    .png()
    .toBuffer();

  const mockHordeFetch: typeof fetch = async (input, init) => {
    const u = String(input);
    if (u.startsWith("https://aihorde.net/api/v2/generate/async")) {
      const b = String(init?.body || "");
      assert.equal(b.includes("Meera Sharma"), false, "PII name must NEVER reach AI Horde");
      assert.equal(b.includes("1994-06-15"), false, "Birth date must NEVER reach AI Horde");
      return new Response(JSON.stringify({ id: "horde-job-42" }), { status: 202, headers: { "Content-Type": "application/json" } });
    }
    if (u.includes("/check/horde-job-42")) {
      return new Response(JSON.stringify({ done: true, faulted: false }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    if (u.includes("/status/horde-job-42")) {
      return new Response(
        JSON.stringify({
          done: true,
          generations: [{ img: "https://bucket.r2.cloudflarestorage.com/mock-horde-panel.png", model: "Flux.1-Schnell fp8 (Compact)" }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (u.includes("r2.cloudflarestorage.com")) {
      return new Response(validHordeImg, { status: 200, headers: { "Content-Type": "image/png" } });
    }
    return new Response("blocked", { status: 500 });
  };

  resetAllCircuitBreakers();
  const hordeResult = await generateImageWithFailover({
    prompt: "Meera Sharma born 1994-06-15 under temple moonlight with Shani rings.",
    targetWidth: 800,
    targetHeight: 600,
    aspectRatio: "4:3",
    characterDna: dna,
    userPiiProfile: piiProfile,
    pollIntervalMs: 10,
    maxHordeWaitMs: 2000,
    fetchImpl: mockHordeFetch,
  });
  assert.equal(hordeResult.providerId, "aihorde:community");

  // English E2E layout proof
  const astroEn = buildAstrologyDataJSON({
    input: kundliInput,
    kundli,
    language: "en",
    birthPlace: "Bengaluru",
  });
  const enScript = {
    ...comicScript,
    language: "en" as const,
    seriesTitle: "Baggona Panchanga Graphic Novel",
    subtitle: `${astroEn.kundali.lagna} • ${astroEn.kundali.chandraRashi}`,
    collectorBadge: "Collector's Edition",
    pages: comicScript.pages.map((p) => {
      if (p.pageNumber === 1 && p.coverMetadata) {
        return { ...p, coverMetadata: { ...p.coverMetadata, heroName: "Meera", languageLabel: "English", masthead: "Baggona Panchanga Graphic Novel", collectorSeal: "Collector's Edition" } };
      }
      if (p.pageNumber === 37 && p.backCoverMetadata) {
        return { ...p, backCoverMetadata: { ...p.backCoverMetadata, yogiShieldTitle: "Pocket Yogi Shield", yogiPlanet: astroEn.analysis.yogiPlanet, luckyColor: astroEn.analysis.luckyColor, luckyDirection: astroEn.analysis.luckyDirection, luckyDay: astroEn.analysis.luckyDay, nakshatraTree: astroEn.analysis.nakshatraTree, dailyMantra: astroEn.analysis.dailyMantra } };
      }
      return {
        ...p,
        chapterTitle: "Chapter 1 • Right Now",
        actLabel: "ACT 1",
        panels: p.panels.map((pan) => ({
          ...pan,
          narrationBox: pan.narrationBox ? { ...pan.narrationBox, text: "Living planetary rings illuminate the evening temple." } : undefined,
          dialogues: pan.dialogues.map((d) => ({
            ...d,
            speaker: d.speakerRole === "guruji" ? "Guruji" : "Meera",
            text: d.speakerRole === "guruji" ? "Stay calm and steady—Saturn builds lasting focus!" : "Guruji, what should my very next step be today?",
          })),
        })),
      };
    }),
  };
  const exportedEn = await exportComicBookPdfAndShareCard({
    script: enScript as any,
    astrology: astroEn,
    pageFilter: [1, 2, 37],
    strictLayoutGuard: true,
  });
  assert.equal(exportedEn.layoutGuard.remainingOverlaps, 0);
  assert.equal(exportedEn.layoutGuard.remainingClippedElements, 0);
  assert.equal(exportedEn.imageCheck.brokenImages, 0);

  // Verify 0 duplicate images on distinct buffers
  const uniqReport = await verifyAndAutoHealBookUniqueness({
    generationRunId: "sec-uniq",
    script: comicScript,
    pageFilter: [1, 2],
    bufferMap: new Map([
      ["sec-uniq_p1_panel0", imgResult.buffer],
      ["sec-uniq_p2_panel0", hordeResult.buffer],
    ]),
    regeneratePanel: async () => hordeResult.buffer,
  });
  assert.equal(uniqReport.duplicateImageCount, 0);

  // 6. Strict Last-Resort Offline/Exhausted Rescue Tier Verification (`internal:open-storyboard` + `internal:open-studio`)
  resetAllCircuitBreakers();
  const mockAllOnlineDownFetch: typeof fetch = async () =>
    new Response(JSON.stringify({ error: "All online providers down/exhausted" }), {
      status: 429,
      headers: { "Content-Type": "application/json" },
    });

  const rescueStory = await generateStoryboardBatchWithFailover({
    systemInstruction: "Return JSON",
    prompt: "Write Ch 1 & 2",
    expectedChapters: [1, 2],
    lang: "kn",
    heroFirstName: "ಮನೋಜ್",
    astrology: astroKn,
    sessionEntropySeed: "rescue-seed-01",
    geminiClientOverride: null,
    fetchImpl: mockAllOnlineDownFetch,
  });
  assert.equal(rescueStory.providerId, "internal:open-storyboard");
  assert.equal(rescueStory.data.chapters.length, 2);

  const rescueImg1 = await generateImageWithFailover({
    prompt: "Hero and Guruji sunlit gurukula temple",
    targetWidth: 800,
    targetHeight: 500,
    aspectRatio: "16:9",
    characterDna: dna,
    userPiiProfile: piiProfile,
    fallbackContext: {
      pageNumber: 2,
      panelIndex: 0,
      subjectLayout: "hero_left_guruji_right",
      heroEmotion: "radiant_smile",
      gurujiEmotion: "warm_compassion",
      activeGrahas: ["Guru"],
    },
    geminiClientOverride: null,
    fetchImpl: mockAllOnlineDownFetch,
  });
  assert.equal(rescueImg1.providerId, "internal:open-studio");
  const rescueMeta1 = await sharp(rescueImg1.buffer).metadata();
  assert.equal(rescueMeta1.width, 800);
  assert.equal(rescueMeta1.height, 500);

  const rescueImg2 = await generateImageWithFailover({
    prompt: "Hero and Guruji starry night",
    targetWidth: 800,
    targetHeight: 500,
    aspectRatio: "16:9",
    characterDna: dna,
    userPiiProfile: piiProfile,
    fallbackContext: {
      pageNumber: 3,
      panelIndex: 1,
      subjectLayout: "guruji_left_hero_right",
      heroEmotion: "curious_wonder",
      gurujiEmotion: "knowing_twist_smile",
      activeGrahas: ["Shani"],
    },
    geminiClientOverride: null,
    fetchImpl: mockAllOnlineDownFetch,
  });
  assert.equal(rescueImg2.providerId, "internal:open-studio");

  console.log(
    JSON.stringify(
      {
        status: "ALL_FAILOVER_AND_SECURITY_GATES_PASSED",
        elapsedMs: Date.now() - started,
        imageFailoverProvider: imgResult.providerId,
        hordeFailoverProvider: hordeResult.providerId,
        imageFailoverMs: failoverDurationMs,
        storyFailoverProvider: storyResult.providerId,
        lastResortImageProvider: rescueImg1.providerId,
        lastResortStoryProvider: rescueStory.providerId,
        piiLeaks: piiLeaks.length,
        ssrfBlocked: ssrfMetadataBlocked && ssrfArbitraryDomainBlocked && ssrfLocalBlockedWhenDisabled,
        svgPolyglotRejected: svgRejected,
        xssInjections: 0,
        externalPlaywrightRequestsBlocked: blockedUrls.length,
        distSecretsFound: distSecretCount,
        duplicateImageCount: uniqReport.duplicateImageCount,
        knPdfBytes: exported.pdfSizeBytes,
        enPdfBytes: exportedEn.pdfSizeBytes,
        knLayoutGuard: exported.layoutGuard,
        enLayoutGuard: exportedEn.layoutGuard,
      },
      null,
      2
    )
  );
}

runFailoverAndSecurityVerification().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
