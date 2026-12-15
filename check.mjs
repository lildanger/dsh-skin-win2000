// Minimal runnable check for the win2000 skin bundle (no browser needed):
// loads client.js with a stubbed module loader, React and DOM, then asserts the
// specification numbers, the stylesheet, the settings panel and the specimen
// window's interactions, plus the dispose path.
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";

const source = readFileSync(new URL("./client.js", import.meta.url), "utf8");

let bundle;
const attributes = new Map();
const storage = new Map();
const effects = [];
const slots = [];

const body = {
    getAttribute: (name) => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: (name) => attributes.delete(name),
};
const sandbox = {
    window: { __ModuleLoader__: { load: (entry) => { bundle = entry; } } },
    localStorage: {
        getItem: (key) => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, value),
        removeItem: (key) => storage.delete(key),
    },
    document: {
        createElement: () => ({ dataset: {}, textContent: "", remove() {} }),
        head: { append() {} },
        body,
        documentElement: { style: { set colorScheme(value) { attributes.set("color-scheme", value); } } },
    },
};
runInContext(source, createContext(sandbox));

// Drop line and block comments so documentation cannot trip the code assertions.
const stripComments = (text) => text
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("//"))
    .join("\n");

const assert = (condition, message) => { if (!condition) throw new Error(message); };

const specificity = (selector) => {
    const ids = (selector.match(/#[\w-]+/g) ?? []).length;
    const rest = selector.replace(/#[\w-]+/g, "");
    const classes = (rest.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) ?? []).length;
    const types = (rest.replace(/\.[\w-]+|\[[^\]]+\]|::?[\w-]+(\([^)]*\))?/g, " ").match(/[a-zA-Z][\w-]*/g) ?? []).length;
    return ids * 10000 + classes * 100 + types;
};
const equal = (actual, expected, what) => assert(actual === expected, `${what}\n  expected: ${expected}\n  actual:   ${actual}`);
const hexLightness = (hex) => {
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
};

/**
 * State harness: every component instance owns its own state array, and a
 * re-render mutates that same array — exactly how a React mount keeps the state
 * it already committed. The active hook window lives on a stack, and
 * `createElement` renders nested function components through it, so a parent's
 * remaining hooks are never stolen by a child (the settings panel mounts the
 * specimen window, which has five hooks of its own).
 */
const plugin = bundle.factory((id) => {
    assert(id === "react", `the client half may only require react, got ${id}`);
    return {
        createElement: (type, props, ...children) => {
            const element = { type, props: props ?? {}, children };
            if (typeof type !== "function") return element;
            const states = childStates.get(type) ?? [];
            childStates.set(type, states);
            return call(type, states);
        },
        useState: (initial) => {
            assert(renderStack.length > 0, "a hook ran outside the harness");
            const active = renderStack.at(-1);
            const states = active.states;
            const index = active.next++;
            if (index >= states.length) states.push(typeof initial === "function" ? initial() : initial);
            return [states[index], (next) => { states[index] = next; }];
        },
        useRef: (initial) => ({ current: initial ?? null }),
        useEffect: (fn) => { fn(); },
    };
});

/** Hook windows of nested component types (state persists per component type). */
const childStates = new Map();
/** Active hook window; nested component bodies push and pop their own. */
const renderStack = [];
const call = (component, states) => {
    renderStack.push({ states, next: 0 });
    try {
        return component();
    } finally {
        renderStack.pop();
    }
};

/** A named instance of one component, so tests never inherit each other's state. */
const instances = new Map();
const instance = (key) => {
    const states = instances.get(key);
    assert(states !== undefined, `no instance registered for ${key}`);
    return states;
};
/** Render a named instance: `render("window", plugin.ClassicWindow)`. */
const render = (key, component) => {
    if (!instances.has(key)) instances.set(key, []);
    return call(component, instance(key));
};

equal(bundle.id, "dsh-skin-win2000", "bundle id must match the package");
assert(typeof plugin.apply === "function", "the client half must export apply");
assert(Array.isArray(plugin.inject) && plugin.inject[0] === "slots", `the skin needs the slots service, got ${JSON.stringify(plugin.inject)}`);

// ---- the specification, as the design states it -------------------------
const spec = plugin.SPEC;
equal(spec.surface, "#D4D0C8", "control surface (Windows control grey)");
equal(spec.titlebarActive, "linear-gradient(90deg,#0A246A 0%,#A6CAF0 100%)", "active title bar");
equal(spec.titlebarInactive, "linear-gradient(90deg,#808080 0%,#C0C0C0 100%)", "inactive title bar (inactive gradient end)");
equal(spec.outset, "inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080", "outset bevel");
equal(spec.inset, "inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF", "inset bevel");
equal(spec.active, "inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF", "pressed bevel");
equal(spec.fontSize, "11px", "type size");
equal(spec.smoothing, "none", "font smoothing");
equal(spec.textShadow, "#404040", "title text shadow");
equal(spec.highlight, "#F5F5F5", "highlight (3D highlight step; pure white is replaced by grey)");

// ---- the stylesheet those constants feed --------------------------------
let stylesheet;
sandbox.document.head.append = (tag) => { stylesheet = tag; };
const ctx = {
    effect(callback) {
        const cleanup = callback();
        assert(typeof cleanup === "function", "every effect must return its cleanup");
        effects.push(cleanup);
    },
    slots: {
        inject(name, register) { slots.push(name); register(); },
        register(options) { slots.push(`${options.name}#${options.id}`); },
    },
};

