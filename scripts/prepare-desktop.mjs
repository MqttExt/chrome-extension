// Stages the desktop app in build/desktop from the static export in out/:
//   build/desktop/main.mjs      Electron main process (from desktop/main.mjs)
//   build/desktop/renderer/     the web app, without the Chrome-only files
//   build/desktop/package.json  generated, with no dependencies, so the
//                               packaged app ships only what it runs.
// Run `npm run build` first.
import { access, cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const outputDir = path.join(root, "out");
const stageDir = path.join(root, "build", "desktop");
const chromeOnlyFiles = new Set(["manifest.json", "background.js"]);

try {
  await access(path.join(outputDir, "index.html"));
} catch {
  console.error("out/index.html not found. Run `npm run build` before preparing the desktop app.");
  process.exit(1);
}

const manifest = JSON.parse(await readFile(path.join(root, "public", "manifest.json"), "utf8"));

await rm(stageDir, { recursive: true, force: true });
await mkdir(stageDir, { recursive: true });

await cp(outputDir, path.join(stageDir, "renderer"), {
  recursive: true,
  filter: (source) => !chromeOnlyFiles.has(path.relative(outputDir, source)),
});
await cp(path.join(root, "desktop", "main.mjs"), path.join(stageDir, "main.mjs"));

await writeFile(
  path.join(stageDir, "package.json"),
  `${JSON.stringify(
    {
      name: "mqtt-ext",
      productName: "MQTT Ext",
      version: manifest.version,
      description: manifest.description,
      author: "MQTT Ext",
      license: "MIT",
      type: "module",
      main: "main.mjs",
    },
    null,
    2,
  )}\n`,
);

console.log(`Desktop app ${manifest.version} staged in build/desktop/`);
