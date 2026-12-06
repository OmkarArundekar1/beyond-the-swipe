import Link from "next/link";
import { Heart, Shield } from "lucide-react";
import { APP_NAME } from "@/config/brand";
import { DEMO_SETTINGS } from "@/config/businessRules";

/** Site footer with branding, navigation, and attribution. */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="font-serif text-2xl font-semibold text-brand-deep">
              {APP_NAME}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
              A thoughtful matchmaking platform where compatibility, intentional conversations, and mutual effort matter more than endless swiping.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Product</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/discover" className="text-ink-soft transition-colors hover:text-brand-deep">
                  Discover
                </Link>
              </li>
              <li>
                <Link href="/signup" className="text-ink-soft transition-colors hover:text-brand-deep">
                  Sign Up
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-ink-soft transition-colors hover:text-brand-deep">
                  Log In
                </Link>
              </li>
              <li>
                <Link href="/evaluator" className="text-ink-soft transition-colors hover:text-brand-deep">
                  Evaluator Guide
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Safety */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Trust & Safety</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href="/safety" className="text-ink-soft transition-colors hover:text-brand-deep">
                  Safety Center
                </Link>
              </li>
              <li>
                <Link href="/safety#privacy" className="text-ink-soft transition-colors hover:text-brand-deep">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/safety#consent" className="text-ink-soft transition-colors hover:text-brand-deep">
                  Data Rights
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 border-t border-line pt-8">
          {DEMO_SETTINGS.demoMode && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-credit/30 bg-credit-soft p-4 text-sm text-credit-ink">
              <Shield size={18} className="mt-0.5 shrink-0" aria-hidden />
              <div>
                <p className="font-semibold">Demonstration Project</p>
                <p className="mt-1 leading-relaxed">
                  {APP_NAME} is a demonstration application. eLitmus verification, payment processing, and curated mixers are simulated.
                  All seed profiles and personas are fictional.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {year} {APP_NAME}. Built with{" "}
              <Heart size={14} className="inline text-rose" aria-hidden /> for intentional connections.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/evaluator" className="underline underline-offset-2 hover:text-brand-deep">
                Evaluator Guide
              </Link>
              <Link href="/safety" className="underline underline-offset-2 hover:text-brand-deep">
                Safety & Legal
              </Link>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-soft">
            This application builds upon the Veritas matchmaking platform. Core business logic, matching algorithms,
            trust systems, and database architecture are inherited from that foundation. Beyond the Swipe independently
            extends this work with a complete brand redesign, enhanced user experience, and additional features.
          </p>
        </div>
      </div>
    </footer>
  );
}
