export type Pricing = "free" | "freemium" | "paid";

export type ToolSeed = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  officialUrl: string;
  docsUrl?: string;
  githubUrl?: string;
  categories: string[];
  pricing: Pricing;
  openSource: boolean;
  beginnerFriendly: boolean;
  aiPowered: boolean;
  bestFor: string;
  features: string[];
  useCases: string[];
  pros: string[];
  cons: string[];
  alternatives: string[];
  tags: string[];
  featured?: boolean;
};
