// Vercel Routing Middleware: runs on Vercel before any file is served, never in `make dev`.
// Kept self-contained (no import from src/) so the page does not depend on the app it hides.
// See docs/process/maintenance.md.

// Provided by Vercel's runtime; declared here to avoid adding @types/node to the browser code
declare const process: { env: Record<string, string | undefined> };

const PREVIEW_PARAM = 'preview';
const PREVIEW_COOKIE = 'kicker_preview';
const PREVIEW_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const RETRY_AFTER_SECONDS = 60 * 60;

// The --ant-* values are copied from antd's default and dark algorithms: antd is not loaded here.
const MAINTENANCE_PAGE = `<!doctype html>
<html lang="fr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Maintenance - Baby-foot</title>
<style>
:root {
    color-scheme: light;
    --ant-color-bg-layout: #f5f5f5;
    --ant-color-bg-container: #ffffff;
    --ant-color-border-secondary: #f0f0f0;
    --ant-color-text: rgba(0, 0, 0, 0.88);
    --ant-color-text-secondary: rgba(0, 0, 0, 0.65);
    --ant-color-border: #d9d9d9;
    --ant-color-primary: #1677ff;
    --ant-color-error: #ff4d4f;
}
:root[data-theme='dark'] {
    color-scheme: dark;
    --ant-color-bg-layout: #000000;
    --ant-color-bg-container: #141414;
    --ant-color-border-secondary: #303030;
    --ant-color-text: rgba(255, 255, 255, 0.85);
    --ant-color-text-secondary: rgba(255, 255, 255, 0.65);
    --ant-color-border: #424242;
    --ant-color-primary: #1668dc;
    --ant-color-error: #dc4446;
}
* { box-sizing: border-box; }
body {
    display: grid;
    place-items: center;
    min-height: 100vh;
    margin: 0;
    padding: 24px;
    background: var(--ant-color-bg-layout);
    color: var(--ant-color-text);
    font: 14px/1.5714 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif;
}
main {
    width: 100%;
    max-width: 480px;
    padding: 48px 32px;
    border: 1px solid var(--ant-color-border-secondary);
    border-radius: 8px;
    background: var(--ant-color-bg-container);
    text-align: center;
}
svg { display: block; width: 100%; max-width: 320px; margin: 0 auto 24px; }
.shirt { fill: var(--ant-color-primary); }
.shorts, .fur { fill: #ffffff; stroke: var(--ant-color-border); }
.shoes, .grip { fill: #434343; }
.skin { fill: #ffd8bf; }
.hat { fill: var(--ant-color-error); }
.steel { fill: #bfbfbf; }
.rod { animation: slide 3s ease-in-out infinite alternate; }
@keyframes slide { from { transform: translateX(-8px); } to { transform: translateX(8px); } }
@media (prefers-reduced-motion: reduce) { .rod { animation: none; } }
h1 { margin: 0 0 8px; font-size: 24px; font-weight: 600; line-height: 1.3333; }
p { margin: 0; color: var(--ant-color-text-secondary); }
</style>
<script>
// Same preference as ThemeProvider: light unless the visitor chose dark
try { document.documentElement.dataset.theme = localStorage.theme === 'dark' ? 'dark' : 'light'; } catch {}
</script>
</head>
<body>
<main>
<svg viewBox="0 0 320 130" aria-hidden="true">
<defs>
<g id="player">
<path class="shirt" d="M-13 -13q0 -5 5 -5h16q5 0 5 5l-3 27h-20z" />
<path class="shorts" d="M-10 14h20l-3 22h-14z" />
<rect class="shoes" x="-10" y="35" width="20" height="9" rx="3" />
<circle class="skin" cy="-27" r="10" />
<path class="hat" d="M-11 -32C-9 -48 2 -55 17 -44L14 -40C10 -43 9 -38 11 -32z" />
<rect class="fur" x="-13" y="-36" width="26" height="7" rx="3.5" />
<circle class="fur" cx="17" cy="-41" r="4.5" />
</g>
</defs>
<g class="rod">
<rect class="steel" x="-20" y="65" width="330" height="6" rx="3" />
<rect class="grip" x="280" y="60" width="30" height="16" rx="5" />
<use href="#player" x="75" y="68" />
<use href="#player" x="160" y="68" />
<use href="#player" x="245" y="68" />
</g>
<circle class="fur" cx="118" cy="112" r="6" />
</svg>
<h1>Site en maintenance</h1>
<p>Le site du baby-foot prend quelques jours de vacances pour se faire tout beau en 2027... Merci de revenir plus tard.</p>
</main>
</body>
</html>
`;

const hasPreviewCookie = (request: Request, secret: string): boolean =>
    (request.headers.get('cookie') ?? '')
        .split(';')
        .some((cookie) => cookie.trim() === `${PREVIEW_COOKIE}=${encodeURIComponent(secret)}`);

/** Returns a response to block the request, or undefined to let Vercel serve the app. */
export const middleware = (request: Request): Response | undefined => {
    if (process.env.MAINTENANCE_MODE !== 'true') return undefined;

    // Without a secret nobody can bypass the maintenance
    const secret = process.env.MAINTENANCE_BYPASS_SECRET;
    if (secret) {
        const url = new URL(request.url);

        if (url.searchParams.get(PREVIEW_PARAM) === secret) {
            url.searchParams.delete(PREVIEW_PARAM);
            return new Response(null, {
                status: 302,
                headers: {
                    Location: url.toString(),
                    'Cache-Control': 'no-store',
                    // Lax, not Strict: the cookie must survive the redirect back from the identity server
                    'Set-Cookie': `${PREVIEW_COOKIE}=${encodeURIComponent(secret)}; Path=/; Max-Age=${PREVIEW_MAX_AGE_SECONDS}; HttpOnly; Secure; SameSite=Lax`,
                },
            });
        }

        if (hasPreviewCookie(request, secret)) return undefined;
    }

    return new Response(MAINTENANCE_PAGE, {
        status: 503,
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'Retry-After': String(RETRY_AFTER_SECONDS),
        },
    });
};

// Vercel requires a default export
export default middleware;
