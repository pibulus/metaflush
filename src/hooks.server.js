const APEX_HOST = "metaflush.app";

const PROBE_PATH_RE =
  /^\/(?:wp-admin|wp-login|wp-content|wp-includes|xmlrpc\.php|wp-json|wordpress|phpmyadmin|pma|adminer|cgi-bin|boaform|vendor\/phpunit|actuator|solr|telescope|elfinder|fckeditor|\.(?:env|git|svn|hg|aws|ssh|htaccess|htpasswd|ds_store))|\.(?:php|phtml|asp|aspx|jsp|jspx|cgi|sql|bak|old|orig|swp)$/i;

const BOT_EXEMPT_PATH_RE =
  /^\/(?:robots\.txt|sitemap\.xml|\.well-known\/|api\/.*\/webhook(?:\/|$))/i;

const NOINDEX_PATH_RE =
  /^\/(?:api(?:\/|$)|version\.json$|thanks(?:\/|$)|u(?:\/|$)|passport(?:\/|$))/i;

const GOOD_BOT_RE =
  /googlebot|google-inspectiontool|storebot-google|bingbot|msnbot|applebot(?!-extended)|duckduckbot|kagi|teclis|marginalia|qwant|mojeek|seznam|naver|yeti|brave|yandexbot|facebookexternalhit|facebot|meta-externalfetcher|twitterbot|discordbot|slackbot|telegrambot|whatsapp|linkedinbot|pinterest|redditbot|bluesky|cardyb|mastodon|pleroma|misskey|signal|embedly|iframely|oembed|skypeuripreview|snapchat|bingpreview|vkshare|oai-searchbot|chatgpt-user|perplexitybot|perplexity-user|claude-searchbot|claude-user|duckassistbot|mistralai-user|indexnow|chrome-lighthouse|pagespeed|playwright|curl|square|stripe/i;

const BAD_BOT_RE =
  /gptbot|claudebot|anthropic-ai|claude-web|ccbot|bytespider|google-extended|applebot-extended|meta-externalagent|facebookbot|amazonbot|amzn-searchbot|diffbot|omgili|cohere-ai|cohere-training-data-crawler|mistralai-training|youbot|ai2bot|imagesiftbot|webzio|timpibot|kangaroo bot|pangubot|img2dataset|kimibot|awariobot|awariosmartbot|awariorssbot|velenpublicwebcrawler|turnitinbot|magpie-crawler|ahrefsbot|ahrefssiteaudit|semrushbot|mj12bot|dotbot|blexbot|dataforseobot|serpstatbot|barkrowler|seekportbot|zoominfobot|mauibot|megaindex|petalbot|baiduspider|sogou|yisouspider|rogerbot|seobilitybot|httrack|webcopier|sitesnagger|teleport|webzip|webstripper|scrapy|zgrab|masscan|nuclei|nikto|sqlmap|wpscan|dirbuster|gobuster|feroxbuster|ffuf|acunetix|nessus|openvas|nmap|censys|shodan|l9explore|l9tcpid/i;

const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};

function getRequestHost(request, url) {
  const raw =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    url.host ||
    "";
  return raw.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
}

function isLocalHost(host) {
  return (
    !host ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host === "[::1]" ||
    host.endsWith(".local")
  );
}

function getForwardedProto(request) {
  const xfp = (request.headers.get("x-forwarded-proto") || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  if (xfp) return xfp;
  const cfVisitor = request.headers.get("cf-visitor") || "";
  if (cfVisitor.includes('"http"')) return "http";
  return "";
}

/** @type {import('@sveltejs/kit').Handle} */
export async function handle({ event, resolve }) {
  const { request, url } = event;
  const { pathname, search } = url;
  const host = getRequestHost(request, url);
  const proto = getForwardedProto(request);

  // 1 & 2. Enforce HTTPS and apex host (single 301 hop, skip localhost)
  if (!isLocalHost(host) && (proto === "http" || host === `www.${APEX_HOST}`)) {
    return new Response(null, {
      status: 301,
      headers: {
        Location: `https://${APEX_HOST}${pathname}${search}`,
        ...SECURITY_HEADERS,
      },
    });
  }

  // 3. Instant 404 for exploit/probe paths before SSR
  if (PROBE_PATH_RE.test(pathname)) {
    return new Response("Not Found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
        "X-Robots-Tag": "noindex, nofollow",
        ...SECURITY_HEADERS,
      },
    });
  }

  // 4. Gold-tier allowlist first, hard-block bad bots 403
  if (!BOT_EXEMPT_PATH_RE.test(pathname)) {
    const ua = request.headers.get("user-agent") || "";
    if (ua && !GOOD_BOT_RE.test(ua) && BAD_BOT_RE.test(ua)) {
      return new Response("Forbidden", {
        status: 403,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
          ...SECURITY_HEADERS,
        },
      });
    }
  }

  const response = await resolve(event);

  // 5. Security headers (preserve SvelteKit kit.csp) + X-Robots-Tag on private routes
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    if (!response.headers.has(key)) {
      response.headers.set(key, value);
    }
  }

  if (NOINDEX_PATH_RE.test(pathname) && !response.headers.has("X-Robots-Tag")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  return response;
}
