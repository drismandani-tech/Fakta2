import { getStaticFiles } from "remotion";
import selection from "../../../videos/never-seen-the-sun-v2/selection.json";

/** Stock clips are downloaded at build time (tools/fetch_stock.py never-seen-the-sun-v2) into public/stock/never-seen-the-sun-v2/ (not committed). */
export const stockFile = (shot: keyof typeof selection) => {
  const src = `stock/never-seen-the-sun-v2/${shot}.mp4`;
  const exists = getStaticFiles().some((f) => f.name === src);
  return { src, exists, trim: selection[shot].trim_s };
};
