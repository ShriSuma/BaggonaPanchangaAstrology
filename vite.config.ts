import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
  envPrefix: ["VITE_PUBLIC_", "VITE_GOOGLE_MAPS_", "VITE_RAZORPAY_"],
  server: {
    proxy: {
      "/api/sunrise-sunset": {
        target: "https://api.sunrise-sunset.org",
        changeOrigin: true,
        rewrite: (path) => {
          const q = path.includes("?") ? path.slice(path.indexOf("?")) : "";
          return `/json${q}`;
        }
      }
    }
  },
  build: {
    sourcemap: "hidden",
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name].[hash].js",
        chunkFileNames: "assets/[name].[hash].js",
        assetFileNames: "assets/[name].[hash].[ext]"
      }
    }
  },
  plugins: [
    react(),
    {
      name: "dev-translate-api",
      configureServer(server) {
        server.middlewares.use("/api/translate", async (req, res) => {
          if (req.method === "OPTIONS") {
            res.statusCode = 204;
            res.end();
            return;
          }
          if (req.method !== "POST") {
            res.statusCode = 405;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Method not allowed" }));
            return;
          }
          try {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(chunk as Buffer);
            }
            const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
              texts?: string[];
              target?: string;
              source?: string;
            };
            const texts = Array.isArray(body.texts) ? body.texts.map(String) : [];
            const target = String(body.target ?? "en").split("-")[0];
            const source = String(body.source ?? "en").split("-")[0];
            if (!texts.length) {
              res.statusCode = 400;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "texts array required" }));
              return;
            }
            if (env.GOOGLE_TRANSLATE_API_KEY) {
              process.env.GOOGLE_TRANSLATE_API_KEY = env.GOOGLE_TRANSLATE_API_KEY;
            }
            // @ts-expect-error shared server helper has .mjs types beside lib/translateCore.mjs
            const { translateTextsServer } = await import("./lib/translateCore.mjs");
            const translations = await translateTextsServer(texts, target, source);
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                translations,
                provider: env.GOOGLE_TRANSLATE_API_KEY ? "google" : "gtx"
              })
            );
          } catch (e) {
            res.statusCode = 502;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }));
          }
        });
        server.middlewares.use("/api/kundli-narrative", async (req, res) => {
          if (req.method === "OPTIONS") {
            res.statusCode = 204;
            res.end();
            return;
          }
          if (req.method !== "POST") {
            res.statusCode = 405;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Method not allowed" }));
            return;
          }
          try {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(chunk as Buffer);
            }
            const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
              factSheet?: { houses?: unknown[] };
              lang?: string;
            };
            if (env.GEMINI_API_KEY) process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
            if (env.OPENAI_API_KEY) process.env.OPENAI_API_KEY = env.OPENAI_API_KEY;
            // @ts-expect-error server helper
            const { generateHouseNarrativesServer } = await import("./lib/kundliNarrativeCore.mjs");
            const lang = String(body.lang ?? "en").split("-")[0];
            const houses = await generateHouseNarrativesServer(body.factSheet, lang, {
              ...process.env,
              GEMINI_API_KEY: env.GEMINI_API_KEY ?? process.env.GEMINI_API_KEY,
              OPENAI_API_KEY: env.OPENAI_API_KEY ?? process.env.OPENAI_API_KEY,
              GEMINI_MODEL: env.GEMINI_MODEL,
              OPENAI_MODEL: env.OPENAI_MODEL
            });
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ houses }));
          } catch (e) {
            res.statusCode = 502;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }));
          }
        });
        server.middlewares.use("/api/premium-pdf-narrative", async (req, res) => {
          if (req.method === "OPTIONS") {
            res.statusCode = 204;
            res.end();
            return;
          }
          if (req.method !== "POST") {
            res.statusCode = 405;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Method not allowed" }));
            return;
          }
          try {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(chunk as Buffer);
            }
            const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
              prediction?: any;
              lang?: string;
            };
            if (env.GEMINI_API_KEY) process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
            if (env.OPENAI_API_KEY) process.env.OPENAI_API_KEY = env.OPENAI_API_KEY;
            // @ts-expect-error server helper
            const { generatePremiumPDFNarrative } = await import("./lib/premiumPdfCore.mjs");
            const lang = String(body.lang ?? "en").split("-")[0];
            const narrative = await generatePremiumPDFNarrative(body.prediction, lang, {
              ...process.env,
              GEMINI_API_KEY: env.GEMINI_API_KEY ?? process.env.GEMINI_API_KEY,
              OPENAI_API_KEY: env.OPENAI_API_KEY ?? process.env.OPENAI_API_KEY,
              GEMINI_MODEL: env.GEMINI_MODEL,
              OPENAI_MODEL: env.OPENAI_MODEL
            });
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ narrative }));
          } catch (e) {
            res.statusCode = 502;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }));
          }
        });
        
        server.middlewares.use("/api/notify", async (req, res) => {
          try {
            if (req.method === "OPTIONS") {
              res.statusCode = 204;
              res.end();
              return;
            }
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(chunk as Buffer);
            }
            const bodyStr = Buffer.concat(chunks).toString("utf8");
            let parsedBody: any = {};
            try {
              parsedBody = bodyStr ? JSON.parse(bodyStr) : {};
            } catch (e) {
              parsedBody = bodyStr;
            }
            (req as any).body = parsedBody;

            if (env.RESEND_API_KEY) process.env.RESEND_API_KEY = env.RESEND_API_KEY;
            if (env.BREVO_API_KEY) process.env.BREVO_API_KEY = env.BREVO_API_KEY;

            // @ts-expect-error local dev proxy for Vercel API
            const handlerModule = await import("./api/notify.ts");
            (res as any).status = (code: number) => {
              res.statusCode = code;
              return res;
            };
            (res as any).json = (body: any) => {
              if (res.writableEnded || res.finished) return res;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(body));
              return res;
            };
            (res as any).send = (body: string) => {
              if (res.writableEnded || res.finished) return res;
              res.end(body);
              return res;
            };

            await handlerModule.default(req, res);
          } catch (e) {
            if (!res.writableEnded && !res.finished) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }));
            }
          }
        });

        server.middlewares.use("/api/calendar", async (req, res) => {
          try {
            // @ts-expect-error local dev proxy for Vercel API
            const handlerModule = await import("../api/calendar.ts");
            const url = new URL(req.url || "/", `http://${req.headers.host}`);
            (req as any).query = Object.fromEntries(url.searchParams.entries());
            
            // Mock Vercel response object for simple send()
            (res as any).status = (code: number) => {
              res.statusCode = code;
              return res;
            };
            (res as any).send = (body: string) => {
              if (res.writableEnded || res.finished) return res;
              res.end(body);
              return res;
            };
            (res as any).json = (body: any) => {
              if (res.writableEnded || res.finished) return res;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(body));
              return res;
            };
            
            await handlerModule.default(req, res);
          } catch (e) {
            if (!res.writableEnded && !res.finished) {
              res.statusCode = 502;
              res.setHeader("Content-Type", "text/plain");
              res.end(e instanceof Error ? e.message : String(e));
            }
          }
        });

        server.middlewares.use("/api/verify-payment", async (req, res) => {
          try {
            if (req.method === "OPTIONS") {
              res.statusCode = 204;
              res.end();
              return;
            }
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(chunk as Buffer);
            }
            const bodyStr = Buffer.concat(chunks).toString("utf8");
            let parsedBody: any = {};
            try {
              parsedBody = bodyStr ? JSON.parse(bodyStr) : {};
            } catch {
              parsedBody = bodyStr;
            }
            (req as any).body = parsedBody;

            // @ts-expect-error local dev proxy for Vercel API
            const handlerModule = await import("./api/verify-payment.ts");
            (res as any).status = (code: number) => {
              res.statusCode = code;
              return res;
            };
            (res as any).json = (body: any) => {
              if (res.writableEnded || res.finished) return res;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(body));
              return res;
            };

            await handlerModule.default(req, res);
          } catch (e) {
            if (!res.writableEnded && !res.finished) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }));
            }
          }
        });

        server.middlewares.use("/api/payment-webhook", async (req, res) => {
          try {
            if (req.method === "OPTIONS") {
              res.statusCode = 204;
              res.end();
              return;
            }
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(chunk as Buffer);
            }
            const bodyStr = Buffer.concat(chunks).toString("utf8");
            let parsedBody: any = {};
            try {
              parsedBody = bodyStr ? JSON.parse(bodyStr) : {};
            } catch {
              parsedBody = bodyStr;
            }
            (req as any).body = parsedBody;

            // @ts-expect-error local dev proxy for Vercel API
            const handlerModule = await import("./api/payment-webhook.ts");
            (res as any).status = (code: number) => {
              res.statusCode = code;
              return res;
            };
            (res as any).json = (body: any) => {
              if (res.writableEnded || res.finished) return res;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(body));
              return res;
            };

            await handlerModule.default(req, res);
          } catch (e) {
            if (!res.writableEnded && !res.finished) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }));
            }
          }
        });

        server.middlewares.use("/api/razorpay-checkout", async (req, res) => {
          try {
            if (req.method === "OPTIONS") {
              res.statusCode = 204;
              res.end();
              return;
            }
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(chunk as Buffer);
            }
            const bodyStr = Buffer.concat(chunks).toString("utf8");
            try {
              (req as any).body = bodyStr ? JSON.parse(bodyStr) : {};
            } catch {
              (req as any).body = {};
            }
            if (env.RAZORPAY_KEY_ID) process.env.RAZORPAY_KEY_ID = env.RAZORPAY_KEY_ID;
            if (env.VITE_RAZORPAY_KEY_ID) process.env.VITE_RAZORPAY_KEY_ID = env.VITE_RAZORPAY_KEY_ID;
            if (env.RAZORPAY_KEY_SECRET) process.env.RAZORPAY_KEY_SECRET = env.RAZORPAY_KEY_SECRET;
            // @ts-expect-error local dev proxy for Vercel API
            const handlerModule = await import("./api/razorpay-checkout.ts");
            (res as any).status = (code: number) => {
              res.statusCode = code;
              return res;
            };
            (res as any).json = (body: any) => {
              if (res.writableEnded || res.finished) return res;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(body));
              return res;
            };
            await handlerModule.default(req, res);
          } catch (e) {
            if (!res.writableEnded && !res.finished) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }));
            }
          }
        });

        server.middlewares.use("/api/indic-tts", async (req, res) => {
          if (req.method === "OPTIONS") {
            res.statusCode = 204;
            res.end();
            return;
          }
          if (req.method !== "POST") {
            res.statusCode = 405;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Method not allowed" }));
            return;
          }
          try {
            const chunks: Buffer[] = [];
            for await (const chunk of req) {
              chunks.push(chunk as Buffer);
            }
            const body = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
              text?: string;
              lang?: string;
            };
            if (!body.text) {
              res.statusCode = 400;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "text required" }));
              return;
            }
            const { generateIndicTtsAudioServer } = await import("./lib/indicTtsCore.mjs");
            const audioUrl = await generateIndicTtsAudioServer(body.text, body.lang || "kn", env.VITE_HF_API_KEY);
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ audioUrl }));
          } catch (e) {
            res.statusCode = 502;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }));
          }
        });

        server.middlewares.use("/api/generate-comic-pdf", async (req, res) => {
          try {
            const serverKeys = [
              "GEMINI_API_KEY",
              "GEMINI_IMAGE_ENABLED",
              "GEMINI_IMAGE_MODEL",
              "CLOUDFLARE_ACCOUNT_ID",
              "CLOUDFLARE_API_TOKEN",
              "GROQ_API_KEY",
              "OPENROUTER_API_KEY",
              "HF_TOKEN",
              "HF_IMAGE_MODEL",
              "AI_HORDE_API_KEY",
              "ALLOW_LOCAL_AI",
              "LOCAL_IMAGE_API_URL",
              "LOCAL_LLM_API_URL",
              "LOCAL_LLM_MODEL",
              "COMIC_ARTIFACT_SECRET",
              "COMIC_RATE_LIMIT_MAX",
              "COMIC_RATE_LIMIT_WINDOW_MS",
              "COMIC_ALLOWED_ORIGINS",
              "CHROMIUM_EXECUTABLE_PATH",
              "COMIC_PDF_WORKER_URL",
              "COMIC_PDF_WORKER_TOKEN",
            ];
            for (const key of serverKeys) {
              if (!process.env[key] && env[key]) {
                process.env[key] = env[key];
              }
            }
            if (!process.env.GEMINI_API_KEY && env.VITE_GEMINI_API_KEY) {
              process.env.GEMINI_API_KEY = env.VITE_GEMINI_API_KEY;
            }
            if (!process.env.HF_TOKEN && env.VITE_HF_API_KEY) {
              process.env.HF_TOKEN = env.VITE_HF_API_KEY;
            }
            const mod = (await server.ssrLoadModule("/src/comic/comicPipelineServer.ts")) as {
              handleGenerateComicPdfRequest: (r: unknown, s: unknown) => Promise<void>;
            };
            await mod.handleGenerateComicPdfRequest(req, res);
          } catch (e) {
            if (!res.writableEnded) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "Comic generation engine unavailable" }));
            }
          }
        });
      }
    },
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      manifestFilename: "manifest.json",
      injectRegister: "auto",
      registerType: "autoUpdate",
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,json,woff2}"],
        maximumFileSizeToCacheInBytes: 50000000
      },
      manifest: {
        name: "Baggona Panchanga Astrology",
        short_name: "Baggona Astrology",
        display: "standalone",
        theme_color: "#FF9933",
        background_color: "#FFF8F0",
        icons: [
          {
            src: "/icons/192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/icons/512.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })
  ]
  };
});
