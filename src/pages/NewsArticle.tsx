import { Link, useParams } from "react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Share2 } from "lucide-react";
import { NewsCard } from "@/components/cards";
import { useToast } from "@/components/toast";
import { Avatar, Badge, Cover, RevealTitle } from "@/components/ui";
import { useContent } from "@/lib/content";
import { EASE, reveal } from "@/lib/motion";
import { usePageTitle } from "@/lib/title";
import { formatDate } from "@/lib/utils";
import NotFound from "./NotFound";

export default function NewsArticle() {
  const { slug } = useParams();
  const toast = useToast();
  const { news } = useContent();
  const post = news.find((item) => item.slug === slug);
  usePageTitle(post?.title);
  if (!post) return <NotFound />;
  const related = news.filter((item) => item.slug !== post.slug).slice(0, 3);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied", description: "Thanks for sharing our story." });
    } catch {
      toast({ title: "Couldn’t copy the link", tone: "error" });
    }
  };

  return (
    <>
      <article>
        <header className="relative overflow-hidden border-b border-line bg-hero">
          <div className="orb -right-40 -top-40 size-[420px]" style={{ background: "var(--glow-1)" }} />
          <div className="page-wrap relative max-w-4xl py-14 md:py-20">
            <Link to="/news" className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:gap-3 hover:text-ink">
              <ArrowLeft size={14} /> All news
            </Link>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-xs">
              <Badge>{post.category}</Badge>
              <span className="text-muted">
                {formatDate(post.date, { day: "numeric", month: "long", year: "numeric" })} · {post.readTime} min read
              </span>
            </div>
            <RevealTitle text={post.title} className="mt-6 text-[clamp(2.3rem,5vw,4rem)] font-bold leading-[1.05] tracking-[-0.05em] text-ink" />
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8, ease: EASE }} className="mt-5 text-lg leading-8 text-muted">
              {post.excerpt}
            </motion.p>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar name={post.author} size={40} />
                <div>
                  <p className="text-sm font-semibold text-ink">{post.author}</p>
                  <p className="text-xs text-muted">MCC NUSC</p>
                </div>
              </div>
              <button onClick={share} className="button-secondary">
                <Share2 size={14} /> Share
              </button>
            </div>
          </div>
        </header>
        <div className="page-wrap max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.25, ease: EASE }} className="mt-10 overflow-hidden rounded-[28px]">
            <Cover src={post.cover} className="aspect-[16/8] w-full object-cover" />
          </motion.div>
        </div>
        <div className="page-wrap max-w-3xl py-14 md:py-20">
          <div className="space-y-6 text-lg leading-8 text-ink-soft">
            {post.body.map((paragraph, index) => (
              <motion.p
                key={index}
                {...reveal(0)}
                className={index === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.9] first-letter:text-brand-text" : ""}
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        </div>
      </article>
      {related.length > 0 && (
      <section className="section-pad border-t border-line bg-page-alt">
        <div className="page-wrap">
          <h2 className="text-2xl font-bold tracking-[-0.03em] text-ink">Keep reading</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {related.map((item, index) => (
              <NewsCard key={item.slug} post={item} index={index} />
            ))}
          </div>
        </div>
      </section>
      )}
    </>
  );
}