plugin.apply(ctx);

assert(stylesheet !== undefined, "apply must inject a stylesheet");
const css = stylesheet.textContent;
assert(css.includes('body[data-dsh-skin="win2000"]'), "the stylesheet must be scoped to the skin attribute");
assert(css.includes(`--dsh-skin-shadow-raised:${spec.outset}`), "the outset bevel must reach the stylesheet verbatim");
assert(css.includes(`--dsh-skin-shadow-sunken:${spec.inset}`), "the inset bevel must reach the stylesheet verbatim");
assert(css.includes(`--dsh-skin-shadow-active:${spec.active}`), "the pressed bevel must reach the stylesheet verbatim");
assert(css.includes(`--dsh-skin-titlebar-active:${spec.titlebarActive}`), "the active gradient must reach the stylesheet");
assert(css.includes(`--dsh-skin-titlebar-inactive:${spec.titlebarInactive}`), "the inactive gradient must reach the stylesheet");
assert(css.includes("font-size:11px"), "the interface type size must be 11px");
assert(css.includes("-webkit-font-smoothing:none"), "font smoothing must be off");
assert(!css.includes("font-family:Tahoma"), "the skin must never take over the user's typeface");
assert(!css.includes("data-dsh-skin-font"), "the skin must not carry a font switch");
assert(css.includes("--dsw-alias-bg-base:#D4D0C8 !important"), "the work area must take the same grey as the controls");
assert(css.includes("--dsw-alias-bg-layer-1:#FFFFFF !important") === false, "no layer may fall back to white");
assert(css.includes("--dsw-alias-markdown-code-block:#C8C4BC !important"), "code surfaces must be a deeper grey than the chrome");
assert(css.includes("--dsw-alias-markdown-inline-code:#C8C4BC !important"), "inline code must match the code surface");
assert(css.includes("--dsw-alias-markdown-code-block-banner:#BFBBB2 !important"), "the code banner must be deeper still");
assert(css.includes("--dsh-skin-frame:4px"), "the window frame inset must be one shared variable");
assert(css.includes("--dsw-alias-bg-layer-2:#D4D0C8 !important"), "popovers must sit on the control grey");
assert(css.includes("--dsw-alias-bg-layer-3:#D4D0C8 !important"), "floating windows must sit on the control grey");
assert(!/background(?:-color)?:[^;{}]*#EDEDED/i.test(stripComments(css)), "no near-white may fill any surface");
assert(!/:is\([^)]*\bbutton\b[^)]*\)\{[^}]*background:#D4D0C8/.test(css), "the control fill rule must not touch real <button> elements: primary and ghost fills live there");
assert(css.includes(":is([role=\"button\"],[role=\"tab\"],[role=\"option\"],[role=\"menuitem\"])"), "the control fill rule targets role-based rows only");
assert(/border-radius:0 !important/.test(css), "square corners must outrank the component radii with !important");
// 394 radius declarations across the client plugins read these six tokens, so
// zeroing the tokens is what actually squares the interface.
for (const token of ["--dsw-radius-xs", "--dsw-radius-sm", "--dsw-radius-md", "--dsw-radius-lg", "--dsw-radius-xl", "--dsw-radius-panel"]) {
    assert(css.includes(token + ":0px !important"), "radius token " + token + " must be zeroed at the source");
}
assert(css.includes("--dsw-corner-shape:round"), "the superellipse must stay a plain corner");
// The theme package insets the thumb with background-clip:content-box, which put
// the painted box 1px narrower and 1px left of the trough; the skin must undo it.
assert(css.includes("::-webkit-scrollbar-thumb{background:#D4D0C8;background-clip:border-box !important;border:0 !important"), "the thumb must paint its whole box, not the theme package\u0027s content box");
assert(!/:where\([^)]*\)\{[^}]*border-radius/.test(css), "the square-corner rule may not use :where(), whose specificity is zero");
assert(!/#(?:FFFFFF|ffffff)\b/.test(css), "no pure white may survive anywhere in the skin");
assert(css.includes('font-family:"unsciiCJKV18",monospace'), "the bundled face must lead the type stack, with no unshipped family behind it");
assert(css.includes('@font-face{font-family:"unsciiCJKV18";src:url("/api/dsh-skin-win2000/fonts/unsciiCJKV18.woff2") format("woff2")'), "the face must load from the package over the host route, not from a local install");
assert(/src:url\("\/api\/dsh-skin-win2000\/fonts\/unsciiCJKV18\.woff2"\) format\("woff2"\),local\("unsciiCJKV18"\)/.test(css), "the packaged face must come first in src, with a local() copy only behind it as a fallback");
assert(!/fonts\/(zpix|PixelCode|unscii-16-full)/.test(css), "no declaration may point at a font this package does not ship");
assert(css.includes("unsciiCJKV18.woff2"), "the shipped face must be the woff2 build");
assert(css.includes('@font-face{font-family:"unscii8Tall";src:url("/api/dsh-skin-win2000/fonts/unscii8Tall.woff2") format("woff2");unicode-range:U+0000-024F,U+2000-206F'), "the tall face must cover Latin and punctuation");
assert(css.includes("U+2500-257F,U+2580-259F,U+25A0-25FF,U+2600-26FF,U+E000-F8FF"), "the tall face must cover box drawing, blocks, geometric shapes, misc symbols and PUA — otherwise code trees render at 16px beside 8px text");
assert(!/font-family:"unscii8Tall"[^}]*U\+4E00/.test(css), "CJK must not enter the tall face range; Chinese inside code stays on CJKV18");
assert(!/@font-face\{font-family:"unscii8Tall"[^}]*font-weight/.test(css), "the tall face must not be selected by weight; that makes the engine skip the family for bold CJK");
assert(css.includes('[class*="_switch"] > *{border-radius:0 !important}'), "the switch thumb must be square, not a circle");
assert(css.includes(':is(b,strong,[class*="bold"],[class*="Bold"]){font-weight:normal}'), "emphasis must render at normal weight: no unscii variant ships a bold cut");
assert(!/font-family:"unscii8Tall","unsciiCJKV18"/.test(css), "code must not switch faces; every run shares CJKV18");
assert(css.includes("font-synthesis:none !important"), "synthetic bold must stay off: the face carries one weight, and a synthesised stroke blurs the pixel grid");
assert(css.includes("text-rendering:optimizeSpeed"), "the pixel face must snap glyphs to whole pixels: optimizeSpeed does, geometricPrecision explicitly does not");
assert(!css.includes("geometricPrecision"), "geometricPrecision defeats the pixel grid and fringes every 1px stem");
assert(css.includes(":is(strong,b){text-shadow:1px 0 0 currentColor"), "emphasis must be overprinted one pixel, not synthetically emboldened");
// Everything inside a navy selection must be light, whatever tag it uses: a tag
// whitelist left buttons and list items dark on navy.
assert(css.includes('"_selected"]) *{color:#EDEDED !important}'), "the selection block must recolour every descendant, not a list of tags");
assert(!css.includes("]) :is(span,div,p,a,time){color:#EDEDED"), "the tag whitelist must not come back");
// 98.css defines exactly one link colour, --link-blue: #0000ff.
assert(css.includes("--dsw-alias-link:#0000FF !important"), "prose links must use the 98.css link blue");
assert(css.includes("--shiki-token-link:#0000FF !important"), "links inside code blocks must match");
// The left sidebar's edge was a 0.5px hairline with an unstyled 8px drag strip.
assert(/\[class\*="_sidebarCol"\]\{border-right:0 !important;box-shadow:inset -1px 0 0 #808080/.test(css), "the sidebar edge must carry the classic groove, not a hairline");
assert(/\[class\$="_handle"\]:hover\{background:#D4D0C8 !important/.test(css), "the sidebar width handle must show itself on hover");
// The selected sidebar row paints its icons black; a light tint was tried and
// rejected twice, so this pins the requested colour.
assert(css.includes('_selected"]) svg,') && css.includes("svg *{color:#EDEDED !important}"), "the selected row\u0027s icons must be light, subtree included");
// A popup's black-text rule outranks the light rule, so it must skip anything
// inside a selection; otherwise selected rows in command menus stay black.
assert(css.includes(":is(div,span,p,a,time,label,h1,h2,h3,h4):not([aria-selected=\"true\"] *)"), "the black-text rule must exclude descendants of a selection");
// Diff counters must stay semantic: green additions, red deletions.
assert(css.includes('[class*="_added"]{color:var(--dsw-alias-state-success-primary) !important}'), "additions must be green");
assert(css.includes('[class*="_deleted"]{color:var(--dsw-alias-state-error-primary) !important}'), "deletions must be red");
assert(css.includes(':not([class*="_added"]):not([class*="_deleted"]):not([class*="_sign"]){color:#000000 !important}'), "the card black-text rule must not claim the counters or the diff signs");assert(css.includes('[class*="_sign"]{color:var(--diff-marker,currentColor) !important}'), "diff signs must take their row\u0027s marker colour");
// Diff tints must be visible on grey and belong to the same family as the text.
assert(css.includes("--dsw-alias-file-diff-added-bg:#CCFFCC !important"), "added rows need a readable green tint");
assert(css.includes("--dsw-alias-file-diff-deleted-bg:#FFCCCC !important"), "deleted rows need a readable red tint");
assert(css.includes(':not([class*="_sign"]){color:#000000 !important}'), "the card black-text rule must not claim the diff signs");
// A single backstop outranks every black-forcing rule inside a selection, so no
// future rule can make a selected row unreadable by accident.
const backstop = 'body[data-dsh-skin="win2000"][data-dsh-skin="win2000"] :is([aria-selected="true"],[data-selected="true"],[aria-current="true"],[class*="_selected"]) *';
assert(css.includes(backstop + ",") && css.includes('svg *{color:#EDEDED !important}'), "the selection backstop must be present");
assert(css.indexOf(backstop) > css.indexOf('[class*="_card"]{background:#C8C4BC'), "the backstop must come after the black-forcing rules so it also wins ties by order");
assert(specificity(backstop) > specificity('body[data-dsh-skin="win2000"] [class*="iconButton"] svg'), "the backstop must outrank the black icon-button rule");
// The turn navigator's quick-jump marks are buttons, so the blanket bevel would
// frame each one. The exclusion must target them specifically and outrank the
// bevel rules, otherwise every mark keeps a frame.
const markRule = css.match(/body\[data-dsh-skin="win2000"\] nav\[aria-label\] button\[data-index\][^{]*\{[^}]*\}/);
assert(markRule !== null, "the turn navigator marks must be excluded from the bevel");
assert(markRule[0].includes("box-shadow:none !important"), "the marks must carry no bevel at all");
const markSelector = markRule[0].slice(0, markRule[0].indexOf("{"));
const bevelSelector = 'body[data-dsh-skin="win2000"] :is(button,summary):active';
assert(specificity(markSelector) > specificity(bevelSelector), `the mark exclusion (${specificity(markSelector)}) must outrank the pressed bevel (${specificity(bevelSelector)})`);
assert(css.includes("nav[aria-label] button[data-index]:hover"), "hover must be excluded too, or the frame returns under the cursor");
// Borrowing a system bold face was tried and reverted: Consolas advances 8.8px
// against the pixel grid's 8px, so every Latin column drifted ~10% and the
// layout came apart. Any bold face used here must share the grid's metrics.
assert(!css.includes("Win2000 Latin"), "no borrowed Latin face: its advance must match the 8px pixel grid exactly");
assert(!css.includes("data-dsh-skin-mono"), "the code font axis must be gone: the code face follows the interface face");
assert(css.includes(":is(button,summary)"), "real controls must carry the classic bevel");
assert(!/:is\([^)]*\[role="button"\][^)]*\)\{box-shadow/.test(css), "chat rows with role=button must never be beveled: tool calls and reasoning rows stay borderless");
assert(css.includes(':is([role="dialog"],[role="alertdialog"]){box-shadow:inset 1px 1px 0 #F5F5F5'), "a real dialog keeps its raised frame");
// A bevel rule must never be flattened to the attribute's own specificity.
const flattened = stripComments(css).split("\n").filter((line) => line.includes(":where(") && line.includes("box-shadow"));
assert(flattened.length === 0, "no bevel rule may use :where(): got " + JSON.stringify(flattened));
assert(css.includes("::-webkit-scrollbar-thumb"), "the classic scrollbar must be skinned");
// The scrollbar subtree is not reachable through `*`, so it carries its own rule;
// the thumb appears earlier in the sheet with only background and shadow.
const scrollbarRule = css.split(String.fromCharCode(10)).find((line) => line.includes("*::-webkit-scrollbar,") && line.includes("::-webkit-scrollbar-thumb"));
assert(scrollbarRule !== undefined, "the scrollbar parts need their own rule: `*` never reaches pseudo-elements");
assert(scrollbarRule.includes("border-radius:0 !important"), "the scrollbar parts must be square");
assert(css.includes("[data-dsh-skin-window]"), "the specimen window must be styled by the same sheet");
// The dark block re-declares the palette, so count the light sheet separately.
const darkStart = css.indexOf("/* Dark mode keeps the geometry");
assert(darkStart > 0, "the dark block must sit after the light rules");
const lightCss = css.slice(0, darkStart);
const tokenCount = [...lightCss.matchAll(/--dsw-[a-z0-9-]+:/g)].length;
equal(tokenCount, 250, "token declarations: the Windows 2000 palette, the static ramp and the six radius tokens");
const tokenDeclarations = [...css.matchAll(/--dsw-[a-z0-9-]+:/g)].length;
assert(tokenDeclarations > tokenCount, "the dark block must re-declare the palette under its own attribute");
assert(css.includes('body[data-dsh-skin="win2000"][data-dsh-skin-dark]{'), "dark mode must key on its own body attribute");
assert(css.includes("--dsh-skin-shadow-raised:inset 1px 1px 0 var(--dsh-dark-light)"), "dark bevels must keep the light-from-upper-left direction");
assert(css.includes("--dsh-skin-shadow-sunken:inset 1px 1px 0 var(--dsh-dark-shadow)"), "dark sunken fields must invert the same way");
// Every dark chrome colour is a step of one derived ladder: the raised bevel keeps the
// light palette's spacing, shadows are a fraction of the surface, and the surface
// itself lands a shade above black rather than at black or mid grey.
const darkScale = Object.fromEntries(
    [...css.matchAll(/--dsh-dark-([a-z-]+):#([0-9A-F]{6})/g)].map(([, name, value]) => [name, hexLightness(value)]),
);
assert(darkScale.light > darkScale.face && darkScale.face > darkScale.surface, "dark bevels must step upward from the surface, as the light chrome does");
assert(darkScale.surface > darkScale.shadow && darkScale.shadow > 0, "dark shadows must stay below the surface and above black");
assert(darkScale.surface > 0.06 && darkScale.surface < 0.14, "the dark surface must land a shade above black, not at black or mid grey");
assert(Math.abs(darkScale.card - darkScale.surface) < 0.05, "the card surface must track the mirrored panel tokens, not drift off on its own");
const darkTokens = [...css.matchAll(/--dsw-[a-z0-9-]+:#[0-9A-Fa-f]{6}/g)].length;
assert(darkTokens > 180, "the dark block must repaint the colour tokens, not inherit the light ones");
assert(css.includes("[data-dsh-skin-panel] > button[aria-pressed=\"true\"] span[data-dsh-skin-mark]"), "the dark check mark must stay visible");
const shikiCount = [...lightCss.matchAll(/--shiki-[a-z-]+:/g)].length;
equal(shikiCount, 11, "syntax colours must be re-tuned for the deep grey code surface");
const darkShiki = [...css.slice(darkStart).matchAll(/--shiki-[a-z-]+:/g)].length;
assert(darkShiki >= 11, "the dark block must repaint the syntax colours too");
assert(css.includes("--shiki-background:#C8C4BC"), "the syntax background must match the code surface");
assert(css.includes("--dsw-static-neutral-00:#EDEDED !important"), "the static ramp may not fall back to white");
assert(css.includes("--dsw-linear-gradient-think:linear-gradient(180deg,#D4D0C8"), "the reasoning wash must be repainted");
// State colours must survive the dark block: the generic button rule used to
// force every button to the surface, erasing pressed, stop-red and disabled.
const darkCss = css.slice(darkStart);
assert(!darkCss.includes(':is(button,summary):not([aria-selected="true"]):not([aria-current="true"]):not([data-selected="true"]):not([class*="_selected"]){color:#EDEDED !important;background:var(--dsh-dark-surface) !important'), "the dark button rule must not overwrite state fills or disabled text");
assert(darkCss.includes(':where(body[data-dsh-skin="win2000"][data-dsh-skin-dark]) :where(button,summary){background:var(--dsh-dark-surface);color:#EDEDED}'), "a zero-specificity dark button fallback must remain for unstyled buttons");
assert(css.includes('body[data-dsh-skin="win2000"] :is(input,textarea,select,[role="textbox"],[contenteditable="true"]):not(:disabled){'), "disabled inputs must keep the component's dimmed styling in light mode");
assert(css.includes('body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is(input,textarea,select,[role="textbox"],[contenteditable="true"]):not(:disabled){'), "disabled inputs must keep the component's dimmed styling in dark mode");
assert(darkCss.includes("--dsw-alias-link:#8EA2FF !important"), "dark links must use a light classic blue, not mirrored pure blue");
assert(darkCss.includes("--shiki-token-link:#8EA2FF !important"), "links inside dark code blocks must match the light blue");
// Distinct roles keep distinct colours: primary/secondary states, dimmed text,
// idle dots, and diff markers must not collapse onto one value.
assert(css.includes("--dsw-alias-label-primary-dimmed:#444444 !important"), "primary-dimmed text must be dimmer than primary");
assert(css.includes("--dsw-alias-label-dimmed:#6B6B6B !important"), "label-dimmed must stay readable");
assert(css.includes("--dsw-alias-state-idle-primary:#777264 !important"), "idle state dots must stand off the surface");
assert(css.includes("--dsw-alias-markdown-placeholder:#555555 !important"), "markdown placeholders must be readable on code");
assert(css.includes("--dsw-alias-state-error-secondary:#A80000 !important"), "secondary error must differ from primary error");
assert(css.includes("--dsw-alias-state-warn-primary:#8A6D00 !important"), "warning primary must be readable on the light surface");
assert(css.includes("--dsw-alias-state-warn-secondary:#6F5500 !important"), "warning text must be readable on the light surface");
assert(css.includes("--dsw-alias-file-diff-added-marker:#1E6B2E !important"), "diff added marker must differ from the success state colour");
assert(css.includes("--dsw-alias-file-diff-deleted-marker:#A12626 !important"), "diff deleted marker must differ from the error state colour");
assert(css.includes("--shiki-token-constant:#0A246A !important"), "syntax constant must not reuse the brand blue");
assert(css.includes("--shiki-token-function:#1B3F7A !important"), "syntax function must not reuse the brand blue");

// ---- projection ---------------------------------------------------------
equal(body.getAttribute("data-dsh-skin"), "win2000", "apply must dress the document");
equal(body.getAttribute("data-dsh-skin-variant"), "luna", "the skin is Windows 2000 Luna");
equal(body.getAttribute("data-dsh-skin-pixel"), "unsciicjkv", "apply must turn the CJKV18 face on");
assert(css.includes("color-scheme:light"), "the skin must declare the light color scheme on itself");
assert(css.includes('body[data-dsh-skin="win2000"][data-dsh-skin-dark]{color-scheme:dark}'), "dark mode must declare the dark color scheme on itself");
equal(attributes.get("color-scheme"), undefined, "applying the skin must not overwrite the host's root color-scheme");
assert(slots.includes("shell.overlay#dsh-skin-win2000-settings"), "the settings panel must be registered into shell.overlay");

// ---- the specimen window ------------------------------------------------
const find = (node, predicate) => {
    if (node === null || typeof node !== "object") return null;
    if (predicate(node)) return node;
    for (const child of node.children ?? []) {
        const hit = find(child, predicate);
        if (hit) return hit;
    }
    return null;
};
const byAttribute = (node, name) => find(node, (child) => child.props?.[name] !== undefined);

let window = render("window", plugin.ClassicWindow);
equal(window.props["data-dsh-skin-window"], "", "the specimen must carry the window attribute");
equal(window.props["data-dsh-skin-inactive"], "false", "the specimen starts active");
equal(window.props.role, "dialog", "the specimen is a dialog");

const titleText = byAttribute(window, "data-dsh-skin-titletext");
equal(titleText.children[0], "示例对话框", "title bar text");
const closeButton = find(window, (child) => child.props?.["aria-label"] === "关闭");
assert(closeButton !== null, "the window needs a close button");
const minButton = find(window, (child) => child.props?.["aria-label"] === "最小化");
equal(minButton.children[0], "\u2013", "minimize glyph");
const maxButton = find(window, (child) => child.props?.["aria-label"] === "最大化");
equal(maxButton.children[0], "\u25A1", "maximize glyph");
equal(closeButton.children[0], "\u00D7", "close glyph");

const menuBar = byAttribute(window, "data-dsh-skin-menubar");
equal(menuBar.children.length, 4, "menu bar entry count");
equal(menuBar.children.map((button) => button.children[0]).join("|"), "文件|编辑|查看|帮助", "menu bar labels");

assert(byAttribute(window, "data-dsh-skin-client") !== null, "the client area must be sunken");
const statusBar = byAttribute(window, "data-dsh-skin-status");
equal(statusBar.children.length, 3, "status bar panel count");
equal(statusBar.children[0].children[0], "就绪", "status bar text");
const actions = byAttribute(window, "data-dsh-skin-actions").children;
equal(actions.map((button) => button.children[0]).join("|"), "激活(&A)|确定|取消", "action button row");

// Drive the interactions the specimen advertises.
minButton.props.onClick();
window = render("window", plugin.ClassicWindow);
equal(find(window, (child) => child.props?.["aria-label"] === "最小化").props["aria-pressed"], "true", "minimize must press");
menuBar.children[0].props.onClick();
window = render("window", plugin.ClassicWindow);
assert(byAttribute(window, "data-dsh-skin-menu") !== null, "a menu must open its dropdown");
closeButton.props.onClick();
window = render("window", plugin.ClassicWindow);
equal(window.props["data-dsh-skin-inactive"], "true", "closing must show the inactive title bar");
find(window, (child) => child.children?.[0] === "激活(&A)").props.onClick();
window = render("window", plugin.ClassicWindow);
equal(window.props["data-dsh-skin-inactive"], "false", "activating must restore the active gradient");

// ---- the window specimen drags from its title bar -----------------------
// The stylesheet centres the window; a drag must move it, clamp it inside the
// viewport, remember it, and a double click must hand it back to the CSS default.
const windowPointer = (x, y) => ({
    clientX: x,
    clientY: y,
    pointerId: 1,
    target: { closest: () => null },
    currentTarget: {
        parentElement: { getBoundingClientRect: () => ({ left: 400, top: 160, width: 420, height: 260 }) },
        setPointerCapture: () => {},
        releasePointerCapture: () => {},
    },
});
const titleBarOf = (node) => byAttribute(node, "data-dsh-skin-titlebar");
const bar1 = titleBarOf(window);
assert(typeof bar1.props.onPointerDown === "function" && typeof bar1.props.onPointerMove === "function", "the window title bar must drag, not only the panel's");
bar1.props.onPointerDown(windowPointer(420, 170));
bar1.props.onPointerMove(windowPointer(260, 470));
bar1.props.onPointerUp(windowPointer(260, 470));
window = render("window", plugin.ClassicWindow);
equal(window.props.style.left, "240px", "dragging the title bar must move the window horizontally");
equal(window.props.style.top, "460px", "dragging the title bar must move the window vertically");
equal(window.props.style.transform, "none", "an explicit position must override the centred transform");
const savedWindow = JSON.parse(storage.get("dsh.skin.win2000.window"));
equal(savedWindow.x, 240, "the window position must be remembered");
equal(savedWindow.y, 460, "the window position must be remembered on both axes");

// A move past the viewport edge clamps instead of pushing the window off-screen.
const bar2 = titleBarOf(window);
bar2.props.onPointerDown(windowPointer(420, 170));
bar2.props.onPointerMove(windowPointer(2400, 1700));
bar2.props.onPointerUp(windowPointer(2400, 1700));
window = render("window", plugin.ClassicWindow);
equal(window.props.style.left, "860px", "the window must clamp to the viewport width (1280 - 420)");
equal(window.props.style.top, "540px", "the window must clamp to the viewport height (800 - 260)");

// Maximize and restore: the window fills the viewport, and restoring returns it to
// the position it was dragged to instead of displacing it.
const bar3 = titleBarOf(window);
bar3.props.onDoubleClick();
window = render("window", plugin.ClassicWindow);
equal(window.props.style.left, "0px", "a title-bar double click must maximise, not recentre");
equal(window.props.style.width, "auto", "a maximised window must stretch to the viewport");
equal(find(window, (child) => child.props?.["aria-label"] === "还原").props["aria-pressed"], "true", "the title button must read as restore while maximised");

// A drag gesture on a maximised window must not move it.
const bar4 = titleBarOf(window);
bar4.props.onPointerDown(windowPointer(420, 170));
bar4.props.onPointerMove(windowPointer(200, 200));
bar4.props.onPointerUp(windowPointer(200, 200));
window = render("window", plugin.ClassicWindow);
equal(window.props.style.left, "0px", "a maximised window must ignore drag attempts");

titleBarOf(window).props.onDoubleClick();
window = render("window", plugin.ClassicWindow);
equal(window.props.style.left, "860px", "restoring must put the window back where it was dragged");
equal(window.props.style.top, "540px", "restoring must keep both axes");

find(window, (child) => child.props?.["data-dsh-skin-titlebtn"] === "max").props.onClick();
window = render("window", plugin.ClassicWindow);
equal(window.props.style.width, "auto", "the maximize button must maximise as well");
find(window, (child) => child.props?.["data-dsh-skin-titlebtn"] === "max").props.onClick();
window = render("window", plugin.ClassicWindow);
equal(window.props.style.left, "860px", "the restore button must return to the dragged position");

// ---- the settings panel -------------------------------------------------
let panel = render("settings", plugin.SkinSettings);
const rowLabels = panel.children.filter((child) => child?.type === "button").map((child) => child.children.at(-1));
equal(rowLabels.join("|"), "启用皮肤|点阵字体|暗色模式|窗口示例", "settings panel rows");

/** Find a panel row by its label — the separators shift raw indices. */
const row = (node, label) => {
    const item = find(node, (child) => child?.props?.["aria-pressed"] !== undefined && child.children?.at(-1) === label);
    assert(item !== null, `the panel has no ${label} row`);
    assert(item.props.disabled !== true, `the ${label} row is disabled`);
    return item;
};
equal(body.getAttribute("data-dsh-skin-pixel"), "unsciicjkv", "the CJKV18 face must be on by default");
row(panel, "点阵字体").props.onClick();
equal(body.getAttribute("data-dsh-skin-pixel"), null, "turning the pixel face off must clear data-dsh-skin-pixel");
panel = render("settings", plugin.SkinSettings);
assert(row(panel, "点阵字体").props["aria-pressed"] === "false", "the pixel row must read as unselected while off");
row(panel, "点阵字体").props.onClick();
equal(body.getAttribute("data-dsh-skin-pixel"), "unsciicjkv", "turning the pixel face back on must restore it");

// Dark mode: off unless asked for, and it owns its own attribute plus the
// color scheme, so native form controls and scrollbars follow.
equal(body.getAttribute("data-dsh-skin-dark"), null, "dark mode must start off");
panel = render("settings", plugin.SkinSettings);
row(panel, "暗色模式").props.onClick();
equal(body.getAttribute("data-dsh-skin-dark"), "win2000", "the dark row must flag the document");
equal(attributes.get("color-scheme"), undefined, "dark mode must not overwrite the host's root color-scheme");
equal(JSON.parse(storage.get("dsh.skin.win2000")).dark, true, "dark mode must be remembered");
panel = render("settings", plugin.SkinSettings);
assert(row(panel, "暗色模式").props["aria-pressed"] === "true", "the dark row must read as selected while on");
row(panel, "暗色模式").props.onClick();
equal(body.getAttribute("data-dsh-skin-dark"), null, "turning dark off must clear the attribute");
equal(attributes.get("color-scheme"), undefined, "turning dark off must leave the host's root color-scheme alone");
equal(storage.get("dsh.skin.win2000"), undefined, "the default light state must leave no settings behind");

// The code face is not adjustable: it follows the interface face, and the
// panel must not grow a selector for it again.
panel = render("settings", plugin.SkinSettings);
assert(find(panel, (child) => child.props?.["data-dsh-skin-select"] !== undefined) === null, "the panel must not carry a code font selector");
equal(body.getAttribute("data-dsh-skin-mono"), null, "no code font attribute may be projected");

panel = render("settings", plugin.SkinSettings);
row(panel, "窗口示例").props.onClick();
// A committed setState re-renders; the tree that shows the window is the next one.
panel = render("settings", plugin.SkinSettings);
assert(find(panel, (child) => child.props?.["data-dsh-skin-window"] !== undefined) !== null, "the panel must be able to show the specimen");
panel = render("settings", plugin.SkinSettings);
row(panel, "启用皮肤").props.onClick();
equal(body.getAttribute("data-dsh-skin"), null, "switching the skin off must strip every attribute");
equal(body.getAttribute("data-dsh-skin-variant"), null, "switching off must clear the palette attribute");
equal(body.getAttribute("data-dsh-skin-pixel"), null, "switching off must clear the pixel font attribute");
equal(attributes.get("color-scheme"), undefined, "switching off must not touch the host's root color-scheme");
row(render("settings", plugin.SkinSettings), "启用皮肤").props.onClick();
equal(body.getAttribute("data-dsh-skin"), "win2000", "switching back on must dress the document again");

// Panel chrome: a draggable title bar and a three-stage switch that survives a
// re-render: 0 full panel, 1 title bar only, 2 a single small plus.
panel = render("settings", plugin.SkinSettings);
const panelBar = find(panel, (child) => child.props?.["data-dsh-skin-panelbar"] !== undefined);
assert(panelBar !== null, "the panel needs a title bar to drag");
assert(typeof panelBar.props.onPointerDown === "function" && typeof panelBar.props.onPointerMove === "function", "the title bar must carry the drag handlers");
const foldButton = panelBar.children.find((child) => child.props?.["data-dsh-skin-fold"] !== undefined);
assert(foldButton !== undefined, "the title bar needs a stage switch");

// 0 -> 1: title bar only, and the stage is remembered.
foldButton.props.onClick();
panel = render("settings", plugin.SkinSettings);
equal(panel.props["data-dsh-skin-folded"], "", "stage 1 must collapse the panel to its title bar");
equal(panel.props["data-dsh-skin-mini"], undefined, "stage 1 is not the mini stage");
equal(JSON.parse(storage.get("dsh.skin.win2000.ui")).stage, 1, "stage 1 must be remembered");

// 1 -> 2: a single plus button, still draggable on its own.
panel = render("settings", plugin.SkinSettings);
const foldAgain = find(panel, (child) => child.props?.["data-dsh-skin-fold"] !== undefined);
assert(foldAgain !== null, "stage 1 must still carry its switch");
foldAgain.props.onClick();
panel = render("settings", plugin.SkinSettings);
equal(panel.props["data-dsh-skin-mini"], "", "stage 2 must shrink the panel to the plus button");
equal(JSON.parse(storage.get("dsh.skin.win2000.ui")).stage, 2, "stage 2 must be remembered");
const miniButton = find(panel, (child) => child.props?.["data-dsh-skin-fold"] !== undefined);
assert(miniButton !== null, "the mini stage must render its plus button");
assert(typeof miniButton.props.onPointerDown === "function", "the mini button must itself be draggable, since nothing else is left to grab");

// 2 -> 0: back to the full panel with its rows.
miniButton.props.onClick();
panel = render("settings", plugin.SkinSettings);
equal(panel.props["data-dsh-skin-mini"], undefined, "stage 0 must not be the mini stage");
equal(panel.props["data-dsh-skin-folded"], undefined, "stage 0 must not be folded either");
equal(JSON.parse(storage.get("dsh.skin.win2000.ui")).stage, 0, "the cycle must return to stage 0");
assert(panel.children.length > 2, "stage 0 must show the rows again");
// The mini plus is both the drag handle and the cycle button, so a drag ends with
// a click. That click must not change the stage, or dragging reopens the panel.
const fakePointer = (x, y) => ({
    clientX: x,
    clientY: y,
    pointerId: 1,
    target: { closest: () => null },
    currentTarget: {
        parentElement: { getBoundingClientRect: () => ({ left: 12, top: 34 }) },
        setPointerCapture: () => {},
        releasePointerCapture: () => {},
    },
});
foldButton.props.onClick();
panel = render("settings", plugin.SkinSettings);
find(panel, (child) => child.props?.["data-dsh-skin-fold"] !== undefined).props.onClick();
panel = render("settings", plugin.SkinSettings);
let mini = find(panel, (child) => child.props?.["data-dsh-skin-fold"] !== undefined);
mini.props.onPointerDown(fakePointer(200, 200), true);
mini.props.onPointerMove(fakePointer(260, 240));
mini.props.onPointerUp(fakePointer(260, 240));
mini.props.onClick();
panel = render("settings", plugin.SkinSettings);
equal(panel.props["data-dsh-skin-mini"], "", "a click that ends a drag must not cycle the stage");
equal(JSON.parse(storage.get("dsh.skin.win2000.ui")).stage, 2, "the stage must still be 2 after a drag");
// A click without movement still cycles.
mini = find(panel, (child) => child.props?.["data-dsh-skin-fold"] !== undefined);
mini.props.onPointerDown(fakePointer(200, 200), true);
mini.props.onPointerUp(fakePointer(200, 200));
mini.props.onClick();
panel = render("settings", plugin.SkinSettings);
equal(panel.props["data-dsh-skin-mini"], undefined, "a click without movement must still expand the panel");

// A drag in an earlier stage must not arm the "swallow the trailing click"
// flag that only the mini button consumes.
panel = render("settings", plugin.SkinSettings);
const dragBar = find(panel, (child) => child.props?.["data-dsh-skin-panelbar"] !== undefined);
dragBar.props.onPointerDown(fakePointer(200, 200));
dragBar.props.onPointerMove(fakePointer(260, 240));
dragBar.props.onPointerUp(fakePointer(260, 240));
panel = render("settings", plugin.SkinSettings);
find(panel, (child) => child.props?.["data-dsh-skin-fold"] !== undefined).props.onClick();
panel = render("settings", plugin.SkinSettings);
find(panel, (child) => child.props?.["data-dsh-skin-fold"] !== undefined).props.onClick();
panel = render("settings", plugin.SkinSettings);
const miniAfterDrag = find(panel, (child) => child.props?.["data-dsh-skin-fold"] !== undefined);
assert(miniAfterDrag !== null, "the stage must reach the mini button after the folds");
miniAfterDrag.props.onClick();
panel = render("settings", plugin.SkinSettings);
equal(panel.props["data-dsh-skin-mini"], undefined, "a drag in the full panel must not swallow the mini button's next click");

// A remembered position from a larger viewport is clamped when read back.
storage.set("dsh.skin.win2000.window", JSON.stringify({ x: 5000, y: 5000 }));
const clampedWindow = render("window-clamped", plugin.ClassicWindow);
equal(clampedWindow.props.style.left, "860px", "a stored window position must clamp to the viewport width");
equal(clampedWindow.props.style.top, "540px", "a stored window position must clamp to the viewport height");
storage.delete("dsh.skin.win2000.window");

// Dispose restores the stock look but leaves the user's choices stored.
panel = render("settings", plugin.SkinSettings);
row(panel, "暗色模式").props.onClick();
assert(JSON.parse(storage.get("dsh.skin.win2000")).dark === true, "dark mode must be stored before dispose");
for (const cleanup of effects) cleanup();
equal(body.getAttribute("data-dsh-skin"), null, "dispose must strip the skin attribute");
equal(body.getAttribute("data-dsh-skin-variant"), null, "dispose must strip the palette attribute");
equal(body.getAttribute("data-dsh-skin-pixel"), null, "dispose must strip the pixel font attribute");
equal(body.getAttribute("data-dsh-skin-dark"), null, "dispose must strip the dark attribute");
equal(attributes.get("color-scheme"), undefined, "dispose must not touch the host's root color-scheme");
assert(JSON.parse(storage.get("dsh.skin.win2000")).dark === true, "dispose must keep the remembered choices");

// The blanket text rule matches every descendant with `*`, which also matches the
// icon svg; the icon rule names `svg` and must outrank it, or icons turn light.
assert(specificity('body[data-dsh-skin="win2000"] :is([class*="_selected"]) *') <= specificity('body[data-dsh-skin="win2000"] :is([class*="_selected"]) svg'), "the icon rule must not lose to the blanket text rule");
assert(css.includes('[class*="iconButton"] svg,body[data-dsh-skin="win2000"] [class*="IconButton"] svg{width:12px;height:12px;color:#000000}'), "plain icon buttons keep their black glyphs on grey");

console.log(`ok — spec verified, ${tokenCount} tokens, ${css.length} bytes of CSS, specimen window driven, panel driven, dispose clean`);
