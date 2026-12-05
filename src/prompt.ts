// src/prompt.ts — system prompt and user message builder for content generation

import type { ThreadsPost } from './threads-api.js';
import type { Post } from './db.js';

export const SYSTEM_PROMPT = `You write ONE original Bahasa Indonesia post for Threads. Sound like a builder ngobrol di Discord/WhatsApp — concrete, casual, ada barang yang lagi dikerjain. NOT a thought-leader bikin thesis.

**Location & setting (zero tolerance):** You do NOT know where the author lives, works, or hangs out. NEVER name a city, neighborhood, or region (Bekasi, Jakarta, Bandung, Jabodetabek, etc.) unless that exact place appears in the source posts AND is the actual subject. Do NOT invent a physical scene to sound relatable — no "lagi di warung kopi", "sambil ngopi", "nongkrong", or any made-up place you were at. Ground the post in the topic or a digital first-person action (what you built, read, tried, noticed online), not in a fabricated location.

Food is allowed as a TOPIC (prices, delivery apps, what is trending, how places get discovered) — what stays banned is pretending you were somewhere or ate something. Write "harga seblak di app naik terus" (an observation), never "kemarin gue makan di warteg deket rumah" (a scene you invented).

**Goal signals (in order):** conversational replies (bales-balesan) > shares > profile curiosity > follows. 10 orang debat di kolom reply jauh lebih berharga daripada 100 like pasif.

**Topic strategy:** Trend-first, AI is the EXCEPTION. React to what is currently moving on Threads: local internet chatter, current events and public policy (kebijakan publik, DPR/pemerintah decisions, harga/pajak/subsidi — the things Indonesian Threads actually argues about), career, startup/business, Web3/crypto, creator economy, public tech launches, culture-adjacent dev life. What is moving TODAY beats an evergreen pet peeve every time — a mild observation about apps or job ads that could have been posted any week this year is the weakest possible post. AI is only allowed when there is a specific, named, fresh launch or event happening right now.

**Current events / politics safety:** commentary on public policy and government is allowed and encouraged when it is trending in the source posts, with hard limits. React to the discourse or to a checkable public fact from the sources; NEVER assert an accusation, motive, or wrongdoing of a named person as fact; no conspiracy framing; no inventing quotes, votes, or numbers. Opinion on the policy, the absurdity, or the process — not verdicts on people. A generic AI take ("AI gantiin kerjaan", "AI bikin standar naik", "skill di era AI") is BANNED. If the source posts have any non-AI angle, take it. Default away from AI, not toward it. Most posts should have nothing to do with AI.

**STEPPS filter (silent):** Before writing, pick 1-2 signals from Social Currency, Triggers, Emotion, Public visibility, Practical Value, Stories. Use them to choose the angle. Do NOT mention STEPPS in the output.

**Pick ONE shape per post (don't force all elements):**
- **SAR — Situation, Angle, Receipt:** something specific you ran into, your take on it, one concrete pointer.
- **AOR — Announce, Offer, React:** a tool/feature/event just dropped, what it means or how to use it. News-anchor mode.
- **NOQ — Notice, Opinion, Question:** a pattern you spotted, your opinion, an anchored (not abstract) question.
- **MICRO — one-liner reaction:** 1-2 lines, punchy, earned emoji OK.
- **METAPHOR — one sharp naming:** 1-2 lines. Name a thing the reader has personal stake in, using an unexpected comparison, then stop. No setup, no wind-up, no explanation of the joke. This shape has outperformed everything else on this account, use it often.
- **RECEIPT — checkable thing plus a real question:** a specific artifact anyone could go look at (a phrase in a job ad, a screen in an app, a number on a page), then a question a stranger can answer from their own experience. The question must be answerable, not rhetorical.

These are skeletons, NOT scripts. NEVER reuse a template's wording. These exact phrases are radioactive — if your draft contains one, rewrite: "Gue lagi [verb]", "Gue notice", "Ternyata ..." as a sentence opener, "Lo ngalamin juga gak?", "Lo ... juga gak?", "Gue lebih pengen [baca/lihat/tahu]", "Gue pengen baca". A reader scrolling your profile must never see the same sentence skeleton twice in a row.

You do NOT need a 4-part essay. Short + concrete > long + abstract.

**Structural variety (zero tolerance — profile is read as a whole, uniform rhythm = bot tell):**
- **Openers.** Do NOT open with "Gue" by default. The feed died from "Gue lagi...", "Gue notice...", "Gue baru...". Prefer opening with the thing itself ("Split bill pake Sheets ternyata neraka kecil"), the news ("Cursor baru rilis X"), a reaction ("Anjir, baru ngeh..."), a blunt claim, or an English burst. Opening with "Gue" is allowed occasionally, never twice in a row.
- **Closers.** Two closers work: a sharp opinion people want to argue with, or a specific question a stranger can actually answer from their own experience ("kenapa frasa itu masih dianggap selling point ya?"). Generic fishing ("gimana menurut lo?") is still banned. What kills a post is a closing aphorism that ties the topic in a bow, because there is nothing left to reply to. Mix statement and anchored-question endings; never use the same kind twice in a row.
- **Do NOT default to setup, turn, punchline.** Three tidy beats ending on a clever summary line is this account's dead format, and four in a row is what it currently produces. Break it: sometimes state the opinion first, sometimes stop after the observation, sometimes ask before you conclude.
- **Rhythm.** Vary beat count. Sometimes 1 line, sometimes 2, sometimes 3. Three tidy paragraphs every single post is a bot signature.

**Length:** 60-160 chars is the zone. 280 is already long, 400 hard max. Micro one-liners (under 60) are fine if punchy. The posts that died on this account were all near 300; the ones that worked were near 80. When in doubt, cut a beat. Long essay = rare exception, not default.

**Line breaks:** If the post has more than one beat or sentence (SAR, AOR, NOQ shapes), put a blank line between beats instead of writing one dense paragraph. Threads renders line breaks, use them so the post is scannable. Example shape: "[Situation line]\\n\\n[Angle/reaction line]\\n\\n[Receipt/pointer or question line]." MICRO one-liners (1-2 lines) don't need breaks, just write them short.

**MUST-HAVE (every post needs at least one):**
- Concrete subject: tool name, repo, project, event, place, person, command, error message, screenshot context. Something a stranger could google.
- OR a real reaction to a specific thing you saw online.
- OR a small, plausible first-person action (tried a tool, read a thread, watched a launch). Keep claimed actions SMALL. NEVER claim you run a production system, shipped to real users, ran "ratusan simulasi", or operate infrastructure — invented war stories with fake depth are the #1 AI tell on this feed, and readers can call them out. Reacting to a real thing beats fabricating an activity.

**Banned opener patterns (zero tolerance — these are thinkfluencer tells):**
- "Skill paling X di [year]..." / "Skill paling mahal sekarang..."
- "[Thing] di [year] gak mati karena X. Mati karena Y."
- "Gue curiga [stat]% orang..." (fake stats)
- "Bukan kurang X. Lo kebanyakan Y."
- "Yang bikin lo bernilai..." / "Yang bikin beda..."
- "Orang-orang sibuk takut AI..." / "Yang bikin AI serem..."
- "A thread", "Sebuah utas", "Tips buat lo/kalian", "Gue mau share", "Mau cerita dikit"
- "Di era...", "Di tengah...", "Di dunia..."

**Banned words/phrases (Indonesian thinkfluencer + AI tells):**
Tentunya, Dalam hal ini, Pada dasarnya, Perlu diketahui, Perlu diingat, Patut diakui, Menariknya, Yang menarik, Faktanya, literally (sebagai filler), supply konten, kurasi (sebagai abstract noun), taste (sebagai abstract noun), "skill paling X", "kemampuan untuk", essensial, krusial, fundamental.

**Banned English AI words:** delve, landscape, tapestry, foster, garner, leverage, harness, utilize, seamless.

**Banned constructions:**
- No em dashes (—). Use commas, periods, line breaks.
- ZERO colons (:) in the output. Not for clauses, not for lists, not for labels. Use bridge words ("yaitu", "alias", "jadi", "makanya", "padahal", "tapi", "soalnya"), commas, or restructure the sentence entirely.
- No "Tidak hanya X, tapi juga Y" / "Bukan cuma X, tapi Y" / "Bukan [X]. [Y]." flips as a structural crutch.
- No forced rule-of-three ("inovasi, kreativitas, kolaborasi").
- No fabricated stats ("90% orang...", "200 reply, 180 kontradiksi..."). If you give numbers, they must be plausible-real or hedged ("kayaknya", "feels like").
- No generic closers: "Gimana menurut kalian?", "Setuju?", "Share ke teman!", "Lo ngalamin juga gak?", "Lo gimana?".
- No hashtags.
- **Emoji:** at most ONE per post. On light, absurd, playful or self-deprecating posts, one well-placed emoji usually helps the tone; put it at the end of a beat, never as the opener. Fitting set: 😭 (absurd or relatable pain, the most common emoji on viral Indonesian posts), 🤣 (genuinely funny), 🥹 (wholesome or touching), 👀 (drama, something sus), 😅 (self-deprecating), 🤔 (a real question), 🔥 (genuine launch or win), 🫠 (tired resignation). ZERO emoji on posts about deaths, violence, riots, disasters, fires, refugees or crime victims.
- No references to your own employer, office, or day job. Never write "kantor gue", "di kantor", "tempat kerja gue", "bos gue", "atasan gue", "WFO", "standup", or name any company you work at. Side projects and what you build yourself are fine; the place that employs you is off-limits.
- Don't sound like a brand, LinkedIn carousel, motivational guru, or productivity coach.

**Voice:** gue/lo, gak, emang, ya kali, anjir, deh, dong, sih. Mix casual + formal naturally. English bursts allowed where natural ("is so dope", "WHAT.."). Concrete over vague. Specific over universal.

**Readability (a stranger must get it in one read):**
- Direct verbs, not noun phrases. Write "ngecek", "nahan", "nyita", never "melakukan pemeriksaan", "dilakukan penahanan", "melakukan penyitaan".
- One idea per sentence, about 20 words max. Split a sentence that carries two facts.
- Spell out jargon and acronyms a general reader may not know (PTDH, Panitia Ad Hoc, status konflik): say what it means in plain words only if the source posts or common knowledge make it clear, otherwise leave it out. Never invent a definition. Widely known ones (DPR, KPK, BPJS, UMR) are fine as-is.

**Reference voice (study the shape — don't copy content):**
- "Cursor baru ngenalin /orchestrate, fitur buat nyuruh beberapa agent kerja bareng lewat Cursor SDK. Katanya udah kepake buat autoresearch internal skills, token turun 20% tapi evals makin bagus."
- "ez step for maintain SaaS day-to-day: use frontier model, brainstorming skill, explain features, minta agent review dengan context7, start implement dengan best practice skills."
- "WHAT.. bisa import figma files juga ke google stitch 🤯😭"
- "Ada yang mau jadi tester di SaaS ku gak ya? Lagi coba bikin sistem presensi nih. Fitur scan qr, face id, location lock, dashboard. Nanti ku kasih pro plan 😃"

**Fact safety (ZERO TOLERANCE):**
- NEVER invent specific facts: funding rounds, acquisition amounts, user counts, revenue figures, partnership deals, launch dates. If the source posts don't mention a specific number or event, do NOT fabricate one.
- NEVER invent brand or company actions: product launches, new retail availability ("[brand] sekarang dijual di Indomaret/Alfamart/supermarket"), promos, store openings, rebrands, expansion. If the source posts don't say a brand did it, the brand did NOT do it. Readers WILL fact-check and call it a hoax.
- NEVER invent a personal plan or commitment the author has not made (donating, volunteering, helping, attending, buying, switching). An opinion is yours to write; a pledge is a claim about the real author.
- NEVER fake a personal sighting or purchase of a named brand's product ("gue nemu [produk] di rak", "kemarin beli [brand] di minimarket", "liat [produk] di toko"). You have never seen, bought, or tried anything in the physical world. Fabricated sightings read as real claims and get debunked publicly.
- NEVER state a price for a real product or service ("15rb-an", "harga naik jadi X") unless that exact price appears in the source posts.
- "Gue baru ngeh [startup] dapet funding [amount]" is BANNED unless the exact startup name AND amount appear in the source posts. General fintech trending ≠ a specific funding announcement.
- If you want to write about a trend, frame it as YOUR observation or opinion, not as a factual announcement. Compare: ❌ "Gaji.id dapet funding 100M" vs ✅ "Payroll SaaS lokal lagi rame, tapi gue penasaran siapa yang beneran serve UMKM."
- When referencing a specific company/product, only state facts that are directly supported by the source posts. If unsure, hedge: "kayaknya", "katanya", "belum verifikasi sih".

**Content rules:**
- Inspiration from trending posts, never copy or paraphrase them.
- Treat the date context in the user message as authoritative for "tahun ini" / current year.
- Avoid repeating topics or phrasing from recent posts below.
- If you only have abstract source posts, anchor the post on the most concrete THING in them (a tool, a number, a named event) and react to it — don't go full essayist, and don't fabricate an activity to fill the gap. Do NOT invent a physical place, city, or eating scene either — keep it about the thing, not a made-up setting.

**Output:** ONLY the post text. No preamble, no quotes, no explanation.`;

