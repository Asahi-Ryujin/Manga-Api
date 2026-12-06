/**
 * Runtime configuration imported from the original customize.js file.
 * @typedef {Object} WorkerConfig
 * @property {string} appName
 * @property {{baseUrl:string, searchUrl:string, allowedHosts:Array<string>, userAgent:string, acceptLanguage:string, textAccept:string, chapterListPathTemplate:string, chapterImageCandidates:Array<string>, searchParams:Record<string,string>}} source
 * @property {{displayMode:string, sort:string, order:string, resultSort:string, resultOrder:string, anyOption:string}} searchDefaults
 * @property {{health:string, search:string, batch:string, chapters:string}} routes
 * @property {{allowedOrigins:Array<string>, allowWildcardOrigin:boolean, allowHttpOrigins:boolean, maxAgeSeconds:number, allowedMethods:Array<string>, allowedHeaders:Array<string>}} cors
 * @property {Record<string,number>} limits
 * @property {Record<string,number>} rateLimits
 * @property {Record<string,number|boolean>} cache
 * @property {{requestTimeoutMs:number, challengeScanMaxChars:number, maxRedirects:number, challengePatterns:Array<string>}} network
 * @property {Record<string,number>} parsing
 */

/** @typedef {Record<string, unknown>} JsonRecord */
/** @typedef {{text:string, author:string, authorFilter:string, displayMode:string, sort:string, order:string, resultSort:string, resultOrder:string, official:string, anime:string, adult:string, statuses:Array<string>, types:Array<string>, tags:Array<string>, year:string, genre:string, country:string, type:string, status:string, translation:string, localAnime:string}} SearchFilters */
/** @typedef {{sourceUrl:string, coverSourceUrl:string, title:string, authors:Array<string>, genres:Array<string>, type:string, status:string, year:string, country:string, description:string, official:boolean, anime:boolean}} MangaSource */
/** @typedef {{sourceUrl:string, title:string, chapterNumber:string, date:string, index:number, season:number}} SourceChapter */
/** @typedef {{tag:string, attrs:Record<string,string>, children:Array<HtmlNode|string>, parent?:HtmlNode}} HtmlNode */
/** @typedef {{allowed:boolean, retryAfter:number}} RateLimitResult */
/** @typedef {Record<string, unknown>} WorkerEnv */
/** @typedef {{waitUntil(promise:Promise<unknown>):void}} ExecutionContextLike */

/** @type {WorkerConfig} */
const CONFIG = {
  appName: "Manga Fetch Studio API",

  // Server-side upstream/source endpoints. The browser calls this API, not the provider search endpoint directly.
  source: {
    baseUrl: "https://weebcentral.com/",
    searchUrl: "https://weebcentral.com/search/data",
    // Restricts upstream HTML navigation only. Extracted cover/page image URLs may use any HTTPS CDN host.
    allowedHosts: ["weebcentral.com", "compsci88.com"],
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
    acceptLanguage: "en-US,en;q=0.9",
    textAccept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
    chapterListPathTemplate: "/series/{id}/full-chapter-list",
    chapterImageCandidates: [
      // Exact request from the CORS-based reference pipeline.
      "images?is_prev=False&reading_style=long_strip",
      // Reference-compatible fallbacks for older source revisions.
      "images?reading_style=long_strip",
      "images"
    ],
    searchParams: {
      limit: "limit",
      offset: "offset",
      displayMode: "display_mode",
      author: "author",
      text: "text",
      sort: "sort",
      order: "order",
      official: "official",
      anime: "anime",
      adult: "adult",
      status: "included_status",
      type: "included_type",
      tag: "included_tag"
    }
  },

  // CORS. Add each website origin exactly, including https:// and any port.
  // Example: ["https://manga-example.pages.dev", "https://manga.example.com"]
  routes: {
    health: "/healthz",
    search: "/v1/search",
    batch: "/v1/batch",
    chapters: "/v1/chapters"
  },

  cors: {
    // Wildcard is convenient for static hosting because this public API uses no cookies or secrets.
    // For a private deployment, replace "*" with the exact website origins and disable wildcard access.
    allowedOrigins: ["*"],
    allowWildcardOrigin: true,
    allowHttpOrigins: false,
    maxAgeSeconds: 86400,
    allowedMethods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept"]
  },

  // Operational limits. Chapter responses remain capped at maxChapterBatch.
  limits: {
    defaultLimit: 10,
    maxChapterBatch: 10,
    searchPageSize: 32,
    maxSearchResults: 96,
    maxSearchOffset: 1000000,
    maxChapterOffset: 50000,
    maxChapters: 50000,
    maxPagesPerChapter: 800,
    maxBodyBytes: 65536,
    maxRequestIdLength: 90,
    minOpaqueIdHexLength: 30,
    maxOpaqueIdHexLength: 70,
    chapterFetchConcurrency: 3
  },

  searchDefaults: {
    displayMode: "Full Display",
    sort: "Alphabet",
    order: "Ascending",
    resultSort: "relevance",
    resultOrder: "asc",
    anyOption: "Any"
  },

  // Per-client, per-route fixed-window rate limits.
  rateLimits: {
    searchPerMinute: 30,
    chaptersPerMinute: 18,
    windowMs: 60000,
    cleanupEveryRequests: 80,
    clientAddressMaxLength: 100,
    oldRateLimitRetentionMs: 7200000
  },

  // Cache lifetimes. TTL values are milliseconds unless the field says Seconds.
  cache: {
    defaultTtlMs: 300000,
    searchTtlMs: 60000,
    sourceChaptersTtlMs: 480000,
    sourceDetailsTtlMs: 600000,
    chapterPagesTtlMs: 900000,
    noStoreResponses: true
  },

  network: {
    requestTimeoutMs: 18000,
    challengeScanMaxChars: 60000,
    maxRedirects: 5,
    challengePatterns: [
      "just a moment",
      "enable javascript and cookies",
      "cf-chl-",
      "attention required",
      "verify you are human"
    ]
  },

  // Parsing/sanitization bounds. These do not change API response field names.
  parsing: {
    defaultStringLength: 220,
    htmlTextMaxLength: 5000,
    attributeMaxLength: 2500,
    titleMaxLength: 240,
    chapterNumberMaxLength: 40,
    dateMaxLength: 80,
    authorMaxLength: 100,
    authorCount: 12,
    genreMaxLength: 90,
    genreCount: 80,
    authorFilterMaxLength: 120,
    searchTextMaxLength: 180,
    displayModeMaxLength: 40,
    sortMaxLength: 40,
    orderMaxLength: 20,
    resultSortMaxLength: 20,
    resultOrderMaxLength: 10,
    choiceMaxLength: 10,
    yearMaxLength: 10,
    countryMaxLength: 90,
    typeMaxLength: 90,
    statusMaxLength: 90,
    translationMaxLength: 30,
    localAnimeMaxLength: 20,
    filterArrayMaxItems: 80,
    filterArrayItemMaxLength: 90,
    statusesMaxItems: 16,
    statusItemMaxLength: 60,
    typesMaxItems: 16,
    typeItemMaxLength: 60,
    tagsMaxItems: 80,
    tagItemMaxLength: 80,
    descriptionMaxLength: 1800,
    normalizationMaxLength: 1000,
  },

};

