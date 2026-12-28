import type { NewToolSeed } from "./types";

type Seed = Omit<NewToolSeed, "githubUrl"> & { githubUrl?: string };
type OssSeed = Omit<Seed, "pricingModel" | "licenseType" | "kind" | "hosting"> &
  Partial<Pick<Seed, "pricingModel" | "licenseType" | "kind" | "hosting">>;

/** Fills `githubUrl` from `repo` so the two never drift apart. */
export function tool(seed: Seed): NewToolSeed {
  return { ...seed, githubUrl: seed.githubUrl ?? (seed.repo ? `https://github.com/${seed.repo}` : undefined) };
}

/** Defaults for open-source projects: free forever, OSI license, installed as a library. */
export function oss(seed: OssSeed): NewToolSeed {
  return tool({ pricingModel: "free_forever", licenseType: "open_source", kind: "library", hosting: "library", ...seed });
}

/** Attribution for listings first found on FreeStack (each was re-verified at the official source). */
export function freestack(category: string) {
  return { discoveredVia: "FreeStack", discoveryUrl: `https://freestack.ai.studio/category/${category}` };
}