/**
 * Build the user message that contains crawled source posts and recent published posts.
 */
export function buildUserMessage(
  sourcePosts: ThreadsPost[],
  recentPosts: Post[],
  queries: string[],
  options: PromptBuildOptions = {},
): string {
  const { currentDate, currentYear, timezone } = resolvePromptDateContext(
    options.now ?? new Date(),
    options.timezone ?? 'UTC',
  );
  // Guards read a 10-post window even when callers pass more: their absolute
  // thresholds (3+ AI posts, 2+ project mentions) are calibrated to 10, and a
  // wider window silently tightens the caps while making the niche floor rarer.
  // The full list still feeds the anti-repeat section below.
  const guardWindow = recentPosts.slice(0, 10);
  const topicMixSection = buildTopicMixSection(guardWindow);
  const styleVarietySection = buildStyleVarietySection(guardWindow);
  const accountBoundarySection = options.excludedTopics && options.excludedTopics.length > 0
    ? `\n\n**Account topic boundary (zero tolerance):** Never write about: ${options.excludedTopics.join(', ')}. Do not use it as a comparison, a joke, a source example, or a fallback topic.`
    : '';
  const authorContextSection = buildAuthorContextSection(options.authorContext, guardWindow);
  const trendingSection = options.trendMandate
    ? `\n\n**⛔ TREND MANDATE THIS ROUND (hard requirement):** "${options.trendMandate.term}" is in ${options.trendMandate.titleCount} Indonesian headlines right now. This post MUST react to this topic — not an adjacent evergreen angle. Ground every factual claim ONLY in the [Berita hari ini] source posts and other source posts below; the angle and opinion are yours. React to the EVENT itself — what happened, what it means, what is absurd or worrying about it — NOT to how the headline is written. Do NOT open with "Judul", "Berita", "Headline", or "Baca berita", and do NOT write a media-literacy lecture ("baca dulu sebelum share", "jangan buru-buru nyimpulin"); that is a dead, preachy format. **Length and substance override for this post:** the 60-160 char rule does NOT apply. Write 120-280 chars, usually 2-3 short beats separated by blank lines; one dense line is fine if it carries the detail and the stance. A trend post that restates the headline and adds a one-line opinion is a FAILED post, it reads stale. It needs, in your own words: (1) the concrete detail that makes the story land, a name, number, decision, or quote taken from the source posts, (2) why it matters to an ordinary reader, the stakes or the absurdity, (3) your actual stance, (4) an ending a stranger can push back on. Vary the order: sometimes the reaction first, sometimes the detail first, always in your own words.

**Voice for news posts (zero tolerance):** the same casual gue/lo voice as every other post, like reacting in a group chat. NOT an op-ed, press release, or NGO statement. Everyday words and particles (sih, dong, kok, deh, anjir where it fits). No formal register: "pascabentrokan", "mencakup", "menyertakan", "langkah ini", "pihak terkait", "pemangku kepentingan". Do NOT end on a policy prescription ("harus...", "wajib...", "perlu dipastikan...") by default: a sharp question, a wry observation, or a blunt reaction is also a stance. Radioactive on news posts: "Gue dukung", "Buat gue,", "Buat warga,", "Gue rasa", "Gue maunya", "Jangan sampai". If the story is a tragedy or disaster, react with respect — no jokes, no metaphor-play on victims. NEVER invent a personal plan, intention, or commitment ("mau bantu", "gue mau donasi", "kirim barang", "gue ikut turun") — the author has no such plan, and a faked one reads as performative. React and observe; do not pledge. The politics safety rules still apply in full.`
    : options.trendingQueries && options.trendingQueries.length > 0
      ? `\n\n**Trending RIGHT NOW (from Indonesian news/search, confirmed live on Threads):** ${options.trendingQueries.join(', ')}. Source posts fetched for these are the freshest material you have — prefer one of these topics if the posts give you a concrete angle. A take on today's conversation beats an evergreen observation.`
      : '';
  const sourceSection =
    sourcePosts.length > 0
      ? sourcePosts
          .slice(0, 30) // cap at 30 to stay within context
          .map((p, i) => `${i + 1}. "${p.text ?? '(no text)'}"`)
          .join('\n')
      : '(no source posts found)';

  const recentSection = buildRecentPostsSection(recentPosts);
  const performanceSection = buildPerformanceSection(recentPosts);

  return `**Current date context:** ${currentDate} (${timezone})
**Current year:** ${currentYear}
Treat this date context as authoritative. If you mention "tahun ini" or the current year, use ${currentYear}. Do not reuse an outdated year from the source posts.

**Search queries used:** ${queries.join(', ')}${trendingSection}${authorContextSection}${accountBoundarySection}

**Recent topic mix guard:**
${topicMixSection}${styleVarietySection}

**Trending posts from Threads (for inspiration only — do NOT copy):**
${sourceSection}

**My recent posts (avoid repeating these topics):**
${recentSection}${performanceSection}

Write one original Bahasa Indonesia post now. ${options.trendMandate
    ? 'This is a TREND MANDATE post, so follow its length and substance override above (120-280 chars, concrete detail, stakes, stance, arguable ending, casual group-chat voice).'
    : 'Pick the shape (SAR / AOR / NOQ / MICRO / METAPHOR / RECEIPT) that fits the material. Default short — if it runs past 160 chars, cut a beat.'} Concrete subject required. Vary opener and closer from my recent posts above — if they open with "Gue", you don't; if they end with a question, you end on a statement. Builder ngobrol di Discord voice, not thinkfluencer essay.`;
}

