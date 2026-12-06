"use client";
import { nonNegotiablesAction, profileAction } from "@/app/actions/auth";
import { COHORT_BALANCING_RULES } from "@/config/businessRules";
import { DIMENSIONS, GENDERS, HUBS, INTERESTED_IN, ROLE_FAMILIES, type NonNegotiables } from "@/data/nonNegotiables";
import { FormMessage } from "@/components/ui/FormMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useServerForm } from "@/components/ui/useServerForm";

export type ProfileDefaults = {
  firstName: string;
  hub: string;
  roleFamily: string;
  gender: string;
  interestedIn: string;
  thesis: string;
  showPercentile: boolean;
};

/** Step 4 of sign-up and the profile editor. */
export function ProfileForm({ defaults, batchYear, phPercentile, isSignup }: { defaults: ProfileDefaults; batchYear: number | null; phPercentile: number | null; isSignup: boolean }) {
  const form = useServerForm(profileAction);
  return (
    <form onSubmit={form.onSubmit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="label">First name</label>
          <input
            id="firstName"
            name="firstName"
            required
            maxLength={40}
            defaultValue={defaults.firstName}
            className="input"
            autoComplete="given-name"
          />
          <p className="help">Only your first name is ever shown.</p>
        </div>
        <div>
          <span className="label">Batch year (verified)</span>
          <div className="input flex items-center bg-paper text-ink-soft">
            {batchYear ?? "—"} · from your eLitmus record
          </div>
        </div>
        <div>
          <label htmlFor="hub" className="label">Metro hub</label>
          <select id="hub" name="hub" required defaultValue={defaults.hub} className="input">
            <option value="" disabled>Choose your hub…</option>
            {HUBS.map((h) => <option key={h.id} value={h.id}>{h.label} ({h.areas})</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="roleFamily" className="label">Role family</label>
          <select id="roleFamily" name="roleFamily" required defaultValue={defaults.roleFamily} className="input">
            <option value="" disabled>Choose your role…</option>
            {ROLE_FAMILIES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
          <p className="help">We show a role family, never an employer or salary tier.</p>
        </div>
        <div>
          <label htmlFor="gender" className="label">I am a</label>
          <select id="gender" name="gender" required defaultValue={defaults.gender} className="input">
            <option value="" disabled>Choose…</option>
            {GENDERS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="interestedIn" className="label">Interested in</label>
          <select id="interestedIn" name="interestedIn" required defaultValue={defaults.interestedIn} className="input">
            <option value="" disabled>Choose…</option>
            {INTERESTED_IN.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="thesis" className="label">Relationship thesis</label>
        <textarea
          id="thesis"
          name="thesis"
          required
          minLength={30}
          maxLength={400}
          rows={4}
          defaultValue={defaults.thesis}
          className="input"
          placeholder="In two or three sentences: what are you building towards, and what kind of partner fits that?"
        />
        <p className="help">30–400 characters. Contact details are automatically masked by the Safety Shield.</p>
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 text-sm transition-colors has-checked:border-brand/40 has-checked:bg-brand-soft/30">
        <input
          type="checkbox"
          name="showPercentile"
          defaultChecked={defaults.showPercentile}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-brand)]"
        />
        <span className="leading-relaxed">
          Show my pH percentile{phPercentile ? ` (${phPercentile})` : ""} on my dossier. Hidden by default—compatibility is about values, not rankings.
        </span>
      </label>

      {isSignup && (
        <div className="rounded-xl border border-line bg-surface p-5">
          <label htmlFor="referralCode" className="label">
            Referral code <span className="font-normal text-ink-soft">(optional)</span>
          </label>
          <input
            id="referralCode"
            name="referralCode"
            maxLength={20}
            className="input max-w-xs font-mono uppercase"
            placeholder="e.g. ARJUN22"
          />
          <p className="help">
            From a verified batchmate. They receive {COHORT_BALANCING_RULES.referralBoostCredits} Trust Credits
            {COHORT_BALANCING_RULES.referralSkipsWaitlist ? " and you skip the waitlist." : "."}
          </p>
        </div>
      )}

      <FormMessage state={form.state} />
      <SubmitButton pending={form.pending}>{isSignup ? "Continue to non-negotiables" : "Save profile"}</SubmitButton>
    </form>
  );
}

/** Step 5 of sign-up and the profile editor: four answers, each "Must match" or "Preferred". */
export function NonNegotiablesForm({ defaults, isSignup }: { defaults: NonNegotiables | null; isSignup: boolean }) {
  const form = useServerForm(nonNegotiablesAction);
  return (
    <form onSubmit={form.onSubmit} className="space-y-6">
      {DIMENSIONS.map((dimension, index) => {
        const current = defaults?.[dimension.key];
        return (
          <fieldset key={dimension.key} className="card-flat p-6">
            <legend className="mb-3 font-serif text-xl font-semibold text-ink">
              {index + 1}. {dimension.label}
            </legend>
            <p className="mb-4 leading-relaxed text-sm text-ink-soft">{dimension.question}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {dimension.options.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3.5 text-sm font-medium transition-all has-checked:border-brand has-checked:bg-brand-soft has-checked:shadow-sm hover:border-brand/40"
                >
                  <input
                    type="radio"
                    name={dimension.key}
                    value={option.id}
                    required
                    defaultChecked={current?.value === option.id}
                    className="h-5 w-5 shrink-0 accent-[var(--color-brand)]"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
            <div className="mt-5 rounded-xl border border-line bg-surface p-4">
              <div className="mb-3 text-sm font-semibold text-ink">How strict is this for you?</div>
              <div className="flex flex-col gap-3 sm:flex-row sm:gap-6" role="radiogroup" aria-label={`How strict is ${dimension.label}?`}>
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="radio"
                    name={`${dimension.key}_must`}
                    value="preferred"
                    defaultChecked={!current?.mustMatch}
                    className="h-5 w-5 accent-[var(--color-brand)]"
                  />
                  <span className="text-sm">
                    <span className="font-semibold text-ink">Preferred</span>
                    <span className="ml-1.5 text-ink-soft">— I'm flexible</span>
                  </span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="radio"
                    name={`${dimension.key}_must`}
                    value="must"
                    defaultChecked={Boolean(current?.mustMatch)}
                    className="h-5 w-5 accent-[var(--color-danger)]"
                  />
                  <span className="text-sm">
                    <span className="font-semibold text-ink">Must match</span>
                    <span className="ml-1.5 text-ink-soft">— hide conflicts</span>
                  </span>
                </label>
              </div>
            </div>
          </fieldset>
        );
      })}
      <FormMessage state={form.state} />
      <SubmitButton pending={form.pending}>{isSignup ? "Finish and see my matches" : "Save non-negotiables"}</SubmitButton>
    </form>
  );
}
