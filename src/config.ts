// src/config.ts — env loading and validation

import { ConfigError } from './errors.js';
import { logger } from './logger.js';

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new ConfigError(`Missing required environment variable: ${key}`);
  return val;
}

function optionalEnv(key: string, defaultValue: string): string {
  return process.env[key] ?? defaultValue;
}

function parseBool(val: string): boolean {
  return val.toLowerCase() === 'true' || val === '1';
}

function parseTopicList(value: string): string[] {
  const seen = new Set<string>();

  return value
    .split(',')
    .map((topic) => topic.trim())
    .filter((topic) => {
      const key = topic.toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

/**
 * Unset or blank → first POST_TIMES slot only; 'all' → every slot. A listed slot not
 * in POST_TIMES is fatal: it would silently never match a cron trigger.
 */
export function parseTrendMandateSlots(raw: string | undefined, postTimes: string[]): string[] | 'all' {
  const value = raw?.trim() ?? '';
  if (value === '') return postTimes.slice(0, 1);
  if (value.toLowerCase() === 'all') return 'all';
  const slots = value.split(',').map((s) => s.trim()).filter(Boolean);
  const unknown = slots.filter((slot) => !postTimes.includes(slot));
  if (unknown.length > 0) {
    throw new ConfigError(
      `TREND_MANDATE_SLOTS has ${unknown.join(', ')}, which is not in POST_TIMES (${postTimes.join(', ')}). ` +
        'Use exact POST_TIMES entries, "all", or leave it unset for the first slot only.',
    );
  }
  return slots;
}

// An invalid TIMEZONE half-breaks the bot instead of stopping it: node-cron
// throws (killing the scheduler) while Intl falls back to UTC, silently shifting
// every post and the day-of-week category rotation. Fail at load instead.
function parseTimezone(val: string): string {
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: val });
  } catch {
    throw new ConfigError(`TIMEZONE is not a valid IANA time zone: "${val}"`);
  }
  return val;
}

// Threads rejects tags outside 1-50 chars or containing "." / "&". Catching it
// here beats a 400 at publish time, after the post is already crafted.
function parseTopicTag(value: string, key: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.length > 50) throw new ConfigError(`${key} must be 1-50 characters`);
  if (/[.&]/.test(trimmed)) throw new ConfigError(`${key} must not contain "." or "&"`);
  return trimmed;
}

function parseTopicTags(raw: string): Record<string, string> {
  if (!raw.trim()) return {};

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ConfigError('TOPIC_TAGS must be valid JSON mapping category name to topic tag');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new ConfigError('TOPIC_TAGS must be a JSON object of category -> tag');
  }

  const result: Record<string, string> = {};
  for (const [category, tag] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof tag !== 'string') {
      throw new ConfigError(`TOPIC_TAGS["${category}"] must be a string`);
    }
    const trimmed = parseTopicTag(tag, `TOPIC_TAGS["${category}"]`);
    if (!trimmed) {
      throw new ConfigError(`TOPIC_TAGS["${category}"] must not be empty`);
    }
    result[category] = trimmed;
  }
  return result;
}

function parsePositiveInt(val: string, key: string): number {
  const parsed = Number.parseInt(val, 10);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new ConfigError(`${key} must be a positive integer`);
  }
  return parsed;
}

function parseNonNegativeInt(val: string, key: string): number {
  const parsed = Number.parseInt(val, 10);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new ConfigError(`${key} must be a non-negative integer (0 disables)`);
  }
  return parsed;
}

function parseUnitInterval(val: string, key: string): number {
  const parsed = Number(val);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
    throw new ConfigError(`${key} must be a number between 0 and 1`);
  }
  return parsed;
}

function parseJevEnabled(val: string): boolean {
  if (val === 'true' || val === '1') return true;
  if (val === 'false' || val === '0') return false;
  throw new ConfigError('JEV_ENABLED must be true or false');
}


// 7 = one lead bucket per weekday, so day-of-week rotation gives a distinct
// leading theme every day when enough queries exist.
const DEFAULT_BUCKET_COUNT = 7;

/**
 * Split a flat query list into N themed buckets by round-robin. Deterministic:
 * same input always yields the same buckets. Used as the fallback catalog when
 * CATEGORY_QUERIES is not provided, so flat SEARCH_QUERIES deployments still rotate.
 */
