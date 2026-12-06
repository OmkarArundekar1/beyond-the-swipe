import { BadgeCheck, Coins, GitBranch, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { COHORT_BALANCING_RULES, MONETIZATION_PRICING, SAFETY_RULES, TRUST_AND_DEPOSIT_RULES } from "@/config/businessRules";
import { DEMO_PASSWORD, DEMO_PERSONAS } from "@/data/seedProfiles";

export const metadata: Metadata = { title: "Evaluator and Founder Guide" };

const architecture = [
  ["Business rules", "src/config/businessRules.ts", "The single source of truth for weights, deposits, cohort admission, pricing and safety thresholds."],
  ["Matching engine", "src/lib/matchingEngine.ts", "Pure compatibility scoring with explainable dimensions and dealbreaker conflict warnings."],
  ["Trust engine", "src/lib/trustEngine.ts", "Deposit ledger outcomes, the minimum-effort gate, respectful closure and ghosting settlement."],
  ["Safety shield", "src/lib/safetyFilter.ts", "Server-side masking for phone numbers, emails, UPI IDs, handles and contact links."],
];

export default function EvaluatorPage() {
  const t = TRUST_AND_DEPOSIT_RULES;
  const c = COHORT_BALANCING_RULES;
  const s = SAFETY_RULES;
  const p = MONETIZATION_PRICING;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <PageHeader
        eyebrow="Evaluator & Founder Guide"
        title="The product thesis behind Veritas"
        description="A walkthrough of the acquisition loop, trust mechanics, revenue model and the code paths an evaluator can edit live."
      />

      <section className="grid gap-5 md:grid-cols-3" aria-label="Product thesis">
        {[
          { icon: Users, title: "Fill the room", body: `Start with verified ${c.minBatchYear}–${c.maxBatchYear} graduates, admit hub by hub, and reward referrals with ${c.referralBoostCredits} Trust Credits.` },
          { icon: Coins, title: "Charge for intent", body: `Revenue comes from a ${p.relocationCohortPassInr} relocation pass and ${p.weekendCuratedMixerInr} curated mixer, not unlimited swipes.` },
          { icon: ShieldCheck, title: "Make showing up normal", body: `A ${t.stakeRequiredToConnect}-credit commitment deposit is returned for participation and honest closure; ghosting is costly, never profitable for Veritas.` },
        ].map(({ icon: Icon, title, body }) => (
          <article key={title} className="card-flat p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-deep"><Icon size={24} aria-hidden /></div>
            <h2 className="mt-5 text-xl font-semibold">{title}</h2>
            <p className="mt-3 leading-relaxed text-ink-soft">{body}</p>
          </article>
        ))}
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="card-flat p-6" aria-labelledby="acquisition">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Users size={24} aria-hidden /></div>
            <h2 id="acquisition" className="text-2xl font-semibold">Acquisition and cold start</h2>
          </div>
          <div className="prose-veritas mt-5">
            <ul>
              <li>Invite a verified batchmate rather than importing a broad, low-intent audience.</li>
              <li>Keep each metro hub balanced: no gender may exceed {c.maxActivePoolGenderSkewPercent}% of its active pool.</li>
              <li>Give the under-represented side priority and let valid referrals skip the waitlist.</li>
              <li>Use the cohort page as a visible, measurable explanation of why a room is open or waitlisted.</li>
            </ul>
          </div>
          <Link href="/cohort" className="btn-secondary mt-5">Open live cohort view</Link>
        </section>

        <section className="card-flat p-6" aria-labelledby="economics">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-credit-soft text-credit-ink"><Coins size={24} aria-hidden /></div>
            <h2 id="economics" className="text-2xl font-semibold">Unit economics and incentives</h2>
          </div>
          <div className="prose-veritas mt-5">
            <ul>
              <li>Relocation Cohort Pass: ₹{p.relocationCohortPassInr} for one other hub for {p.cohortPassDays} days.</li>
              <li>Weekend Curated Mixer: ₹{p.weekendCuratedMixerInr} per seat with {p.mixerSeatsPerGender} seats per gender.</li>
              <li>Credit top-ups are capped and never increase the {t.maxConcurrentCoOps}-Co-Op limit.</li>
              <li>Forfeited deposits are split or burned, never counted as company revenue.</li>
            </ul>
          </div>
          <Link href="/store" className="btn-secondary mt-5">Open the simulated store</Link>
        </section>

        <section className="card-flat p-6" aria-labelledby="safety">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-verified-soft text-verified"><ShieldCheck size={24} aria-hidden /></div>
            <h2 id="safety" className="text-2xl font-semibold">Privacy and safety</h2>
          </div>
          <div className="prose-veritas mt-5">
            <ul>
              <li>Contact details are masked on the server until the Co-Op is complete and {s.messagesRequiredToUnmaskPII} messages are exchanged.</li>
              <li>Only the minimum profile data is shown: first name, approximate age, hub, batch and role family.</li>
              <li>Block and Report ends the match and writes an auditable report for the member and founder dashboard.</li>
              <li>The Safety Center covers DPDP Act 2023, IT Rules 2021, consent, export and erasure controls.</li>
            </ul>
          </div>
          <Link href="/safety" className="btn-secondary mt-5">Open Safety Center</Link>
        </section>

        <section className="card-flat p-6" aria-labelledby="architecture">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand"><GitBranch size={24} aria-hidden /></div>
            <h2 id="architecture" className="text-2xl font-semibold">Live-edit architecture</h2>
          </div>
          <p className="mt-5 leading-relaxed text-ink-soft">Change a value in the rules file, rebuild, and the server enforcement, calculations and explanatory copy move together.</p>
          <ul className="mt-5 space-y-4">
            {architecture.map(([title, path, description]) => (
              <li key={path} className="border-t border-line pt-4">
                <p className="font-sans font-semibold">{title} <code className="ml-1 rounded bg-paper px-1.5 py-0.5 text-xs font-normal text-brand-deep">{path}</code></p>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">{description}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card-flat mt-10 p-6" aria-labelledby="demo">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-verified-soft text-verified"><BadgeCheck size={24} aria-hidden /></div>
          <h2 id="demo" className="text-2xl font-semibold">Suggested evaluator path</h2>
        </div>
        <ol className="mt-5 grid gap-4 text-ink-soft md:grid-cols-2">
          <li className="leading-relaxed"><span className="font-semibold text-ink">1. Login:</span> use any one-click persona below; the password for each is <code className="rounded bg-paper px-1.5 py-0.5 font-mono text-xs text-ink">{DEMO_PASSWORD}</code>.</li>
          <li className="leading-relaxed"><span className="font-semibold text-ink">2. Discover:</span> inspect the transparent score and start a Co-Op with a scripted profile.</li>
          <li className="leading-relaxed"><span className="font-semibold text-ink">3. Matches:</span> answer the three scenarios, compare answers, then try the protected chat and closure gate.</li>
          <li className="leading-relaxed"><span className="font-semibold text-ink">4. Safety:</span> send a phone number or handle in chat, then review the report audit log.</li>
        </ol>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {DEMO_PERSONAS.slice(0, 3).map((persona) => (
            <div key={persona.key} className="rounded-lg border border-line bg-paper p-4">
              <p className="font-sans font-semibold">{persona.label}</p>
              <p className="mt-2 break-all font-mono text-xs text-ink-soft">{persona.email}</p>
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">{persona.blurb}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 leading-relaxed text-ink-soft">All seed data is fictional. Reset the shared demo state from the navbar&apos;s Demo menu.</p>
      </section>
    </main>
  );
}
