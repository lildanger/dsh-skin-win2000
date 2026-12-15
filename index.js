import { createReadStream, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** Required host service: without it there is nowhere to serve fonts from. */
export const inject = ["webServer"];

/** This package's own directory, so the bundled font is found after install. */
const PACKAGE_ROOT = dirname(fileURLToPath(import.meta.url));
const BUNDLED = join(PACKAGE_ROOT, "fonts");

/**
 * The only files this route serves. Both ship inside the package, so every
 * installation renders identically and a request can never read a file kept
 * beside the package or in the user's font folders.
 */
const FONT_NAMES = new Set(["unsciiCJKV18.woff2", "unscii8Tall.woff2"]);
const FONT_PREFIX = "/api/dsh-skin-win2000/fonts/";

export function apply(ctx) {
    ctx.effect(() =>
        ctx.webServer.register({
            kind: "prefix",
            /* No trailing slash: the server matches a prefix as `pathname ===
               prefix || pathname.startsWith(prefix + "/")`, so a stored trailing
               slash demands a double slash in the request and never matches. */
            path: "/api/dsh-skin-win2000/fonts",
            handler: (req, res) => {
                const url = new URL(req.url, "http://localhost");
                const raw = url.pathname.startsWith(FONT_PREFIX) ? url.pathname.slice(FONT_PREFIX.length) : "";
                let name;
                try {
                    name = decodeURIComponent(raw);
                } catch {
                    res.writeHead(400, { "content-type": "text/plain" });
                    res.end("Bad font name");
                    return;
                }
                if (!FONT_NAMES.has(name)) {
                    res.writeHead(404, { "content-type": "text/plain" });
                    res.end("Font not found");
                    return;
                }
                const file = join(BUNDLED, name);
                let stat;
                try {
                    stat = statSync(file);
                } catch {
                    res.writeHead(404, { "content-type": "text/plain" });
                    res.end("Font not found");
                    return;
                }
                if (!stat.isFile()) {
                    res.writeHead(404, { "content-type": "text/plain" });
                    res.end("Font not found");
                    return;
                }
                res.writeHead(200, {
                    "content-type": "font/woff2",
                    "cache-control": "public, max-age=604800, immutable",
                });
                const stream = createReadStream(file);
                /* The file can disappear between the stat and the open, and a
                   stream error with no listener would take the host down. */
                stream.on("error", () => { res.destroy(); });
                stream.pipe(res);
            },
        }),
    );
}