function deriveCategoryQueries(
  searchQueries: string[],
  bucketCount = DEFAULT_BUCKET_COUNT,
): Record<string, string[]> {
  const count = Math.min(bucketCount, searchQueries.length) || 1;
  const buckets: Record<string, string[]> = {};
  // Zero-pad the index so lexical key sorting (used during rotation) stays
  // numerically correct past 9 buckets (group-02 < group-10).
  const pad = String(count).length;
  for (let i = 0; i < count; i++) {
    buckets[`group-${String(i + 1).padStart(pad, '0')}`] = [];
  }
  const keys = Object.keys(buckets);
  searchQueries.forEach((query, index) => {
    const key = keys[index % count];
    if (key) buckets[key]!.push(query);
  });
  return buckets;
}

/**
 * Parse the optional CATEGORY_QUERIES env. Expected JSON shape:
 * {"tech":["ngoding","developer"],"bisnis":["startup","UMKM"]}.
 * Throws ConfigError on malformed JSON or wrong shape so config fails fast at startup.
 */
function parseCategoryQueries(raw: string): Record<string, string[]> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ConfigError(
      'CATEGORY_QUERIES must be valid JSON, e.g. {"tech":["ngoding"],"bisnis":["startup"]}',
    );
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new ConfigError('CATEGORY_QUERIES must be a JSON object mapping bucket names to query arrays');
  }

  const result: Record<string, string[]> = {};
  for (const [bucket, value] of Object.entries(parsed as Record<string, unknown>)) {
    if (!Array.isArray(value)) {
      throw new ConfigError(`CATEGORY_QUERIES bucket "${bucket}" must be an array of strings`);
    }
    const queries = value
      .map((q) => (typeof q === 'string' ? q.trim() : ''))
      .filter(Boolean);
    if (queries.length > 0) result[bucket] = queries;
  }

  if (Object.keys(result).length === 0) {
    throw new ConfigError('CATEGORY_QUERIES must contain at least one bucket with at least one query');
  }
  return result;
}

export interface Config {
  threadsAppId: string;
  threadsAppSecret: string;
  threadsUserId?: string;
  threadsAccessToken: string | undefined; // only needed on very first run before auth
  threadsRedirectUri: string;
  dbPath: string;

  openrouterApiKey: string;
  openrouterModel: string;
  /** Chat-completions base URL. Defaults to OpenRouter; set LLM_BASE_URL to point at a self-hosted/OpenAI-compatible endpoint (e.g. 9router). */
  llmBaseUrl: string;
  /** Completion budget per call. Reasoning models spend most of it thinking, so this is much larger than the visible post. */
  llmMaxTokens: number;
  jevEnabled: boolean;
  typesafeApiKey: string | undefined;
  jevMinScore: number;

  searchQueries: string[];
  /**
   * Themed query buckets used for day-of-week rotation. When CATEGORY_QUERIES is
   * unset, this is derived from searchQueries so existing flat-config deployments
   * keep working and gain rotation for free.
   */
  categoryQueries: Record<string, string[]>;
  minSourcePosts: number;
  minSourceQueries: number;
  maxSourcePostsPerQuery: number;
  postTimes: string[]; // e.g. ['13:30', '20:15']
  timezone: string;

  /**
   * Category name -> Threads topic tag. The post is tagged with the tag for the
   * category that contributed most of the crawl, which is how it reaches the
   * topic feeds rather than only followers. Empty means publish untagged.
   */
  topicTags: Record<string, string>;
  /** Tag used when no category matches. Empty means publish untagged. */
  defaultTopicTag: string;

  /**
   * RSS feeds (Indonesian news + Google Trends) polled at crawl time to find
   * what the country is talking about right now. Empty disables the trigger;
   * the crawl then runs on the static category rotation alone.
   */
  trendFeeds: string[];
  /**
   * Most-read pages (Detik /terpopuler HTML format) whose headlines count extra
   * in trend heat — what people click, not just what newsrooms publish.
   * Empty disables.
   */
  trendPopularPages: string[];
  /** How many trending terms are prepended to the day's query pool. */
  maxTrendQueries: number;
  /**
   * A trend seen in at least this many distinct headlines becomes a hard topic
   * mandate for the post, grounded on those headlines. 0 disables the mandate
   * (trends stay a soft preference). The Threads API cannot gate this: its
   * search index returns 0 for the hottest news terms (probed 2026-11-21).
   */
  trendMandateMinTitles: number;
  /**
   * Scheduled slots (POST_TIMES entries) that run as news/trend posts; the
   * rest post in the light lifestyle/tech style with no trend fetch. 'all'
   * makes every slot a news slot. Default: the first POST_TIMES slot.
   */
  trendMandateSlots: string[] | 'all';

