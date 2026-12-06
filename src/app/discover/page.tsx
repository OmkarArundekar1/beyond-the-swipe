import { AlertTriangle, BadgeCheck, Lock, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { CompatibilityBars, CompatibilityRing } from "@/components/Compatibility";
import { PageHeader } from "@/components/PageHeader";
import { StartCoOpButton } from "@/components/StartCoOpButton";
import { MATCHING_RULES, MONETIZATION_PRICING, SAFETY_RULES, TRUST_AND_DEPOSIT_RULES } from "@/config/businessRules";
import { hubLabel, hubLabelWithAreas } from "@/data/nonNegotiables";
import { eligibleBatchYears } from "@/lib/cohortEngine";
import { depositCtaText, depositFairnessLines, depositRulesText, priceLabel } from "@/lib/rulesCopy";
import { coOpsNeededToRecover } from "@/lib/trustEngine";
import { requireMember } from "@/server/auth";
import { getDiscoverFeed, type Dossier } from "@/server/discover";

export const metadata: Metadata = { title: "Discover" };

type SearchParams = Promise<{ hub?: string; batch?: string; conflicts?: string; welcome?: string; reset?: string }>;

/** One editorial dossier card with enhanced visual hierarchy. */
function DossierCard({ dossier, disabledReason }: { dossier: Dossier; disabledReason: string | null }) {
  return (
    <article className="card-flat group flex flex-col p-6 transition-all hover:shadow-lg">
      <header className="flex items-start gap-5">
        <Avatar avatar={dossier.avatar} size={72} label={dossier.firstName} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-3">
            <h2 className="text-3xl font-semibold">
              {dossier.firstName}
            </h2>
            {dossier.age && <span className="font-sans text-lg font-normal text-ink-soft">{dossier.age}</span>}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {dossier.badgeText && (
              <span className="pill-verified whitespace-normal">
                <BadgeCheck size={12} className="shrink-0" aria-hidden /> {dossier.badgeText}
              </span>
            )}
            <span className="pill-neutral whitespace-normal">
              <ShieldCheck size={12} className="shrink-0" aria-hidden /> {dossier.reliabilityText}
            </span>
            {dossier.phPercentile && <span className="pill-brand">pH {dossier.phPercentile} percentile</span>}
            {dossier.scripted && <span className="pill-credit">Demo profile</span>}
          </div>
        </div>
        <CompatibilityRing total={dossier.compatibility.total} size={80} />
      </header>

      <blockquote className="mt-6 border-l-4 border-rose/40 bg-rose-soft/30 pl-4 pr-3 py-3 font-serif text-base leading-relaxed text-ink italic">
        &ldquo;{dossier.thesis}&rdquo;
      </blockquote>

      {dossier.conflicts.map((conflict) => (
        <div key={conflict.key} className="mt-4 flex items-start gap-3 rounded-xl border border-danger/25 bg-danger-soft p-4 text-sm text-danger-ink">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
          <p className="font-medium">{conflict.message}</p>
        </div>
      ))}

      <div className="hairline mt-6 pt-6">
        <p className="eyebrow mb-4">Compatibility Breakdown</p>
        <CompatibilityBars result={dossier.compatibility} />
      </div>

      <div className="mt-6">
        <StartCoOpButton
          targetId={dossier.id}
          targetName={dossier.firstName}
          ctaText={depositCtaText()}
          rulesText={depositRulesText()}
          fairnessLines={depositFairnessLines()}
          disabledReason={disabledReason}
          scripted={dossier.scripted}
        />
        <p className="mt-3 flex items-center gap-2 text-xs text-ink-soft">
          <Lock size={12} aria-hidden />
          Full profile unlocks for both of you once the Co-Op is complete.
        </p>
      </div>
    </article>
  );
}

export default async function DiscoverPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireMember();
  const params = await searchParams;
  const batchYear = Number(params.batch);
  const feed = await getDiscoverFeed(user, {
    hub: params.hub,
    batchYear: eligibleBatchYears().includes(batchYear) ? batchYear : undefined,
    showConflicts: params.conflicts === "show",
  });
  const disabledReason = feed.viewerCanStart.ok ? null : (feed.viewerCanStart.reason ?? "You cannot start a Co-Op right now.");

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <PageHeader
        eyebrow="Discover"
        title="Today's curated matches"
        description={`Up to ${MATCHING_RULES.dailyDossierLimit} carefully selected people per day, ranked by genuine compatibility on the values that matter for long-term partnership.`}
      />

      {params.welcome && (
        <div className="reveal mb-6 flex items-start gap-3 rounded-xl border border-verified/20 bg-verified-soft p-5 text-sm text-verified-ink shadow-sm">
          <BadgeCheck size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p>
            <strong className="font-semibold">Welcome to the cohort!</strong> You have {TRUST_AND_DEPOSIT_RULES.initialCredits} Trust Credits and a Reliability Score of {TRUST_AND_DEPOSIT_RULES.maxReliability}%.
          </p>
        </div>
      )}

      {params.reset && (
        <div className="reveal mb-6 flex items-start gap-3 rounded-xl border border-verified/20 bg-verified-soft p-5 text-sm text-verified-ink shadow-sm">
          <BadgeCheck size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p>Demo data has been reset to its starting state.</p>
        </div>
      )}

      {feed.viewerVisibility === "low_reliability" && (
        <section className="mb-6 rounded-xl border border-danger/25 bg-danger-soft p-6 text-sm text-danger-ink shadow-sm" aria-label="Restricted account">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="mt-0.5 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold text-base">Your Reliability Score is {feed.viewerReliability}%, below the {SAFETY_RULES.minReliabilityScoreForActivePool}% threshold.</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
                <li>You are hidden from other people&apos;s feeds and cannot start new Co-Ops.</li>
                <li>
                  To recover: complete a Co-Op you have already been invited to (+{TRUST_AND_DEPOSIT_RULES.reliabilityRecoveryPerCompletedCoOp} each, you need {coOpsNeededToRecover(feed.viewerReliability)}) and close conversations with an Honest Closure (+
                  {TRUST_AND_DEPOSIT_RULES.respectfulClosureReliabilityBonus} each).
                </li>
              </ul>
              <Link href="/matches" className="btn-secondary mt-4">Go to my invitations</Link>
            </div>
          </div>
        </section>
      )}
      {feed.viewerVisibility === "waitlisted" && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-credit/30 bg-credit-soft p-5 text-sm text-credit-ink shadow-sm">
          <ShieldCheck size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p>
            You are on the waitlist for {hubLabel(user.hub ?? "")}. We admit people in a gender-balanced order. <Link href="/cohort" className="font-semibold underline underline-offset-2 hover:text-credit">See your position and how referrals skip the line.</Link>
          </p>
        </div>
      )}
      {feed.viewerVisibility === "suspended" && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-danger/25 bg-danger-soft p-5 text-sm text-danger-ink shadow-sm">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p>Your account is suspended following a report review. Contact the Grievance Officer from the Safety Center.</p>
        </div>
      )}
      {feed.viewerVisibility === "no_consent" && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-credit/30 bg-credit-soft p-5 text-sm text-credit-ink shadow-sm">
          <ShieldCheck size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p>
            You have withdrawn consent to matching, so you are hidden from everyone. <Link href="/safety" className="font-semibold underline underline-offset-2 hover:text-credit">Manage consent</Link>
          </p>
        </div>
      )}

      {/* Filters: a plain GET form, so the feed is shareable and works without JavaScript. */}
      <form method="get" className="card-flat mb-8 p-6">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-ink">Filter dossiers</h3>
          <p className="mt-1 text-xs text-ink-soft">Refine your matches by location and batch year</p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex-1 sm:min-w-[200px]">
            <label htmlFor="hub" className="label">Metro hub</label>
            <select id="hub" name="hub" defaultValue={feed.filters.hub} className="input">
              {feed.hubOptions.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.label}{hub.id === user.hub ? " (your hub)" : hub.unlocked ? " (pass active)" : " (needs pass)"}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 sm:min-w-[160px]">
            <label htmlFor="batch" className="label">Batch year</label>
            <select id="batch" name="batch" defaultValue={feed.filters.batchYear ?? ""} className="input">
              <option value="">All batches</option>
              {eligibleBatchYears().map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </div>
          <div className="flex-1 sm:min-w-[240px]">
            <label htmlFor="conflicts" className="label">Dealbreaker conflicts</label>
            <select id="conflicts" name="conflicts" defaultValue={feed.filters.showConflicts ? "show" : "hide"} className="input">
              <option value="hide">Hide profiles with conflicts</option>
              <option value="show">Show all with warnings</option>
            </select>
          </div>
          <button type="submit" className="btn-secondary sm:w-auto">Apply filters</button>
        </div>
      </form>

      {feed.hubLocked ? (
        <section className="card-flat mx-auto max-w-xl p-10 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-deep">
            <Lock size={24} aria-hidden />
          </span>
          <h2 className="mt-5 text-2xl font-semibold">{hubLabelWithAreas(feed.filters.hub)} is another hub</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">
            Relocating? The Relocation Cohort Pass opens one other hub&apos;s verified pool for {MONETIZATION_PRICING.cohortPassDays} days ({priceLabel(MONETIZATION_PRICING.relocationCohortPassInr)}). Your own hub is always free.
          </p>
          <Link href={`/store?hub=${feed.filters.hub}`} className="btn-primary mt-6">
            Get a Relocation Pass
          </Link>
        </section>
      ) : feed.dossiers.length === 0 ? (
        <section className="card-flat mx-auto max-w-xl p-10 text-center">
          <h2 className="text-2xl font-semibold">No new matches right now</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">
            You have seen everyone who fits these filters in {hubLabel(feed.filters.hub)}.
            {feed.hiddenConflictCount > 0 && ` ${feed.hiddenConflictCount} ${feed.hiddenConflictCount === 1 ? "person is" : "people are"} hidden because of a dealbreaker conflict.`}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {feed.hiddenConflictCount > 0 && (
              <Link href={`/discover?hub=${feed.filters.hub}&conflicts=show`} className="btn-secondary">
                Show profiles with warnings
              </Link>
            )}
            <Link href="/cohort" className="btn-secondary">Invite a batchmate</Link>
          </div>
        </section>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            {feed.dossiers.map((dossier) => <DossierCard key={dossier.id} dossier={dossier} disabledReason={disabledReason} />)}
          </div>
          <p className="mt-8 text-center text-sm leading-relaxed text-ink-soft">
            Showing {feed.dossiers.length} of today&apos;s {MATCHING_RULES.dailyDossierLimit}.
            {feed.beyondLimitCount > 0 && ` ${feed.beyondLimitCount} more will appear as you close or start Co-Ops.`}
            {feed.hiddenConflictCount > 0 && (
              <>
                {" "}{feed.hiddenConflictCount} hidden due to dealbreaker conflicts.{" "}
                <Link href={`/discover?hub=${feed.filters.hub}&conflicts=show`} className="font-semibold text-brand underline underline-offset-2 hover:text-brand-deep">
                  Show with warnings
                </Link>
              </>
            )}
          </p>
        </>
      )}
    </main>
  );
}
