// test/prompt.test.ts

import { describe, it, expect } from 'vitest';
import { buildMessages, SYSTEM_PROMPT } from '../src/prompt.js';
import type { ThreadsPost } from '../src/threads-api.js';
import type { Post } from '../src/db.js';

describe('buildMessages', () => {
  const sourcePosts: ThreadsPost[] = [
    { id: '1', text: 'Trending tech post' },
    { id: '2', text: 'Another viral post' },
  ];

  const recentPosts: Post[] = [
    {
      id: 1,
      source_query: 'tech',
      source_post_ids: null,
      generated_text: 'My previous post about AI',
      threads_post_id: 'tp-1',
      published_at: '2024-01-01T09:00:00Z',
    },
  ];

  it('returns [systemPrompt, userMessage] tuple', () => {
    const [system, user] = buildMessages(sourcePosts, recentPosts, ['tech', 'AI']);
    expect(system).toBe(SYSTEM_PROMPT);
    expect(typeof user).toBe('string');
  });

  it('includes search queries in user message', () => {
    const [, user] = buildMessages(sourcePosts, recentPosts, ['tech', 'AI']);
    expect(user).toContain('tech');
    expect(user).toContain('AI');
  });

  it('includes source post texts', () => {
    const [, user] = buildMessages(sourcePosts, recentPosts, ['tech']);
    expect(user).toContain('Trending tech post');
    expect(user).toContain('Another viral post');
  });

  it('includes recent post text for dedup context', () => {
    const [, user] = buildMessages(sourcePosts, recentPosts, ['tech']);
    expect(user).toContain('My previous post about AI');
  });

  it('handles empty source posts gracefully', () => {
    const [, user] = buildMessages([], [], ['tech']);
    expect(user).toContain('no source posts found');
    expect(user).toContain('none yet');
  });

  it('includes explicit current date context for the model', () => {
    const [, user] = buildMessages(sourcePosts, recentPosts, ['tech'], {
      now: new Date('2026-04-03T10:00:00Z'),
      timezone: 'Asia/Jakarta',
    });

    expect(user).toContain('Current date context');
    expect(user).toContain('2026-04-03');
    expect(user).toContain('**Current year:** 2026');
    expect(user).toContain('Do not reuse an outdated year');
  });

  it('sets an explicit account topic boundary when topics are excluded', () => {
    const [, user] = buildMessages(sourcePosts, recentPosts, ['trending'], {
      excludedTopics: ['Arbitrum'],
    });

    expect(user).toContain('Account topic boundary');
    expect(user).toContain('Never write about: Arbitrum');
  });

  it('uses the configured timezone when resolving the current year', () => {
    const [, user] = buildMessages(sourcePosts, recentPosts, ['tech'], {
      now: new Date('2025-12-31T17:30:00Z'),
      timezone: 'Asia/Jakarta',
    });

    expect(user).toContain('2026-01-01');
    expect(user).toContain('**Current year:** 2026');
  });

  it('system prompt enforces bahasa indonesia', () => {
    expect(SYSTEM_PROMPT).toMatch(/Bahasa Indonesia/i);
  });

  it('system prompt enforces compact character targets', () => {
    expect(SYSTEM_PROMPT).toContain('400');
    expect(SYSTEM_PROMPT).toContain('60-160');
  });

  it('system prompt includes shareability and reply-engagement goals', () => {
    expect(SYSTEM_PROMPT).toMatch(/bales-balesan/i);
    expect(SYSTEM_PROMPT).toMatch(/share/i);
  });

  it('system prompt enforces trend-first topic strategy and silent STEPPS filtering', () => {
    expect(SYSTEM_PROMPT).toMatch(/Trend-first, AI is the EXCEPTION/i);
    expect(SYSTEM_PROMPT).toMatch(/STEPPS filter/i);
    expect(SYSTEM_PROMPT).toMatch(/Social Currency/i);
  });

  it('system prompt offers flexible post shapes (not forced HCPI)', () => {
    expect(SYSTEM_PROMPT).toMatch(/SAR/);
    expect(SYSTEM_PROMPT).toMatch(/AOR/);
    expect(SYSTEM_PROMPT).toMatch(/NOQ/);
    expect(SYSTEM_PROMPT).toMatch(/MICRO/);
  });

  it('system prompt anchors tone to builder voice with bales-balesan goal', () => {
    expect(SYSTEM_PROMPT).toMatch(/builder/i);
    expect(SYSTEM_PROMPT).toMatch(/bales-balesan/i);
  });

  it('system prompt bans stiff Indonesian AI-tell words', () => {
    expect(SYSTEM_PROMPT).toMatch(/Tentunya/);
    expect(SYSTEM_PROMPT).toMatch(/Dalam hal ini/);
    expect(SYSTEM_PROMPT).toMatch(/Pada dasarnya/);
  });

  it('system prompt bans thinkfluencer opener patterns', () => {
    expect(SYSTEM_PROMPT).toMatch(/Skill paling/);
    expect(SYSTEM_PROMPT).toMatch(/Gue curiga/);
    expect(SYSTEM_PROMPT).toMatch(/Bukan kurang/);
    expect(SYSTEM_PROMPT).toMatch(/Orang-orang sibuk takut AI/);
  });

  it('system prompt bans low-effort hook openers', () => {
    expect(SYSTEM_PROMPT).toMatch(/A thread/);
    expect(SYSTEM_PROMPT).toMatch(/Tips buat/);
  });

  it('system prompt requires a concrete subject or first-person action', () => {
    expect(SYSTEM_PROMPT).toMatch(/Concrete subject/i);
    expect(SYSTEM_PROMPT).toMatch(/first-person action/i);
  });

  it('system prompt bans fabricated stats', () => {
    expect(SYSTEM_PROMPT).toMatch(/fabricated stats/i);
  });

  it('system prompt bans invented brand actions, retail sightings, and prices', () => {
    expect(SYSTEM_PROMPT).toMatch(/brand or company actions/i);
    expect(SYSTEM_PROMPT).toMatch(/Indomaret/);
    expect(SYSTEM_PROMPT).toMatch(/personal sighting/i);
    expect(SYSTEM_PROMPT).toMatch(/NEVER state a price/i);
  });

  it('system prompt bans inventing locations and eating scenes', () => {
    expect(SYSTEM_PROMPT).toMatch(/NEVER name a city/i);
    expect(SYSTEM_PROMPT).toMatch(/eating scene/i);
    expect(SYSTEM_PROMPT).toMatch(/warung kopi/i);
  });

  it('system prompt bans colon clause connectors and mandates bridge words', () => {
    expect(SYSTEM_PROMPT).toMatch(/yaitu/);
    expect(SYSTEM_PROMPT).toMatch(/bridge words/i);
  });

  it('system prompt bans thinkfluencer diction', () => {
    expect(SYSTEM_PROMPT).toMatch(/literally/);
    expect(SYSTEM_PROMPT).toMatch(/supply konten/);
  });

  it('system prompt bans employer and day-job references', () => {
    expect(SYSTEM_PROMPT).toMatch(/kantor gue/);
    expect(SYSTEM_PROMPT).toMatch(/employer/i);
  });

  it('system prompt frames AI as the exception, not the default', () => {
    expect(SYSTEM_PROMPT).toMatch(/AI is the EXCEPTION/);
  });

  it('adds a recent-topic guard and hard topic-slot command when AI/tooling posts are overused', () => {
    const aiHeavyRecentPosts: Post[] = [
      {
        id: 1,
        source_query: 'AI',
        source_post_ids: null,
        generated_text: 'AI bikin standar kerja naik lagi.',
        threads_post_id: 'tp-1',
        published_at: '2026-01-01T09:00:00Z',
      },
      {
        id: 2,
        source_query: 'tech',
        source_post_ids: null,
        generated_text: 'ChatGPT dipakai buat ngerjain riset konten.',
        threads_post_id: 'tp-2',
        published_at: '2026-01-02T09:00:00Z',
      },
      {
        id: 3,
        source_query: 'viral',
        source_post_ids: null,
        generated_text: 'Cursor agent makin enak buat refactor.',
        threads_post_id: 'tp-3',
        published_at: '2026-01-03T09:00:00Z',
      },
      {
        id: 4,
        source_query: 'trending',
        source_post_ids: null,
        generated_text: 'OpenAI ngumumin model baru lagi.',
        threads_post_id: 'tp-4',
        published_at: '2026-01-04T09:00:00Z',
      },
    ];

    const [, user] = buildMessages(sourcePosts, aiHeavyRecentPosts, ['trending']);

    expect(user).toContain('AI is overused right now');
    expect(user).toContain('Prefer a non-AI trend');
    expect(user).toContain('TOPIC SLOT THIS ROUND');
    expect(user).toContain('posted too much AI content lately');
    expect(user).toContain('specific fresh launch or event');
  });

  it('flags dev/tooling overuse that AI and crypto guards both miss', () => {
    // Verbatim shapes from the live feed — these matched neither AI_TOPIC_PATTERN
    // nor CRYPTO_TOPIC_PATTERN, so the guard reported a healthy mix while every
    // post was developer inside-baseball.
    const devHeavyRecentPosts: Post[] = [
      {
        id: 1,
        source_query: 'open source',
        source_post_ids: null,
        generated_text:
          'Repo GitHub lokal sering kali tagline "open source" tapi gak ada LICENSE file. Itu cuma public source.',
        threads_post_id: 'tp-1',
        published_at: '2026-01-01T09:00:00Z',
      },
      {
        id: 2,
        source_query: 'ngoding',
        source_post_ids: null,
        generated_text:
          'Tiap kali clone repo open source dan liat ada Makefile, rasanya lega 30%. Kayaknya projectnya serius.',
        threads_post_id: 'tp-2',
        published_at: '2026-01-02T09:00:00Z',
      },
      {
        id: 3,
        source_query: 'developer Indonesia',
        source_post_ids: null,
        generated_text:
          'Boilerplate TypeScript yang dipake tim gede biasanya kebanyakan abstraksi buat project kecil.',
        threads_post_id: 'tp-3',
        published_at: '2026-01-03T09:00:00Z',
      },
    ];

    const [, user] = buildMessages(sourcePosts, devHeavyRecentPosts, ['trending']);

    expect(user).toContain('developer inside-baseball');
    expect(user).toContain('TOPIC SLOT THIS ROUND');
    expect(user).toContain('posted too much dev/tooling content lately');
    expect(user).toContain('NON-DEVELOPER can reply to');
  });

  it('does not flag dev overuse on a feed of everyday non-dev posts', () => {
    // Every fixture carries a word that is dev jargon in English but ordinary
    // vocabulary in Indonesian. Bare-word matching on any of them fires the guard.
    const everydayRecentPosts: Post[] = [
      {
        id: 1,
        source_query: 'macet Jakarta',
        source_post_ids: null,
        // "terminal" = bus terminal, not a shell.
        generated_text: 'Terminal bus Kampung Rambutan macet parah pagi ini, mending naik KRL.',
        threads_post_id: 'tp-1',
        published_at: '2026-01-01T09:00:00Z',
      },
      {
        id: 2,
        source_query: 'karir',
        source_post_ids: null,
        // "framework" = mental model, "runtime" = film length.
        generated_text: 'Framework berpikir buat ambil keputusan finansial itu lebih guna daripada nonton yang runtime 3 jam.',
        threads_post_id: 'tp-2',
        published_at: '2026-01-02T09:00:00Z',
      },
      {
        id: 3,
        source_query: 'belanja',
        source_post_ids: null,
        // "api" = fire, "yarn" = benang, "rust" = warna karat.
        generated_text: 'Api unggun pas camping kemarin gede banget. Benang yarn warna rust susah dicari.',
        threads_post_id: 'tp-3',
        published_at: '2026-01-03T09:00:00Z',
      },
      {
        id: 4,
        source_query: 'gaji',
        source_post_ids: null,
        generated_text: 'Gaji naik 10% tapi harga kos naik 20%. Matematika macam apa ini.',
        threads_post_id: 'tp-4',
        published_at: '2026-01-04T09:00:00Z',
      },
    ];

    const [, user] = buildMessages(sourcePosts, everydayRecentPosts, ['trending']);

    expect(user).not.toContain('TOPIC SLOT THIS ROUND');
    expect(user).toContain('0/4 look dev/tooling-coded');
  });

  it('system prompt enforces structural variety on openers, closers, and rhythm', () => {
    expect(SYSTEM_PROMPT).toMatch(/Structural variety/i);
    expect(SYSTEM_PROMPT).toMatch(/Do NOT open with "Gue" by default/i);
    expect(SYSTEM_PROMPT).toMatch(/never use the same kind twice in a row/i);
    expect(SYSTEM_PROMPT).toMatch(/Vary beat count/i);
  });

  it('system prompt marks shape template phrases as banned verbatim', () => {
    expect(SYSTEM_PROMPT).toMatch(/skeletons, NOT scripts/i);
    expect(SYSTEM_PROMPT).toMatch(/Lo ngalamin juga gak\?/);
  });

  it('system prompt bans invented production war stories', () => {
    expect(SYSTEM_PROMPT).toMatch(/NEVER claim you run a production system/i);
  });

  it('injects opener guard when recent posts open with "Gue"', () => {
    const gueHeavyPosts: Post[] = [
      {
        id: 2,
        source_query: 'tech',
        source_post_ids: null,
        generated_text: 'Gue lagi bikin split bill calculator pake Google Sheets. Ribet.',
        threads_post_id: 'tp-2',
        published_at: '2026-01-02T09:00:00Z',
      },
      {
        id: 1,
        source_query: 'tech',
        source_post_ids: null,
        generated_text: 'Gue notice makin banyak developer nge-drop side project.',
        threads_post_id: 'tp-1',
        published_at: '2026-01-01T09:00:00Z',
      },
    ];

    const [, user] = buildMessages(sourcePosts, gueHeavyPosts, ['tech']);
    expect(user).toContain('Structural anti-repeat guard');
    expect(user).toContain('MUST NOT start with "Gue"');
  });

  it('injects closer guard when the last two posts end with questions', () => {
    const questionHeavyPosts: Post[] = [
      {
        id: 2,
        source_query: 'tech',
        source_post_ids: null,
        generated_text: 'Split bill di Sheets ternyata ribet. Lo pake apa?',
        threads_post_id: 'tp-2',
        published_at: '2026-01-02T09:00:00Z',
      },
      {
        id: 1,
        source_query: 'tech',
        source_post_ids: null,
        generated_text: 'Side project rame lagi. Ada yang masih build in public?',
        threads_post_id: 'tp-1',
        published_at: '2026-01-01T09:00:00Z',
      },
    ];

    const [, user] = buildMessages(sourcePosts, questionHeavyPosts, ['tech']);
    expect(user).toContain('MUST end on a statement');
  });

  it('omits structural guard when the feed is already varied', () => {
    const variedPosts: Post[] = [
      {
        id: 2,
        source_query: 'tech',
        source_post_ids: null,
        generated_text: 'Cursor baru rilis fitur orchestrate. Menarik banget buat multi-agent.',
        threads_post_id: 'tp-2',
        published_at: '2026-01-02T09:00:00Z',
      },
      {
        id: 1,
        source_query: 'tech',
        source_post_ids: null,
        generated_text: 'Split bill pake Sheets ternyata neraka kecil. Ada yang punya template?',
        threads_post_id: 'tp-1',
        published_at: '2026-01-01T09:00:00Z',
      },
    ];

    const [, user] = buildMessages(sourcePosts, variedPosts, ['tech']);
    expect(user).not.toContain('Structural anti-repeat guard');
  });

  it('system prompt instructs line breaks between beats', () => {
    expect(SYSTEM_PROMPT).toMatch(/Line breaks/i);
    expect(SYSTEM_PROMPT).toMatch(/blank line between beats/i);
  });

  it('injects author context when no recent post mentions the project', () => {
    const authorContext = 'I build MakanApa (https://makanapa-nih.vercel.app/) — a food discovery app.';
    const [, user] = buildMessages(sourcePosts, recentPosts, ['tech'], { authorContext });

    expect(user).toContain('About me');
    expect(user).toContain('MakanApa');
  });

  it('suppresses author context once the project was mentioned twice recently', () => {
    const authorContext = 'I build MakanApa (https://makanapa-nih.vercel.app/) — a food discovery app.';
    const makanapaHeavyRecentPosts: Post[] = [
      {
        id: 1,
        source_query: 'food',
        source_post_ids: null,
        generated_text: 'Baru nemu fitur baru di MakanApa buat cari makan siang.',
        threads_post_id: 'tp-1',
        published_at: '2026-01-01T09:00:00Z',
      },
      {
        id: 2,
        source_query: 'food',
        source_post_ids: null,
        generated_text: 'MakanApa sekarang bisa cover area Bekasi juga.',
        threads_post_id: 'tp-2',
        published_at: '2026-01-02T09:00:00Z',
      },
    ];

    const [, user] = buildMessages(sourcePosts, makanapaHeavyRecentPosts, ['tech'], { authorContext });

    expect(user).not.toContain('About me');
    expect(user).not.toContain('MakanApa (https');
  });

  it('does not inject topic-slot command when AI posts are below the threshold', () => {
    const mixedRecentPosts: Post[] = [
      {
        id: 1,
        source_query: 'karir',
        source_post_ids: null,
        generated_text: 'Gaji junior dev di Jakarta naik lumayan.',
        threads_post_id: 'tp-1',
        published_at: '2026-01-01T09:00:00Z',
      },
      {
        id: 2,
        source_query: 'AI',
        source_post_ids: null,
        generated_text: 'ChatGPT dipakai buat ngerjain riset konten.',
        threads_post_id: 'tp-2',
        published_at: '2026-01-02T09:00:00Z',
      },
      {
        id: 3,
        source_query: 'viral',
        source_post_ids: null,
        generated_text: 'Side project gue akhirnya dapat user pertama.',
        threads_post_id: 'tp-3',
        published_at: '2026-01-03T09:00:00Z',
      },
    ];

    const [, user] = buildMessages(sourcePosts, mixedRecentPosts, ['trending']);

    expect(user).not.toContain('TOPIC SLOT THIS ROUND');
    expect(user).not.toContain('AI is banned this round');
  });
});

