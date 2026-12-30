import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE } from "@/data/site";
import { entryUrl, sortByDateDesc } from "@/lib/content";
import { withBase } from "@/lib/paths";

export async function GET(context: { site: URL }) {
  const articles = [...await getCollection("trends"), ...await getCollection("weekly")];
  const entries = sortByDateDesc(articles).slice(0, 25);

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site,
    items: entries.map((entry) => ({
      title: entry.data.title,
      description: entry.data.summary,
      pubDate: entry.data.date,
      link: withBase(entryUrl("trends", entry.id, entry.data.lang))
    }))
  });
}