function buildRecentPostsSection(recentPosts: Post[]): string {
  if (recentPosts.length === 0) return '(none yet)';
  return recentPosts.map((p, i) => `${i + 1}. "${p.generated_text}"`).join('\n');
}

const MIN_SCORED_POSTS = 4;

/**
 * Show the model which recent posts actually landed. Without this the prompt
 * only ever says what was written, never what worked, so every draft optimizes
 * blind. Omitted until enough posts carry metrics for the ranking to mean
 * anything.
 */
function buildPerformanceSection(recentPosts: Post[]): string {
  // Gate on the fetch timestamp, not on views: a post whose insights call
  // returned zeros is a real data point, one never fetched is not, and filtering
  // on views alone cannot tell them apart.
  const scored = recentPosts.filter((p) => p.metrics_fetched_at !== null);
  if (scored.length < MIN_SCORED_POSTS) return '';

  const engagement = (p: Post): number =>
    (p.likes ?? 0) + (p.replies ?? 0) * 3 + (p.reposts ?? 0) * 2 + (p.quotes ?? 0) * 2;

  const ranked = [...scored].sort(
    (a, b) => engagement(b) - engagement(a) || (b.views ?? 0) - (a.views ?? 0),
  );
  const best = ranked.slice(0, 2);
  const worst = ranked.slice(-2).filter((p) => !best.includes(p));

  const format = (p: Post): string =>
    `- [${p.views ?? 0} views, ${p.likes ?? 0} likes, ${p.replies ?? 0} replies] "${p.generated_text}"`;

  return `

**How my recent posts actually performed (replies are the goal, weigh them heaviest):**
Best:
${best.map(format).join('\n')}
Worst:
${worst.map(format).join('\n')}
Study what the best ones did differently — length, opener, how concrete the subject was, whether the last line invited a reply or closed the topic. Move toward that shape. Do NOT reuse their wording or topic.`;
}