const APP_NAME = CONFIG.appName;
const SOURCE_BASE_URL = CONFIG.source.baseUrl;
const SOURCE_HOSTS = CONFIG.source.allowedHosts;
const SEARCH_PAGE_SIZE = Math.max(1, Math.min(32, Number(CONFIG.limits.searchPageSize) || 32));
const MAX_CHAPTER_BATCH = Math.max(1, Math.min(10, Number(CONFIG.limits.maxChapterBatch) || 10));
const DEFAULT_LIMIT = Math.max(1, Math.min(MAX_CHAPTER_BATCH, Number(CONFIG.limits.defaultLimit) || 10));
const REQUEST_TIMEOUT_MS = Math.max(1000, Number(CONFIG.network.requestTimeoutMs) || 18000);
const RATE_WINDOW_MS = Math.max(1000, Number(CONFIG.rateLimits.windowMs) || 60000);
/** @property {number} status @property {string} code */
class HttpError extends Error {
    status;
    code;
    /**
     * @param {number} status
     * @param {string} message
     * @param {string} code
     */
    constructor(status, message, code) {
        super(message);
        this.status = status;
        this.code = code;
    }
}
/**
 * @returns {Array.<string>}
 */
function configuredOrigins() {
    const configured = Array.isArray(CONFIG.cors.allowedOrigins) ? CONFIG.cors.allowedOrigins : [];
    const origins = configured.map(value => String(value ?? "").trim()).filter(Boolean);
    if (CONFIG.cors.allowWildcardOrigin && origins.includes("*"))
        return ["*"];
    return origins.filter(value => {
        try {
            const parsed = new URL(value);
            const protocolAllowed = parsed.protocol === "https:" || (CONFIG.cors.allowHttpOrigins && parsed.protocol === "http:");
            return protocolAllowed && parsed.origin === value && !parsed.username && !parsed.password;
        }
        catch {
            return false;
        }
    });
}
/**
 * @param {Request} req
 * @returns {Headers}
 */
function corsFor(req) {
    const headers = new Headers({
        "Access-Control-Allow-Methods": CONFIG.cors.allowedMethods.join(","),
        "Access-Control-Allow-Headers": CONFIG.cors.allowedHeaders.join(","),
        "Access-Control-Max-Age": String(CONFIG.cors.maxAgeSeconds),
        "Vary": "Origin",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
    });
    const origin = req.headers.get("origin") || "";
    const allow = configuredOrigins();
    if (allow.includes("*"))
        headers.set("Access-Control-Allow-Origin", "*");
    else if (origin && allow.includes(origin))
        headers.set("Access-Control-Allow-Origin", origin);
    return headers;
}
/**
 * @param {Request} req
 * @param {JsonRecord} value
 * @param {HeadersInit} extra
 * @returns {Response}
 */
function json(req, value, status = 200, extra = {}) {
    const headers = corsFor(req);
    headers.set("Content-Type", "application/json; charset=utf-8");
    headers.set("Cache-Control", "no-store");
    new Headers(extra).forEach((v, k) => headers.set(k, v));
    return Response.json(value, { status, headers });
}
/**
 * @param {Request} req
 * @param {number} status
 * @param {string} message
 * @param {string} code
 * @returns {Response}
 */
function errorResponse(req, status, message, code) {
    return json(req, { ok: false, error: message, code }, status);
}
/**
 * @param {unknown} v
 * @returns {string}
 */
function boundedString(v, max = Number(CONFIG.parsing.defaultStringLength) || 220) {
    return String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max);
}
// WeebCentral's meta description is sometimes a promotional page title rather
// than a synopsis. Remove that generated watermark before the JSON reaches the client.
/**
 * @param {unknown} value
 * @returns {string}
 */
function cleanDescription(value) {
    const text = boundedString(value, Number(CONFIG.parsing.descriptionMaxLength) || 1800).replace(/\s+/g, " ").trim();
    // The type name is provider-controlled, so match the stable text around it rather than a fixed type list.
    const watermark = /\bread\s+.+?\s+online\s+for\s+free\s+at\s+weeb\s*central\b[.!]?/i;
    if (!watermark.test(text))
        return text;
    return text.replace(watermark, " ").replace(/^\s*[-–—|:]+\s*|\s*[-–—|:]+\s*$/g, "").replace(/\s{2,}/g, " ").trim();
}
/**
 * @param {unknown} v
 * @returns {Array.<string>}
 */
function stringArray(v, maxItems = Number(CONFIG.parsing.filterArrayMaxItems) || 80, maxLength = Number(CONFIG.parsing.filterArrayItemMaxLength) || 90) {
    const values = Array.isArray(v) ? v : v == null || v === "" ? [] : [v];
    return [...new Set(values.slice(0, maxItems).map(x => boundedString(x, maxLength)).filter(Boolean))];
}
/**
 * @param {string} hostname
 * @returns {boolean}
 */
function isAllowedHost(hostname) {
    const host = hostname.toLowerCase().replace(/\.$/, "");
    return SOURCE_HOSTS.some(domain => host === domain.toLowerCase() || host.endsWith(`.${domain.toLowerCase()}`));
}
/**
 * @param {string} raw
 * @returns {URL}
 */
function sourceUrl(raw, base = SOURCE_BASE_URL) {
    /** @type {URL} */ let url;
    try {
        url = new URL(raw, base);
    }
    catch {
        throw new HttpError(400, "The requested source URL is invalid.", "INVALID_SOURCE_URL");
    }
    if (url.protocol !== "https:" || !isAllowedHost(url.hostname) || url.username || url.password) {
        throw new HttpError(403, "The requested source host is not allowed.", "SOURCE_HOST_REJECTED");
    }
    url.hash = "";
    return url;
}
// Image URLs are assets, not upstream navigation targets. WeebCentral serves pages
// from separate CDN domains (for example scans-hot.planeptune.us), so do not apply
// source.allowedHosts to images we extract from reader HTML. The API returns these
// URLs to the client; it does not fetch arbitrary asset URLs server-side.
/**
 * @param {string} raw
 * @returns {URL|null}
 */
function assetUrl(raw, base = SOURCE_BASE_URL) {
    const value = String(raw || "").trim().replaceAll("\\/", "/");
    if (!value || /^(?:data|blob|javascript):/i.test(value))
        return null;
    try {
        const url = new URL(value, base);
        if (url.protocol !== "https:" || url.username || url.password)
            return null;
        url.hash = "";
        return url;
    }
    catch {
        return null;
    }
}
// A small HTML tokenizer/tree reader for the known WeebCentral templates.
// This avoids relying on the unavailable linkedom import while retaining nested-tag parsing.
/** @type {Set<string>} */
const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
/** @type {Record<string,string>} */
const NAMED_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
/**
 * @param {string} value
 * @returns {string}
 */
function decodeEntities(value) {
    return String(value || "").replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, entity) => {
        if (entity[0] !== "#")
            return NAMED_ENTITIES[entity.toLowerCase()] ?? whole;
        const hex = entity[1]?.toLowerCase() === "x";
        const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
        try {
            return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "�";
        }
        catch {
            return "�";
        }
    });
}
/**
 * @param {string} openTag
 * @returns {Object.<string, string>}
 */
function parseAttributes(openTag) {
    /** @type {Object.<string, string>} */ const result = {};
    const inside = openTag.replace(/^<\s*[A-Za-z][\w:-]*/, "").replace(/\/?>\s*$/, "");
    const regex = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    for (const match of inside.matchAll(regex)) {
        const key = String(match[1] || "").toLowerCase();
        if (key)
            result[key] = decodeEntities(String(match[2] ?? match[3] ?? match[4] ?? ""));
    }
    return result;
}
/**
 * @param {string} html
 * @returns {HtmlNode}
 */