describe('performance feedback section', () => {
  const sourcePosts: ThreadsPost[] = [{ id: '1', text: 'Trending tech post' }];

  const scoredPost = (
    id: number,
    text: string,
    views: number,
    likes: number,
    replies: number,
  ): Post => ({
    id,
    source_query: 'tech',
    source_post_ids: null,
    generated_text: text,
    threads_post_id: `tp-${id}`,
    published_at: '2026-09-01T09:00:00Z',
    views,
    likes,
    replies,
    reposts: 0,
    quotes: 0,
    metrics_fetched_at: '2026-09-02T09:00:00Z',
  });

  it('omits the section until enough posts carry metrics', () => {
    const posts = [scoredPost(1, 'only one', 100, 5, 1)];
    const [, user] = buildMessages(sourcePosts, posts, ['tech']);
    expect(user).not.toContain('actually performed');
  });

  it('surfaces best and worst performers once enough posts are scored', () => {
    const posts = [
      scoredPost(1, 'dead post', 9, 0, 0),
      scoredPost(2, 'winner post', 267, 4, 6),
      scoredPost(3, 'mid post', 47, 2, 1),
      scoredPost(4, 'flat post', 13, 0, 0),
    ];
    const [, user] = buildMessages(sourcePosts, posts, ['tech']);

    expect(user).toContain('actually performed');
    expect(user).toContain('winner post');
    expect(user).toContain('267 views');
  });

  it('ranks replies above likes, so a reply-heavy post outranks a like-heavy one', () => {
    const posts = [
      scoredPost(1, 'reply magnet', 50, 1, 5), // score 1 + 15 = 16
      scoredPost(2, 'like magnet', 900, 10, 0), // score 10
      scoredPost(3, 'mid post', 47, 2, 1),
      scoredPost(4, 'flat post', 13, 0, 0),
    ];
    const [, user] = buildMessages(sourcePosts, posts, ['tech']);

    const bestBlock = user.slice(user.indexOf('Best:'), user.indexOf('Worst:'));
    expect(bestBlock).toContain('reply magnet');
  });

  it('excludes posts whose metrics have never been fetched from the ranking', () => {
    // 4 scored posts clear the threshold, so the section renders; the unscored
    // one must still be absent from it rather than ranked as a zero.
    const unscored: Post = {
      ...scoredPost(9, 'never fetched', 0, 0, 0),
      views: null,
      metrics_fetched_at: null,
    };
    const posts = [
      unscored,
      scoredPost(1, 'dead post', 9, 0, 0),
      scoredPost(2, 'winner post', 267, 4, 6),
      scoredPost(3, 'mid post', 47, 2, 1),
      scoredPost(4, 'flat post', 13, 0, 0),
    ];
    const [, user] = buildMessages(sourcePosts, posts, ['tech']);

    const section = user.slice(user.indexOf('actually performed'));
    expect(section).toContain('winner post');
    expect(section).not.toContain('never fetched');
  });
});

