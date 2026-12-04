import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { EDITORIAL_IMAGES, EditorialImage } from '../components/common/EditorialImage';
import { Loader } from '../components/common/Loader';
import { useAuth } from '../hooks/useAuth';

const WORKFLOW_STEPS = [
  {
    index: '01',
    tag: 'My Skills',
    title: 'Share your skills',
    body: "Add a few topics you're comfortable teaching and the ones you want to learn next.",
  },
  {
    index: '02',
    tag: 'Explore',
    title: 'Pick a match',
    body: 'Browse Explore, spot mutual skill matches, and send a friendly swap request.',
  },
  {
    index: '03',
    tag: 'Sessions',
    title: 'Chat & meet up',
    body: 'When they accept, message them directly in real time and lock in a call link.',
  },
  {
    index: '04',
    tag: 'DoubtSolve',
    title: 'Ask & help out',
    body: "Drop coding doubts in DoubtSolve or answer someone else's question to pay it forward.",
  },
];

export default function Landing() {
  const { user, loading } = useAuth();
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  if (loading) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-16">
        <Loader label="Loading..." />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="bg-canvas text-ink">
      <section className="border-b-[1.5px] border-line-strong">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-5 pt-12 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs font-medium text-accent-text">
                Peer-to-Peer Skill Exchange
              </p>

              <h1 className="text-5xl sm:text-6xl lg:text-[64px] leading-[1.04] tracking-tight text-ink text-balance">
                Learn together.{' '}
                <span className="italic text-accent">
                  Trade what you know for what you want next.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-muted leading-relaxed max-w-xl">
                Good at CSS or Python, but stuck on React? Find someone who wants to learn what you
                already know — swap skills, chat live, and solve coding doubts together.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium border border-line bg-surface text-ink rounded-lg hover:bg-subtle transition-colors whitespace-nowrap"
                >
                  <span>How It Works</span>
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="lg:col-span-6"
            >
              <div className="rounded-xl overflow-hidden border border-line bg-surface shadow-sm">
                <EditorialImage
                  src={EDITORIAL_IMAGES.heroStudio}
                  alt="Warm study desk with laptop and notebook"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-b-[1.5px] border-line-strong bg-panel/60 py-16 lg:py-24">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-5 space-y-16 lg:space-y-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-xl overflow-hidden border border-line bg-surface shadow-sm">
                <EditorialImage
                  src={EDITORIAL_IMAGES.pairCollab}
                  alt="Peers collaborating over code"
                  loading="lazy"
                  className="w-full aspect-[16/10] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4 lg:pl-4">
              <h2 className="text-4xl sm:text-5xl tracking-tight text-ink">
                Smart Skill Matching &amp;{' '}
                <span className="italic text-accent">Live Sessions</span>
              </h2>
              <p className="text-sm sm:text-base text-muted leading-relaxed max-w-lg">
                Explore ranks mutual 2-way matches first so both learners benefit. Accept a swap
                request to unlock a shared session room with meeting links, scheduling, and
                real-time chat.
              </p>
              <div className="pt-1">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-text hover:underline underline-offset-4"
                >
                  <span>Start for Free</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-4 lg:pr-4 order-2 lg:order-1">
              <h2 className="text-4xl sm:text-5xl tracking-tight text-ink">
                Community <span className="italic text-accent">DoubtSolve Q&amp;A</span>
              </h2>
              <p className="text-sm sm:text-base text-muted leading-relaxed max-w-lg">
                Stuck on a React bug, CSS layout, or JavaScript error? Post your question with full
                context, get practical peer explanations, and mark threads solved.
              </p>
              <div className="pt-1">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-text hover:underline underline-offset-4"
                >
                  <span>Start solving doubts</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="rounded-xl overflow-hidden border border-line bg-surface shadow-sm">
                <EditorialImage
                  src={EDITORIAL_IMAGES.notebookDesk}
                  alt="Study notebook and laptop on a table"
                  loading="lazy"
                  className="w-full aspect-[16/10] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-16 lg:py-24">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-5 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-line pb-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-accent-text uppercase tracking-wider">
                How It Works
              </p>
              <h2 className="text-4xl sm:text-5xl tracking-tight text-ink">
                Four simple steps from sign-up to your{' '}
                <span className="italic text-accent">first study swap.</span>
              </h2>
            </div>
            <p className="text-xs text-muted whitespace-nowrap">
              01 → 04 · Peer-to-peer workflow
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.index}
                className="bg-surface border border-line border-t-2 border-t-line-strong hover:border-t-accent rounded-xl p-6 flex flex-col justify-between gap-6 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 text-xs font-medium bg-accent-soft text-accent-text border border-accent-border rounded-full">
                      {step.tag}
                    </span>
                    <span className="font-display text-3xl leading-none tabular-nums text-accent">
                      {step.index}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-[26px] leading-tight text-ink">
                    {step.title}
                  </h3>

                  <p className="text-sm text-muted leading-relaxed">
                    {step.body}
                  </p>
                </div>

                <div className="pt-3 border-t border-line-soft flex items-center justify-between text-xs text-muted">
                  <span>Step {step.index}</span>
                  <span className="text-accent-text">SkillBridge</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t-[1.5px] border-line-strong py-16 bg-panel/40">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-3xl tracking-tight text-ink">
              Curious who&apos;s inside right now?
            </h2>
            <p className="text-sm text-muted">
              Takes under a minute to set up your profile — jump in and meet your next study
              partner.
            </p>
          </div>
          <Link
            to="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-medium bg-accent text-on-accent rounded-lg hover:bg-accent-hover transition-colors whitespace-nowrap self-start md:self-auto"
          >
            <span>Get Started Free</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
