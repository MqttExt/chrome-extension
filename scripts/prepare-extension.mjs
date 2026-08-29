import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const outputDir = path.resolve("out");
const nextDir = path.join(outputDir, "_next");
const assetsDir = path.join(outputDir, "next-assets");

await rm(assetsDir, { recursive: true, force: true });
await rename(nextDir, assetsDir);

async function processDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const filePath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      await processDirectory(filePath);
      continue;
    }

    if (entry.name.startsWith("__next.")) {
      await rm(filePath);
      continue;
    }

    if (!/\.(?:html|txt|js|css|json|map)$/.test(entry.name)) continue;

    const source = await readFile(filePath, "utf8");
    const updated = source
      .replaceAll("./_next/", "./next-assets/")
      .replaceAll("/_next/", "/next-assets/")
      .replaceAll('\\"_next\\"', '\\"next-assets\\"');

    if (updated !== source) await writeFile(filePath, updated);
  }
}

await processDirectory(outputDir);

const renamedParts = new Map();

async function sanitizeNames(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const oldPath = path.join(directory, entry.name);
    if (entry.isDirectory()) await sanitizeNames(oldPath);

    if (!entry.name.startsWith("_")) continue;

    const safeName = `next-${entry.name.replace(/^_+/, "")}`;
    await rename(oldPath, path.join(directory, safeName));
    renamedParts.set(entry.name, safeName);
  }
}

await sanitizeNames(outputDir);

async function updateRenamedReferences(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await updateRenamedReferences(filePath);
      continue;
    }
    if (!/\.(?:html|txt|js|css|json|map)$/.test(entry.name)) continue;

    const source = await readFile(filePath, "utf8");
    let updated = source;
    for (const [oldPart, safePart] of renamedParts) {
      updated = updated.replaceAll(oldPart, safePart);
    }
    if (updated !== source) await writeFile(filePath, updated);
  }
}

await updateRenamedReferences(outputDir);

const inlineScriptDir = path.join(outputDir, "next-assets", "inline-scripts");
await mkdir(inlineScriptDir, { recursive: true });

async function externalizeInlineScripts(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (filePath !== inlineScriptDir) await externalizeInlineScripts(filePath);
      continue;
    }
    if (!entry.name.endsWith(".html")) continue;

    const source = await readFile(filePath, "utf8");
    let scriptIndex = 0;
    const pageName = path.basename(entry.name, ".html").replace(/[^a-z0-9-]/gi, "-");
    const matches = [...source.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    let updated = source;

    for (const match of matches) {
      const scriptName = `${pageName}-${scriptIndex++}.js`;
      const scriptPath = path.join(inlineScriptDir, scriptName);
      const relativeScriptPath = path
        .relative(path.dirname(filePath), scriptPath)
        .replaceAll("\\", "/");

      await writeFile(scriptPath, match[1]);
      updated = updated.replace(match[0], `<script src="./${relativeScriptPath}"></script>`);
    }

    if (updated !== source) await writeFile(filePath, updated);
  }
}

await externalizeInlineScripts(outputDir);
console.log("Chrome extension output prepared in out/");
