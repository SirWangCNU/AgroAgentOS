import fs from "node:fs/promises";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const deckPath = process.argv[2];
const outPath = process.argv[3];
if (!deckPath || !outPath) throw new Error("Usage: render-final.mjs <deck.pptx> <preview.png>");
const pres = await PresentationFile.importPptx(await FileBlob.load(deckPath));
if (pres.slides.items.length !== 1) throw new Error(`Expected one slide, found ${pres.slides.items.length}`);
const png = await pres.export({ slide: pres.slides.items[0], format: "png", scale: 1 });
await fs.writeFile(outPath, new Uint8Array(await png.arrayBuffer()));
console.log(JSON.stringify({ deckPath, outPath, slides: pres.slides.items.length }));