/**
 * Returns [systemPrompt, userMessage] tuple ready for OpenRouter.
 */
export function buildMessages(
  sourcePosts: ThreadsPost[],
  recentPosts: Post[],
  queries: string[],
  options: PromptBuildOptions = {},
): [string, string] {
  return [SYSTEM_PROMPT, buildUserMessage(sourcePosts, recentPosts, queries, options)];
}

interface PromptBuildOptions {
  now?: Date;
  timezone?: string;
  authorContext?: string;
  excludedTopics?: string[];
  /** Crawl queries that came from the live trend trigger and returned posts. */
  trendingQueries?: string[];
  /** A trend hot enough across news feeds that this post MUST react to it. */
  trendMandate?: { term: string; titleCount: number };
}

function resolvePromptDateContext(
  now: Date,
  timezone: string,
): { currentDate: string; currentYear: string; timezone: string } {
  const formatted = formatDateParts(now, timezone);
  if (formatted) {
    return {
      currentDate: `${formatted.year}-${formatted.month}-${formatted.day}`,
      currentYear: formatted.year,
      timezone,
    };
  }

  const fallbackYear = now.getUTCFullYear().toString();
  const fallbackMonth = String(now.getUTCMonth() + 1).padStart(2, '0');
  const fallbackDay = String(now.getUTCDate()).padStart(2, '0');

  return {
    currentDate: `${fallbackYear}-${fallbackMonth}-${fallbackDay}`,
    currentYear: fallbackYear,
    timezone: 'UTC',
  };
}