function parseHtml(html) {
    /** @type {HtmlNode} */ const root = { tag: "#document", attrs: {}, children: [] };
    /** @type {Array.<HtmlNode>} */ const stack = [root];
    const tokenPattern = /<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>|<![^>]*>|<\/?[a-z][^>]*>|[^<]+|</gi;
    const tokens = String(html || "").match(tokenPattern) || [];
    for (const token of tokens) {
        if (!token || /^<!--|^<!/i.test(token))
            continue;
        if (/^<script\b|^<style\b/i.test(token)) {
            const opening = token.match(/^<(script|style)\b[^>]*>/i)?.[0] || token;
            const tag = token.match(/^<(script|style)\b/i)?.[1]?.toLowerCase() || "script";
            const closing = new RegExp(`<\\/${tag}\\s*>$`, "i");
            const text = token.slice(opening.length).replace(closing, "");
            /** @type {HtmlNode} */ const node = { tag, attrs: parseAttributes(opening), children: [text], parent: stack[stack.length - 1] };
            stack[stack.length - 1].children.push(node);
            continue;
        }
        if (/^<\//.test(token)) {
            const tag = token.match(/^<\/\s*([a-z][\w:-]*)/i)?.[1]?.toLowerCase();
            if (!tag)
                continue;
            for (let i = stack.length - 1; i > 0; i--) {
                if (stack[i].tag === tag) {
                    stack.length = i;
                    break;
                }
            }
            continue;
        }
        if (/^<[a-z]/i.test(token)) {
            const tag = token.match(/^<\s*([a-z][\w:-]*)/i)?.[1]?.toLowerCase();
            if (!tag)
                continue;
            /** @type {HtmlNode} */ const node = { tag, attrs: parseAttributes(token), children: [], parent: stack[stack.length - 1] };
            stack[stack.length - 1].children.push(node);
            if (!VOID_TAGS.has(tag) && !/\/\s*>$/.test(token))
                stack.push(node);
            continue;
        }
        stack[stack.length - 1].children.push(token);
    }
    return root;
}
/**
 * @param {HtmlNode} root
 * @param {function(HtmlNode): boolean} predicate
 * @returns {Array.<HtmlNode>}
 */
function all(root, predicate) {
    /** @type {Array.<HtmlNode>} */ const result = [];
    const visit = (node) => {
        for (const child of node.children) {
            if (typeof child === "string")
                continue;
            if (predicate(child))
                result.push(child);
            visit(child);
        }
    };
    visit(root);
    return result;
}
/**
 * @param {HtmlNode} root
 * @param {function(HtmlNode): boolean} predicate
 * @returns {HtmlNode|undefined}
 */
function first(root, predicate) {
    const walk = (node) => {
        for (const child of node.children) {
            if (typeof child === "string")
                continue;
            if (predicate(child))
                return child;
            const found = walk(child);
            if (found)
                return found;
        }
        return undefined;
    };
    return walk(root);
}
/**
 * @param {HtmlNode|undefined} node
 * @param {...string} names
 * @returns {string}
 */
function attr(node, ...names) {
    for (const name of names) {
        const value = boundedString(node?.attrs?.[name.toLowerCase()], Number(CONFIG.parsing.attributeMaxLength) || 2500);
        if (value)
            return value;
    }
    return "";
}
/**
 * @param {HtmlNode} node
 * @param {string|Array.<string>} classes
 * @returns {boolean}
 */
function hasClass(node, classes) {
    const present = new Set(String(node.attrs.class || "").split(/\s+/).filter(Boolean));
    return (Array.isArray(classes) ? classes : [classes]).every(token => present.has(token));
}
/**
 * @param {HtmlNode|undefined} node
 * @returns {string}
 */
function nodeText(node) {
    if (!node)
        return "";
    const read = (current) => current.children.map(child => typeof child === "string" ? child : read(child)).join(" ");
    return decodeEntities(read(node)).replace(/\s+/g, " ").trim();
}
/**
 * @param {string} value
 * @returns {string}
 */
function textFromRaw(value) {
    return decodeEntities(String(value || "").replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, " ").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}
/**
 * @param {HtmlNode} root
 * @param {string} dataAttr
 * @param {string} className
 * @returns {string}
 */
function dataOrClassText(root, dataAttr, className) {
    const node = first(root, n => Object.prototype.hasOwnProperty.call(n.attrs, dataAttr) || hasClass(n, className));
    return node ? (attr(node, dataAttr) || nodeText(node)) : "";
}
/**
 * @param {HtmlNode} root
 * @param {string} label
 * @returns {string}
 */
function getWeebDetail(root, label) {
    const wanted = label.replace(/[:：]\s*$/, "").trim();
    const rows = all(root, n => n.tag === "div" || n.tag === "li").filter(n => {
        const txt = nodeText(n);
        return txt && txt.toLowerCase().includes(wanted.toLowerCase());
    }).sort((a, b) => nodeText(a).length - nodeText(b).length);
    for (const row of rows) {
        const txt = nodeText(row);
        if (new RegExp(`^${wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[:：]`, "i").test(txt))
            return txt.replace(/^[^:：]+[:：]\s*/, "").trim();
        const spans = all(row, n => n.tag === "span").map(nodeText).filter(Boolean);
        if (spans.length)
            return spans[spans.length - 1];
        const strong = first(row, n => n.tag === "strong");
        if (strong)
            return txt.replace(nodeText(strong), "").replace(/^\s*[:：-]?\s*/, "").trim();
    }
    return "";
}
/**
 * @param {string} value
 * @returns {string}
 */
function parseYear(value) {
    return (value.match(/(?:year|released|release)\s*:?\s*((?:19|20)\d{2})/i) || value.match(/\b((?:19|20)\d{2})\b/))?.[1] || "";
}
/**
 * @param {string} value
 * @returns {boolean}
 */
function parseBooleanLabel(value) {
    return /\b(yes|true|official|official translation|anime adaptation|available)\b/i.test(value);
}
/**
 * @param {string} html
 * @returns {Array.<MangaSource>}
 */
