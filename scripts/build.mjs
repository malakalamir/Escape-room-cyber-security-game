import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import QRCode from "qrcode";
import { samples } from "../frontend/scanner/examples.js";

const { outputFiles } = await build({
  entryPoints: ["frontend/main.tsx"],
  outdir: "dist",
  bundle: true,
  loader: { ".webp": "dataurl" },
  minify: true,
  jsx: "automatic",
  write: false,
  legalComments: "none",
});
const qr = await QRCode.toDataURL(samples[3]);
const script = outputFiles
  .find((f) => f.path.endsWith(".js"))
  .text.replace("QR_DATA_HERE", qr)
  .replace(/<\/script/gi, "<\\/script");
const css = outputFiles.find((f) => f.path.endsWith(".css")).text;
const licenses = readFileSync("THIRD_PARTY.txt", "utf8").replaceAll("--", "—");
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/index.html",
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Crime in the Sky · Investigation Center</title><style>${css}</style></head>
<body><div id="root">Enable JavaScript to run Crime in the Sky.</div>
<script>${script}</script></body></html>
<!--${licenses}-->`,
);
