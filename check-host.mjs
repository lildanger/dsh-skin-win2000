// Drive the host half directly: register the route, then feed it requests and
// assert what it serves. This is the font path an installed copy will take, and
// it runs without a restart.
import { Writable } from "node:stream";
import { createRequire } from "node:module";
import { writeFileSync, rmSync } from "node:fs";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
const { apply, inject } = await import("./index.js");

assert.deepEqual(inject, ["webServer"], "the host half must declare the webServer service");

let route = null;
apply({
    effect: (callback) => callback(),
    webServer: {
        register: (definition) => {
            route = definition;
            return () => {};
        },
    },
});
assert.ok(route, "apply must register a route");
assert.equal(route.kind, "prefix", "the font route is a prefix route");
assert.equal(
    route.path,
    "/api/dsh-skin-win2000/fonts",
    "the prefix must carry no trailing slash: the server tests `startsWith(prefix + '/')`, so a stored slash can never match",
);
// Reproduce the server's own match rule, because a wrong prefix fails silently by
// falling through to the SPA fallback, which answers 404.
const matches = (prefix, pathname) => pathname === prefix || pathname.startsWith(`${prefix}/`);
assert.ok(matches(route.path, "/api/dsh-skin-win2000/fonts/unsciiCJKV18.woff2"), "the prefix must match the URL the stylesheet requests");
assert.ok(!matches("/api/dsh-skin-win2000/fonts/", "/api/dsh-skin-win2000/fonts/unsciiCJKV18.woff2"), "a trailing slash in the stored prefix is exactly the bug this guards against");

/** Collect a response into { status, headers, bytes }. */
const fetchRoute = (url) =>
    new Promise((resolve, reject) => {
        const chunks = [];
        const sink = new Writable({
            write(chunk, _encoding, done) {
                chunks.push(chunk);
                done();
            },
        });
        sink.on("finish", () =>
            resolve({ status: header.status, headers: header.headers, body: Buffer.concat(chunks) }));
        sink.on("error", reject);
        const header = { status: 0, headers: {} };
        const res = Object.assign(sink, {
            writeHead(status, headers) {
                header.status = status;
                header.headers = headers;
                return this;
            },
        });
        route.handler({ url }, res);
    });

// The bundled face is what an installed copy serves.
const font = await fetchRoute("/api/dsh-skin-win2000/fonts/unsciiCJKV18.woff2");
assert.equal(font.status, 200, "the bundled font must be served");
assert.equal(font.headers["content-type"], "font/woff2", "a .woff2 must be typed as font/woff2");
assert.ok(font.body.length > 1_000_000, `the served font must be the real file, got ${font.body.length} bytes`);
assert.equal(font.body.subarray(0, 4).toString("latin1"), "wOF2", "the payload must be a WOFF2, not an error page");
assert.equal(font.headers["access-control-allow-origin"], undefined, "the font route must not be readable cross-origin");
console.log(`  ok  bundled font: ${font.body.length} bytes, ${font.headers["content-type"]}`);

// A font this package does not ship resolves from nowhere: 404, not a crash.
const missing = await fetchRoute("/api/dsh-skin-win2000/fonts/nothing-here.otf");
assert.equal(missing.status, 404, "an unknown name must 404");
console.log("  ok  unknown name: 404");

// Traversal attempts stay inside the font directories.
for (const url of [
    "/api/dsh-skin-win2000/fonts/..%2f..%2fpackage.json",
    "/api/dsh-skin-win2000/fonts/..%5c..%5cpackage.json",
    "/api/dsh-skin-win2000/fonts/",
    "/api/dsh-skin-win2000/fonts/.",
]) {
    const res = await fetchRoute(url);
    assert.ok(res.status === 400 || res.status === 404, `${url} must be refused, got ${res.status}`);
    assert.ok(!res.body.includes("dsh-skin-win2000"), `${url} must not leak a file`);
}
console.log("  ok  traversal attempts refused");

// Only the packaged faces are served: another real file in the font directory stays private.
const stray = new URL("./fonts/not-shipped.woff2", import.meta.url);
writeFileSync(stray, "not a font");
try {
    const refused = await fetchRoute("/api/dsh-skin-win2000/fonts/not-shipped.woff2");
    assert.equal(refused.status, 404, "a file outside the allowlist must 404");
} finally {
    rmSync(stray, { force: true });
}
console.log("  ok  files outside the allowlist: 404");

console.log("ok — host font route serves the bundled face and refuses the rest");