describe('SYSTEM_PROMPT shape contract', () => {
  it('offers the two shapes that measurably outperformed on this account', () => {
    expect(SYSTEM_PROMPT).toContain('METAPHOR');
    expect(SYSTEM_PROMPT).toContain('RECEIPT');
  });

  it('targets short posts, since the long ones died', () => {
    expect(SYSTEM_PROMPT).toContain('60-160');
  });

  it('bans the setup-turn-punchline default rather than banning questions', () => {
    expect(SYSTEM_PROMPT).toContain('setup, turn, punchline');
    // Generic fishing stays banned; anchored questions are explicitly allowed.
    expect(SYSTEM_PROMPT).toContain('gimana menurut lo?');
    expect(SYSTEM_PROMPT).toContain('a stranger can actually answer');
  });

  it('allows food as a topic while still banning invented eating scenes', () => {
    expect(SYSTEM_PROMPT).toContain('Food is allowed as a TOPIC');
    expect(SYSTEM_PROMPT).toContain('never "kemarin gue makan di warteg deket rumah"');
  });
});

describe('niche floor and closer-ratio guards (Nov 2026 engagement audit)', () => {
  const sourcePosts: ThreadsPost[] = [
    { id: '1', text: 'Trending tech post' },
    { id: '2', text: 'Another viral post' },
  ];

  const lifestylePost = (id: number, text: string): Post => ({
    id,
    source_query: 'trending',
    source_post_ids: null,
    generated_text: text,
    threads_post_id: `tp-${id}`,
    published_at: `2026-01-0${id}T09:00:00Z`,
  });

  // Verbatim genre from the live feed that produced 52 interactions on 11K views:
  // consumer pet peeves with no tech, crypto, or builder content at all.
  const allLifestyleFeed: Post[] = [
    lifestylePost(1, 'Wishlist Netflix gue sederhana, filter ceritanya kelar.'),
    lifestylePost(2, 'Foto menu di Google Maps lebih guna daripada 20 foto neon sign.'),
    lifestylePost(3, 'Label urgent di tiap chat WhatsApp itu caps lock versi manajemen.'),
    lifestylePost(4, 'Notifikasi promo sama update paket harus punya saklar terpisah.'),
    lifestylePost(5, 'Badge Open to Work di LinkedIn, lo pasang sebelum resign?'),
  ];

  it('fires the niche floor when zero recent posts touch tech/crypto/builder topics', () => {
    const [, user] = buildMessages(sourcePosts, allLifestyleFeed, ['trending']);

    expect(user).toContain('generic consumer-lifestyle');
    expect(user).toContain('TOPIC SLOT THIS ROUND');
  });

  it('does not fire the floor when the feed already has a niche post', () => {
    const mixed = [
      ...allLifestyleFeed.slice(0, 4),
      lifestylePost(5, 'Cursor baru rilis fitur orchestrate buat multi-agent refactor.'),
    ];

    const [, user] = buildMessages(sourcePosts, mixed, ['trending']);

    expect(user).not.toContain('generic consumer-lifestyle');
  });

  it('does not fire the floor on a short feed (under 5 posts)', () => {
    const [, user] = buildMessages(sourcePosts, allLifestyleFeed.slice(0, 4), ['trending']);

    expect(user).not.toContain('generic consumer-lifestyle');
  });

  it('caps question closers across the window, not only two in a row', () => {
    // Alternating pattern defeats the old consecutive-only check: 3 of 6 end
    // with a question but never twice in a row.
    const feed = [
      lifestylePost(1, 'Lo biasanya nyari apa dulu di ulasan?'),
      lifestylePost(2, 'Filter ceritanya kelar itu wajib di Netflix.'),
      lifestylePost(3, 'Benefit apa yang pernah bikin lo ambil gaji lebih kecil?'),
      lifestylePost(4, 'Angka take home pay gede tapi lembur tuh gak sebanding.'),
      lifestylePost(5, 'Lo tulis paket lengkap atau angka pembuka aja?'),
      lifestylePost(6, 'Form order jasa desain mesti pisah kolom deadline.'),
    ];

    const [, user] = buildMessages(sourcePosts, feed, ['trending']);

    expect(user).toContain('engagement fishing');
    expect(user).toContain('MUST end on a statement or opinion');
  });

  it('system prompt allows public-policy commentary with the safety rail', () => {
    expect(SYSTEM_PROMPT).toContain('kebijakan publik');
    expect(SYSTEM_PROMPT).toContain('politics safety');
    expect(SYSTEM_PROMPT).toContain('NEVER assert an accusation');
  });
});