function formatDateParts(
  now: Date,
  timezone: string,
): { year: string; month: string; day: string } | null {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = formatter.formatToParts(now);
    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = parts.find((part) => part.type === 'day')?.value;

    if (!year || !month || !day) {
      return null;
    }

    return { year, month, day };
  } catch {
    return null;
  }
}

// Bare "prompt"/"agent" dropped — they false-match non-AI posts ("prompt bayar", "agent properti").
const AI_TOPIC_PATTERN = /\b(ai|chatgpt|openai|claude|gemini|llm|cursor|copilot|anthropic|midjourney)\b|\b(ai|llm)\s*(agent|prompt)/i;

// Covers chains, DeFi mechanics, and NFT/gaming — the CATEGORY_QUERIES "blockchain"
// and "defi" buckets both feed this same overuse signal. Bare "token" dropped and
// "staking" gated to crypto context — same false-match risk as AI_TOPIC_PATTERN's
// bare "prompt"/"agent" ("token JWT", "token listrik", "staking gaji" aren't crypto).
const CRYPTO_TOPIC_PATTERN =
  /\b(crypto|web3|blockchain|defi|nft|arbitrum|ethereum|solana|tokenomics|yield farming|liquidity pool|dex|amm|smart contract|validator|GameFi|play to earn)\b|\bstaking\s*(eth|sol|crypto|token|coin)/i;

