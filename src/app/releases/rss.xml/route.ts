import { getRepositories } from "@/lib/catalog";
import { SITE } from "@/lib/utils";

// RSS 2.0 feed of the latest releases. Built from the cached catalog, so it is
// served statically and refreshed when the snapshots change.

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const repos = await getRepositories();
  const items = repos
    .filter((r) => r.repo?.latestRelease)
    .map((r) => ({ row: r, release: r.repo!.latestRelease! }))
    .sort((a, b) => b.release.publishedAt - a.release.publishedAt)
    .slice(0, 50);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escape(SITE.name)} — Open Source Releases</title>
    <link>${escape(`${SITE.url}/open-source`)}</link>
    <description>Latest GitHub releases across the open-source tools in the catalog.</description>
    <language>en</language>
${items
  .map(
    ({ row, release }) => `    <item>
      <title>${escape(`${row.name} ${release.tag}`)}</title>
      <link>${escape(release.url)}</link>
      <guid isPermaLink="true">${escape(release.url)}</guid>
      <pubDate>${new Date(release.publishedAt).toUTCString()}</pubDate>
      <description>${escape(`${release.name ?? release.tag} — ${row.repo!.fullName}. More about ${row.name}: ${SITE.url}/tools/${row.slug}`)}</description>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
