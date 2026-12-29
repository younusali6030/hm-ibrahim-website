/** Lets a plain Node script import the site's own TypeScript, including files that use the "@/" shortcut. */
import { registerHooks } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const root = path.resolve(import.meta.dirname, "../..");
registerHooks({
  resolve(spec, context, next) {
    if (spec.startsWith("@/")) {
      const base = path.join(root, spec.slice(2));
      const file = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
      if (file) return { url: pathToFileURL(file).href, shortCircuit: true };
    }
    return next(spec, context);
  },
});
export const imp = (p) => import(pathToFileURL(path.join(root, p)).href);
