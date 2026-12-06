import type { Metadata } from "next";
import { Avatar } from "@/components/Avatar";
import { NonNegotiablesForm, ProfileForm } from "@/components/forms/ProfileForms";
import { PageHeader } from "@/components/PageHeader";
import { avatarFor } from "@/lib/avatar";
import { verifiedBadgeText } from "@/lib/rulesCopy";
import { requireMember } from "@/server/auth";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireMember();
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader
        eyebrow="Profile"
        title="Your profile & preferences"
        description="Changes take effect immediately. Compatibility scores are recalculated from your answers every time someone loads Discover."
      />

      <section className="card-flat p-6 sm:p-8">
        <div className="flex items-start gap-6">
          <Avatar avatar={avatarFor(user.id, true)} size={88} label="Your avatar" />
          <div className="flex-1">
            <p className="text-2xl font-semibold">{user.firstName}</p>
            <div className="mt-2">
              <span className="pill-verified">{verifiedBadgeText(user)}</span>
            </div>
            <p className="mt-4 leading-relaxed text-sm text-ink-soft">
              Avatars are generated illustrations. We never ask for or show real photos in this demo.
              Your actual avatar unlocks for someone once you complete a Co-Op together.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="profile-details">
        <div className="mb-5">
          <h2 id="profile-details" className="text-2xl font-semibold">Personal details</h2>
          <p className="mt-2 text-sm text-ink-soft">Basic information shown on your dossier</p>
        </div>
        <div className="card-flat p-6 sm:p-8">
          <ProfileForm
            isSignup={false}
            batchYear={user.batchYear}
            phPercentile={user.phPercentile}
            defaults={{
              firstName: user.firstName ?? "",
              hub: user.hub ?? "",
              roleFamily: user.roleFamily ?? "",
              gender: user.gender ?? "",
              interestedIn: user.interestedIn ?? "",
              thesis: user.thesis ?? "",
              showPercentile: user.showPercentile,
            }}
          />
        </div>
      </section>

      <section className="mt-8" aria-labelledby="non-negotiables">
        <div className="mb-5">
          <h2 id="non-negotiables" className="text-2xl font-semibold">Long-term non-negotiables</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            These four dimensions drive your compatibility scores. Mark any as "Must match" to hide profiles with conflicting answers.
          </p>
        </div>
        <NonNegotiablesForm isSignup={false} defaults={user.nonNegotiables} />
      </section>
    </main>
  );
}
