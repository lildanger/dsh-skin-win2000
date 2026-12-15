// dsh-skin-win2000 — client half: the Windows 2000 (Luna) chrome.
//
// The shipped Appearance row lists only light/dark/system, so a third-party
// theme id has no seat there. The skin drives the document itself:
//
//   1. one stylesheet scoped to `body[data-dsh-skin="win2000"]`, carrying the
//      Windows 2000 palette over the design
//      system's alias and specific tokens, plus what tokens cannot express:
//      square corners, the classic bevels and 3D scrollbars. The type stack
//      leads with unsciiCJKV18 while the pixel-font switch is on; switching it
//      off hands the typeface back to the user.
//      Token values carry `!important` because the theme presenter writes its
//      own tokens as body inline styles, which otherwise outrank a stylesheet.
//      The bevel rules deliberately avoid `:where()`: it would flatten them to
//      the attribute's own specificity, and every component class rule that
//      sets its own box-shadow would win — the skin would read as flat colour.
//   2. a settings panel in the shell overlay's bottom-right corner: the skin
//      switch and the pixel-font switch. Both choices live in localStorage;
//      turning the skin off leaves the stock look completely untouched.
window.__ModuleLoader__.load({
    id: "dsh-skin-win2000",
    factory: (require) => {
        const React = require("react");
        const module = { exports: {} };
        const exports = module.exports;

        const SKIN_ATTRIBUTE = "data-dsh-skin";
        const SKIN_VALUE = "win2000";
        const STORAGE_KEY = "dsh.skin.win2000";
        const PIXEL_VALUE = "unsciicjkv";

        /**
         * The Windows 2000 face: grey chrome, white work areas, navy selection,
         * hard 1px outlines. Keys are the design system's alias and specific
         * tokens (`--dsw-menu-surface-fill` among them).
         */
        const WIN2000_TOKENS = {
            /* surfaces — grey chrome, white document area, white fields */
            "--dsw-alias-bg-base": "#D4D0C8",
            "--dsw-alias-bg-layer-1": "#D4D0C8",
            "--dsw-alias-bg-layer-2": "#D4D0C8",
            "--dsw-alias-bg-layer-3": "#D4D0C8",
            "--dsw-alias-bg-document-preview": "#D4D0C8",
            "--dsw-alias-label-document-preview": "#000000",
            "--dsw-alias-bg-module-platform": "#D4D0C8",
            "--dsw-alias-bg-multi-select": "#C1C8D8",
            "--dsw-alias-bg-overlay": "#D4D0C8",
            "--dsw-alias-bg-skeleton": "#D8D4C4",
            "--dsw-alias-bg-mask-1": "#0000003d",
            "--dsw-alias-bg-mask-2": "#0000001f",
            "--dsw-alias-bg-mask-3": "#0000007a",
            "--dsw-alias-bg-mask-drop": "#d4d0c8b3",
            "--dsw-alias-bg-mask-photo": "#000000e0",

            /* window edges — the classic 3D greys */
            "--dsw-alias-border-inverted": "#EDEDED",
            "--dsw-alias-border-inverted2": "#EDEDED",
            "--dsw-alias-border-l1": "#C8C4B4",
            "--dsw-alias-border-l2": "#ACA899",
            "--dsw-alias-border-l2-darkmode-thin": "#ACA899",
            "--dsw-alias-border-l3": "#7F7F7F",
            "--dsw-alias-border-l4": "#404040",

            /* navy selection and black text */
            "--dsw-alias-brand-primary": "#003C74",
            "--dsw-alias-brand-primary-invert": "#EDEDED",
            "--dsw-alias-brand-primary-new-colorprimary-new-color": "#0A246A",
            "--dsw-alias-brand-text": "#003C74",
            "--dsw-alias-label-primary": "#000000",
            "--dsw-alias-label-primary-bluish": "#003C74",
            "--dsw-alias-label-primary-dimmed": "#444444",
            "--dsw-alias-label-primary-foreground": "#EDEDED",
            "--dsw-alias-label-primary-inverted": "#EDEDED",
            "--dsw-alias-label-secondary": "#333333",
            "--dsw-alias-label-tertiary": "#555555",
            "--dsw-alias-label-dimmed": "#6B6B6B",
            "--dsw-alias-label-caption": "#555555",
            "--dsw-alias-menu-icon": "#000000",
            "--dsw-alias-link": "#0000FF",

            /* buttons — flat grey under the bevels drawn by the stylesheet */
            "--dsw-alias-button-primary-fill": "#003C74",
            "--dsw-alias-button-primary-hover": "#0A246A",
            "--dsw-alias-button-primary-dimmed": "#D4D0C8",
            "--dsw-alias-button-contrast-fill": "#404040",
            "--dsw-alias-button-elevated-fill": "#D4D0C8",
            "--dsw-alias-button-floating-fill": "#D4D0C8",
            "--dsw-alias-button-floating-hover": "#E3E0D2",
            "--dsw-alias-button-ghost-active-fill": "#C1D2EE",
            "--dsw-alias-button-ghost-active-border": "#0A246A",
            "--dsw-alias-button-ghost-active-hover": "#B4C9EA",
            "--dsw-alias-button-info-fill": "#0A246A",
            "--dsw-alias-button-info-hover": "#2456A8",
            "--dsw-alias-button-tool-bar-fill": "#D4D0C8",
            "--dsw-alias-button-tool-bar-fill-invisible": "#D4D0C880",
            "--dsw-alias-button-tool-bar-hover": "#E3E0D2",

            /* selection tint is the classic light navy */
            "--dsw-alias-interactive-bg-hover": "#0A246A1a",
            "--dsw-alias-interactive-bg-active": "#0A246A26",
            "--dsw-alias-interactive-bg-hover-accent": "#0A246A33",
            "--dsw-alias-interactive-bg-hover-danger": "#CC00001a",
            "--dsw-alias-interactive-bg-hover-solid": "#E3E0D2",

            /* message bubbles */
            "--dsw-specific-bubble": "#D4D0C8",
            "--dsw-specific-bubble-highlight": "#C1C8D8",

            /* menus, pickers, panels */
            "--dsw-menu-surface-fill": "#D4D0C8",
            "--dsw-specific-menu": "#D4D0C8",
            "--dsw-specific-selector": "#D4D0C8",
            "--dsw-specific-input-major": "#D4D0C8",
            "--dsw-specific-login-input": "#D4D0C8",
            "--dsw-specific-sidebar-fill": "#C8C4BC",
            "--dsw-specific-sidebar-nav-item-active": "#0A246A",
            "--dsw-specific-sidebar-nav-item-active-accent": "#C1C8D8",
            "--dsw-specific-sidebar-nav-item-hover": "#E4E1DC",
            "--dsw-specific-tip": "#FFFFE1",
            "--dsw-alias-toast-bg": "#FFFFE1",
            "--dsw-alias-toast-label": "#000000",
            "--dsw-alias-tooltip-bg": "#FFFFE1",
            "--dsw-alias-tooltip-key-bg": "#D4D0C8",

            /* the static ramp the components fall back to: nothing here may be white either */
            "--dsw-static-neutral-00": "#EDEDED",
            "--dsw-static-neutral-50": "#D4D0C8",
            "--dsw-static-neutral-100": "#DEDCD7",
            "--dsw-static-neutral-150": "#D8D6D1",
            /* The file-change card paints itself with --changes-fill, which the
               package binds to neutral-50; bind it to the control grey directly. */
            "--changes-fill": "#D4D0C8",
            "--changes-hover": "#E3E0D2",
            "--dsw-static-neutral-200": "#DEDCD5",
            "--dsw-static-neutral-250": "#D6D4CD",
            "--dsw-static-neutral-300": "#C8C6BF",
            "--dsw-static-neutral-400": "#A8A6A0",
            "--dsw-static-neutral-500": "#8A8884",
            "--dsw-static-neutral-550": "#787672",
            "--dsw-static-neutral-600": "#666461",
            "--dsw-static-neutral-700": "#4A4845",
            "--dsw-static-neutral-800": "#333231",
            "--dsw-static-neutral-850": "#282726",
            "--dsw-static-neutral-900": "#1E1D1C",
            "--dsw-static-neutral-1000": "#000000",
            "--dsw-static-neutral-bluish-00": "#EDEDED",
            "--dsw-static-neutral-bluish-50": "#EEEDEA",
            "--dsw-static-neutral-bluish-60": "#E9E8E4",
            "--dsw-static-neutral-bluish-75": "#E4E2DE",
            "--dsw-static-neutral-bluish-100": "#DEDCD7",
            "--dsw-static-neutral-bluish-150": "#D8D6D1",
            "--dsw-static-neutral-bluish-200": "#D2D0CB",
            "--dsw-static-neutral-bluish-300": "#C4C2BD",
            "--dsw-static-neutral-bluish-400": "#A6A4A0",
            "--dsw-static-neutral-bluish-500": "#8C8A86",
            "--dsw-static-neutral-bluish-600": "#74726E",
            "--dsw-static-neutral-bluish-700": "#5A5855",
            "--dsw-static-neutral-bluish-750": "#4C4A48",
            "--dsw-static-neutral-bluish-800": "#3C3B39",
            "--dsw-static-neutral-bluish-850": "#302F2E",
            "--dsw-static-neutral-bluish-875": "#282726",
            "--dsw-static-neutral-bluish-900": "#201F1E",
            "--dsw-static-neutral-bluish-950": "#181817",
            "--dsw-static-neutral-bluish-1000": "#0F0F0F",
            /* accents keep their hue, pulled down to the era's saturation */
            "--dsw-static-deepseek-50": "#E8ECF4",
            "--dsw-static-deepseek-100": "#D2DAEA",
            "--dsw-static-deepseek-200": "#B4C2DE",
            "--dsw-static-deepseek-300": "#8FA3CC",
            "--dsw-static-deepseek-400": "#6B84B8",
            "--dsw-static-deepseek-450": "#5A76AE",
            "--dsw-static-deepseek-500": "#0A246A",
            "--dsw-static-deepseek-600": "#081E58",
            "--dsw-static-deepseek-700-delete": "#061847",
            "--dsw-static-deepseek-800": "#051338",
            "--dsw-static-deepseek-900": "#040E29",
            "--dsw-static-blue-50": "#E8EDF6",
            "--dsw-static-blue-50p": "#E4EAF5",
            "--dsw-static-blue-75": "#DCE4F2",
            "--dsw-static-blue-100": "#CBD7EC",
            "--dsw-static-blue-300": "#8AA3CE",
            "--dsw-static-blue-400": "#6785BC",
            "--dsw-static-blue-450": "#4F72B0",
            "--dsw-static-blue-500": "#0A246A",
            "--dsw-static-blue-600": "#2456A8",
            "--dsw-static-blue-800": "#004080",
            "--dsw-static-blue-900": "#003C74",
            "--dsw-static-blue-950": "#071A4E",
            "--dsw-static-green-100": "#DCEBDC",
            "--dsw-static-green-400": "#2E7D32",
            "--dsw-static-green-500": "#008000",
            "--dsw-static-green-500-a08": "#00800014",
            "--dsw-static-green-500-a12": "#0080001f",
            "--dsw-static-green-900": "#1B3A1B",
            "--dsw-static-red-50": "#F5E4E2",
            "--dsw-static-red-100": "#EBCBC7",
            "--dsw-static-red-400": "#CC0000",
            "--dsw-static-red-400-a12": "#A800001f",
            "--dsw-static-red-500": "#CC0000",
            "--dsw-static-red-600": "#CC0000",
            "--dsw-static-red-600-a08": "#A8000014",
            "--dsw-static-red-900": "#400000",
            "--dsw-static-amber-100": "#FFF4CE",
            "--dsw-static-amber-400": "#A08000",
            "--dsw-static-amber-500": "#A08000",
            "--dsw-static-amber-600": "#7F6000",
            "--dsw-static-amber-900": "#403000",
            /* syntax colours for the deep grey code surface */
            "--shiki-foreground": "#000000",
            "--shiki-background": "#C8C4BC",
            "--shiki-token-constant": "#0A246A",
            "--shiki-token-string": "#006400",
            "--shiki-token-string-expression": "#006400",
            "--shiki-token-comment": "#5A5855",
            "--shiki-token-keyword": "#A80000",
            "--shiki-token-parameter": "#5A5855",
            "--shiki-token-function": "#1B3F7A",
            "--shiki-token-punctuation": "#333333",
            "--shiki-token-link": "#0000FF",
            /* the one gradient the theme paints behind reasoning text */
            "--dsw-linear-gradient-think": "linear-gradient(180deg,#D4D0C8 20.19%,#D4D0C800 100%)",
            "--dsw-linear-think-select": "linear-gradient(180deg,#C8C4BC 20.19%,#C8C4BC00 100%)",
            "--dsw-gradient-onboarding-violet-stops": "#0A246A 33.102%, #0A246A 50.954%, #A6CAF0 85.326%, #0A246A",
            "--dsw-gradient-onboarding-blue-stops": "#0A246A 18.75%, #0A246A 51.78%, #A6CAF0 86.252%, #0A246A",
            "--dsw-gradient-onboarding-cyan-stops": "#00565F 21.154%, #007A88 50.954%, #7FC6D0 85.326%, #00565F",
            /* every radius token is zero: the components read these, so nothing
               in the interface can round a corner */
  "--dsw-radius-xs": "0px",
  "--dsw-radius-sm": "0px",
  "--dsw-radius-md": "0px",
  "--dsw-radius-lg": "0px",
  "--dsw-radius-xl": "0px",
  "--dsw-radius-panel": "0px",
            /* markdown */
            "--dsw-alias-markdown-code-block": "#C8C4BC",
            "--dsw-alias-markdown-code-block-banner": "#BFBBB2",
            "--dsw-alias-markdown-inline-code": "#C8C4BC",
            "--dsw-alias-markdown-citation": "#D8D4C4",
            "--dsw-alias-markdown-placeholder": "#555555",
            "--dsw-alias-markdown-tag": "#C8C4BC",
            "--dsw-alias-markdown-code-segment-selected": "#C8C4BC",
            "--dsw-alias-markdown-code-segment-unselected": "#BFBBB2",

            /* scrollbars — the silver 3D trough */
            "--dsw-alias-scrollbar-bg-l1": "#D4D0C8",
            "--dsw-alias-scrollbar-bg-l2": "#D4D0C8",
            "--dsw-alias-scrollbar-hover-l1": "#E4E1DC",
            "--dsw-alias-scrollbar-hover-l2": "#E4E1DC",

            /* settings cards */
            "--dsw-alias-settings-card-fill": "#D4D0C8",
            "--dsw-alias-settings-card-stroke": "#ACA899",

            /* status colours */
            "--dsw-alias-state-business-primary": "#0A246A",
            "--dsw-alias-state-business-tertiary": "#C1D2EE",
            "--dsw-alias-state-error-primary": "#CC0000",
            "--dsw-alias-state-error-secondary": "#A80000",
            "--dsw-alias-state-idle-primary": "#777264",
            "--dsw-alias-state-success-primary": "#008000",
            "--dsw-alias-state-success-secondary": "#2E7D32",
            "--dsw-alias-state-success-tertiary": "#D6EFD6",
            "--dsw-alias-state-warn-label": "#7F6000",
            "--dsw-alias-state-warn-primary": "#8A6D00",
            "--dsw-alias-state-warn-secondary": "#6F5500",
            "--dsw-alias-state-warn-tertiary": "#FFF4CE",

            /* diffs */
            "--dsw-alias-code-diff-added": "#00800033",
            "--dsw-alias-code-diff-deleted": "#CC000033",
            "--dsw-alias-file-diff-added-bg": "#CCFFCC",
            "--dsw-alias-file-diff-added-gutter": "#B4EEB4",
            "--dsw-alias-file-diff-added-marker": "#1E6B2E",
            "--dsw-alias-file-diff-deleted-bg": "#FFCCCC",
            "--dsw-alias-file-diff-deleted-gutter": "#FFB4B4",
            "--dsw-alias-file-diff-deleted-marker": "#A12626",

            /* onboarding */
            "--dsw-alias-onboarding-accent": "#0A246A",
            "--dsw-alias-onboarding-card-fill": "#D4D0C8",
            "--dsw-alias-onboarding-checkbox-border": "#ACA899",
            "--dsw-alias-onboarding-secondary-fill": "#D4D0C8",
        };

        /**
         * The XP Luna face: beige chrome, blue title-bar accents. Only the
         * values that differ from {@link WIN2000_TOKENS} — the variant rule is
         * emitted after the base one, so it wins per property.
         */
        const LUNA_TOKENS = {
            "--dsw-alias-bg-module-platform": "#D4D0C8",
            "--dsw-alias-bg-overlay": "#D4D0C8",
            "--dsw-alias-bg-skeleton": "#D8D4C4",
            "--dsw-alias-bg-multi-select": "#E4E1D5",
            "--dsw-alias-border-l1": "#C8C4B4",
            "--dsw-alias-border-l2": "#ACA899",
            "--dsw-alias-border-l2-darkmode-thin": "#ACA899",
            "--dsw-alias-border-l3": "#7F7F7F",
            "--dsw-alias-border-l4": "#404040",
            "--dsw-alias-brand-primary": "#003C74",
            "--dsw-alias-brand-text": "#003C74",
            "--dsw-alias-brand-primary-new-colorprimary-new-color": "#0A246A",
            "--dsw-alias-label-primary-bluish": "#003C74",
            "--dsw-alias-label-dimmed": "#6B6B6B",
            "--dsw-alias-button-primary-hover": "#003C74",
            "--dsw-alias-button-primary-dimmed": "#D4D0C8",
            "--dsw-alias-button-floating-fill": "#D4D0C8",
            "--dsw-alias-button-floating-hover": "#E3E0D2",
            "--dsw-alias-button-elevated-fill": "#D4D0C8",
            "--dsw-alias-button-tool-bar-fill": "#D4D0C8",
            "--dsw-alias-button-tool-bar-hover": "#E3E0D2",
            "--dsw-alias-button-contrast-fill": "#333333",
            "--dsw-alias-button-ghost-active-fill": "#C1D2EE",
            "--dsw-alias-button-ghost-active-border": "#0A246A",
            "--dsw-alias-button-ghost-active-hover": "#B4C9EA",
            "--dsw-alias-button-info-fill": "#0A246A",
            "--dsw-alias-button-info-hover": "#2456A8",
            "--dsw-alias-interactive-bg-hover": "#0A246A1a",
            "--dsw-alias-interactive-bg-active": "#0A246A26",
            "--dsw-alias-interactive-bg-hover-accent": "#0A246A33",
            "--dsw-alias-interactive-bg-hover-solid": "#E3E0D2",
            "--dsw-specific-sidebar-fill": "#C8C4BC",
            "--dsw-specific-sidebar-nav-item-active": "#0A246A",
            "--dsw-specific-sidebar-nav-item-active-accent": "#EDEDED",
            "--dsw-specific-sidebar-nav-item-hover": "#E3E0D2",
            "--dsw-alias-scrollbar-hover-l1": "#E3E0D2",
            "--dsw-alias-scrollbar-hover-l2": "#E3E0D2",
            "--dsw-alias-settings-card-stroke": "#ACA899",
            "--dsw-alias-state-business-primary": "#0A246A",
            "--dsw-alias-state-business-tertiary": "#C1D2EE",
            "--dsw-alias-state-idle-primary": "#777264",
            "--dsw-alias-markdown-code-block-banner": "#C8C4BC",
            "--dsw-alias-markdown-inline-code": "#C8C4BC",
            "--dsw-alias-markdown-citation": "#D8D4C4",
            "--dsw-alias-markdown-placeholder": "#555555",
            "--dsw-alias-markdown-tag": "#D8D4C4",
            "--dsw-alias-markdown-code-segment-unselected": "#C8C4BC",
            "--dsw-alias-onboarding-accent": "#0A246A",
            "--dsw-alias-onboarding-checkbox-border": "#ACA899",
            "--dsw-specific-bubble-highlight": "#DCE6F5",
        };

        /**
         * The dark palette is derived, not written out: mirroring each colour's
         * lightness keeps every token's job — surfaces sink, labels lift, the
         * static ramps flip end for end — so no pair drifts apart. The dark half
         * of that mirror is then compressed by half, so surfaces settle just
         * above pure black ("a shade brighter than black") while labels stay
         * near white. Mask scrims keep their values because they sit over media
         * rather than over the chrome.
         */
        const toHsl = (hex) => {
            const channels = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
            const max = Math.max(...channels);
            const min = Math.min(...channels);
            const light = (max + min) / 2;
            const span = max - min;
            const saturation = span === 0 ? 0 : span / (1 - Math.abs(2 * light - 1));
            let hue = 0;
            if (span !== 0) {
                const [r, g, b] = channels;
                if (max === r) hue = ((g - b) / span + (g < b ? 6 : 0)) / 6;
                else if (max === g) hue = ((b - r) / span + 2) / 6;
                else hue = ((r - g) / span + 4) / 6;
            }
            return { hue, saturation, light };
        };
        const fromHsl = ({ hue, saturation, light }) => {
            const upper = light < 0.5 ? light * (1 + saturation) : light + saturation - light * saturation;
            const lower = 2 * light - upper;
            const channel = (offset) => {
                let t = hue + offset;
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                let value;
                if (t < 1 / 6) value = lower + (upper - lower) * 6 * t;
                else if (t < 1 / 2) value = upper;
                else if (t < 2 / 3) value = lower + (upper - lower) * (2 / 3 - t) * 6;
                else value = lower;
                return Math.round(Math.min(Math.max(value, 0), 1) * 255).toString(16).padStart(2, "0");
            };
            return (channel(1 / 3) + channel(0) + channel(-1 / 3)).toUpperCase();
        };
        const mirrorColor = (hex) => {
            const { hue, saturation, light } = toHsl(hex);
            const mirrored = 1 - light;
            return fromHsl({
                hue,
                saturation,
                light: mirrored < 0.5 ? mirrored * 0.48 : 0.5 + (mirrored - 0.5) * 0.86,
            });
        };

        /** One rule for the whole dark palette: paint mirrors, bevels keep their
         *  direction.
         *  - surfaces mirror, exactly like the token block, so a panel painted from a
         *    token and a panel painted from this sheet land on the same value;
         *  - a raised face still sits one light-palette step above the surface and its
         *    edges keep the light-from-upper-left direction, because inverting them
         *    would turn every button into a hole;
         *  - shadows are a fraction of the surface rather than absolute black, and
         *    "paper" roles (fields, code surfaces) flip outright.
         *  The mirrored surface lands about a tenth of the way up from black. */
        const DARK_BASE = toHsl(mirrorColor("D4D0C8"));
        const LIGHT_BASE = toHsl("D4D0C8").light;
        const chromeStep = (hex) => fromHsl({
            hue: DARK_BASE.hue,
            saturation: DARK_BASE.saturation,
            light: Math.min(Math.max(DARK_BASE.light + (toHsl(hex).light - LIGHT_BASE) * 0.9, 0), 1),
        });
        const shadeStep = (fraction) => fromHsl({
            hue: DARK_BASE.hue,
            saturation: DARK_BASE.saturation,
            light: DARK_BASE.light * fraction,
        });
        const tintStep = (amount) => fromHsl({
            hue: DARK_BASE.hue,
            saturation: DARK_BASE.saturation,
            light: Math.min(DARK_BASE.light + amount, 1),
        });
        const DARK_SCALE = {
            surface: mirrorColor("D4D0C8"),
            face: chromeStep("DFDFDF"),
            light: chromeStep("F5F5F5"),
            card: mirrorColor("C8C4BC"),
            fill: mirrorColor("BFBBB2"),
            fillHover: mirrorColor("B4B0A7"),
            bubble: mirrorColor("FFFFE1"),
            shadow: shadeStep(0.45),
            pressed: shadeStep(0.62),
            paper: mirrorColor("EDEDED"),
            muted: tintStep(0.35),
        };
        const DARK_VARS = Object.entries(DARK_SCALE)
            .map(([name, value]) => `--dsh-dark-${name}:#${value}`)
            .join(";");
        const darkValue = (name, value) => /mask/.test(name)
            ? value
            : value.replace(/#([0-9a-f]{6})([0-9a-f]{2})?/gi, (whole, rgb, alpha) => "#" + mirrorColor(rgb) + (alpha ?? ""));
        /** Pure blue sits at lightness 0.5 and mirrors to itself, so the links
         *  need a light classic blue of their own on the dark surfaces. */
        const DARK_OVERRIDES = {
            "--dsw-alias-link": "#8EA2FF",
            "--shiki-token-link": "#8EA2FF",
        };
        const DARK_TOKENS = {
            ...Object.fromEntries(
                Object.entries(WIN2000_TOKENS).map(([name, value]) => [name, darkValue(name, value)]),
            ),
            ...DARK_OVERRIDES,
        };

        /** Flatten a palette into declarations; `!important` defends it against
         *  the theme presenter's body inline tokens. */
        const declarations = (tokens) =>
            Object.entries(tokens)
                .map(([name, value]) => `${name}:${value} !important`)
                .join(";");

        /* Palettes are spliced into the sheet at apply time. `${...}` inside a
           module-level template literal is not evaluated by every client bundle
           pipeline, so the tokens are injected explicitly instead. */
        const TOKEN_SLOT = "@@TOKENS@@";
        const LUNA_SLOT = "@@LUNA@@";
        const DARK_SLOT = "@@DARK@@";
        const DARK_VAR_SLOT = "@@DARKVARS@@";
        const buildStylesheet = () => STYLESHEET
            .split(TOKEN_SLOT).join(declarations(WIN2000_TOKENS))
            .split(LUNA_SLOT).join(declarations(LUNA_TOKENS))
            .split(DARK_SLOT).join(declarations(DARK_TOKENS))
            .split(DARK_VAR_SLOT).join(DARK_VARS);

        const STYLESHEET = `
body[data-dsh-skin="win2000"]{${TOKEN_SLOT}
  --dsh-skin-frame:4px;
  --dsh-skin-highlight:#EDEDED;
  --dsh-skin-sheen:#0A246A1a;
  --dsh-skin-titlebar-active:linear-gradient(90deg,#0A246A 0%,#A6CAF0 100%);
  --dsh-skin-titlebar-inactive:linear-gradient(90deg,#808080 0%,#C0C0C0 100%);
  --dsh-skin-shadow-raised:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080;
  --dsh-skin-shadow-sunken:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF;
  --dsh-skin-shadow-active:inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF;
  --dsw-corner-shape:round;
  font-size:11px;
  -webkit-font-smoothing:none;
  color-scheme:light;
}
body[data-dsh-skin="win2000"][data-dsh-skin-variant="luna"]{@@LUNA@@}
body[data-dsh-skin="win2000"] *::selection{background:#0A246A !important;color:#EDEDED !important}
body[data-dsh-skin="win2000"] :is(button,summary){box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080}
body[data-dsh-skin="win2000"] :is(button,summary):hover{box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080,inset 0 0 0 100px var(--dsh-skin-sheen)}
body[data-dsh-skin="win2000"] :is(button,summary):active,body[data-dsh-skin="win2000"] button[aria-pressed="true"]{box-shadow:inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF,inset 0 0 0 100px var(--dsh-skin-sheen)}
body[data-dsh-skin="win2000"] :is(button,summary):focus-visible{outline:1px dotted #000;outline-offset:-4px}
body[data-dsh-skin="win2000"] :is(input,textarea,select,[role="textbox"],[contenteditable="true"]):not(:disabled){box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF;background:#F4F4F4 !important;color:#000000 !important}
body[data-dsh-skin="win2000"] :is(input,textarea,select,[role="textbox"],[contenteditable="true"]):focus{outline:none}
body[data-dsh-skin="win2000"] :is([role="dialog"],[role="alertdialog"]){box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080}
body[data-dsh-skin="win2000"] :is(pre,table,fieldset){box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF}
body[data-dsh-skin="win2000"] :is(input,textarea,select,button,summary,pre,code,blockquote,table,th,td,fieldset,legend,[role="button"],[role="tab"],[role="dialog"],[role="menu"],[role="listbox"],[role="textbox"],[contenteditable="true"],[data-dsh-skin-panel],[data-dsh-skin-panel] *,[data-dsh-skin-window],[data-dsh-skin-window] *,[class*="Badge"],[class*="badge"]){border-radius:0 !important}
body[data-dsh-skin="win2000"] :is([role="button"],[role="tab"],[role="option"],[role="menuitem"]):not([aria-pressed="true"]):not([aria-selected="true"]):not([class*="_selected"]){background:#D4D0C8 !important}
/* The turn navigator's quick-jump marks are buttons, so the raised bevel would
   frame every one of them; the navigator draws borderless marks of its own. The
   hook is nav[aria-label] button[data-index], which outranks the bevel rules
   without naming a hashed module class. */
body[data-dsh-skin="win2000"] nav[aria-label] button[data-index],
body[data-dsh-skin="win2000"] nav[aria-label] button[data-index]:hover,
body[data-dsh-skin="win2000"] nav[aria-label] button[data-index]:active,
body[data-dsh-skin="win2000"] nav[aria-label] button[data-index]:focus-visible{box-shadow:none !important;background:transparent !important;outline:none !important}
body[data-dsh-skin="win2000"] :is([aria-selected="true"],[data-selected="true"],[aria-current="true"],[class*="_selected"]){background-color:#0A246A !important;color:#EDEDED !important}
body[data-dsh-skin="win2000"] :is([aria-selected="true"],[data-selected="true"],[aria-current="true"],[class*="_selected"]) *{color:#EDEDED !important}
body[data-dsh-skin="win2000"] :is([aria-selected="true"],[data-selected="true"],[aria-current="true"],[class*="_selected"]) svg,body[data-dsh-skin="win2000"] :is([aria-selected="true"],[data-selected="true"],[aria-current="true"],[class*="_selected"]) svg *{color:#EDEDED !important}
body[data-dsh-skin="win2000"] input[type="checkbox"],[data-dsh-skin-window] [data-dsh-skin-check] input{width:13px;height:13px;margin:0;appearance:none;-webkit-appearance:none;background:#F4F4F4 !important;box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF !important}
body[data-dsh-skin="win2000"] input[type="checkbox"]:checked,[data-dsh-skin-window] [data-dsh-skin-check] input:checked{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='7' height='7' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M7 0H6v1H5v1H4v1H3v1H2V3H1V2H0v3h1v1h1v1h1V6h1V5h1V4h1V3h1V0z' fill='%23000'/%3E%3C/svg%3E") !important;background-position:center !important;background-repeat:no-repeat !important}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar{width:16px;height:16px}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar-track{background:#D4D0C8;background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='2' height='2' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M1 0H0v1h1v1h1V1H1V0z' fill='%23D4D0C8'/%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M2 0H1v1H0v1h1V1h1V0z' fill='%23F5F5F5'/%3E%3C/svg%3E");box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF}
/* The switch thumb is a classless child span carrying a 50% radius, which reads
   as a modern pill. Square it so the control matches its own square track. */
body[data-dsh-skin="win2000"] [class*="_switch"] > *{border-radius:0 !important}
/* The track is 36px wide with 6px padding, so a 16px thumb travels 8px — not the 16px
   the component translates it by, which pushed the square 8px past the right edge. */
body[data-dsh-skin="win2000"] [class*="_switch"][aria-checked="true"] > *{transform:translateX(12px) !important}
/* The track is 20px tall with padding-top 3 and padding-bottom 0, leaving a 17px
   content box for a 16px thumb: 1px of slack that cannot be split, so the thumb
   sits flush with the top. 2/2 makes the content box exactly 16px and centres it. */
body[data-dsh-skin="win2000"] [class*="_switch"]{padding-top:2px !important;padding-bottom:2px !important}

/* The theme package paints the thumb with background-clip:content-box and a
   transparent border, which insets the painted box: measured against the trough
   the thumb came out 1px narrower and 1px to the left, with its light left edge
   clipped away. Resetting both puts the painted box back on the element box. */
body[data-dsh-skin="win2000"] *::-webkit-scrollbar-thumb{background:#D4D0C8;background-clip:border-box !important;border:0 !important;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar-thumb:hover{background:#E3E0D2}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar-thumb:active{background:#C8C4B4;box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar-corner{background:#D4D0C8}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar-button{display:block;background-color:#D4D0C8;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar-button:vertical:start{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='16' height='16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M8 5H7v1H6v1H5v1H4v1h8V9h-1V8h-1V7H9V6H8V5z' fill='%23000'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:center}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar-button:vertical:end{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='16' height='16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M11 6H4v1h1v1h1v1h1v1h1V9h1V8h1V7h1V6z' fill='%23000'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:center}
body[data-dsh-skin="win2000"] *::-webkit-scrollbar,body[data-dsh-skin="win2000"] *::-webkit-scrollbar-thumb,body[data-dsh-skin="win2000"] *::-webkit-scrollbar-track,body[data-dsh-skin="win2000"] *::-webkit-scrollbar-button,body[data-dsh-skin="win2000"] *::-webkit-scrollbar-corner{border-radius:0 !important}

/* The left sidebar ended in a 0.5px hairline, which reads as nothing at all on a
   grey surface, and its width handle is an 8px transparent strip. Both now carry
   the classic groove: a dark line outside, a light line inside. */
body[data-dsh-skin="win2000"] [class*="_sidebarCol"]{border-right:0 !important;box-shadow:inset -1px 0 0 #808080,inset -2px 0 0 #F5F5F5 !important}
body[data-dsh-skin="win2000"] [class$="_handle"]:hover{background:#D4D0C8 !important;box-shadow:inset -1px 0 0 #808080,inset -2px 0 0 #F5F5F5 !important}
body[data-dsh-skin="win2000"] [class$="_handle"][data-dragging]{background:#C8C4BC !important;box-shadow:inset -1px 0 0 #808080,inset -2px 0 0 #F5F5F5 !important}
/* Normalise control padding for the host's controls. :where() keeps this rule at
   the attribute's own weight, and it sits before the skin's own component rules,
   so their deliberately different paddings still win. */
body[data-dsh-skin="win2000"] :where(input,textarea,select,button,summary,th,td,legend,[role="button"],[role="tab"],[role="option"],[role="textbox"],[contenteditable="true"],[data-dsh-skin-label],[data-dsh-skin-status] span,[data-dsh-skin-input]){padding-inline-start:6px;padding-inline-end:6px;padding-block-start:3px;padding-block-end:3px}
[data-dsh-skin-panel]{position:fixed;right:12px;bottom:12px;z-index:30;display:flex;flex-direction:column;gap:3px;align-items:stretch;color:#000 !important;background:#D4D0C8 !important;border:0 !important;border-radius:0 !important;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080 !important;padding:4px;min-width:148px;font-family:inherit;font-size:11px}
[data-dsh-skin-panel] > button{display:flex;align-items:center;gap:6px;padding:5px 10px;text-align:left;font-family:inherit;font-size:11px;color:inherit;background:#D4D0C8 !important;border:0 !important;border-radius:0 !important;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080 !important;cursor:pointer}
[data-dsh-skin-panel] > button:hover{box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080,inset 0 0 0 100px #0A246A1a}
[data-dsh-skin-panel] > button:active,[data-dsh-skin-panel] > button[aria-pressed="true"]{background:#0A246A !important;color:#EDEDED !important;box-shadow:inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF !important}
[data-dsh-skin-panel] > button[aria-pressed="true"] *{color:#EDEDED !important}
[data-dsh-skin-panel] > button[disabled]{color:#808080;background:#D4D0C8 !important;cursor:default}
[data-dsh-skin-panel] > button span[data-dsh-skin-mark]{flex:none;width:11px;height:11px;background:#F4F4F4;box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF !important;display:inline-flex;align-items:center;justify-content:center}
[data-dsh-skin-panel] > button[aria-pressed="true"] span[data-dsh-skin-mark]:not([style*="background"]){background-color:#F4F4F4 !important;background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='7' height='7' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M7 0H6v1H5v1H4v1H3v1H2V3H1V2H0v3h1v1h1v1h1V6h1V5h1V4h1V3h1V0z' fill='%23000'/%3E%3C/svg%3E") !important;background-position:center !important;background-repeat:no-repeat !important}
/* The bitmap face ships inside this package and is served by the host from it,
   so every installation renders identically instead of depending on locally
   installed fonts. */
@font-face{font-family:"unsciiCJKV18";src:url("/api/dsh-skin-win2000/fonts/unsciiCJKV18.woff2") format("woff2"),local("unsciiCJKV18");font-display:swap}
/* Bold Latin takes the 8-tall face: same family, weight 700, and a range that
   stops before CJK. Regular text keeps CJKV18; Chinese outside the range falls
   back to CJKV18 and is synthesised exactly as before. */
/* The tall face stays declared but unreferenced: code now shares CJKV18 with the rest
   of the page, so a mixed line is one 8x16 face. Nothing pulls it down until a rule
   names the family, and it costs nothing until then. */
@font-face{font-family:"unscii8Tall";src:url("/api/dsh-skin-win2000/fonts/unscii8Tall.woff2") format("woff2");unicode-range:U+0000-024F,U+2000-206F,U+2070-209F,U+20A0-20CF,U+2190-21FF,U+2200-22FF,U+2500-257F,U+2580-259F,U+25A0-25FF,U+2600-26FF,U+E000-F8FF;font-display:swap}
body[data-dsh-skin="win2000"][data-dsh-skin-pixel],body[data-dsh-skin="win2000"][data-dsh-skin-pixel] :is(button,input,select,textarea,pre,code,div,span,p,a,label,h1,h2,h3,h4,table,th,td){font-family:"unsciiCJKV18",monospace !important;font-size:16px !important;line-height:1.25 !important;font-synthesis:none !important;-webkit-font-smoothing:none !important;text-rendering:optimizeSpeed !important}

/* Emphasis elements — markdown's <strong>, or a bold class — render at normal weight.
   A bitmap face smears when the engine synthesises bold, and no unscii variant ships a
   real bold cut. Named DSH elements that set 500/600 themselves never match this
   selector, so Chinese headings keep the weight the application gives them. */
body[data-dsh-skin="win2000"][data-dsh-skin-pixel] :is(b,strong,[class*="bold"],[class*="Bold"]){font-weight:normal}

/* The face ships a single weight, so a request for bold (or italic) makes the
   browser synthesise an outline stroke — on a pixel grid that smears the glyph
   into grey. The font-synthesis:none above is inherited, so no descendant can
   trigger it; emphasis is instead drawn the way pixel type does it, by
   overprinting the glyph one pixel to the right. Sharper than synthetic bold,
   and it keeps <strong> visibly heavier than body text. */
body[data-dsh-skin="win2000"][data-dsh-skin-pixel] :is(strong,b){text-shadow:1px 0 0 currentColor !important}
[data-dsh-skin-panel] hr{margin:3px 6px;border:0;border-top:1px solid #808080;border-bottom:1px solid #EDEDED}
[data-dsh-skin-panel] [data-dsh-skin-title]{padding:3px 10px;color:#000}
[data-dsh-skin-panelbar]{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3px 3px 3px 7px;margin:0 0 3px;background:linear-gradient(90deg,#0A246A 0%,#A6CAF0 100%);cursor:move;touch-action:none;user-select:none}
[data-dsh-skin-panel][data-dsh-skin-folded] [data-dsh-skin-panelbar]{margin:0}
[data-dsh-skin-panel][data-dsh-skin-mini]{min-width:0;padding:2px;gap:0}
[data-dsh-skin-panel][data-dsh-skin-mini] [data-dsh-skin-fold]{width:22px;height:22px;font-size:12px;line-height:1;cursor:move}
[data-dsh-skin-paneltitle]{color:#EDEDED;font-weight:bold;font-size:11px}
[data-dsh-skin-panelbar] [data-dsh-skin-fold]{width:18px;height:16px;padding:0;display:flex;align-items:center;justify-content:center;color:#000;background:#D4D0C8;border:0;border-radius:0;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080;font-size:10px;line-height:1;cursor:pointer}
[data-dsh-skin-panelbar] [data-dsh-skin-fold]:active{box-shadow:inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF}
[data-dsh-skin-window]{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:31;width:420px;color:#000;background:#D4D0C8;border:0;border-radius:0;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080;font-family:inherit;font-size:11px}
[data-dsh-skin-window] [data-dsh-skin-titlebar]{display:flex;align-items:center;gap:4px;height:22px;margin:4px 4px 0;padding:0 2px 0 5px;background:linear-gradient(90deg,#0A246A 0%,#A6CAF0 100%)}
[data-dsh-skin-window][data-dsh-skin-inactive="true"] [data-dsh-skin-titlebar]{background:linear-gradient(90deg,#808080 0%,#C0C0C0 100%)}
[data-dsh-skin-window] [data-dsh-skin-titletext]{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#EDEDED;font-weight:bold;font-size:11px}
[data-dsh-skin-window] [data-dsh-skin-titlebtn]{flex:none;width:16px;height:14px;padding:0;display:flex;align-items:center;justify-content:center;color:transparent !important;background-color:#D4D0C8 !important;background-repeat:no-repeat !important;border:0 !important;border-radius:0 !important;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080 !important;font-size:0 !important;line-height:0 !important;cursor:pointer}
[data-dsh-skin-window] [data-dsh-skin-titlebtn][aria-label="最小化"],[data-dsh-skin-window] [data-dsh-skin-titlebtn="min"]{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='6' height='2' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='%23000' d='M0 0h6v2H0z'/%3E%3C/svg%3E") !important;background-position:bottom 3px left 4px !important}
[data-dsh-skin-window] [data-dsh-skin-titlebtn][aria-label="最大化"],[data-dsh-skin-window] [data-dsh-skin-titlebtn="max"]{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='9' height='9' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M9 0H0v9h9V0zM8 2H1v6h7V2z' fill='%23000'/%3E%3C/svg%3E") !important;background-position:top 2px left 3px !important}
[data-dsh-skin-window] [data-dsh-skin-titlebtn][aria-label="关闭"],[data-dsh-skin-window] [data-dsh-skin-titlebtn="close"]{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='8' height='7' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V6H5V5H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0V0z' fill='%23000'/%3E%3C/svg%3E") !important;background-position:top 3px left 4px !important}
[data-dsh-skin-window] [data-dsh-skin-titlebtn]:active,[data-dsh-skin-window] [data-dsh-skin-titlebtn][aria-pressed="true"]{box-shadow:inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF !important}
[data-dsh-skin-window] [data-dsh-skin-menubar]{display:flex;gap:1px;margin:4px;padding:1px}
[data-dsh-skin-window] [data-dsh-skin-menubar] button{padding:2px 7px;color:#000;background:transparent;border:0;border-radius:0;font-family:inherit;font-size:11px;cursor:pointer}
[data-dsh-skin-window] [data-dsh-skin-menubar] button:hover,[data-dsh-skin-window] [data-dsh-skin-menubar] button[aria-expanded="true"]{color:#EDEDED;background:#0A246A}
[data-dsh-skin-window] [data-dsh-skin-menu]{position:absolute;left:14px;top:50px;z-index:1;min-width:132px;display:flex;flex-direction:column;background:#D4D0C8;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080;padding:2px}
[data-dsh-skin-window] [data-dsh-skin-menu] button{padding:3px 18px 3px 8px;text-align:left;color:#000;background:transparent;border:0;border-radius:0;font-family:inherit;font-size:11px;cursor:pointer}
[data-dsh-skin-window] [data-dsh-skin-menu] button:hover{color:#EDEDED;background:#0A246A}
[data-dsh-skin-window] [data-dsh-skin-client]{margin:4px;padding:12px 14px;color:#000;background:#D4D0C8;box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF}
[data-dsh-skin-window] [data-dsh-skin-row]{display:flex;align-items:center;gap:8px;margin:0 0 9px}
[data-dsh-skin-window] [data-dsh-skin-row]:last-child{margin-bottom:0}
[data-dsh-skin-window] [data-dsh-skin-label]{flex:none;width:76px}
[data-dsh-skin-window] [data-dsh-skin-input]{flex:1;min-width:0;height:20px;padding:2px 4px;color:#000;background:#F4F4F4;border:0;border-radius:0;box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF;font-family:inherit;font-size:11px}
[data-dsh-skin-window] [data-dsh-skin-check]{display:flex;align-items:center;gap:5px;color:#000;cursor:pointer}
[data-dsh-skin-window] [data-dsh-skin-status]{display:flex;gap:2px;align-items:stretch;margin:0 4px 4px}
[data-dsh-skin-window] [data-dsh-skin-status] span{flex:1;min-width:0;padding:2px 6px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;box-shadow:inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF}
[data-dsh-skin-window] [data-dsh-skin-actions]{display:flex;justify-content:flex-end;gap:8px;margin:0 4px 4px;padding:10px 4px 12px}
[data-dsh-skin-window] [data-dsh-skin-actions] button{min-width:78px;padding:5px 12px;color:#000;background:#D4D0C8;border:0;border-radius:0;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080;font-family:inherit;font-size:11px;cursor:pointer}
[data-dsh-skin-window] [data-dsh-skin-actions] button:active{box-shadow:inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF}
[data-dsh-skin-window] [data-dsh-skin-actions] button:focus-visible{outline:1px dotted #000;outline-offset:-4px}
[data-dsh-skin-panel] *,[data-dsh-skin-window] *{border-radius:0 !important}
body[data-dsh-skin="win2000"] pre{padding:10px 12px !important;line-height:1.45 !important}
body[data-dsh-skin="win2000"] code:not(pre code){padding:1px 4px !important}
body[data-dsh-skin="win2000"] blockquote{padding:4px 12px !important;border-left:2px solid #808080 !important;margin:8px 0 !important}
/* Tooltip bubbles read their text colour from the static ramp's brightest step
   (--dsw-static-neutral-bluish-00), which this skin keeps light on purpose; the
   bubble is the one surface that needs dark text, so it is named here. */
/* Changed-file counters keep their meaning: additions green, deletions red.
   The second attribute selector is only there to raise specificity. */
/* The diff signs take the marker colour their own row defines: green on an
   added line, red on a deleted one. Custom properties inherit, so one rule
   covers both. */
body[data-dsh-skin="win2000"][data-dsh-skin="win2000"] [class*="_sign"]{color:var(--diff-marker,currentColor) !important}
body[data-dsh-skin="win2000"][data-dsh-skin="win2000"] [class*="_added"]{color:var(--dsw-alias-state-success-primary) !important}
body[data-dsh-skin="win2000"][data-dsh-skin="win2000"] [class*="_deleted"]{color:var(--dsw-alias-state-error-primary) !important}
body[data-dsh-skin="win2000"] [class*="bubble"]{color:#000 !important;background:#FFFFE1 !important;border-radius:0 !important}
/* Tool and command cards, popover cards, and hover cards: text must be black on light grey background */
body[data-dsh-skin="win2000"] :is([class*="_card"],[class*="hoverContent"],[class*="hoverTitle"],[class*="hoverTime"],[class*="hoverStatus"],[class*="popup"],[class*="Popover"],[role="tooltip"]){color:#000000 !important;border-radius:0 !important}
body[data-dsh-skin="win2000"] :is([class*="_card"],[class*="hoverContent"],[class*="popup"],[class*="Popover"],[role="tooltip"]) :is(div,span,p,a,time,label,h1,h2,h3,h4):not([aria-selected="true"] *):not([data-selected="true"] *):not([class*="_selected"] *):not([class*="_added"]):not([class*="_deleted"]):not([class*="_sign"]){color:#000000 !important}
body[data-dsh-skin="win2000"] [class*="_card"]{background:#C8C4BC !important;color:#000000 !important;border-radius:0 !important;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080 !important}
body[data-dsh-skin="win2000"] :is([class*="_card"],[class*="Card"]){--changes-fill:#BFBBB2 !important;--changes-hover:#B4B0A7 !important}
/* Sidebar session icon buttons: keep clean, centered, and visible icons */
/* Stop-generating shares the composer's primary button class with Send; only its
   accessible label tells them apart, so the red is keyed on the label. */
body[data-dsh-skin="win2000"] button[aria-label="停止生成"],body[data-dsh-skin="win2000"] button[aria-label="Stop generating"]{background:#CC0000 !important;color:#EDEDED !important;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080 !important}
body[data-dsh-skin="win2000"] button[aria-label="停止生成"]:hover,body[data-dsh-skin="win2000"] button[aria-label="Stop generating"]:hover{background:#E00000 !important}
body[data-dsh-skin="win2000"] button[aria-label="停止生成"]:active,body[data-dsh-skin="win2000"] button[aria-label="Stop generating"]:active{background:#A80000 !important;box-shadow:inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF !important}
body[data-dsh-skin="win2000"] button[aria-label="停止生成"] svg,body[data-dsh-skin="win2000"] button[aria-label="Stop generating"] svg{color:#EDEDED !important}
/* Icon buttons: compact raised squares, restored after the last round. */
body[data-dsh-skin="win2000"] [class*="iconButton"],body[data-dsh-skin="win2000"] [class*="IconButton"]{padding:0 !important;min-width:18px !important;min-height:18px !important;width:18px !important;height:18px !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;background:#D4D0C8 !important;box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080 !important}
body[data-dsh-skin="win2000"] [class*="iconButton"]:hover,body[data-dsh-skin="win2000"] [class*="IconButton"]:hover{box-shadow:inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080,inset 0 0 0 100px #0A246A1a !important}
body[data-dsh-skin="win2000"] [class*="iconButton"]:active,body[data-dsh-skin="win2000"] [class*="IconButton"]:active{box-shadow:inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF !important}
body[data-dsh-skin="win2000"] [class*="iconButton"] svg,body[data-dsh-skin="win2000"] [class*="IconButton"] svg{width:12px;height:12px;color:#000000}
/* Global backstop: nothing inside a navy selection may be black. The doubled
   attribute selector exists only to outrank the rules that force black text on
   cards and inside icon buttons; without it those win and the row is unreadable. */
body[data-dsh-skin="win2000"][data-dsh-skin="win2000"] :is([aria-selected="true"],[data-selected="true"],[aria-current="true"],[class*="_selected"]) *,
body[data-dsh-skin="win2000"][data-dsh-skin="win2000"] :is([aria-selected="true"],[data-selected="true"],[aria-current="true"],[class*="_selected"]) svg,
body[data-dsh-skin="win2000"][data-dsh-skin="win2000"] :is([aria-selected="true"],[data-selected="true"],[aria-current="true"],[class*="_selected"]) svg *{color:#EDEDED !important}

/* Dark mode keeps the geometry, the bevels and the navy selection; only the paint
   changes. The mirrored token block covers every surface DSH draws from a token; the
   rules below cover the colours this sheet hardcodes, and every one of them reads a
   step of the derived ladder instead of a literal: surface, face, light and shadow
   keep the light palette's own spacing, paper is the field colour. */
body[data-dsh-skin="win2000"][data-dsh-skin-dark]{@@DARK@@}
body[data-dsh-skin="win2000"][data-dsh-skin-dark]{@@DARKVARS@@;--dsh-skin-sheen:#A6CAF01f;--dsh-skin-shadow-raised:inset 1px 1px 0 var(--dsh-dark-light),inset -1px -1px 0 #000000,inset 2px 2px 0 var(--dsh-dark-face),inset -2px -2px 0 var(--dsh-dark-shadow);--dsh-skin-shadow-sunken:inset 1px 1px 0 var(--dsh-dark-shadow),inset -1px -1px 0 var(--dsh-dark-light),inset 2px 2px 0 #000000,inset -2px -2px 0 var(--dsh-dark-face);--dsh-skin-shadow-active:inset 1px 1px 0 #000000,inset -1px -1px 0 var(--dsh-dark-light),inset 2px 2px 0 var(--dsh-dark-shadow),inset -2px -2px 0 var(--dsh-dark-face);background-color:var(--dsh-dark-surface) !important;color:#EDEDED !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark]{color-scheme:dark}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::selection{background:#26418C !important;color:#EDEDED !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is(button,summary):not([aria-selected="true"]):not([aria-current="true"]):not([data-selected="true"]):not([class*="_selected"]){box-shadow:var(--dsh-skin-shadow-raised)}
/* Fallback paint for unstyled buttons only: zero specificity, so a component's
   own fill/colour (primary, stop, pressed, disabled) always wins. */
:where(body[data-dsh-skin="win2000"][data-dsh-skin-dark]) :where(button,summary){background:var(--dsh-dark-surface);color:#EDEDED}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is(button,summary):hover{box-shadow:var(--dsh-skin-shadow-raised),inset 0 0 0 100px var(--dsh-skin-sheen)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is(button,summary):active,body[data-dsh-skin="win2000"][data-dsh-skin-dark] button[aria-pressed="true"]{box-shadow:var(--dsh-skin-shadow-active),inset 0 0 0 100px var(--dsh-skin-sheen)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is(button,summary):focus-visible{outline:1px dotted #EDEDED;outline-offset:-4px}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is(input,textarea,select,[role="textbox"],[contenteditable="true"]):not(:disabled){background:var(--dsh-dark-paper) !important;color:#EDEDED !important;box-shadow:var(--dsh-skin-shadow-sunken)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is([role="dialog"],[role="alertdialog"]){box-shadow:var(--dsh-skin-shadow-raised)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is(pre,table,fieldset){box-shadow:var(--dsh-skin-shadow-sunken)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is([role="button"],[role="tab"],[role="option"],[role="menuitem"]):not([aria-pressed="true"]):not([aria-selected="true"]):not([aria-current="true"]):not([data-selected="true"]):not([class*="_selected"]){background:var(--dsh-dark-surface) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] blockquote{border-left-color:var(--dsh-dark-light) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] input[type="checkbox"],body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-check] input{background:var(--dsh-dark-paper) !important;box-shadow:var(--dsh-skin-shadow-sunken) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] input[type="checkbox"]:checked,body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-check] input:checked{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='7' height='7' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M7 0H6v1H5v1H4v1H3v1H2V3H1V2H0v3h1v1h1v1h1V6h1V5h1V4h1V3h1V0z' fill='%23EDEDED'/%3E%3C/svg%3E") !important;background-position:center !important;background-repeat:no-repeat !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::-webkit-scrollbar-track{background:var(--dsh-dark-surface);box-shadow:var(--dsh-skin-shadow-sunken)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::-webkit-scrollbar-thumb{background:var(--dsh-dark-surface);background-clip:border-box !important;border:0 !important;box-shadow:inset 1px 1px 0 var(--dsh-dark-light),inset -1px -1px 0 #000000,inset 2px 2px 0 var(--dsh-dark-face),inset -2px -2px 0 var(--dsh-dark-shadow)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::-webkit-scrollbar-thumb:hover{background:var(--dsh-dark-face)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::-webkit-scrollbar-thumb:active{background:var(--dsh-dark-pressed);box-shadow:var(--dsh-skin-shadow-sunken)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::-webkit-scrollbar-corner{background:var(--dsh-dark-surface)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::-webkit-scrollbar-button{background-color:var(--dsh-dark-surface);box-shadow:inset 1px 1px 0 var(--dsh-dark-light),inset -1px -1px 0 #000000,inset 2px 2px 0 var(--dsh-dark-face),inset -2px -2px 0 var(--dsh-dark-shadow)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::-webkit-scrollbar-button:vertical:start{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='16' height='16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M8 5H7v1H6v1H5v1H4v1h8V9h-1V8h-1V7H9V6H8V5z' fill='%23EDEDED'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:center}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] *::-webkit-scrollbar-button:vertical:end{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='16' height='16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M11 6H4v1h1v1h1v1h1v1h1V9h1V8h1V7h1V6z' fill='%23EDEDED'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:center}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class*="_sidebarCol"]{box-shadow:inset -1px 0 0 #000000,inset -2px 0 0 var(--dsh-dark-light) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class$="_handle"]:hover{background:var(--dsh-dark-surface) !important;box-shadow:inset -1px 0 0 #000000,inset -2px 0 0 var(--dsh-dark-light) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class$="_handle"][data-dragging]{background:var(--dsh-dark-pressed) !important;box-shadow:inset -1px 0 0 #000000,inset -2px 0 0 var(--dsh-dark-light) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class*="_card"]{background:var(--dsh-dark-card) !important;color:#EDEDED !important;box-shadow:var(--dsh-skin-shadow-raised) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is([class*="_card"],[class*="Card"]){--changes-fill:var(--dsh-dark-fill) !important;--changes-hover:var(--dsh-dark-fill-hover) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class*="iconButton"],body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class*="IconButton"]{background:var(--dsh-dark-surface) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class*="iconButton"] svg,body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class*="IconButton"] svg{color:#EDEDED !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [class*="bubble"]{color:#EDEDED !important;background:var(--dsh-dark-bubble) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is([class*="_card"],[class*="hoverContent"],[class*="hoverTitle"],[class*="hoverTime"],[class*="hoverStatus"],[class*="popup"],[class*="Popover"],[role="tooltip"]){color:#EDEDED !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] :is([class*="_card"],[class*="hoverContent"],[class*="popup"],[class*="Popover"],[role="tooltip"]) :is(div,span,p,a,time,label,h1,h2,h3,h4):not([aria-selected="true"] *):not([data-selected="true"] *):not([class*="_selected"] *):not([class*="_added"]):not([class*="_deleted"]):not([class*="_sign"]){color:#EDEDED !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel]{background:var(--dsh-dark-surface) !important;color:#EDEDED !important;box-shadow:var(--dsh-skin-shadow-raised) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] > button{color:#EDEDED !important;background:var(--dsh-dark-surface) !important;box-shadow:var(--dsh-skin-shadow-raised) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] > button:hover{box-shadow:var(--dsh-skin-shadow-raised),inset 0 0 0 100px var(--dsh-skin-sheen) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] > button:active,body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] > button[aria-pressed="true"]{background:#0A246A !important;color:#EDEDED !important;box-shadow:var(--dsh-skin-shadow-active) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] > button[disabled]{color:var(--dsh-dark-muted);background:var(--dsh-dark-surface) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] > button span[data-dsh-skin-mark]{background:var(--dsh-dark-paper);box-shadow:var(--dsh-skin-shadow-sunken) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] > button[aria-pressed="true"] span[data-dsh-skin-mark]:not([style*="background"]){background-color:var(--dsh-dark-paper) !important;background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='7' height='7' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M7 0H6v1H5v1H4v1H3v1H2V3H1V2H0v3h1v1h1v1h1V6h1V5h1V4h1V3h1V0z' fill='%23EDEDED'/%3E%3C/svg%3E") !important;background-position:center !important;background-repeat:no-repeat !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] hr{border-top-color:#000000;border-bottom-color:var(--dsh-dark-light)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panel] [data-dsh-skin-title]{color:#EDEDED}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panelbar] [data-dsh-skin-fold]{color:#EDEDED;background:var(--dsh-dark-surface);box-shadow:var(--dsh-skin-shadow-raised)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-panelbar] [data-dsh-skin-fold]:active{box-shadow:var(--dsh-skin-shadow-active)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window]{background:var(--dsh-dark-surface);color:#EDEDED;box-shadow:var(--dsh-skin-shadow-raised)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-client]{background:var(--dsh-dark-surface);color:#EDEDED;box-shadow:var(--dsh-skin-shadow-sunken)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-input]{background:var(--dsh-dark-paper);color:#EDEDED;box-shadow:var(--dsh-skin-shadow-sunken)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-label],body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-check]{color:#EDEDED}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-menubar] button{color:#EDEDED}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-menu]{background:var(--dsh-dark-surface);box-shadow:var(--dsh-skin-shadow-raised)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-menu] button{color:#EDEDED}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn]{background-color:var(--dsh-dark-surface) !important;box-shadow:inset 1px 1px 0 var(--dsh-dark-light),inset -1px -1px 0 #000000,inset 2px 2px 0 var(--dsh-dark-face),inset -2px -2px 0 var(--dsh-dark-shadow) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn][aria-label="最小化"],body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn="min"]{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='6' height='2' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='%23EDEDED' d='M0 0h6v2H0z'/%3E%3C/svg%3E") !important;background-position:bottom 3px left 4px !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn][aria-label="最大化"],body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn="max"]{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='9' height='9' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M9 0H0v9h9V0zM8 2H1v6h7V2z' fill='%23EDEDED'/%3E%3C/svg%3E") !important;background-position:top 2px left 3px !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn][aria-label="关闭"],body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn="close"]{background-image:url("data:image/svg+xml;charset=utf-8,%3Csvg width='8' height='7' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V6H5V5H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0V0z' fill='%23EDEDED'/%3E%3C/svg%3E") !important;background-position:top 3px left 4px !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn]:active,body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-titlebtn][aria-pressed="true"]{box-shadow:inset 1px 1px 0 #000000,inset -1px -1px 0 var(--dsh-dark-light),inset 2px 2px 0 var(--dsh-dark-shadow),inset -2px -2px 0 var(--dsh-dark-face) !important}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-status] span{color:#EDEDED;box-shadow:var(--dsh-skin-shadow-sunken)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-actions] button{background:var(--dsh-dark-surface);color:#EDEDED;box-shadow:var(--dsh-skin-shadow-raised)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-actions] button:active{box-shadow:var(--dsh-skin-shadow-active)}
body[data-dsh-skin="win2000"][data-dsh-skin-dark] [data-dsh-skin-window] [data-dsh-skin-actions] button:focus-visible{outline:1px dotted #EDEDED;outline-offset:-4px}
`;


        /** Remembered choices, all optional: no entry means the skin on, CJKV18 face on, dark mode off. */
        const readSettings = () => {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                const parsed = raw === null ? {} : JSON.parse(raw);
                return {
                    enabled: parsed.enabled !== false,
                    variant: "luna",
                    pixel: parsed.pixel !== false,
                    dark: parsed.dark === true,
                };
            } catch {
                return { enabled: true, variant: "luna", pixel: true, dark: false };
            }
        };

        const writeSettings = (settings) => {
            try {
                if (settings.enabled && settings.pixel && !settings.dark) localStorage.removeItem(STORAGE_KEY);
                else localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
            } catch {
                /* Storage unavailable (private mode): the choices still hold for this page. */
            }
        };

        /**
         * Project the settings onto the document: one attribute gates the whole
         * stylesheet, a second turns the CJKV18 face on. The skin is applied
         * straight to the document rather than through a registered theme, so no
         * stock palette is ever modified.
         * @param settings - the remembered choices.
         */
        function project(settings) {
            const body = document.body;
            if (settings.enabled) {
                body.setAttribute(SKIN_ATTRIBUTE, SKIN_VALUE);
                body.setAttribute("data-dsh-skin-variant", "luna");
                if (settings.pixel) {
                    body.setAttribute("data-dsh-skin-pixel", PIXEL_VALUE);
                } else {
                    body.removeAttribute("data-dsh-skin-pixel");
                }
                if (settings.dark) {
                    body.setAttribute("data-dsh-skin-dark", SKIN_VALUE);
                } else {
                    body.removeAttribute("data-dsh-skin-dark");
                }
            } else {
                body.removeAttribute(SKIN_ATTRIBUTE);
                body.removeAttribute("data-dsh-skin-variant");
                body.removeAttribute("data-dsh-skin-pixel");
                body.removeAttribute("data-dsh-skin-dark");
            }
            writeSettings(settings);
        }

        /** One palette only: Windows 2000 Luna. A second accent set is what made
         *  the interface carry colours the Windows 2000 scheme does not own. */
        const PALETTES = [
            { id: "luna", label: "Windows 2000", mark: "#0A246A" },
        ];

        /** The demo window's menu bar. Each menu opens a navy dropdown. */
        const MENUS = [
            { id: "file", label: "文件", items: ["新建", "打开...", "保存", "退出"] },
            { id: "edit", label: "编辑", items: ["撤销", "剪切", "复制", "粘贴"] },
            { id: "view", label: "查看", items: ["工具栏", "状态栏", "刷新"] },
            { id: "help", label: "帮助", items: ["帮助主题", "关于 Windows 2000"] },
        ];

        /**
         * The pixel specification this skin implements, in one place: the two
         * bevels, the pressed state, the title-bar gradients and the type.
         * Exported so the bundle's check asserts the numbers the design calls
         * for instead of whatever the stylesheet happens to contain.
         */
        const SPEC = {
            surface: "#D4D0C8",
            titlebarActive: "linear-gradient(90deg,#0A246A 0%,#A6CAF0 100%)",
            titlebarInactive: "linear-gradient(90deg,#808080 0%,#C0C0C0 100%)",
            outset: "inset 1px 1px 0 #F5F5F5,inset -1px -1px 0 #000000,inset 2px 2px 0 #DFDFDF,inset -2px -2px 0 #808080",
            inset: "inset 1px 1px 0 #808080,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #000000,inset -2px -2px 0 #DFDFDF",
            active: "inset 1px 1px 0 #000000,inset -1px -1px 0 #F5F5F5,inset 2px 2px 0 #808080,inset -2px -2px 0 #DFDFDF",
            fontSize: "11px",
            smoothing: "none",
            textShadow: "#404040",
            highlight: "#F5F5F5",
        };

        /**
         * The classic modal window: title bar with the three title buttons, menu
         * bar, a sunken client area with two fields and a checkbox, a sunken
         * status bar, and the right-aligned action row. Nothing here reaches
         * into the Host's own dialogs — it is the skin's own specimen, so the
         * specification can be seen on the page instead of only in the CSS.
         *
         * Purely visual states (the active and inactive title bars, the pressed
         * minimize/maximize buttons) are driven by clicks, because a specimen
         * that cannot be focused has no real activation to follow.
         */
        /** Where the specimen window was dragged; null keeps the centred CSS default. */
        const WINDOW_KEY = "dsh.skin.win2000.window";
        /** Fallback size for the first render, before the window node can be measured. */
        const WINDOW_DEFAULT_WIDTH = 420;
        const WINDOW_DEFAULT_HEIGHT = 260;
        const clampWindowPos = (pos, width, height) => {
            const viewportWidth = (typeof window !== "undefined" && window.innerWidth) || 1280;
            const viewportHeight = (typeof window !== "undefined" && window.innerHeight) || 800;
            return {
                x: Math.min(Math.max(0, pos.x), Math.max(0, viewportWidth - width)),
                y: Math.min(Math.max(0, pos.y), Math.max(0, viewportHeight - height)),
            };
        };
        const readWindowPos = () => {
            try {
                const parsed = JSON.parse(localStorage.getItem(WINDOW_KEY) ?? "null");
                return Number.isFinite(parsed?.x) && Number.isFinite(parsed?.y)
                    ? clampWindowPos({ x: parsed.x, y: parsed.y }, WINDOW_DEFAULT_WIDTH, WINDOW_DEFAULT_HEIGHT)
                    : null;
            } catch {
                return null;
            }
        };
        const writeWindowPos = (pos) => {
            try {
                if (pos === null) localStorage.removeItem(WINDOW_KEY);
                else localStorage.setItem(WINDOW_KEY, JSON.stringify(pos));
            } catch {
                /* private mode: the window still moves, it just forgets */
            }
        };

        function ClassicWindow() {
            const [openMenu, setOpenMenu] = React.useState(null);
            const [inactive, setInactive] = React.useState(false);
            const [pressed, setPressed] = React.useState("");
            const [checked, setChecked] = React.useState(true);
            const [name, setName] = React.useState("DSH 皮肤示例");
            const [pos, setPos] = React.useState(readWindowPos);
            const [maxed, setMaxed] = React.useState(false);
            const drag = React.useRef(null);
            const rootRef = React.useRef(null);

            // A position remembered on a larger screen (or left behind by a shrinking
            // viewport) must not leave the window off-screen forever.
            React.useEffect(() => {
                const clamp = () => {
                    if (maxed || pos === null) return;
                    const node = rootRef.current;
                    const width = node?.offsetWidth || WINDOW_DEFAULT_WIDTH;
                    const height = node?.offsetHeight || WINDOW_DEFAULT_HEIGHT;
                    const next = clampWindowPos(pos, width, height);
                    if (next.x === pos.x && next.y === pos.y) return;
                    setPos(next);
                    writeWindowPos(next);
                };
                clamp();
                if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
                window.addEventListener("resize", clamp);
                return () => window.removeEventListener("resize", clamp);
            }, [pos, maxed]);

            // The title bar drags the window anywhere in the viewport. The stylesheet
            // centres it by default; once moved, an inline position takes over.
            const onTitlePointerDown = (event) => {
                if (maxed) return;
                if (event.target.closest("[data-dsh-skin-titlebtn]") !== null) return;
                const rect = event.currentTarget.parentElement.getBoundingClientRect();
                drag.current = {
                    dx: event.clientX - rect.left,
                    dy: event.clientY - rect.top,
                    width: rect.width || 420,
                    height: rect.height || 240,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
            };
            const onTitlePointerMove = (event) => {
                if (drag.current === null) return;
                const next = clampWindowPos(
                    { x: event.clientX - drag.current.dx, y: event.clientY - drag.current.dy },
                    drag.current.width,
                    drag.current.height,
                );
                drag.current.next = next;
                setPos(next);
            };
            const onTitlePointerUp = (event) => {
                if (drag.current === null) return;
                const next = drag.current.next;
                drag.current = null;
                event.currentTarget.releasePointerCapture(event.pointerId);
                if (next !== undefined) writeWindowPos(next);
            };
            // Windows 2000 maximises on a title-bar double click and on the maximize
            // button; the window keeps its dragged position and returns to it when
            // restored, so maximizing never displaces it.
            const toggleMax = () => { setMaxed(!maxed); };

            const titleButton = (id, glyph, label, onClick, active = pressed === id) => React.createElement("button", {
                key: id,
                type: "button",
                "data-dsh-skin-titlebtn": id,
                "aria-label": label,
                "aria-pressed": active ? "true" : "false",
                onClick,
            }, glyph);

            const menuBar = React.createElement("div", { "data-dsh-skin-menubar": "" },
                ...MENUS.map((menu) => React.createElement("button", {
                    key: menu.id,
                    type: "button",
                    "aria-haspopup": "true",
                    "aria-expanded": openMenu === menu.id ? "true" : "false",
                    onClick: () => { setOpenMenu(openMenu === menu.id ? null : menu.id); },
                }, menu.label)));

            const client = React.createElement("div", { "data-dsh-skin-client": "" },
                React.createElement("div", { "data-dsh-skin-row": "" },
                    React.createElement("span", { "data-dsh-skin-label": "" }, "名称(&N):"),
                    React.createElement("input", {
                        "data-dsh-skin-input": "",
                        value: name,
                        onChange: (event) => { setName(event.target.value); },
                    })),
                React.createElement("div", { "data-dsh-skin-row": "" },
                    React.createElement("span", { "data-dsh-skin-label": "" }, "位置(&L):"),
                    React.createElement("input", { "data-dsh-skin-input": "", defaultValue: "C:\\WINNT\\System32" })),
                React.createElement("div", { "data-dsh-skin-row": "" },
                    React.createElement("label", { "data-dsh-skin-check": "" },
                        React.createElement("input", {
                            type: "checkbox",
                            checked,
                            onChange: () => { setChecked(!checked); },
                        }), "记住此设置")),
                openMenu === null ? null : React.createElement("div", { "data-dsh-skin-menu": "" },
                    ...(MENUS.find((menu) => menu.id === openMenu)?.items ?? []).map((item) => React.createElement("button", {
                        key: item,
                        type: "button",
                        onClick: () => { setOpenMenu(null); },
                    }, item))));

            return React.createElement("div", {
                "data-dsh-skin-window": "",
                "data-dsh-skin-inactive": inactive ? "true" : "false",
                role: "dialog",
                "aria-label": "Windows 2000 窗口示例",
                ref: rootRef,
                style: maxed
                    ? { left: "0px", top: "0px", right: "0px", bottom: "0px", width: "auto", height: "auto", transform: "none" }
                    : pos === null ? undefined : { left: pos.x + "px", top: pos.y + "px", transform: "none" },
            },
            React.createElement("div", {
                "data-dsh-skin-titlebar": "",
                onPointerDown: onTitlePointerDown,
                onPointerMove: onTitlePointerMove,
                onPointerUp: onTitlePointerUp,
                onPointerCancel: onTitlePointerUp,
                onDoubleClick: toggleMax,
                title: "拖动窗口，双击最大化或还原",
            },
                React.createElement("span", { "data-dsh-skin-titletext": "" }, "示例对话框"),
                titleButton("min", "\u2013", "最小化", () => { setPressed(pressed === "min" ? "" : "min"); }),
                titleButton("max", "\u25A1", maxed ? "还原" : "最大化", toggleMax, maxed),
                titleButton("close", "\u00D7", "关闭", () => { setPressed(""); setInactive(true); })),
            menuBar,
            client,
            React.createElement("div", { "data-dsh-skin-status": "" },
                React.createElement("span", "", "就绪"),
                React.createElement("span", "", `对象: ${String(MENUS.length)} 个菜单`),
                React.createElement("span", "", "Windows 2000 配色")),
            React.createElement("div", { "data-dsh-skin-actions": "" },
                React.createElement("button", { type: "button", onClick: () => { setInactive(false); } }, "激活(&A)"),
                React.createElement("button", { type: "button" }, "确定"),
                React.createElement("button", { type: "button" }, "取消")));
        }

        /** Panel chrome state: where the user dragged it, and whether it is folded. */
        const UI_KEY = "dsh.skin.win2000.ui";
        const readUi = () => {
            try {
                const parsed = JSON.parse(localStorage.getItem(UI_KEY) ?? "{}");
                const stage = Number.isInteger(parsed.stage)
                    ? Math.min(2, Math.max(0, parsed.stage))
                    : parsed.folded === true ? 1 : 0;
                return {
                    x: Number.isFinite(parsed.x) ? parsed.x : null,
                    y: Number.isFinite(parsed.y) ? parsed.y : null,
                    stage,
                };
            } catch {
                return { x: null, y: null, stage: 0 };
            }
        };
        const writeUi = (ui) => {
            try {
                localStorage.setItem(UI_KEY, JSON.stringify(ui));
            } catch {
                /* private mode: the panel still moves, it just forgets */
            }
        };

        /**
         * The corner settings panel: a title bar that drags and folds, the skin
         * switch, the pixel-font switch and the window specimen. It lives in the
         * shell overlay, which is click-through, so the panel never blocks the
         * app underneath.
         */
        function SkinSettings() {
            const [settings, setSettings] = React.useState(readSettings);
            const [ui, setUi] = React.useState(readUi);
            const [specimen, setSpecimen] = React.useState(false);
            const drag = React.useRef(null);
            /** Set when a gesture was a drag, so its trailing click is ignored. */
            const dragged = React.useRef(false);
            /** The panel root of the current stage, measured after a stage change. */
            const panelRef = React.useRef(null);
            /** Latest ui, for callbacks that run after this render, such as the
             *  repositioning frame. Reading `ui` there would merge a stale stage. */
            const uiRef = React.useRef(ui);
            uiRef.current = ui;

            const update = (patch) => {
                const next = { ...settings, ...patch };
                setSettings(next);
                project(next);
            };
            const chrome = (patch) => {
                const next = { ...ui, ...patch };
                setUi(next);
                writeUi(next);
            };

            // Drag from anywhere on the title bar; pointer capture keeps the
            // gesture alive when the cursor leaves the small strip.
            const onPointerDown = (event, fromMini = false) => {
                dragged.current = false;
                if (!fromMini && event.target.closest("[data-dsh-skin-fold]") !== null) return;
                const panel = event.currentTarget.parentElement;
                const rect = panel.getBoundingClientRect();
                drag.current = {
                    dx: event.clientX - rect.left,
                    dy: event.clientY - rect.top,
                    startX: event.clientX,
                    startY: event.clientY,
                    moved: false,
                    fromMini,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
            };
            const onPointerMove = (event) => {
                if (drag.current === null) return;
                if (Math.abs(event.clientX - drag.current.startX) > 3 || Math.abs(event.clientY - drag.current.startY) > 3) {
                    drag.current.moved = true;
                }
                const x = Math.min(Math.max(0, event.clientX - drag.current.dx), window.innerWidth - 80);
                const y = Math.min(Math.max(0, event.clientY - drag.current.dy), window.innerHeight - 40);
                setUi((current) => ({ ...current, x, y }));
            };
            const onPointerUp = (event) => {
                if (drag.current === null) return;
                const moved = drag.current.moved;
                const fromMini = drag.current.fromMini;
                drag.current = null;
                event.currentTarget.releasePointerCapture(event.pointerId);
                if (!moved) return;
                const panel = event.currentTarget.parentElement;
                const rect = panel.getBoundingClientRect();
                chrome({ x: rect.left, y: rect.top });
                // The browser still emits a click after this pointerup; the mini
                // button would read it as a stage change and reopen the panel.
                dragged.current = fromMini;
            };

            // Viewport clamping keeps the panel on screen. Sizes are measured from the
            // stage actually rendered, not assumed, so a stage change cannot push the
            // panel off the edge after the fact.
            const sizeRef = React.useRef({ w: 156, h: 135 });
            const viewport = () => ({
                w: typeof window !== "undefined" && window.innerWidth ? window.innerWidth : 1280,
                h: typeof window !== "undefined" && window.innerHeight ? window.innerHeight : 800,
            });
            // Left and top keep an 8px grab margin; right and bottom are flush, so the
            // panel can be parked against the screen edge like a real Windows window.
            const clampLeft = (value, width) => Math.max(8, Math.min(value, viewport().w - width));
            const clampTop = (value, height) => Math.max(8, Math.min(value, viewport().h - height));
            let safeX = ui.x;
            let safeY = ui.y;
            if (safeX !== null) safeX = clampLeft(safeX, sizeRef.current.w);
            if (safeY !== null) safeY = clampTop(safeY, sizeRef.current.h);
            const style = safeX === null || safeY === null ? undefined : { left: safeX + "px", top: safeY + "px", right: "auto", bottom: "auto" };

            /** 0 -> 1 -> 2 -> 0: full, title bar, single plus. */
            /**
             * Cycle the stage with the toggle button pinned to the pointer that clicked
             * it: the control stays under the cursor whatever the stage, so the panel
             * grows and shrinks around it instead of sliding sideways.
             */
            const cycleStage = (event) => {
                // Keyboard activation dispatches a click whose coordinates are 0,0;
                // pinning the button there would fling the panel to the top-left.
                const point = (event?.detail ?? 0) > 0 && typeof event?.clientX === "number" && typeof event?.clientY === "number"
                    ? { x: event.clientX, y: event.clientY }
                    : null;
                const next = (ui.stage + 1) % 3;
                // The stage change must survive the repositioning below: `ui` in this
                // closure is the pre-click render, so merges read the latest value.
                uiRef.current = { ...ui, stage: next };
                chrome({ stage: next });
                if (point === null || typeof requestAnimationFrame !== "function") return;
                requestAnimationFrame(() => {
                    const node = panelRef.current;
                    if (node === null) return;
                    const button = node.querySelector("[data-dsh-skin-fold]");
                    if (button === null) return;
                    const panelRect = node.getBoundingClientRect();
                    const buttonRect = button.getBoundingClientRect();
                    sizeRef.current = { w: panelRect.width, h: panelRect.height };
                    const x = clampLeft(panelRect.left + point.x - (buttonRect.left + buttonRect.width / 2), panelRect.width);
                    const y = clampTop(panelRect.top + point.y - (buttonRect.top + buttonRect.height / 2), panelRect.height);
                    if (Math.abs(x - panelRect.left) < 1 && Math.abs(y - panelRect.top) < 1) return;
                    const nextUi = { ...uiRef.current, x: Math.round(x), y: Math.round(y) };
                    setUi(nextUi);
                    writeUi(nextUi);
                });
            };

            const titleBar = React.createElement("div", {
                "data-dsh-skin-panelbar": "",
                onPointerDown,
                onPointerMove,
                onPointerUp,
                onPointerCancel: onPointerUp,
                onDoubleClick: () => { chrome({ x: null, y: null }); },
                title: "拖动位置，双击重置回右下角",
            },
            React.createElement("span", { "data-dsh-skin-paneltitle": "" }, "Windows 皮肤"),
            React.createElement("button", {
                type: "button",
                "data-dsh-skin-fold": "",
                "aria-expanded": ui.stage === 0 ? "true" : "false",
                title: ui.stage === 0 ? "收起成标题栏" : "彻底隐藏成小按钮",
                onClick: cycleStage,
            }, ui.stage === 0 ? "\u2013" : "\u002b"));

            if (ui.stage === 2) {
                return React.createElement("div", { "data-dsh-skin-panel": "", "data-dsh-skin-mini": "", style, ref: panelRef },
                    React.createElement("button", {
                        type: "button",
                        "data-dsh-skin-fold": "",
                        title: "展开设置",
                        onClick: (event) => {
                            if (dragged.current) {
                                dragged.current = false;
                                return;
                            }
                            cycleStage(event);
                        },
                        onPointerDown: (event) => { onPointerDown(event, true); },
                        onPointerMove,
                        onPointerUp,
                        onPointerCancel: onPointerUp,
                    }, "\u002b"));
            }

            if (ui.stage === 1) {
                return React.createElement("div", { "data-dsh-skin-panel": "", "data-dsh-skin-folded": "", style, ref: panelRef }, titleBar);
            }

            const rows = [
                React.createElement("button", {
                    key: "enabled",
                    type: "button",
                    "aria-pressed": settings.enabled ? "true" : "false",
                    onClick: () => { update({ enabled: !settings.enabled }); },
                }, React.createElement("span", { "data-dsh-skin-mark": "" }), "启用皮肤"),
                React.createElement("button", {
                    key: "pixel",
                    type: "button",
                    disabled: !settings.enabled,
                    "aria-pressed": settings.enabled && settings.pixel ? "true" : "false",
                    onClick: () => { update({ pixel: !settings.pixel }); },
                }, React.createElement("span", { "data-dsh-skin-mark": "" }), "点阵字体"),
                React.createElement("button", {
                    key: "dark",
                    type: "button",
                    disabled: !settings.enabled,
                    "aria-pressed": settings.enabled && settings.dark ? "true" : "false",
                    onClick: () => { update({ dark: !settings.dark }); },
                }, React.createElement("span", { "data-dsh-skin-mark": "" }), "暗色模式"),
                React.createElement("hr", { key: "rule" }),
                React.createElement("button", {
                    key: "specimen",
                    type: "button",
                    disabled: !settings.enabled,
                    "aria-pressed": specimen ? "true" : "false",
                    onClick: () => { setSpecimen(!specimen); },
                }, React.createElement("span", { "data-dsh-skin-mark": "" }), "窗口示例"),
            ];
            return React.createElement("div", { "data-dsh-skin-panel": "", style, ref: panelRef },
                titleBar,
                ...rows,
                specimen ? React.createElement(ClassicWindow, { key: "window" }) : null);
        }

        /** Required client services. Without this the fiber starts before the
         *  slot registry exists and `ctx.slots` is undefined at apply time. */
        const inject = ["slots"];

        /**
         * Mount the stylesheet, apply the remembered choices, and register the
         * settings panel. Everything is owned by the plugin fiber, so unloading
         * the bundle restores the stock look.
         * @param ctx - client cordis context.
         */
        function apply(ctx) {
            ctx.effect(() => {
                const tag = document.createElement("style");
                tag.dataset.dshSkin = SKIN_VALUE;
                tag.textContent = buildStylesheet();
                document.head.append(tag);
                project(readSettings());
                return () => {
                    tag.remove();
                    /* Unloading restores the stock look but keeps the remembered
                       choices, so loading the skin again comes back as it was. */
                    const body = document.body;
                    body.removeAttribute(SKIN_ATTRIBUTE);
                    body.removeAttribute("data-dsh-skin-variant");
                    body.removeAttribute("data-dsh-skin-pixel");
                    body.removeAttribute("data-dsh-skin-dark");
                };
            }, "dsh-skin-win2000: stylesheet and settings");
            ctx.slots.inject("shell.overlay", () => ctx.slots.register({
                name: "shell.overlay",
                id: "dsh-skin-win2000-settings",
                label: () => "Windows 皮肤设置",
            }, SkinSettings));
        }

        exports.inject = inject;
        exports.apply = apply;
        /** Exported for the bundle's own check; the host plugin row only reads `apply`. */
        exports.SkinSettings = SkinSettings;
        exports.ClassicWindow = ClassicWindow;
        exports.SPEC = SPEC;
        return module.exports;
    },
});