describe('trending queries section', () => {
  const sourcePosts: ThreadsPost[] = [{ id: '1', text: 'UMP Jakarta 2027 naik' }];

  it('surfaces confirmed trend queries with a prefer-this instruction', () => {
    const [, user] = buildMessages(sourcePosts, [], ['ump jakarta', 'startup'], {
      trendingQueries: ['ump jakarta'],
    });

    expect(user).toContain('Trending RIGHT NOW');
    expect(user).toContain('ump jakarta');
  });

  it('omits the section when no trend query survived the crawl', () => {
    const [, user] = buildMessages(sourcePosts, [], ['startup'], { trendingQueries: [] });

    expect(user).not.toContain('Trending RIGHT NOW');
  });
});

describe('guard window stays at 10 posts when callers pass more', () => {
  const sourcePosts: ThreadsPost[] = [{ id: '1', text: 'Trending tech post' }];

  const post = (id: number, text: string): Post => ({
    id,
    source_query: 'trending',
    source_post_ids: null,
    generated_text: text,
    threads_post_id: `tp-${id}`,
    published_at: '2026-01-01T09:00:00Z',
  });

  it('topic caps and niche floor evaluate the newest 10, not the whole list', () => {
    // Newest 10: all lifestyle (niche floor territory). Posts 11-20: AI-heavy —
    // outside the window, so the AI cap must NOT fire off stale history.
    const feed = [
      ...Array.from({ length: 10 }, (_, i) => post(i + 1, `Catatan belanja bulanan nomor ${i + 1} makin panjang.`)),
      ...Array.from({ length: 10 }, (_, i) => post(i + 11, `ChatGPT sama Gemini dipakai buat riset nomor ${i + 1}.`)),
    ];

    const [, user] = buildMessages(sourcePosts, feed, ['trending']);

    expect(user).toContain('generic consumer-lifestyle');
    expect(user).toContain('0/10 recent posts touch tech');
    expect(user).not.toContain('AI is overused right now');
  });

  it('still lists all passed posts in the anti-repeat section', () => {
    const feed = Array.from({ length: 20 }, (_, i) => post(i + 1, `Post unik nomor ${i + 1}.`));

    const [, user] = buildMessages(sourcePosts, feed, ['trending']);

    expect(user).toContain('Post unik nomor 20.');
  });
});

