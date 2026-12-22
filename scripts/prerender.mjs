// Puts the rendered page into dist/index.html so that the text is available
// to search engines and visible before JavaScript loads.
import { readFile, rm, writeFile } from "node:fs/promises";

const page = new URL("../dist/index.html", import.meta.url);
const ssrDir = new URL("../dist-ssr/", import.meta.url);
const placeholder = '<div id="root"></div>';

const { render } = await import(new URL("entry-server.js", ssrDir).href);
const html = await readFile(page, "utf8");
if (!html.includes(placeholder)) throw new Error("Root element not found in dist/index.html");

await writeFile(page, html.replace(placeholder, () => `<div id="root">${render()}</div>`));
await rm(ssrDir, { recursive: true, force: true });
console.log("Prerendered dist/index.html");