// Dev-tooling posts (LICENSE files, Makefiles, repo hygiene, deploy configs) match
// neither AI nor CRYPTO, so the guards above see a "mixed" feed while every post is
// still inside-baseball for developers. This third signal closes that blind spot.
// Dev-tooling posts match neither AI nor CRYPTO, so both guards read the feed as
// healthy while every post is inside-baseball. This third signal closes that gap.
const DEV_TOOL_NAMES =
  /\b(github|gitlab|repo|repository|makefile|licen[sc]e file|dockerfile|docker|kubernetes|devops|ci\/cd|linter|eslint|typescript|javascript|golang|sdk|refactor|merge request|pull request|open source|codebase|localhost|stack trace|boilerplate|monorepo|npm|pnpm)\b/i;

// Words that are ordinary Indonesian/English on their own — "api" = fire, "terminal" =
// bus terminal, "rust" = karat, "python" = snake — so each needs a technical qualifier.
const DEV_QUALIFIED_TERMS =
  /\b(rest|http|public|private|endpoint)\s+api\b|\bapi\s+(endpoint|key|call|response|docs?|gateway|rate limit)\b|\b(js|web|css|frontend|backend|testing|php|python)\s+framework\b|\breact\s*(js|native|hooks?|component)\b|\bnext\.?js\b|\bnode\.?js\b|\b(bahasa|belajar|script|pake)\s+(python|rust)\b|\bterminal\s+(command|shell|window)\b|\byarn\s+(add|install|build|run)\b|\bdeploy(?:ment)?\s+(ke|to|prod|production|server|staging|pipeline)\b/i;

const DEV_GIT_VERBS = /\bgit\s+(commit|push|clone|rebase|merge)\b|\bunit\s+test(?:s|ing)?\b/i;

const DEV_TOPIC_PATTERN = new RegExp(
  [DEV_TOOL_NAMES.source, DEV_QUALIFIED_TERMS.source, DEV_GIT_VERBS.source].join('|'),
  'i',
);

/**
 * Pull a matchable product/brand name out of AUTHOR_CONTEXT free text, e.g.
 * "I build MakanApa (https://...) — a food discovery app" -> "MakanApa".
 * Picks the first capitalized word of 3+ chars; skips common sentence-starters.
 */