describe('trend mandate section', () => {
  const sourcePosts: ThreadsPost[] = [
    { id: 'news-1', text: '[Berita hari ini] Kebakaran Baduy Hanguskan Puluhan Rumah' },
  ];

  it('injects a hard mandate with grounding and tragedy rules', () => {
    const [, user] = buildMessages(sourcePosts, [], ['kebakaran baduy'], {
      trendMandate: { term: 'kebakaran baduy', titleCount: 5 },
    });

    expect(user).toContain('TREND MANDATE THIS ROUND');
    expect(user).toContain('"kebakaran baduy" is in 5 Indonesian headlines');
    expect(user).toContain('MUST react to this topic');
    expect(user).toContain('[Berita hari ini]');
    expect(user).toContain('no jokes');
  });

  it('mandate replaces the soft trending preference', () => {
    const [, user] = buildMessages(sourcePosts, [], ['kebakaran baduy'], {
      trendingQueries: ['kebakaran baduy'],
      trendMandate: { term: 'kebakaran baduy', titleCount: 5 },
    });

    expect(user).toContain('TREND MANDATE THIS ROUND');
    expect(user).not.toContain('Trending RIGHT NOW');
  });
});

describe('no invented pledges', () => {
  it('mandate and system prompt forbid fabricated personal plans', () => {
    const [system, user] = buildMessages([{ id: 'news-1', text: '[Berita hari ini] x' }], [], ['x'], {
      trendMandate: { term: 'kebakaran', titleCount: 13 },
    });

    expect(user).toContain('NEVER invent a personal plan');
    expect(user).toContain('do not pledge');
    expect(system).toContain('NEVER invent a personal plan or commitment');
  });
});

