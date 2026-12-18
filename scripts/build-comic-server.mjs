import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const entryFile = path.join(rootDir, "src", "comic", "comicPipelineServer.ts");
const outFile = path.join(rootDir, "lib", "comicPipelineServer.cjs");
const esbuildBin = path.join(
  rootDir,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "esbuild.cmd" : "esbuild"
);

if (!fs.existsSync(esbuildBin)) {
  if (fs.existsSync(outFile)) {
    console.log("[build-comic-server] esbuild binary missing; keeping prebuilt", outFile);
    process.exit(0);
  }
  throw new Error(`esbuild binary not found at ${esbuildBin} and no prebuilt bundle exists`);
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
execFileSync(
  esbuildBin,
  [
    entryFile,
    "--bundle",
    "--platform=node",
    "--target=node20",
    "--format=cjs",
    "--minify-whitespace",
    "--minify-syntax",
    "--external:sharp",
    "--external:playwright",
    "--external:playwright-core",
    "--external:fsevents",
    `--outfile=${outFile}`,
  ],
  { stdio: "inherit" }
);
