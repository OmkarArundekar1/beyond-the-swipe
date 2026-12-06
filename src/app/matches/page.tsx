import { ArrowRight, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { PageHeader } from "@/components/PageHeader";
import { TRUST_AND_DEPOSIT_RULES } from "@/config/businessRules";
import { requireMember } from "@/server/auth";
import { listMatches, type MatchListItem, type NextAction } from "@/server/matchViews";

export const metadata: Metadata = { title: "Matches" };

const ACTION_BADGES: Record<Exclude<NextAction, null>, { text: string; className: string }> = {
  join: { text: "Invitation — Join or decline", className: "pill-rose" },
  answer: { text: "Your turn — Answer Co-Op", className: "pill-rose" },
  wait_partner: { text: "Waiting for their answers", className: "pill-neutral" },
  reply: { text: "Your turn to reply", className: "pill-brand" },
  wait_reply: { text: "Waiting for their reply", className: "pill-neutral" },
  say_hello: { text: "Chat open — Say hello", className: "pill-brand" },
};

function MatchRow({ item }: { item: MatchListItem }) {
  const badge = item.nextAction ? ACTION_BADGES[item.nextAction] : null;
  return (
    <li>
      <Link
        href={`/matches/${item.id}`}
        className="card-flat group flex items-center gap-5 p-5 transition-all hover:border-brand/40 hover:shadow-md"
      >
        <Avatar avatar={item.partner.avatar} size={60} label={item.partner.firstName} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-serif text-xl font-semibold">{item.partner.firstName}</h3>
            <span className={item.isOpen ? "pill-verified" : "pill-neutral"}>{item.statusLabel}</span>
            {badge && <span className={badge.className}>{badge.text}</span>}
          </div>
          {item.lastMessagePreview && (
            <p className="mt-2 truncate text-sm leading-relaxed text-ink-soft">{item.lastMessagePreview}</p>
          )}
        </div>
        <ArrowRight size={20} className="shrink-0 text-ink-soft transition-transform group-hover:translate-x-1" aria-hidden />
      </Link>
    </li>
  );
}

export default async function MatchesPage() {
  const user = await requireMember();
  const { items, settledNow } = await listMatches(user);
  const open = items.filter((i) => i.isOpen);
  const closed = items.filter((i) => !i.isOpen);
  const max = TRUST_AND_DEPOSIT_RULES.maxConcurrentCoOps;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader
        eyebrow="Matches"
        title="Your connections"
        description={`${open.length} of ${max} open conversations. The ${max}-conversation limit applies to everyone and cannot be increased.`}
      />

      {settledNow > 0 && (
        <div className="reveal mb-6 flex items-start gap-3 rounded-xl border border-credit/30 bg-credit-soft p-5 text-sm text-credit-ink shadow-sm">
          <ShieldCheck size={18} className="mt-0.5 shrink-0" aria-hidden />
          <p>
            {settledNow} {settledNow === 1 ? "match was" : "matches were"} automatically settled because a time limit passed. See details in your <Link href="/wallet" className="font-semibold underline underline-offset-2 hover:text-credit">Wallet</Link>.
          </p>
        </div>
      )}

      <section aria-labelledby="open-matches" className="mb-10">
        <h2 id="open-matches" className="eyebrow mb-4">Open conversations</h2>
        {open.length === 0 ? (
          <div className="card-flat p-10 text-center">
            <p className="font-serif text-2xl font-semibold">Nothing open right now</p>
            <p className="mt-3 leading-relaxed text-ink-soft">
              Pick a dossier from Discover and start a Co-Op. Three short scenarios, then you both see how the other thinks before chat unlocks.
            </p>
            <Link href="/discover" className="btn-primary mt-6">Go to Discover</Link>
          </div>
        ) : (
          <ul className="space-y-4">{open.map((item) => <MatchRow key={item.id} item={item} />)}</ul>
        )}
      </section>

      {closed.length > 0 && (
        <section aria-labelledby="closed-matches">
          <h2 id="closed-matches" className="eyebrow mb-4">Closed conversations</h2>
          <ul className="space-y-4">{closed.map((item) => <MatchRow key={item.id} item={item} />)}</ul>
        </section>
      )}
    </main>
  );
}
