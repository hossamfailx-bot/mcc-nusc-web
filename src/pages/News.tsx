import { useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowUpRight, Megaphone, Newspaper, Search } from "lucide-react";
import { NewsCard } from "@/components/cards";
import { Chips, EmptyState, PageHero } from "@/components/ui";
import { news, socials } from "@/data/site";
import { reveal } from "@/lib/motion";
import { useClub } from "@/lib/store";
import { asset, formatDate } from "@/lib/utils";

const categories = ["All", "Club update", "Community", "Learning", "Announcement"] as const;

export default function News() {
  const { announcements } = useClub();
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [query, setQuery] = useState("");
  const [featured, ...others] = news;
  const filtering = category !== "All" || query.trim() !== "";
  const list = (filtering ? news : others).filter(
    (post) => (category === "All" || post.category === category) && `${post.title} ${post.excerpt}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const official = announcements.filter((item) => item.public && item.status === "Published");

  return (
    <>
      <PageHero eyebrow="NEWS & ANNOUNCEMENTS" title={"From our community,\nto yours."} body="New beginnings, shared milestones, and the stories behind what we do." />

      <section className="bg-page-alt py-16 md:py-20">
        <div className="page-wrap">
          <motion.div {...reveal()}>
            <Link to={`/news/${featured.slug}`} className="group grid items-center gap-8 lg:grid-cols-[1.1fr_.9fr] lg:gap-14">
              <div className="overflow-hidden rounded-[28px]">
                <img src={asset(featured.cover)} alt="" className="aspect-[16/10] w-full object-cover transition duration-[1.4s] ease-out group-hover:scale-105" />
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
            {list.length === 0 && <EmptyState icon={Newspaper} title="No stories found" text="Try a different category or search term." />}
          </div>
          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <motion.div {...reveal(0.1)} className="dash-card p-6">
              <p className="eyebrow">OFFICIAL ANNOUNCEMENTS</p>
              <div className="mt-4 divide-y divide-line">
                {official.length === 0 && <p className="py-3 text-sm text-muted">No public announcements right now.</p>}
                {official.map((item) => (
                  <div key={item.id} className="flex gap-3 py-4">
                    <Megaphone size={16} className="mt-0.5 shrink-0 text-brand-text" />
                    <div>
                      <p className="text-[10px] text-faint">{formatDate(item.at)}</p>
                      <p className="mt-1 text-sm font-semibold text-ink">{item.title}</p>
                      <p className="mt-1 text-xs leading-5 text-muted">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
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
          </aside>
        </div>
      </section>
    </>
  );
}