  unsplashAccessKey: string | undefined;
  authorContext: string;
  /** Topics this personal account must never source or publish. */
  excludedTopics: string[];
  dryRun: boolean;
}

export interface AuthConfig {
  threadsAppId: string;
  threadsAppSecret: string;
  threadsUserId?: string;
  threadsAccessToken: string | undefined;
  threadsRedirectUri: string;
  dbPath: string;
}

let _config: Config | undefined;
let _authConfig: AuthConfig | undefined;

/**
 * Load only the env needed for Threads auth/bootstrap.
 */
export function getAuthConfig(): AuthConfig {
  if (_authConfig) return _authConfig;

  _authConfig = {
    threadsAppId:       requireEnv('THREADS_APP_ID'),
    threadsAppSecret:   requireEnv('THREADS_APP_SECRET'),
    threadsUserId:      process.env['THREADS_USER_ID'],
    threadsAccessToken: process.env['THREADS_ACCESS_TOKEN'],
    threadsRedirectUri: optionalEnv('THREADS_REDIRECT_URI', 'https://localhost/callback'),
    dbPath:             optionalEnv('DB_PATH', 'data/state.db'),
  };

  return _authConfig;
}

/**
 * Load and validate config from environment variables.
 * Cached after first call.
 */
export function getConfig(): Config {
  if (_config) return _config;

  const authConfig = getAuthConfig();

  // LLM_BASE_URL declares a self-hosted endpoint — silently falling back to an
  // OpenRouter-namespaced model ID there fails opaquely at request time instead
  // of at config load, so require the pairing explicitly.
  if (process.env['LLM_BASE_URL'] && !process.env['LLM_MODEL']) {
    throw new ConfigError('LLM_MODEL is required when LLM_BASE_URL is set (the OpenRouter default model will not exist on a self-hosted endpoint)');
  }
  const typesafeApiKey = process.env['TYPESAFE_API_KEY']?.trim() || undefined;
  const jevEnabled = process.env['JEV_ENABLED'] === undefined
    ? Boolean(typesafeApiKey)
    : parseJevEnabled(process.env['JEV_ENABLED']);
  if (jevEnabled && !typesafeApiKey) {
    throw new ConfigError('TYPESAFE_API_KEY is required when JEV_ENABLED=true');
  }

  _config = {
    ...authConfig,

    openrouterApiKey:  process.env['LLM_API_KEY'] || requireEnv('OPENROUTER_API_KEY'),
    openrouterModel:   process.env['LLM_MODEL'] || optionalEnv('OPENROUTER_MODEL', 'anthropic/claude-opus-4-6'),
    llmBaseUrl:        optionalEnv('LLM_BASE_URL', 'https://openrouter.ai/api/v1'),
    llmMaxTokens:      parsePositiveInt(optionalEnv('LLM_MAX_TOKENS', '8000'), 'LLM_MAX_TOKENS'),
    jevEnabled,
    typesafeApiKey,
    jevMinScore:       parseUnitInterval(optionalEnv('JEV_MIN_SCORE', '0.65'), 'JEV_MIN_SCORE'),

    searchQueries: optionalEnv(
      'SEARCH_QUERIES',
      'trending,viral,lagi rame,Indonesia,startup,bisnis,career,creator,web3,tech,DeFi,hackathon,solidity,gaming blockchain,freelance developer,remote work,gaji developer,open source,AI tools,crypto trading,kuliner Jakarta,makanan viral,food recommendation',
    )
      .split(',')
      .map((q) => q.trim())
      .filter(Boolean),

    categoryQueries: {}, // populated after searchQueries validation below

    minSourcePosts: parsePositiveInt(optionalEnv('MIN_SOURCE_POSTS', '10'), 'MIN_SOURCE_POSTS'),
    minSourceQueries: parsePositiveInt(optionalEnv('MIN_SOURCE_QUERIES', '3'), 'MIN_SOURCE_QUERIES'),
    maxSourcePostsPerQuery: parsePositiveInt(
      optionalEnv('MAX_SOURCE_POSTS_PER_QUERY', '4'),
      'MAX_SOURCE_POSTS_PER_QUERY',
    ),

    postTimes: optionalEnv('POST_TIMES', '13:30')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),

    timezone: parseTimezone(optionalEnv('TIMEZONE', 'Asia/Jakarta')),

    topicTags: parseTopicTags(optionalEnv('TOPIC_TAGS', '')),
    defaultTopicTag: parseTopicTag(optionalEnv('DEFAULT_TOPIC_TAG', ''), 'DEFAULT_TOPIC_TAG'),

    // Trend trigger feeds (Indonesian news + Google Trends RSS, all verified
    // live 2026-11-21). TREND_FEEDS='' disables trend-reactive crawling.
    trendFeeds: optionalEnv(
      'TREND_FEEDS',
      'https://news.google.com/rss?hl=id&gl=ID&ceid=ID:id,https://news.detik.com/berita/rss,https://www.cnnindonesia.com/nasional/rss,https://www.antaranews.com/rss/terkini.xml,https://trends.google.com/trending/rss?geo=ID',
    )
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean),
    trendPopularPages: optionalEnv('TREND_POPULAR_PAGES', 'https://www.detik.com/terpopuler')
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean),
    maxTrendQueries: parsePositiveInt(optionalEnv('MAX_TREND_QUERIES', '3'), 'MAX_TREND_QUERIES'),
    trendMandateMinTitles: parseNonNegativeInt(
      optionalEnv('TREND_MANDATE_MIN_TITLES', '4'),
      'TREND_MANDATE_MIN_TITLES',
    ),
    trendMandateSlots: [], // populated after postTimes validation below

    unsplashAccessKey: process.env['UNSPLASH_ACCESS_KEY'] || undefined,
    authorContext: optionalEnv('AUTHOR_CONTEXT', ''),
    excludedTopics: parseTopicList(optionalEnv('EXCLUDED_TOPICS', 'Arbitrum')),
    dryRun: parseBool(optionalEnv('DRY_RUN', 'false')),
  };

  if (_config.searchQueries.length === 0) {
    throw new ConfigError('SEARCH_QUERIES must contain at least one term');
  }

  _config.trendMandateSlots = parseTrendMandateSlots(
    process.env['TREND_MANDATE_SLOTS'],
    _config.postTimes,
  );

  const rawCategoryQueries = process.env['CATEGORY_QUERIES'];
  _config.categoryQueries = rawCategoryQueries
    ? parseCategoryQueries(rawCategoryQueries)
    : deriveCategoryQueries(_config.searchQueries);

  // A typo'd category key silently degrades every post to DEFAULT_TOPIC_TAG.
  // Not fatal — derived categories legitimately won't match hand-written keys.
  const unknownTagCategories = Object.keys(_config.topicTags).filter(
    (category) => !(category in _config!.categoryQueries),
  );
  if (unknownTagCategories.length > 0) {
    logger.warn('TOPIC_TAGS names categories that do not exist in CATEGORY_QUERIES', {
      unknownTagCategories,
      knownCategories: Object.keys(_config.categoryQueries),
    });
  }

  return _config;
}

/**
 * Override config (used in tests).
 */
/**
 * Drop the cached config so the next getConfig() re-reads process.env.
 * Used in tests; the caching is what makes env changes invisible otherwise.
 */
export function resetConfig(): void {
  _config = undefined;
  _authConfig = undefined;
}

export function setConfig(cfg: Config): void {
  _authConfig = {
    threadsAppId: cfg.threadsAppId,
    threadsAppSecret: cfg.threadsAppSecret,
    threadsUserId: cfg.threadsUserId,
    threadsAccessToken: cfg.threadsAccessToken,
    threadsRedirectUri: cfg.threadsRedirectUri,
    dbPath: cfg.dbPath,
  };
  _config = cfg;
}

export function clearConfig(): void {
  _authConfig = undefined;
  _config = undefined;
}