describe('mandate bans headline meta-commentary', () => {
  it('forbids "Judul berita" openers and media-literacy lectures', () => {
    const [, user] = buildMessages([{ id: 'news-1', text: '[Berita hari ini] x' }], [], ['x'], {
      trendMandate: { term: 'wapres dasco', titleCount: 15 },
    });

    expect(user).toContain('React to the EVENT itself');
    expect(user).toContain('Do NOT open with "Judul"');
    expect(SYSTEM_PROMPT).toContain('"Gue lebih pengen [baca/lihat/tahu]"');
  });
});

describe('trend mandate length override', () => {
  it('lifts the short-post rule and demands substance for mandate posts only', () => {
    const sources = [{ id: 'news-1', text: '[Berita hari ini] x' }];
    const [, mandate] = buildMessages(sources, [], ['x'], {
      trendMandate: { term: 'wapres pemilihan', titleCount: 6 },
    });
    const [, normal] = buildMessages(sources, [], ['x']);

    expect(mandate).toContain('120-280 chars');
    expect(mandate).toContain('FAILED post');
    expect(mandate).not.toContain('if it runs past 160 chars, cut a beat');
    expect(normal).toContain('if it runs past 160 chars, cut a beat');
  });
});

describe('emoji and news-voice rules', () => {
  it('allows at most one emoji and bans it on tragedy posts', () => {
    expect(SYSTEM_PROMPT).toContain('at most ONE per post');
    expect(SYSTEM_PROMPT).toContain('ZERO emoji on posts about deaths');
  });

  it('keeps news posts in the casual voice and bans op-ed phrases', () => {
    const [, user] = buildMessages([{ id: 'news-1', text: '[Berita hari ini] x' }], [], ['x'], {
      trendMandate: { term: 'kasus makar', titleCount: 15 },
    });
    expect(user).toContain('Voice for news posts');
    expect(user).toContain('"Gue dukung"');
    expect(user).toContain('pascabentrokan');
  });
});

describe('readability rules', () => {
  it('asks for direct verbs, short sentences, and plain-language acronyms', () => {
    expect(SYSTEM_PROMPT).toContain('Direct verbs, not noun phrases');
    expect(SYSTEM_PROMPT).toContain('"melakukan pemeriksaan"');
    expect(SYSTEM_PROMPT).toContain('about 20 words max');
    expect(SYSTEM_PROMPT).toContain('Spell out jargon and acronyms');
    expect(SYSTEM_PROMPT).toContain('Never invent a definition');
    expect(SYSTEM_PROMPT).toContain('DPR, KPK, BPJS, UMR');
  });
});
