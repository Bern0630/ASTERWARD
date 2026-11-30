import { getCollection } from "astro:content";
import type { Lang } from "@/data/site";
import { baseSlugFromId, byLang, findTranslation, localizedPath } from "@/lib/content";

export async function learningPaths(lang: Lang) {
  const entries = await getCollection("learning");
  const otherLanguage = lang === "zh" ? "en" : "zh";

  return [
    {
      params: { slug: undefined },
      props: { entry: undefined, alternateUrl: localizedPath("/learning/", otherLanguage) }
    },
    ...byLang(entries, lang).map((entry) => ({
      params: { slug: baseSlugFromId(entry.id) },
      props: { entry, alternateUrl: findTranslation(entries, entry, otherLanguage, "learning") }
    }))
  ];
}
