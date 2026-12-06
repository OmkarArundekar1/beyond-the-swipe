import { ArrowLeft, BadgeCheck, CheckCircle2, Clock, MessageCircleQuestion, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { declineInvitationAction } from "@/app/actions/matches";
import { Avatar } from "@/components/Avatar";
import { CompatibilityBars, CompatibilityRing } from "@/components/Compatibility";
import { Chat, ClosureButton, CoOpForm, ReportButton } from "@/components/MatchClient";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TRUST_AND_DEPOSIT_RULES } from "@/config/businessRules";
import { COOP_SCENARIOS } from "@/data/coopScenarios";
import { CREDIT_REASON_LABELS, RELIABILITY_REASON_LABELS, depositRulesText, joinCtaText } from "@/lib/rulesCopy";
import { uuidSchema } from "@/lib/validation";
import { requireMember } from "@/server/auth";
import { getChatState, getMatchDetail, type MatchDetail } from "@/server/matchViews";

export const metadata: Metadata = { title: "Co-Op" };

/** Plain-language lines describing exactly what closing now returns. Built from the server's closure outcome. */
function closureLines(detail: MatchDetail): string[] {
  const c = detail.closure;
  if (c.respectful) {
    return [`Your ${c.refund}-credit deposit comes back.`, `Plus a ${c.bonus}-credit bonus.`, `Plus up to ${c.reliabilityBonus} reliability points (the score is capped at ${TRUST_AND_DEPOSIT_RULES.maxReliability}%).`, `Total back: ${c.netCredits} credits.`];
  }
  return [`Your ${c.refund}-credit deposit comes back, minus a ${c.fee}-credit early-exit fee.`, "No bonus and no reliability change.", `Total back: ${c.netCredits} credits.`];
}