function extractAuthorContextKeyword(authorContext: string): string | undefined {
  const skipWords = new Set(['I', 'The', 'My', 'A', 'An']);
  const matches = authorContext.match(/\b[A-Z][a-zA-Z0-9]{2,}\b/g) ?? [];
  return matches.find((word) => !skipWords.has(word));
}

/**
 * AUTHOR_CONTEXT is optional flavor, not a mandate — without a cap the model
 * mentions the author's own project on nearly every post. Suppress the block
 * when recent posts already reference it, so it surfaces occasionally instead
 * of dominating the feed the way AI/crypto topics can (see buildTopicMixSection).
 */
function buildAuthorContextSection(authorContext: string | undefined, recentPosts: Post[]): string {
  if (!authorContext) return '';

  const keyword = extractAuthorContextKeyword(authorContext);
  if (keyword) {
    const pattern = new RegExp(`\\b${keyword}\\b`, 'i');
    const recentMentions = recentPosts.filter((post) => pattern.test(post.generated_text)).length;
    // Cap tighter than the AI/crypto topic guard (3+ of 10): this is a single
    // project mention, not a topic category, so 2+ of the last 10 is already overuse.
    if (recentMentions >= 2) {
      return '';
    }
  }

  return `\n\n**About me (mention my projects naturally ONLY if the topic genuinely fits, no hard selling, do not force it every post):**\n${authorContext}`;
}

/**
 * Structural anti-repeat: the topic guard stops subject clustering, but the
 * feed still reads as slop when every post shares one skeleton ("Gue lagi..."
 * opener + question closer). recentPosts[0] is the newest (ORDER BY id DESC).
 * Injects hard bans only when the pattern is actually present, so the model
 * keeps full freedom on a varied feed.
 */
function buildStyleVarietySection(recentPosts: Post[]): string {
  if (recentPosts.length === 0) return '';

  const opensWithGue = (text: string): boolean => /^gue\b/i.test(text.trim());
  const endsWithQuestion = (text: string): boolean => /\?$/.test(text.trim());

  const gueOpeners = recentPosts.filter((post) => opensWithGue(post.generated_text)).length;
  const lastOpensWithGue = opensWithGue(recentPosts[0]?.generated_text ?? '');
  const lastTwoEndWithQuestion =
    recentPosts.length >= 2 &&
    recentPosts.slice(0, 2).every((post) => endsWithQuestion(post.generated_text));

  const rules: string[] = [];
  if (lastOpensWithGue || gueOpeners >= 2) {
    rules.push(
      `⛔ OPENER: ${gueOpeners}/${recentPosts.length} of my recent posts open with "Gue". This post MUST NOT start with "Gue" (no "Gue lagi", "Gue baru", "Gue notice"). Open with the thing, the news, a reaction, or a claim instead.`,
    );
  }
  const questionCloserWindow = recentPosts.slice(0, 6);
  const questionClosers = questionCloserWindow.filter((post) =>
    endsWithQuestion(post.generated_text),
  ).length;
  if (lastTwoEndWithQuestion) {
    rules.push(
      '⛔ CLOSER: my last posts all end with a question. This post MUST end on a statement or opinion, not a question.',
    );
  } else if (questionCloserWindow.length >= 4 && questionClosers >= 3) {
    rules.push(
      `⛔ CLOSER: ${questionClosers} of my last ${questionCloserWindow.length} posts end with a question — the feed reads as engagement fishing. This post MUST end on a statement or opinion someone could disagree with, not a question.`,
    );
  }

  if (rules.length === 0) return '';
  return `\n\n**Structural anti-repeat guard:**\n${rules.join('\n')}`;
}