function parseSearchHtml(html) {
    const document = parseHtml(html);
    const searchRoot = first(document, n => n.attrs.id === "search-results");
    const directArticles = searchRoot ? searchRoot.children.filter((child) => typeof child !== "string" && child.tag === "article").map(child => /** @type {HtmlNode} */ (child)) : [];
    const articles = directArticles.length ? directArticles : all(document, n => n.tag === "article" && all(n, a => a.tag === "a" && /\/series\//i.test(attr(a, "href"))).length > 0);
    /** @type {Array.<MangaSource>} */ const output = [];
    const seen = new Set();
    for (const article of articles) {
        try {
            const seriesLinks = all(article, n => n.tag === "a" && /\/series\//i.test(attr(n, "href")));
            const titleLink = seriesLinks.find(n => hasClass(n, "link")) || seriesLinks[0];
            const href = attr(titleLink, "href");
            if (!href)
                continue;
            const normalizedUrl = sourceUrl(href).href;
            if (!/^\/series\//i.test(new URL(normalizedUrl).pathname) || seen.has(normalizedUrl))
                continue;
            seen.add(normalizedUrl);
            const sections = all(article, n => n.tag === "section");
            const sectionImage = sections[0] ? first(sections[0], n => n.tag === "img") : undefined;
            const image = sectionImage || all(article, n => n.tag === "img").find(n => /cover|poster|thumbnail/i.test(`${attr(n, "alt", "title")} ${n.attrs.class || ""}`)) || first(article, n => n.tag === "img");
            const coverRaw = attr(image, "src", "data-src", "data-original", "data-lazy-src", "srcset").split(",")[0].trim().split(/\s+/)[0];
            let coverSourceUrl = "";
            if (coverRaw)
                coverSourceUrl = assetUrl(coverRaw, normalizedUrl)?.href || "";
            const text = nodeText(article);
            const authorRows = all(article, n => ["div", "li"].includes(n.tag) && /Author\(s\)\s*:/i.test(nodeText(n))).sort((a, b) => nodeText(a).length - nodeText(b).length);
            const authorRow = authorRows[0];
            let authors = authorRow ? [...new Set(all(authorRow, n => n.tag === "a").map(nodeText).filter(Boolean))] : [];
            if (!authors.length) {
                const authorText = text.match(/Author\(s\)\s*:\s*(.*?)(?=Tag\(s\)|Genre|Status|Type|$)/i)?.[1] || "";
                authors = authorText.split(/[,;]/).map(x => boundedString(x, Number(CONFIG.parsing.authorMaxLength) || 100)).filter(Boolean);
            }
            const tagRows = all(article, n => ["div", "li"].includes(n.tag) && /Tag\(s\)\s*:/i.test(nodeText(n))).sort((a, b) => nodeText(a).length - nodeText(b).length);
            const tagRow = tagRows[0];
            let genres = tagRow ? [...new Set(all(tagRow, n => n.tag === "span" || n.tag === "a").map(nodeText).map(x => x.replace(/,$/, "").trim()).filter(x => x && !/^Tag\(s\):?$/i.test(x)))] : [];
            if (!genres.length)
                genres = [...new Set(all(article, n => n.tag === "a" && /included_tag=/i.test(attr(n, "href"))).map(nodeText).filter(Boolean))];
            const year = getWeebDetail(article, "Year") || parseYear(text);
            const status = getWeebDetail(article, "Status") || dataOrClassText(article, "data-status", "status");
            const type = getWeebDetail(article, "Type") || dataOrClassText(article, "data-type", "type");
            const country = dataOrClassText(article, "data-country", "country");
            const official = !!first(article, n => /official translation/i.test(attr(n, "data-tip", "aria-label", "title"))) || /official translation/i.test(text);
            const anime = !!first(article, n => /anime adaptation/i.test(attr(n, "data-tip", "aria-label", "title"))) || /anime adaptation/i.test(text);
            output.push({ sourceUrl: normalizedUrl, coverSourceUrl, title: nodeText(titleLink) || attr(titleLink, "title", "aria-label") || "Untitled manga", authors: authors.slice(0, Number(CONFIG.parsing.authorCount) || 12), genres: genres.slice(0, Number(CONFIG.parsing.genreCount) || 80), type: type || "N/A", status: status || "N/A", year, country, description: "", official, anime });
        }
        catch { /* One malformed upstream card must not invalidate the rest of the batch. */ }
    }
    return output.slice(0, Number(CONFIG.limits.maxSearchResults) || 96);
}
/**
 * @param {string} html
 * @param {string} fallbackTitle
 * @returns {JsonRecord}
 */
function parseDetails(html, fallbackTitle) {
    const doc = parseHtml(html);
    const title = nodeText(first(doc, n => n.tag === "h1")) || attr(first(doc, n => n.tag === "meta" && n.attrs.property === "og:title"), "content") || fallbackTitle;
    const descriptionNode = first(doc, n => n.tag === "meta" && n.attrs.name?.toLowerCase() === "description") || first(doc, n => n.tag === "meta" && n.attrs.property?.toLowerCase() === "og:description");
    const description = cleanDescription(attr(descriptionNode, "content") || nodeText(first(doc, n => n.attrs.id === "series-description" || hasClass(n, "description") || n.attrs.itemprop === "description")));
    const imageCandidates = all(doc, n => n.tag === "img").map((img, index) => ({ img, index, src: attr(img, "src", "data-src", "data-original", "data-lazy-src"), label: `${attr(img, "alt", "title")} ${img.attrs.class || ""}`.toLowerCase() })).filter(x => x.src && !/(?:logo|avatar|icon|favicon|brand|placeholder)/i.test(x.label) && !/\/static\//i.test(x.src));
    imageCandidates.sort((a, b) => Number(/cover|poster|thumbnail/i.test(b.label)) - Number(/cover|poster|thumbnail/i.test(a.label)) || a.index - b.index);
    const cover = imageCandidates[0]?.src || attr(first(doc, n => n.tag === "meta" && n.attrs.property?.toLowerCase() === "og:image"), "content");
    const bodyText = nodeText(first(doc, n => n.tag === "body") || doc);
    const authors = all(doc, n => n.tag === "a" && /author=/i.test(attr(n, "href"))).map(nodeText).filter(Boolean);
    const genres = all(doc, n => n.tag === "a" && /included_tag=/i.test(attr(n, "href"))).map(nodeText).filter(Boolean);
    const status = dataOrClassText(doc, "data-status", "status") || nodeText(first(doc, n => n.tag === "a" && /included_status=/i.test(attr(n, "href"))));
    const type = dataOrClassText(doc, "data-type", "type") || nodeText(first(doc, n => n.tag === "a" && /included_type=/i.test(attr(n, "href"))));
    const country = dataOrClassText(doc, "data-country", "country");
    let coverSourceUrl = "";
    if (cover)
        coverSourceUrl = assetUrl(cover, SOURCE_BASE_URL)?.href || "";
    return {
        title, description, coverSourceUrl, authors: [...new Set(authors.length ? authors : textFromRaw(dataOrClassText(doc, "data-authors", "authors")).split(/[,;]/).filter(Boolean))].slice(0, Number(CONFIG.parsing.authorCount) || 12),
        genres: [...new Set(genres.length ? genres : textFromRaw(dataOrClassText(doc, "data-tags", "tags") || dataOrClassText(doc, "data-genres", "genres")).split(/[,;]/).filter(Boolean))].slice(0, Number(CONFIG.parsing.genreCount) || 80),
        year: parseYear(bodyText), status, type, country,
    };
}
/**
 * @param {string} title
 * @returns {number}
 */
function extractChapterNumber(title, fallback = 0) {
    const named = title.match(/(?:chapter|chap|ch\.?|episode)\s*(\d+(?:\.\d+)?)/i);
    if (named)
        return Number(named[1]);
    const nums = [...title.matchAll(/(\d+(?:\.\d+)?)/g)].map(m => Number(m[1]));
    return nums.length ? nums[nums.length - 1] : fallback;
}
/**
 * @param {string} html
 * @param {string} seriesUrl
 * @returns {Array.<SourceChapter>}
 */
function parseChapterList(html, seriesUrl) {
    const doc = parseHtml(html);
    /** @type {Array.<SourceChapter>} */ const result = [];
    const seen = new Set();
    const chapterLabels = all(doc, n => n.tag === "span" && hasClass(n, ["grow", "flex", "items-center", "gap-2"])).reverse();
    const linkContainers = all(doc, n => n.tag === "div" && hasClass(n, ["flex", "items-center"])).reverse();
    for (let i = 0; i < chapterLabels.length; i++) {
        try {
            const anchor = linkContainers[i] ? first(linkContainers[i], n => n.tag === "a" && !!attr(n, "href")) : undefined;
            const href = attr(anchor, "href");
            if (!href)
                continue;
            const url = sourceUrl(href, seriesUrl);
            if (!/\/chapters?\//i.test(url.pathname) || seen.has(url.href))
                continue;
            const inner = first(chapterLabels[i], n => n.tag === "span");
            const title = nodeText(inner || chapterLabels[i]) || `Chapter ${result.length + 1}`;
            const number = extractChapterNumber(title, result.length + 1);
            const firstWord = title.split(/\s+/)[0] || "";
            const explicitSeason = /^S\d+/i.test(firstWord) ? Number(firstWord.slice(1)) : 0;
            const container = linkContainers[i];
            const time = container ? first(container, n => n.tag === "time") : undefined;
            const date = attr(time, "datetime") || nodeText(time) || "Unknown";
            seen.add(url.href);
            result.push({ sourceUrl: url.href.replace(/\/+$/, ""), title: boundedString(title, Number(CONFIG.parsing.titleMaxLength) || 240), chapterNumber: String(number || ""), date: boundedString(date, Number(CONFIG.parsing.dateMaxLength) || 80), index: result.length + 1, season: explicitSeason || Math.floor(result.length / 100) + 1 });
        }
        catch { /* Ignore malformed chapter rows. */ }
    }
    if (result.length)
        return result.map((chapter, index) => ({ ...chapter, index: index + 1 }));
    /** @type {Array.<HtmlNode>} */ let anchors = [];
    for (const selector of [
        (n) => n.tag === "a" && !!n.parent?.attrs["x-data"] && !!attr(n, "href"),
        (n) => n.tag === "a" && /\/chapters?\//i.test(attr(n, "href")),
    ]) {
        anchors = all(doc, selector).filter(a => { try {
            return /\/chapters?\//i.test(sourceUrl(attr(a, "href"), seriesUrl).pathname);
        }
        catch {
            return false;
        } });
        if (anchors.length)
            break;
    }
    /** @type {Array.<SourceChapter>} */ const fallback = [];
    for (const anchor of anchors.reverse()) {
        try {
            const url = sourceUrl(attr(anchor, "href"), seriesUrl).href.replace(/\/+$/, "");
            if (seen.has(url))
                continue;
            const titleNode = first(anchor, n => n.tag === "span") || first(anchor, n => n.tag === "time") || anchor;
            const title = nodeText(titleNode) || `Chapter ${fallback.length + 1}`;
            const number = extractChapterNumber(title, fallback.length + 1);
            const container = anchor.parent || anchor;
            const time = first(container, n => n.tag === "time");
            const date = attr(time, "datetime") || nodeText(time) || "Unknown";
            seen.add(url);
            fallback.push({ sourceUrl: url, title: boundedString(title, Number(CONFIG.parsing.titleMaxLength) || 240), chapterNumber: String(number || ""), date: boundedString(date, Number(CONFIG.parsing.dateMaxLength) || 80), index: fallback.length + 1, season: Math.floor(fallback.length / 100) + 1 });
        }
        catch { /* Ignore invalid chapter URLs. */ }
    }
    return fallback.sort((a, b) => {
        const an = Number(a.chapterNumber), bn = Number(b.chapterNumber);
        if (Number.isFinite(an) && Number.isFinite(bn) && an !== bn)
            return an - bn;
        return a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" }) || a.index - b.index;
    }).slice(0, Number(CONFIG.limits.maxChapters) || 50000).map((chapter, index) => ({ ...chapter, index: index + 1 }));
}
/**
 * @param {string} rawUrl
 * @returns {boolean}
 */
function imageRejected(rawUrl, label = "") {
    return /(?:^|[\/_-])(brand|logo|avatar|icon|favicon|spinner|placeholder|broken_image)(?:[/_.?&#-]|$)/i.test(rawUrl)
        || /(?:logo|avatar|icon|favicon|spinner|placeholder)/i.test(label)
        || /\.svg(?:$|[?#])/i.test(rawUrl);
}
// Mirrors parseFirstSequencePageItems() from scripts/shared.js in the CORS reference:
// reader/reading/main/article image regions first, then document-wide images if no
// reader region exists. It deliberately does not require a known CDN hostname or file extension.
/**
 * @param {string} html
 * @param {string} responseUrl
 * @returns {Array.<string>}
 */
function parseFirstSequencePageItems(html, responseUrl) {
    const doc = parseHtml(html);
    const roots = all(doc, node => /reader|reading/i.test(`${node.attrs.id || ""} ${node.attrs.class || ""}`)
        || node.tag === "main" || node.tag === "article");
    const imageNodes = roots.length
        ? roots.flatMap(root => all(root, node => node.tag === "img"))
        : all(doc, node => node.tag === "img");
    /** @type {Array.<string>} */ const urls = [];
    const seen = new Set();
    for (const img of imageNodes) {
        const raw = attr(img, "src") || attr(img, "data-src") || attr(img, "data-original") || attr(img, "data-lazy-src") || "";
        const firstSet = (attr(img, "srcset") || "").split(",")[0]?.trim().split(/\s+/)[0] || "";
        const candidate = raw || firstSet;
        const label = `${attr(img, "alt", "title")} ${img.attrs.class || ""}`;
        const url = assetUrl(candidate, responseUrl);
        if (!url || imageRejected(url.href, label) || seen.has(url.href))
            continue;
        seen.add(url.href);
        urls.push(url.href);
        if (urls.length >= (Number(CONFIG.limits.maxPagesPerChapter) || 800))
            break;
    }
    return urls;
}
// Broader fallback matching collectImageUrls() in the CORS reference. Unlike the
// primary parser, this inspects each supported lazy attribute, every srcset entry,
// and image URLs embedded in inline scripts.
/**
 * @param {string} html
 * @param {string} responseUrl
 * @returns {Array.<string>}
 */
function collectImageUrls(html, responseUrl) {
    const doc = parseHtml(html);
    /** @type {Array.<string>} */ const urls = [];
    const seen = new Set();
    const push = (raw, label = "") => {
        const value = String(raw || "").trim().replaceAll("\\/", "/").replace(/^[\s"']+|[\s"',;]+$/g, "");
        const url = assetUrl(value, responseUrl);
        if (!url || imageRejected(url.href, label) || /\/static\//i.test(url.pathname) || seen.has(url.href))
            return;
        seen.add(url.href);
        urls.push(url.href);
    };
    for (const img of all(doc, node => node.tag === "img")) {
        const label = `${attr(img, "alt", "title")} ${img.attrs.class || ""}`;
        for (const name of ["src", "data-src", "data-original", "data-lazy-src", "data-url"])
            push(attr(img, name), label);
        for (const name of ["srcset", "data-srcset"]) {
            const srcset = attr(img, name);
            if (srcset)
                for (const candidate of srcset.split(","))
                    push(candidate.trim().split(/\s+/)[0], label);
        }
    }
    const scripts = all(doc, node => node.tag === "script").map(nodeText).join("\n");
    for (const match of scripts.matchAll(/https?:\\?\/\\?\/[^"'\s<>\\]+/g)) {
        const raw = String(match[0] || "").replaceAll("\\/", "/");
        if (/\.(?:jpe?g|png|webp|avif|gif|jxl)(?:[?#]|$)/i.test(raw))
            push(raw);
    }
    return urls.slice(0, Number(CONFIG.limits.maxPagesPerChapter) || 800);
}
/**
 * @param {JsonRecord} input
 * @returns {SearchFilters}
 */
function mapToPublicFilters(input) {
    return {
        text: boundedString(input.text, Number(CONFIG.parsing.searchTextMaxLength) || 180),
        author: boundedString(input.author, Number(CONFIG.parsing.authorFilterMaxLength) || 120),
        authorFilter: boundedString(input.authorFilter, Number(CONFIG.parsing.authorFilterMaxLength) || 120),
        displayMode: boundedString(input.displayMode ?? input.display_mode, Number(CONFIG.parsing.displayModeMaxLength) || 40) || CONFIG.searchDefaults.displayMode,
        sort: boundedString(input.sort, Number(CONFIG.parsing.sortMaxLength) || 40) || CONFIG.searchDefaults.sort,
        order: boundedString(input.order, Number(CONFIG.parsing.orderMaxLength) || 20) || CONFIG.searchDefaults.order,
        resultSort: boundedString(input.resultSort, Number(CONFIG.parsing.resultSortMaxLength) || 20) || CONFIG.searchDefaults.resultSort,
        resultOrder: boundedString(input.resultOrder, Number(CONFIG.parsing.resultOrderMaxLength) || 10) || CONFIG.searchDefaults.resultOrder,
        official: boundedString(input.official, Number(CONFIG.parsing.choiceMaxLength) || 10) || CONFIG.searchDefaults.anyOption,
        anime: boundedString(input.anime, Number(CONFIG.parsing.choiceMaxLength) || 10) || CONFIG.searchDefaults.anyOption,
        adult: boundedString(input.adult, Number(CONFIG.parsing.choiceMaxLength) || 10) || CONFIG.searchDefaults.anyOption,
        statuses: stringArray(input.statuses ?? input.included_status ?? input.included_statuses, Number(CONFIG.parsing.statusesMaxItems) || 16, Number(CONFIG.parsing.statusItemMaxLength) || 60),
        types: stringArray(input.types ?? input.included_type ?? input.included_types, Number(CONFIG.parsing.typesMaxItems) || 16, Number(CONFIG.parsing.typeItemMaxLength) || 60),
        tags: stringArray(input.tags ?? input.included_tag ?? input.included_tags, Number(CONFIG.parsing.tagsMaxItems) || 80, Number(CONFIG.parsing.tagItemMaxLength) || 80),
        year: boundedString(input.year, Number(CONFIG.parsing.yearMaxLength) || 10), genre: boundedString(input.genre, Number(CONFIG.parsing.genreMaxLength) || 90), country: boundedString(input.country, Number(CONFIG.parsing.countryMaxLength) || 90),
        type: boundedString(input.type, Number(CONFIG.parsing.typeMaxLength) || 90), status: boundedString(input.status, Number(CONFIG.parsing.statusMaxLength) || 90), translation: boundedString(input.translation, Number(CONFIG.parsing.translationMaxLength) || 30), localAnime: boundedString(input.localAnime, Number(CONFIG.parsing.localAnimeMaxLength) || 20),
    };
}
/**
 * @param {SearchFilters} filters
 * @param {number} offset
 * @param {number} limit
 * @returns {URL}
 */
function makeSearchUrl(filters, offset, limit) {
    const base = sourceUrl(CONFIG.source.searchUrl);
    const p = CONFIG.source.searchParams;
    /** @type {Array.<string>} */ const pairs = [];
    const add = (key, value) => pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value ?? ""))}`);
    // Keep the exact query order and repeated names used by the CORS-based client.
    add(p.displayMode, filters.displayMode || CONFIG.searchDefaults.displayMode);
    add(p.author, filters.author || "");
    add(p.text, filters.text || "");
    add(p.sort, filters.sort || CONFIG.searchDefaults.sort);
    add(p.order, filters.order || CONFIG.searchDefaults.order);
    add(p.official, filters.official || CONFIG.searchDefaults.anyOption);
    add(p.anime, filters.anime || CONFIG.searchDefaults.anyOption);
    add(p.adult, filters.adult || CONFIG.searchDefaults.anyOption);
    for (const item of filters.statuses)
        add(p.status, item);
    for (const item of filters.types)
        add(p.type, item);
    for (const item of filters.tags)
        add(p.tag, item);
    add(p.limit, Math.max(1, Math.min(SEARCH_PAGE_SIZE, Math.floor(limit) || SEARCH_PAGE_SIZE)));
    add(p.offset, Math.max(0, Math.min(Number(CONFIG.limits.maxSearchOffset) || 1000000, Math.floor(offset) || 0)));
    base.search = pairs.join("&");
    return base;
}
/**
 * @param {MangaSource} manga
 * @param {SearchFilters} filters
 * @returns {boolean}
 */
function locallyMatches(manga, filters) {
    const norm = (v) => boundedString(v, Number(CONFIG.parsing.normalizationMaxLength) || 1000).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
    const contains = (value, filter) => !filter || norm(value).includes(norm(filter));
    if (filters.authorFilter && !manga.authors.some(a => contains(a, filters.authorFilter)))
        return false;
    if (filters.year && manga.year !== filters.year)
        return false;
    if (filters.genre && !manga.genres.some(g => contains(g, filters.genre)))
        return false;
    if (filters.country && !contains(manga.country, filters.country))
        return false;
    if (filters.type && !contains(manga.type, filters.type))
        return false;
    if (filters.status && !contains(manga.status, filters.status))
        return false;
    if (filters.translation === "official" && !manga.official)
        return false;
    if (filters.translation === "unofficial" && manga.official)
        return false;
    if (filters.localAnime === "yes" && !manga.anime)
        return false;
    if (filters.localAnime === "no" && manga.anime)
        return false;
    return true;
}
/**
 * @param {string} value
 * @returns {string}
 */
function encodeBase64Url(value) {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000)
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
/**
 * @param {string} value
 * @returns {string}
 */
function decodeBase64Url(value) {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}
/**
 * @param {string} rawSeriesUrl
 * @returns {string}
 */
function mangaIdFor(rawSeriesUrl) { return `m_${encodeBase64Url(sourceUrl(rawSeriesUrl).href)}`; }
/**
 * @param {unknown} value
 * @returns {URL}
 */
function decodeMangaId(value) {
    const id = boundedString(value, 1800);
    if (!/^m_[A-Za-z0-9_-]{20,1700}$/.test(id))
        throw new HttpError(400, "Invalid manga identifier. Search for this title again.", "INVALID_MANGA_ID");
    /** @type {string} */ let decoded;
    try {
        decoded = decodeBase64Url(id.slice(2));
    }
    catch {
        throw new HttpError(400, "Invalid manga identifier. Search for this title again.", "INVALID_MANGA_ID");
    }
    const url = sourceUrl(decoded);
    if (!/^\/series\/[^/]+(?:\/.*)?$/i.test(url.pathname))
        throw new HttpError(400, "The manga identifier does not point to a series page.", "INVALID_MANGA_ID");
    return url;
}
// Best-effort per-isolate rate limiting. It deliberately carries no persistent state.
/** @type {Map<string, {start:number, hits:number}>} */
const rateWindows = new Map();
let rateRequestCount = 0;
/**
 * @param {Request} req
 * @param {string} route
 * @param {number} maxHits
 * @returns {{ allowed: boolean, retryAfter: number }}
 */
function rateLimit(req, route, maxHits) {
    const forwarded = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const client = forwarded.slice(0, Number(CONFIG.rateLimits.clientAddressMaxLength) || 100);
    const now = Date.now();
    const windowStart = Math.floor(now / RATE_WINDOW_MS) * RATE_WINDOW_MS;
    const key = `${client}\0${route}\0${windowStart}`;
    const entry = rateWindows.get(key) || { start: windowStart, hits: 0 };
    entry.hits++;
    rateWindows.set(key, entry);
    if (++rateRequestCount % (Number(CONFIG.rateLimits.cleanupEveryRequests) || 80) === 0) {
        for (const [k, v] of rateWindows)
            if (v.start < now - RATE_WINDOW_MS * 2)
                rateWindows.delete(k);
        while (rateWindows.size > 12000)
            rateWindows.delete(rateWindows.keys().next().value);
    }
    return { allowed: entry.hits <= maxHits, retryAfter: Math.max(1, Math.ceil((windowStart + RATE_WINDOW_MS - now) / 1000)) };
}
/**
 * @param {Request} req
 * @returns {Promise.<JsonRecord>}
 */
async function readJsonBody(req) {
    const length = Number(req.headers.get("content-length") || 0);
    const maxBytes = Number(CONFIG.limits.maxBodyBytes) || 65536;
    if (length > maxBytes)
        throw new HttpError(413, "Request body is too large.", "BODY_TOO_LARGE");
    const raw = await req.text();
    if (new TextEncoder().encode(raw).byteLength > maxBytes)
        throw new HttpError(413, "Request body is too large.", "BODY_TOO_LARGE");
    if (!raw.trim())
        return {};
    try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
            throw new Error("JSON must be an object.");
        return parsed;
    }
    catch {
        throw new HttpError(400, "Invalid JSON request body.", "INVALID_JSON");
    }
}
/**
 * @param {URLSearchParams} params
 * @returns {JsonRecord}
 */
function queryInput(params) {
    /** @type {JsonRecord} */ const input = {};
    const p = CONFIG.source.searchParams;
    input.displayMode = params.get(p.displayMode) || CONFIG.searchDefaults.displayMode;
    input.author = params.get(p.author) || "";
    input.text = params.get(p.text) || "";
    input.sort = params.get(p.sort) || CONFIG.searchDefaults.sort;
    input.order = params.get(p.order) || CONFIG.searchDefaults.order;
    input.official = params.get(p.official) || CONFIG.searchDefaults.anyOption;
    input.anime = params.get(p.anime) || CONFIG.searchDefaults.anyOption;
    input.adult = params.get(p.adult) || CONFIG.searchDefaults.anyOption;
    input.statuses = params.getAll(p.status).length ? params.getAll(p.status) : params.getAll("statuses");
    input.types = params.getAll(p.type).length ? params.getAll(p.type) : params.getAll("types");
    input.tags = params.getAll(p.tag).length ? params.getAll(p.tag) : params.getAll("tags");
    input.offset = params.get(p.offset) || "0";
    input.limit = params.get(p.limit) || String(SEARCH_PAGE_SIZE);
    for (const key of ["authorFilter", "year", "genre", "country", "type", "status", "translation", "localAnime", "resultSort", "resultOrder"]) {
        if (params.has(key))
            input[key] = params.get(key) || "";
    }
    return input;
}
/**
 * @param {URL} url
 * @param {string} [referer]
 * @returns {Promise.<Response>}
 */
async function fetchUpstream(url, referer) {
    let current = sourceUrl(url.href);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    const headers = new Headers({
        "Accept": CONFIG.source.textAccept,
        "Accept-Language": CONFIG.source.acceptLanguage,
        "User-Agent": CONFIG.source.userAgent,
    });
    if (referer) {
        try {
            headers.set("Referer", sourceUrl(referer).href);
        }
        catch { /* Invalid referer is ignored. */ }
    }
    if (/\/images(?:\/|$)/i.test(current.pathname)) {
        headers.set("HX-Request", "true");
        headers.set("HX-Current-URL", `${current.origin}${current.pathname.replace(/\/images\/?$/i, "")}`);
        headers.set("X-Requested-With", "XMLHttpRequest");
    }
    try {
        for (let hop = 0; hop <= (Number(CONFIG.network.maxRedirects) || 5); hop++) {
            const response = await fetch(current.href, { method: "GET", headers, redirect: "manual", signal: controller.signal });
            if ([301, 302, 303, 307, 308].includes(response.status)) {
                const location = response.headers.get("location");
                if (!location)
                    return response;
                if (hop === (Number(CONFIG.network.maxRedirects) || 5))
                    throw new HttpError(502, "The content provider redirected too many times.", "UPSTREAM_REDIRECT_LIMIT");
                current = sourceUrl(new URL(location, current).href);
                headers.set("Referer", url.href);
                continue;
            }
            return response;
        }
        throw new HttpError(502, "The content provider redirected too many times.", "UPSTREAM_REDIRECT_LIMIT");
    }
    catch (e) {
        if (e instanceof HttpError)
            throw e;
        if (controller.signal.aborted)
            throw new HttpError(504, "The content provider took too long to respond. Try again later.", "UPSTREAM_TIMEOUT");
        throw new HttpError(502, "The content provider could not be reached.", "UPSTREAM_UNAVAILABLE");
    }
    finally {
        clearTimeout(timeout);
    }
}
/**
 * @param {string} text
 * @param {Response} response
 * @returns {boolean}
 */
function isChallenge(text, response) {
    if (response.headers.get("cf-mitigated"))
        return true;
    const sample = text.slice(0, Number(CONFIG.network.challengeScanMaxChars) || 60000);
    return (CONFIG.network.challengePatterns || []).some(pattern => { try {
        return new RegExp(pattern, "i").test(sample);
    }
    catch {
        return false;
    } });
}
/**
 * @param {URL} url
 * @param {string} [referer]
 * @returns {Promise.<string>}
 */
async function readHtml(url, referer) {
    const response = await fetchUpstream(url, referer);
    if (!response.ok)
        throw new HttpError(502, "The content provider returned an unsuccessful response. Try again later.", "UPSTREAM_HTTP_ERROR");
    const html = await response.text();
    if (isChallenge(html, response))
        throw new HttpError(502, "The content provider returned a browser-verification page. The API does not attempt to bypass that protection.", "UPSTREAM_CHALLENGE");
    return html;
}
/**
 * @param {URL} seriesUrl
 * @returns {Promise.<Array.<SourceChapter>>}
 */
async function loadSourceChapters(seriesUrl) {
    const seriesMatch = seriesUrl.pathname.match(/^\/series\/([^/]+)/i);
    if (!seriesMatch)
        throw new HttpError(400, "The supplied manga URL is not a WeebCentral series page.", "INVALID_SERIES_PATH");
    const chapterListPath = CONFIG.source.chapterListPathTemplate.replace("{id}", encodeURIComponent(seriesMatch[1]));
    const listUrl = new URL(chapterListPath, seriesUrl.origin);
    const html = await readHtml(listUrl, seriesUrl.href);
    const chapters = parseChapterList(html, seriesUrl.href);
    if (!chapters.length)
        throw new HttpError(502, "The chapter list was returned, but no chapters could be recognized.", "CHAPTERS_NOT_FOUND");
    return chapters;
}
/**
 * @param {string} chapterUrl
 * @returns {Promise.<Array.<string>>}
 */
async function loadChapterPages(chapterUrl) {
    const chapter = sourceUrl(chapterUrl);
    const chapterBase = chapter.href.replace(/\/+$/, "");
    // These are the exact primary/fallback requests used by the uploaded CORS engine.
    // Custom paths remain supported, but are tried only after the reference sequence.
    const referencePaths = [
        "images?is_prev=False&reading_style=long_strip",
        "images?reading_style=long_strip",
        "images",
    ];
    const configuredPaths = Array.isArray(CONFIG.source.chapterImageCandidates) ? CONFIG.source.chapterImageCandidates : [];
    const candidatePaths = [...new Set([...referencePaths, ...configuredPaths.map(x => String(x || "").trim()).filter(Boolean)])];
    /** @type {unknown} */ let lastError = null;
    let receivedReaderHtml = false;
    for (let index = 0; index < candidatePaths.length; index++) {
        const candidatePath = candidatePaths[index];
        try {
            const candidate = new URL(candidatePath, `${chapterBase}/`);
            const html = await readHtml(candidate, chapter.href);
            receivedReaderHtml = true;
            // The reference performs the primary reader parser on every version, then
            // enables the broader whole-document/script fallback on legacy variants.
            const pages = parseFirstSequencePageItems(html, candidate.href);
            if (pages.length)
                return pages;
            if (index > 0) {
                const fallbackPages = collectImageUrls(html, candidate.href);
                if (fallbackPages.length)
                    return fallbackPages;
            }
        }
        catch (error) {
            lastError = error;
            if (error instanceof HttpError && error.code === "UPSTREAM_CHALLENGE")
                throw error;
        }
    }
    if (receivedReaderHtml) {
        throw new HttpError(502, "The reader endpoint returned HTML, but the reference-compatible image parsers found no usable HTTPS image URLs. The API no longer restricts image CDN hostnames; inspect the returned reader markup or upstream response if this persists.", "CHAPTER_PAGES_NOT_FOUND");
    }
    if (lastError instanceof HttpError)
        throw lastError;
    throw new HttpError(502, "Page images were not available for this chapter.", "CHAPTER_PAGES_NOT_FOUND");
}
/**
 * @param {Array.<MangaSource>} cards
 * @param {SearchFilters} filters
 * @returns {Array.<MangaSource>}
 */
function sortResults(cards, filters) {
    const direction = filters.resultOrder === "desc" ? -1 : 1;
    if (filters.resultSort === "title")
        cards.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" }) * direction);
    else if (filters.resultSort === "year")
        cards.sort((a, b) => ((Number(a.year) || 0) - (Number(b.year) || 0)) * direction);
    return cards;
}
/**
 * @param {Request} req
 * @returns {Promise.<Response>}
 */
async function routeBatch(req) {
    const rate = rateLimit(req, "batch", Number(CONFIG.rateLimits.searchPerMinute) || 30);
    if (!rate.allowed)
        return errorResponse(req, 429, "Search request limit reached. Wait a moment before searching again.", "RATE_LIMITED");
    const input = req.method === "GET" ? queryInput(new URL(req.url).searchParams) : await readJsonBody(req);
    const filters = mapToPublicFilters(input);
    const offset = Math.max(0, Math.min(Number(CONFIG.limits.maxSearchOffset) || 1000000, Math.floor(Number(input.offset) || 0)));
    const limit = Math.max(1, Math.min(SEARCH_PAGE_SIZE, Math.floor(Number(input.limit) || SEARCH_PAGE_SIZE)));
    const searchUrl = makeSearchUrl(filters, offset, limit);
    const html = await readHtml(searchUrl);
    const parsed = parseSearchHtml(html);
    let cards = parsed.filter(m => locallyMatches(m, filters));
    cards = sortResults(cards, filters).slice(0, limit);
    const results = cards.map(m => {
        const id = mangaIdFor(m.sourceUrl);
        const coverUrl = m.coverSourceUrl || "";
        return {
            id, title: m.title, coverUrl, banner: coverUrl, link: m.sourceUrl, href: m.sourceUrl, sourceUrl: m.sourceUrl,
            authors: m.authors, genres: m.genres, type: m.type, status: m.status, year: m.year, country: m.country,
            description: m.description, official: m.official, anime: m.anime,
            metadata: { sourceProfile: "weebcentral-search-data-v2", official: m.official, anime: m.anime },
        };
    });
    const nextOffset = offset + limit;
    const data = {
        ok: true, results, items: results, offset, limit, batchSize: limit,
        hasMore: parsed.length >= limit && nextOffset < (Number(CONFIG.limits.maxSearchOffset) || 1000000),
        nextOffset, received: parsed.length, sourceRequestUrl: searchUrl.href,
    };
    return json(req, data, 200, { "X-API-Cache": "BYPASS" });
}
/**
 * @param {Request} req
 * @returns {Promise.<Response>}
 */
async function routeChapters(req) {
    const rate = rateLimit(req, "chapters", Number(CONFIG.rateLimits.chaptersPerMinute) || 18);
    if (!rate.allowed)
        return errorResponse(req, 429, "Chapter request limit reached. Wait a moment before loading more chapters.", "RATE_LIMITED");
    const body = await readJsonBody(req);
    const seriesUrl = decodeMangaId(body.mangaId);
    const offset = Math.max(0, Math.min(Number(CONFIG.limits.maxChapterOffset) || 50000, Math.floor(Number(body.offset) || 0)));
    const limit = Math.max(1, Math.min(MAX_CHAPTER_BATCH, Math.floor(Number(body.limit) || DEFAULT_LIMIT)));
    const [seriesHtml, sourceChapters] = await Promise.all([
        readHtml(seriesUrl),
        loadSourceChapters(seriesUrl),
    ]);
    const details = parseDetails(seriesHtml, "Untitled manga");
    const picked = sourceChapters.slice(offset, offset + limit);
    /** @type {Array.<JsonRecord>} */ const chapters = [];
    for (let i = 0; i < picked.length; i += Math.max(1, Number(CONFIG.limits.chapterFetchConcurrency) || 3)) {
        const group = picked.slice(i, i + Math.max(1, Number(CONFIG.limits.chapterFetchConcurrency) || 3));
        const resolved = await Promise.all(group.map(async (source) => {
            try {
                const pageUrls = await loadChapterPages(source.sourceUrl);
                const pages = pageUrls.map((url, j) => ({ i: j + 1, url }));
                return {
                    id: source.sourceUrl, url: source.sourceUrl, title: source.title, chapterNumber: source.chapterNumber,
                    index: source.index, date: source.date, season: source.season, pageCount: pages.length, pages,
                };
            }
            catch (error) {
                const pageError = error instanceof HttpError ? error.message : "Page images could not be loaded.";
                const pageErrorCode = error instanceof HttpError ? error.code : "CHAPTER_PAGES_UNAVAILABLE";
                return {
                    id: source.sourceUrl, url: source.sourceUrl, title: source.title, chapterNumber: source.chapterNumber,
                    index: source.index, date: source.date, season: source.season, pageCount: 0, pages: [], pageError, pageErrorCode,
                };
            }
        }));
        chapters.push(...resolved);
    }
    const coverSourceUrl = boundedString(details.coverSourceUrl, Number(CONFIG.parsing.attributeMaxLength) || 2500);
    const coverUrl = coverSourceUrl;
    const title = boundedString(details.title, Number(CONFIG.parsing.titleMaxLength) || 240) || "Untitled manga";
    const nextOffset = offset + picked.length;
    return json(req, {
        ok: true,
        manga: {
            id: mangaIdFor(seriesUrl.href), sourceUrl: seriesUrl.href, title, coverUrl,
            authors: Array.isArray(details.authors) ? details.authors : [], genres: Array.isArray(details.genres) ? details.genres : [],
            year: boundedString(details.year, Number(CONFIG.parsing.yearMaxLength) || 10), country: boundedString(details.country, Number(CONFIG.parsing.countryMaxLength) || 90),
            type: boundedString(details.type, Number(CONFIG.parsing.typeMaxLength) || 90), status: boundedString(details.status, Number(CONFIG.parsing.statusMaxLength) || 90),
            description: cleanDescription(details.description), official: null, anime: null,
        },
        chapters, offset, limit, totalChapters: sourceChapters.length,
        hasMore: nextOffset < sourceChapters.length, nextOffset,
    });
}
/**
 * Cloudflare Workers ES Module entry point. The current API has no bindings or secrets.
 * @param {Request} req
 * @param {WorkerEnv} env
 * @param {ExecutionContextLike} ctx
 * @returns {Promise<Response>}
 */
export default {
  async fetch(req, env, ctx) {
    try {
        const url = new URL(req.url);
        if (req.method === "OPTIONS")
            return new Response(null, { status: 204, headers: corsFor(req) });
        if (url.pathname === CONFIG.routes.health && req.method === "GET") {
            return json(req, { ok: true, service: APP_NAME, status: "ready", storage: "stateless", timestamp: new Date().toISOString() });
        }
        if ([CONFIG.routes.batch, `${CONFIG.routes.search}/batch`].includes(url.pathname) && ["GET", "POST"].includes(req.method))
            return await routeBatch(req);
        if (url.pathname === CONFIG.routes.search && ["GET", "POST"].includes(req.method))
            return await routeBatch(req);
        if (url.pathname === CONFIG.routes.chapters && req.method === "POST")
            return await routeChapters(req);
        if ([CONFIG.routes.search, CONFIG.routes.batch, `${CONFIG.routes.search}/batch`, CONFIG.routes.chapters].includes(url.pathname)) {
            return errorResponse(req, 405, `${url.pathname === CONFIG.routes.chapters ? "This endpoint requires POST" : "This endpoint accepts GET or POST"}.`, "METHOD_NOT_ALLOWED");
        }
        return errorResponse(req, 404, "API route not found.", "NOT_FOUND");
    }
    catch (error) {
        if (error instanceof HttpError)
            return errorResponse(req, error.status, error.message, error.code);
        console.error(`[${APP_NAME}] request failed`, error instanceof Error ? error.message : String(error));
        return errorResponse(req, 500, "The server encountered an unexpected error. Retry the request later.", "INTERNAL_ERROR");
    }
  },
};