/** Side-by-side answers, shown only once both people have answered. */
function CoOpReveal({ detail }: { detail: MatchDetail }) {
  if (!detail.reveal) return null;
  const aligned = detail.reveal.filter((r) => r.verdict === "aligned").length;
  return (
    <section aria-labelledby="coop-reveal" className="card-flat p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="coop-reveal" className="text-2xl font-semibold">Co-Op answers revealed</h2>
        <span className="pill-verified">
          <CheckCircle2 size={12} aria-hidden /> Aligned on {aligned} of {detail.reveal.length}
        </span>
      </div>
      <ol className="space-y-6">
        {detail.reveal.map((row, index) => (
          <li
            key={row.scenarioId}
            className={`reveal rounded-xl border border-line bg-surface p-5 ${index === 1 ? "reveal-delay-1" : index >= 2 ? "reveal-delay-2" : ""}`}
          >
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <p className="font-serif text-lg leading-relaxed">{row.prompt}</p>
              {row.verdict === "aligned" ? (
                <span className="pill-verified shrink-0">
                  <CheckCircle2 size={12} aria-hidden /> Aligned
                </span>
              ) : (
                <span className="pill-credit shrink-0">
                  <MessageCircleQuestion size={12} aria-hidden /> Worth discussing
                </span>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { who: "You", answer: row.mine },
                { who: detail.partner.firstName, answer: row.theirs }
              ].map(({ who, answer }) => (
                <div key={who} className="rounded-xl border border-line bg-paper p-4">
                  <p className="eyebrow mb-2">{who}</p>
                  <p className="font-semibold text-ink">{answer.label}</p>
                  {answer.reason && (
                    <p className="mt-2.5 border-l-2 border-brand/30 pl-3 text-sm italic leading-relaxed text-ink-soft">
                      &ldquo;{answer.reason}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireMember();
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const detail = await getMatchDetail(user, id);
  if (!detail) notFound(); // also covers "not your match": ids cannot be probed
  const chat = detail.status === "coop_pending" ? null : await getChatState(user.id, id);
  const t = TRUST_AND_DEPOSIT_RULES;
  const partner = detail.partner;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <Link href="/matches" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-brand-deep">
        <ArrowLeft size={16} aria-hidden /> Back to all matches
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-8">
          {/* Stage 1: the Co-Op */}
          {detail.status === "coop_pending" && !detail.iHaveAnswered && (
            <section aria-labelledby="coop-stage">
              <p className="eyebrow">Stage 1 of 2 · Co-Op</p>
              <h1 id="coop-stage" className="mt-2 text-4xl font-semibold leading-tight">
                {detail.needsToJoin ? `${partner.firstName} invited you to a Co-Op` : `Your Co-Op with ${partner.firstName}`}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-ink-soft">
                {COOP_SCENARIOS.length} practical scenarios. {detail.partnerHasAnswered ? `${partner.firstName} has already answered: submit yours to reveal both sets side by side.` : `Answer now; ${partner.firstName} will be asked the same.`}
              </p>
              {detail.needsToJoin && (
                <div className="mt-5 rounded-xl border border-credit/30 bg-credit-soft p-5 text-sm leading-relaxed text-credit-ink">
                  {depositRulesText()}
                </div>
              )}
              <div className="mt-8">
                <CoOpForm
                  matchId={detail.id}
                  submitLabel={detail.needsToJoin ? joinCtaText() : "Lock in my answers"}
                  joinNote={detail.needsToJoin ? `Submitting places your own ${t.stakeRequiredToConnect}-credit commitment deposit, matching the one ${partner.firstName} already placed.` : null}
                />
              </div>
              {detail.needsToJoin && (
                <form action={declineInvitationAction} className="mt-6">
                  <input type="hidden" name="matchId" value={detail.id} />
                  <SubmitButton className="btn-ghost" pendingText="Declining…">Not for me: decline (no cost to either of you)</SubmitButton>
                </form>
              )}
            </section>
          )}

          {detail.status === "coop_pending" && detail.iHaveAnswered && (
            <section className="card-flat p-10 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand-deep">
                <Clock size={24} aria-hidden />
              </span>
              <h1 className="mt-5 text-3xl font-semibold">Your answers are locked in</h1>
              <p className="mt-3 leading-relaxed text-ink-soft">
                Waiting for {partner.firstName}. The moment they answer, both sets are revealed side by side and chat opens.
              </p>
            </section>
          )}

          {detail.reveal && (
            <>
              {detail.status === "chat_open" && (
                <div>
                  <p className="eyebrow">Stage 2 of 2 · Protected chat</p>
                  <h1 className="mt-2 text-4xl font-semibold leading-tight">You and {partner.firstName}</h1>
                </div>
              )}
              {!detail.isOpen && <h1 className="text-4xl font-semibold leading-tight">You and {partner.firstName}</h1>}
              <CoOpReveal detail={detail} />
            </>
          )}

          {chat && (detail.reveal || chat.messages.length > 0) && (
            <Chat
              matchId={detail.id}
              initial={chat}
              canSend={detail.status === "chat_open"}
              partnerName={partner.firstName}
            />
          )}

          {!detail.isOpen && !detail.reveal && chat && chat.messages.length === 0 && (
            <section className="card-flat p-10 text-center">
              <h1 className="text-3xl font-semibold">{detail.statusLabel}</h1>
              <p className="mt-3 leading-relaxed text-ink-soft">This Co-Op ended before it was completed.</p>
            </section>
          )}
        </div>

        {/* Sidebar: who, status, compatibility, actions */}
        <aside className="space-y-6">
          <section className="card-flat p-6">
            <div className="flex items-start gap-4">
              <Avatar avatar={partner.avatar} size={64} label={partner.firstName} />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-2xl font-semibold">{partner.firstName}</p>
                <span className={`mt-2 inline-block ${detail.isOpen ? "pill-verified" : "pill-neutral"}`}>
                  {detail.statusLabel}
                </span>
              </div>
            </div>
            <div className="mt-5 flex flex-col items-start gap-2">
              {partner.badgeText && (
                <span className="pill-verified whitespace-normal">
                  <BadgeCheck size={12} className="shrink-0" aria-hidden /> {partner.badgeText}
                </span>
              )}
              <span className="pill-neutral whitespace-normal">
                <ShieldCheck size={12} className="shrink-0" aria-hidden /> {partner.reliabilityText}
              </span>
              {partner.scripted && (
                <span className="pill-credit whitespace-normal">
                  Demo profile · {partner.scripted === "goes_silent" ? "never replies" : "scripted"}
                </span>
              )}
            </div>
            {partner.avatar.variant === "abstract" && (
              <p className="mt-5 rounded-xl bg-paper p-3 text-xs leading-relaxed text-ink-soft">
                The avatar unlocks for both of you when the Co-Op is complete.
              </p>
            )}
            {detail.deadlineText && detail.isOpen && (
              <div className="mt-5 flex items-start gap-2 rounded-xl bg-paper p-3 text-xs leading-relaxed text-ink-soft">
                <Clock size={14} className="mt-0.5 shrink-0" aria-hidden /> {detail.deadlineText}
              </div>
            )}
          </section>

          {detail.compatibility && (
            <section className="card-flat p-6" aria-label="Compatibility">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">Compatibility breakdown</p>
                <CompatibilityRing total={detail.compatibility.total} size={60} />
              </div>
              <CompatibilityBars result={detail.compatibility} />
            </section>
          )}

          {(detail.myLedger.length > 0 || detail.myReliabilityChanges.length > 0) && (
            <section className="card-flat p-6" aria-label="Your deposit on this match" data-testid="settlement">
              <p className="mb-4 text-sm font-semibold text-ink">
                {detail.isOpen ? "Your deposit" : "Settlement for you"}
              </p>
              <ul className="space-y-3 text-sm">
                {detail.myLedger.map((row) => (
                  <li key={row.id} className="flex items-baseline justify-between gap-4">
                    <span className="text-ink-soft">{CREDIT_REASON_LABELS[row.reason] ?? row.reason}</span>
                    <span
                      className={`tnum font-semibold ${row.amount > 0
                          ? "text-verified-ink"
                          : row.amount < 0
                            ? "text-danger-ink"
                            : "text-ink-soft"
                        }`}
                    >
                      {row.amount > 0 ? `+${row.amount}` : row.amount} credits
                    </span>
                  </li>
                ))}
                {detail.myReliabilityChanges.map((row) => (
                  <li key={row.id} className="flex items-baseline justify-between gap-4">
                    <span className="text-ink-soft">{RELIABILITY_REASON_LABELS[row.reason] ?? row.reason}</span>
                    <span
                      className={`tnum font-semibold ${row.delta >= 0 ? "text-verified-ink" : "text-danger-ink"}`}
                    >
                      {row.delta > 0 ? `+${row.delta}` : row.delta} reliability
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                href="/wallet"
                className="mt-4 inline-block text-xs font-semibold text-brand underline underline-offset-2 hover:text-brand-deep"
              >
                Full ledger in Wallet
              </Link>
            </section>
          )}

          {detail.isOpen && !detail.needsToJoin && (
            <section className="card-flat p-6" aria-label="Actions">
              <div className="mb-4 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-ink-soft">Deposit locked</span>
                  <span className="tnum font-semibold text-ink">{detail.myDeposit} credits</span>
                </div>
                {detail.status === "chat_open" && (
                  <div className="flex justify-between">
                    <span className="text-ink-soft">Messages sent</span>
                    <span className="tnum font-semibold text-ink">
                      {detail.messagesSentByMe}/{t.minMessagesForFreeClosure} for free closure
                    </span>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <ClosureButton
                  matchId={detail.id}
                  partnerName={partner.firstName}
                  respectful={detail.closure.respectful}
                  outcomeLines={closureLines(detail)}
                  gateText={`The gate: complete the Co-Op and send at least ${t.minMessagesForFreeClosure} messages. You have sent ${detail.messagesSentByMe}.`}
                  buttonLabel={detail.closure.respectful ? "Honest Closure" : "Close early"}
                />
                <ReportButton matchId={detail.id} partnerName={partner.firstName} />
              </div>
            </section>
          )}
          {(!detail.isOpen || detail.needsToJoin) && (
            <section className="card-flat p-6" aria-label="Safety">
              <ReportButton matchId={detail.id} partnerName={partner.firstName} />
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
