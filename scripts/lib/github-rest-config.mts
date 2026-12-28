/**
 * Category searches for the GitHub REST sync.
 *
 * GitHub's search index is noisy (AI-skill repositories, link lists and
 * freshly created high-star projects routinely outrank real libraries), so the
 * sync uses a reviewed pick per category by default. `--auto-new` can widen it
 * with the quality gate below, but nothing is added just because it ranked
 * highly: every new repository must come from a category search, be active,
 * licensed, non-fork and non-archived, and pass the review list or the gate.
 *
 * The preferred names are deliberately separate from `src/data/catalog/*.ts`: they
 * are new repositories, not edits to the existing catalog.
 */
export type CategorySyncConfig = {
  query: string;
  /** Reviewed repositories to add when the search (or a direct lookup) finds them. */
  preferred: string[];
};

export const CATEGORY_SYNC: Record<string, CategorySyncConfig> = {
  frontend: {
    query: "topic:frontend stars:>5000 fork:false archived:false",
    preferred: ["expo/expo"],
  },
  backend: {
    query: "topic:backend stars:>3000 fork:false archived:false",
    preferred: ["encoredev/encore"],
  },
  "ui-ux-design": {
    query: "topic:design-system stars:>1000 fork:false archived:false",
    preferred: ["onlook-dev/onlook"],
  },
  "testing-qa": {
    query: "topic:testing stars:>2000 fork:false archived:false",
    preferred: ["testcontainers/testcontainers-go"],
  },
  security: {
    query: "topic:security stars:>3000 fork:false archived:false",
    preferred: ["mitmproxy/mitmproxy"],
  },
  deployment: {
    query: "topic:deployment stars:>2000 fork:false archived:false",
    preferred: ["devtron-labs/devtron"],
  },
  database: {
    query: "topic:database stars:>3000 fork:false archived:false",
    preferred: ["etcd-io/etcd"],
  },
  authentication: {
    query: "topic:authentication stars:>1000 fork:false archived:false",
    preferred: ["ory/fosite"],
  },
  "api-integration": {
    query: "topic:api stars:>5000 fork:false archived:false",
    preferred: ["PostgREST/postgrest"],
  },
  "ai-agents": {
    query: "topic:ai-agents stars:>1000 fork:false archived:false",
    preferred: ["browser-use/browser-use"],
  },
  "ai-chatbots": {
    query: "topic:chatbot stars:>1000 fork:false archived:false",
    preferred: ["AstrBotDevs/AstrBot"],
  },
  monitoring: {
    query: "topic:monitoring stars:>1000 fork:false archived:false",
    preferred: ["dgtlmoon/changedetection.io"],
  },
  maintenance: {
    query: "topic:release-automation stars:>1000 fork:false archived:false",
    preferred: ["semantic-release/semantic-release"],
  },
  "ai-models": {
    query: "topic:llm stars:>5000 fork:false archived:false",
    preferred: ["hiyouga/LlamaFactory"],
  },
  "mcp-servers": {
    query: "topic:mcp-server stars:>500 fork:false archived:false",
    preferred: ["czlonkowski/n8n-mcp"],
  },
  "ai-cli": {
    query: "topic:cli topic:ai stars:>1000 fork:false archived:false",
    preferred: ["Kilo-Org/kilocode"],
  },
  "developer-tools": {
    query: "topic:developer-tools stars:>3000 fork:false archived:false",
    preferred: ["lapce/lapce"],
  },
  learning: {
    query: "topic:learning stars:>5000 fork:false archived:false",
    preferred: ["microsoft/Web-Dev-For-Beginners"],
  },
};

/** Conservative gate for the opt-in `--auto-new` mode. */
export const AUTO_QUALITY = {
  minStars: 1_000,
  minForks: 50,
  minDescriptionLength: 20,
  maxDaysSincePush: 365,
  minAgeDays: 30,
  minTopics: 1,
  /** Repositories whose whole purpose is a list/tutorial are handled by the learning category only. */
  listLike: /(awesome|cheat.?sheet|roadmap|interview|tutorial|course|book|examples?|curated|collection|link list)/i,
  /** Non-AI categories should not be flooded by the current AI-skill search spam. */
  aiTerms: /\b(ai|agent|agents|llm|gpt|claude|gemini|prompt|skill|skills)\b/i,
};

export const AI_CATEGORIES = new Set(["ai-agents", "ai-chatbots", "ai-models", "mcp-servers", "ai-cli"]);

export const CATEGORY_NAMES = Object.keys(CATEGORY_SYNC);
