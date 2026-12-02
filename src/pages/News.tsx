import { useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowUpRight, Newspaper, Search } from "lucide-react";
import { NewsCard } from "@/components/cards";
import { Chips, Cover, EmptyState, PageHero } from "@/components/ui";
import { useContent } from "@/lib/content";
import { reveal } from "@/lib/motion";
import { usePageTitle } from "@/lib/title";
import { formatDate } from "@/lib/utils";

const categories = ["All", "Club update", "Community", "Learning", "Announcement"] as const;

export default function News() {
  usePageTitle("News");
  const { news, settings } = useContent();
  const { socials } = settings;
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [query, setQuery] = useState("");
  const [featured, ...others] = news;
  const filtering = category !== "All" || query.trim() !== "";
  const list = (filtering ? news : others).filter(
    (post) => (category === "All" || post.category === category) && `${post.title} ${post.excerpt}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <PageHero eyebrow="NEWS & ANNOUNCEMENTS" title={"From our community,\nto yours."} body="New beginnings, shared milestones, and the stories behind what we do." />

      {featured && (
      <section className="bg-page-alt py-16 md:py-20">
        <div className="page-wrap">
          <motion.div {...reveal()}>
            <Link to={`/news/${featured.slug}`} className="group grid items-center gap-8 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
              <div className="overflow-hidden rounded-[28px]">
                <Cover src={featured.cover} className="aspect-[16/10] w-full object-cover transition duration-[1.4s] ease-out group-hover:scale-105" />
              </div>
              <div>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-[10px] font-bold tracking-[0.1em] text-brand-text">{featured.category.toUpperCase()}</span>
                <h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-ink transition-colors group-hover:text-brand-text md:text-5xl">{featured.title}</h2>
                <p className="mt-5 max-w-md leading-7 text-muted">{featured.excerpt}</p>
                <p className="mt-6 text-xs text-faint">
                  {featured.author} · {formatDate(featured.date)}
                </p>
                <span className="text-link mt-6">
                  Read the full story <ArrowUpRight size={14} />
                </span>
              </div>
            </Link>
          </motion.div>
        </div>
      </section>
      )}

      <section className="section-pad bg-page">
        <div className="page-wrap grid gap-12 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <Chips options={categories} value={category} onChange={setCategory} layoutId="news-category" size="sm" />
              <label className="relative">
                <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search stories" aria-label="Search stories" className="input w-full pl-9 sm:w-60" />
              </label>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {list.map((post, index) => (
                <NewsCard key={post.slug} post={post} index={index} />
              ))}
            </div>
            {list.length === 0 && (
              <EmptyState icon={Newspaper} title={news.length ? "No stories found" : "No stories yet"} text={news.length ? "Try a different category or search term." : "News and announcements will appear here once they are published."} />
            )}
          </div>
          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            {socials.length > 0 && (
            <motion.div {...reveal(0.15)} className="dash-card p-6">
              <p className="eyebrow">FOLLOW ALONG</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {socials.map((social) => (
                  <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs text-ink-soft transition hover:border-brand hover:text-brand-text">
                    {social.label} <ArrowUpRight size={12} />
                  </a>
                ))}
              </div>
            </motion.div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