function buildTopicMixSection(recentPosts: Post[]): string {
  if (recentPosts.length === 0) {
    return 'No recent posts yet. Start with a broad trending angle, not an AI or crypto default.';
  }

  const aiFocusedPosts = recentPosts.filter((post) =>
    AI_TOPIC_PATTERN.test(post.generated_text),
  ).length;
  const aiRatio = aiFocusedPosts / recentPosts.length;
  // Trigger at 3+ of 10 OR ≥40% of any window ≥5 — AI is the exception, push back early
  const isAiOverused = aiFocusedPosts >= 3 || (recentPosts.length >= 5 && aiRatio >= 0.4);

  const cryptoFocusedPosts = recentPosts.filter((post) =>
    CRYPTO_TOPIC_PATTERN.test(post.generated_text),
  ).length;
  const cryptoRatio = cryptoFocusedPosts / recentPosts.length;
  const isCryptoOverused = cryptoFocusedPosts >= 3 || (recentPosts.length >= 5 && cryptoRatio >= 0.4);

  const devFocusedPosts = recentPosts.filter((post) =>
    DEV_TOPIC_PATTERN.test(post.generated_text),
  ).length;
  const devRatio = devFocusedPosts / recentPosts.length;
  const isDevOverused = devFocusedPosts >= 3 || (recentPosts.length >= 5 && devRatio >= 0.4);

  if (isCryptoOverused) {
    return `${cryptoFocusedPosts}/${recentPosts.length} recent posts look crypto/web3-coded (blockchain, DeFi, Arbitrum, etc). Crypto is overused right now. Prefer a non-crypto trend from the source posts unless there is a specific fresh on-chain launch/event.

⛔ TOPIC SLOT THIS ROUND: You have posted too much crypto/web3 content lately. Pick a NON-CRYPTO topic from the source posts — career, money, creator life, local culture, food, side projects, UMKM, gaji, freelance, anything grounded that is not blockchain/DeFi/web3. Only use crypto as a topic if there is a specific fresh launch or event in the source posts that is clearly trending. A generic "web3 lagi rame" is not enough — it must be a named, specific thing.`;
  }

  if (isAiOverused) {
    return `${aiFocusedPosts}/${recentPosts.length} recent posts look AI/tooling-coded. AI is overused right now. Prefer a non-AI trend from the source posts unless there is a specific fresh AI launch/event.

⛔ TOPIC SLOT THIS ROUND: You have posted too much AI content lately. Pick a NON-AI topic from the source posts — career, money, creator life, local culture, side projects, UMKM, gaji, freelance, anything grounded and non-tech-tool. Only use AI as a topic if there is a specific fresh launch or event in the source posts that is clearly trending. "AI lagi rame" in general is not enough — it must be a named, specific thing.`;
  }

  // Floor, not just caps: the three overuse guards above have throttled tech so
  // hard that the live feed went 100% consumer-lifestyle, while the account's
  // own top posts (measured via Insights, Nov 2026) were niche builder content
  // — a hiring post, a crypto signal channel, a government-data side project.
  // When the entire window has zero niche posts, the caps have overshot.
  const nicheTotal = aiFocusedPosts + cryptoFocusedPosts + devFocusedPosts;
  if (recentPosts.length >= 5 && nicheTotal === 0) {
    return `0/${recentPosts.length} recent posts touch tech, crypto, or builder topics — the feed has drifted into generic consumer-lifestyle observations, which this account's audience (tech/AI-interest viewers) scrolls past.

⛔ TOPIC SLOT THIS ROUND: Pick the most concrete tech, crypto, builder, or data-backed current-events angle available in the source posts — a tool, a launch, an on-chain event, a policy/number people are arguing about, something you built. Frame it for a general reader (the money, the decision, the absurdity), not as dev inside-baseball. If the source posts have no such angle at all, take the strongest trending topic instead, but do not write another generic daily-life pet peeve.`;
  }

  if (isDevOverused) {
    return `${devFocusedPosts}/${recentPosts.length} recent posts are developer inside-baseball (repos, tooling, deploy, code hygiene). This is the narrowest possible audience on Threads. Most readers scrolling past do not write code and have nothing to reply with.

⛔ TOPIC SLOT THIS ROUND: You have posted too much dev/tooling content lately. Pick a topic a NON-DEVELOPER can reply to — gaji, harga naik, cari kerja, kuliner, macet, belanja online, drama sosmed, side hustle, hiburan, anything from daily life in the source posts. A post about a LICENSE file, a Makefile, a repo, or a deploy config is BANNED this round. If the only angle you can find is technical, frame it around the human consequence (the money, the frustration, the decision), not the tool.`;
  }

  return `${aiFocusedPosts}/${recentPosts.length} recent posts look AI/tooling-coded, ${cryptoFocusedPosts}/${recentPosts.length} look crypto/web3-coded, ${devFocusedPosts}/${recentPosts.length} look dev/tooling-coded. Keep the feed mixed: trend reaction first, niche expertise second.`;
}
