import { ArrowRight, BadgeCheck, Heart, MessageCircle, Scale, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { APP_NAME, APP_TAGLINE } from "@/config/brand";
import { COHORT_BALANCING_RULES, DEMO_SETTINGS, MATCHING_RULES, TRUST_AND_DEPOSIT_RULES } from "@/config/businessRules";
import { COOP_SCENARIOS } from "@/data/coopScenarios";
import { getCurrentUser } from "@/server/auth";

export default async function LandingPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "admin" ? "/admin" : user.profileCompletedAt ? "/discover" : "/signup");

  const t = TRUST_AND_DEPOSIT_RULES;

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft/40 to-paper">
        <div className="mx-auto max-w-6xl px-4 pt-20 pb-24 sm:pt-28 sm:pb-32">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-verified/20 bg-verified-soft px-4 py-2 text-sm font-semibold text-verified-ink">
              <ShieldCheck size={16} aria-hidden />
              For eLitmus-verified {COHORT_BALANCING_RULES.minBatchYear}–{COHORT_BALANCING_RULES.maxBatchYear} graduates
            </div>

            <h1 className="hero-title mx-auto mt-8 max-w-4xl">
              Meet with <span className="text-rose">intention</span>
            </h1>

            <p className="hero-subtitle mx-auto mt-6 max-w-2xl">
              A thoughtful matchmaking experience where compatibility matters more than swipes, conversations are protected, and mutual effort is the currency.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/signup" className="btn-primary group w-full sm:w-auto">
                Create your profile
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link href="/login" className="btn-secondary w-full sm:w-auto">
                {DEMO_SETTINGS.demoMode ? "Log in or try demo" : "Log in"}
              </Link>
            </div>

            {DEMO_SETTINGS.demoMode && (
              <p className="mt-6 text-sm text-ink-soft">
                Evaluating this project?{" "}
                <Link href="/evaluator" className="font-semibold text-brand underline underline-offset-2 hover:text-brand-deep">
                  Start with the Evaluator Guide
                </Link>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
        <div className="text-center">
          <p className="eyebrow">Our Philosophy</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
            Quality over quantity
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
            Most dating apps optimize for endless scrolling. We optimize for meaningful connections.
            Here's how we're different.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <article className="card-flat group p-8 text-center transition-all hover:shadow-md">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand-deep transition-colors group-hover:bg-brand-deep group-hover:text-white">
              <Users size={28} aria-hidden />
            </div>
            <h3 className="mt-6 text-xl font-semibold">Curated, not infinite</h3>
            <p className="mt-3 leading-relaxed text-ink-soft">
              At most {MATCHING_RULES.dailyDossierLimit} carefully matched people per day. No endless swiping, no choice paralysis—just your best potential connections.
            </p>
          </article>

          <article className="card-flat group p-8 text-center transition-all hover:shadow-md">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-soft text-rose-deep transition-colors group-hover:bg-rose-deep group-hover:text-white">
              <Scale size={28} aria-hidden />
            </div>
            <h3 className="mt-6 text-xl font-semibold">Compatibility first</h3>
            <p className="mt-3 leading-relaxed text-ink-soft">
              Transparent scoring across financial philosophy, relocation readiness, family plans, lifestyle, and shared background.
            </p>
          </article>

          <article className="card-flat group p-8 text-center transition-all hover:shadow-md">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-verified-soft text-verified-ink transition-colors group-hover:bg-verified-ink group-hover:text-white">
              <Heart size={28} aria-hidden />
            </div>
            <h3 className="mt-6 text-xl font-semibold">Mutual effort required</h3>
            <p className="mt-3 leading-relaxed text-ink-soft">
              A refundable {t.stakeRequiredToConnect}-credit deposit ensures both people show up. Ghosting has consequences; respect is rewarded.
            </p>
          </article>
        </div>
      </section>

      {/* Co-Op Explanation */}
      <section className="bg-gradient-to-b from-paper to-brand-soft/20 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <p className="eyebrow">How It Works</p>
              <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
                Co-Op: Conversations that reveal character
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-ink-soft">
                Instead of small talk based on photos, every connection starts with {COOP_SCENARIOS.length} practical life scenarios.
                You both answer independently, then see each other's choices side by side.
              </p>
              <div className="mt-8 space-y-4">
                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-deep text-sm font-semibold text-white">1</div>
                  <div>
                    <h4 className="font-semibold text-ink">Answer real scenarios</h4>
                    <p className="mt-1 text-sm text-ink-soft">
                      Practical questions about money, housing, parenting, work-life balance, and more.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-deep text-sm font-semibold text-white">2</div>
                  <div>
                    <h4 className="font-semibold text-ink">See their reasoning</h4>
                    <p className="mt-1 text-sm text-ink-soft">
                      Both answers are revealed together with the reasons behind each choice.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-deep text-sm font-semibold text-white">3</div>
                  <div>
                    <h4 className="font-semibold text-ink">Start a real conversation</h4>
                    <p className="mt-1 text-sm text-ink-soft">
                      Chat unlocks after Co-Op is complete, with PII protection and fair closure options.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-8 lg:p-10">
              <div className="rounded-xl bg-brand-soft/50 p-6">
                <div className="flex items-start gap-3">
                  <MessageCircle size={20} className="mt-1 shrink-0 text-brand-deep" aria-hidden />
                  <div>
                    <p className="font-serif text-lg italic leading-relaxed text-ink">
                      "Instead of endless 'Hey, how's your weekend?' messages, we talked about career priorities and family plans from day one.
                      The Co-Op questions made it easy to be real."
                    </p>
                    <p className="mt-4 text-sm font-semibold text-ink-soft">— Ananya, Demo Persona</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <BadgeCheck size={16} className="shrink-0 text-verified-ink" aria-hidden />
                  <span className="text-ink-soft">PII masking until trust is established</span>
                </div>
                <div className="flex items-center gap-2">
                  <BadgeCheck size={16} className="shrink-0 text-verified-ink" aria-hidden />
                  <span className="text-ink-soft">Minimum {t.minMessagesForFreeClosure} messages each before free closure</span>
                </div>
                <div className="flex items-center gap-2">
                  <BadgeCheck size={16} className="shrink-0 text-verified-ink" aria-hidden />
                  <span className="text-ink-soft">{t.chatWindowHours}-hour reply window to prevent ghosting</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust System */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
        <div className="text-center">
          <p className="eyebrow">Trust & Accountability</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
            Mutual effort, not pay-to-spam
          </h2>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          <div className="card p-8">
            <h3 className="text-2xl font-semibold">What we enforce</h3>
            <ul className="mt-6 space-y-4">
              <li className="flex gap-3">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-deep" aria-hidden />
                <span className="text-ink-soft">
                  Every connection requires a {t.stakeRequiredToConnect} Trust Credit deposit—refundable if you show up and close respectfully
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-deep" aria-hidden />
                <span className="text-ink-soft">
                  Everyone is limited to {t.maxConcurrentCoOps} concurrent conversations—this cannot be increased by paying
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-deep" aria-hidden />
                <span className="text-ink-soft">
                  Your Reliability Score is public: ghosting costs {t.ghostingPenaltyReliability} points, respectful closure earns +{t.respectfulClosureReliabilityBonus}
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-deep" aria-hidden />
                <span className="text-ink-soft">
                  Forfeited deposits go to the person who was ghosted—never to the platform as revenue
                </span>
              </li>
            </ul>
          </div>

          <div className="card p-8">
            <h3 className="text-2xl font-semibold">What we refuse to sell</h3>
            <ul className="mt-6 space-y-4">
              <li className="flex gap-3">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" aria-hidden />
                <span className="text-ink-soft">
                  <strong className="text-ink">No unlimited access.</strong> The {MATCHING_RULES.dailyDossierLimit}-per-day limit applies to everyone.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" aria-hidden />
                <span className="text-ink-soft">
                  <strong className="text-ink">No concurrency upgrades.</strong> {t.maxConcurrentCoOps} open chats is the hard limit for all users.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" aria-hidden />
                <span className="text-ink-soft">
                  <strong className="text-ink">No visibility boosts.</strong> Matching order is compatibility, never payment.
                </span>
              </li>
            </ul>
            <p className="mt-6 text-sm leading-relaxed text-ink-soft">
              Revenue comes from relocation cohort passes and small curated mixers—things that help people meet, not things that keep them scrolling.
            </p>
          </div>
        </div>
      </section>

      {/* Cohort Eligibility */}
      <section className="bg-gradient-to-b from-paper to-verified-soft/10 py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <p className="eyebrow">Who Can Join</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
            A verified, balanced cohort
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
            {APP_NAME} is currently open to eLitmus-verified graduates from batches {COHORT_BALANCING_RULES.minBatchYear}–{COHORT_BALANCING_RULES.maxBatchYear}.
            Every metro hub maintains gender balance, and profiles are real—no bots, no fake accounts.
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-line bg-surface p-6">
              <div className="text-3xl font-semibold text-brand-deep">100%</div>
              <div className="mt-2 text-sm font-semibold text-ink-soft">Verified profiles</div>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <div className="text-3xl font-semibold text-brand-deep">≤60%</div>
              <div className="mt-2 text-sm font-semibold text-ink-soft">Gender skew per hub</div>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <div className="text-3xl font-semibold text-brand-deep">{COHORT_BALANCING_RULES.maxBatchYear - COHORT_BALANCING_RULES.minBatchYear + 1}</div>
              <div className="mt-2 text-sm font-semibold text-ink-soft">Eligible batch years</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:py-28">
        <h2 className="text-4xl font-semibold leading-tight sm:text-5xl">
          Ready to meet with intention?
        </h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
          Create your profile in minutes. Answer your non-negotiables. Start seeing people who match what actually matters.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/signup" className="btn-primary group w-full sm:w-auto">
            Get started
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <Link href="/safety" className="btn-ghost w-full sm:w-auto">
            Learn about safety & privacy
          </Link>
        </div>
      </section>
    </main>
  );
}
