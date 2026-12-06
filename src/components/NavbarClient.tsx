"use client";
import { ChevronDown, Coins, FlaskConical, LogOut, Menu, ShieldCheck, Sparkles, User as UserIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { demoLoginAction, logoutAction } from "@/app/actions/auth";
import { fastForwardAction, resetDemoAction } from "@/app/actions/demo";
import { APP_NAME } from "@/config/brand";

export type NavbarProps = {
  /** null when logged out. */
  viewer: { firstName: string; email: string; isAdmin: boolean; isMember: boolean; personaKey: string | null } | null;
  credits: number;
  reliability: number;
  reliabilityIsLow: boolean;
  demo: { enabled: boolean; personas: { key: string; label: string; tag: string }[]; fastForwardLabel: string | null };
};

const MEMBER_LINKS = [
  { href: "/discover", label: "Discover" },
  { href: "/matches", label: "Matches" },
  { href: "/cohort", label: "Cohort" },
  { href: "/wallet", label: "Wallet" },
  { href: "/store", label: "Store" },
  { href: "/safety", label: "Safety" },
];

/** A dropdown that closes on outside click, Escape, or navigation. */
function Dropdown({ label, button, children }: { label: string; button: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Close when the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className="btn-ghost min-h-9 gap-1.5 px-2.5"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
      >
        {button}
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 z-50 mt-2 w-72 p-2 shadow-xl">
          {children}
        </div>
      )}
    </div>
  );
}

const menuItem = "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-brand-soft hover:text-brand-deep";

export function NavbarClient({ viewer, credits, reliability, reliabilityIsLow, demo }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
  }

  const links = viewer?.isMember ? MEMBER_LINKS : viewer?.isAdmin ? [{ href: "/admin", label: "Dashboard" }] : [];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const linkClass = (href: string) =>
    `rounded-xl px-3 py-2 text-sm font-semibold transition-all ${isActive(href)
      ? "bg-brand-soft text-brand-deep shadow-sm"
      : "text-ink-soft hover:bg-brand-soft/50 hover:text-ink"
    }`;

  const guideLink = (
    <Link
      href="/evaluator"
      className={`${linkClass("/evaluator")} inline-flex items-center gap-1.5 whitespace-nowrap`}
      aria-current={isActive("/evaluator") ? "page" : undefined}
    >
      <Sparkles size={14} aria-hidden />
      <span className="hidden lg:inline">Evaluator Guide</span>
      <span className="lg:hidden">Guide</span>
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 shadow-sm backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link
          href={viewer?.isAdmin ? "/admin" : viewer?.isMember ? "/discover" : "/"}
          className="font-serif text-xl font-semibold tracking-tight text-brand-deep transition-colors hover:text-rose-deep"
        >
          {APP_NAME}
        </Link>

        <nav aria-label="Main" className="ml-2 hidden items-center gap-1 xl:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={linkClass(link.href)}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
          {guideLink}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {viewer?.isMember && (
            <>
              <Link
                href="/wallet"
                className="pill-credit tnum transition-transform hover:scale-105"
                title="Available Trust Credits"
              >
                <Coins size={12} aria-hidden /> {credits}
                <span className="sr-only"> available Trust Credits</span>
              </Link>
              <Link
                href="/wallet#reliability"
                className={`${reliabilityIsLow ? "pill-danger" : "pill-verified"} tnum transition-transform hover:scale-105`}
                title="Reliability Score"
              >
                <ShieldCheck size={12} aria-hidden /> {reliability}%
                <span className="sr-only"> Reliability Score</span>
              </Link>
            </>
          )}

          {demo.enabled && viewer && (
            <Dropdown
              label="Demo tools and persona switcher"
              button={
                <>
                  <FlaskConical size={15} aria-hidden />
                  <span className="hidden sm:inline text-sm">Demo</span>
                </>
              }
            >
              <p className="eyebrow px-3 pt-2 pb-2">Switch persona</p>
              <form action={demoLoginAction}>
                {demo.personas.map((persona) => (
                  <button
                    key={persona.key}
                    type="submit"
                    name="persona"
                    value={persona.key}
                    role="menuitem"
                    className={menuItem}
                    aria-current={viewer.personaKey === persona.key ? "true" : undefined}
                  >
                    <div className="flex-1">
                      <div className="font-semibold">{persona.label}</div>
                      <div className="text-xs text-ink-soft">{persona.tag}</div>
                    </div>
                    {viewer.personaKey === persona.key && <span className="pill-brand text-xs">current</span>}
                  </button>
                ))}
              </form>
              <div className="hairline my-2" />
              <p className="eyebrow px-3 pb-2">Demo tools</p>
              {demo.fastForwardLabel && viewer.isMember && (
                <form action={fastForwardAction}>
                  <button
                    type="submit"
                    role="menuitem"
                    className={menuItem}
                    title="Shifts timestamps to demonstrate ghosting settlement"
                  >
                    {demo.fastForwardLabel}
                  </button>
                </form>
              )}
              <form action={resetDemoAction}>
                <button
                  type="submit"
                  role="menuitem"
                  className={menuItem}
                  title="Restores seeded demo state"
                >
                  Reset Demo Data
                </button>
              </form>
            </Dropdown>
          )}

          {viewer ? (
            <Dropdown
              label="Account menu"
              button={
                <>
                  <UserIcon size={15} aria-hidden />
                  <span className="hidden max-w-24 truncate sm:inline text-sm">{viewer.firstName}</span>
                </>
              }
            >
              <div className="mb-2 truncate border-b border-line px-3 pb-3 pt-1">
                <div className="font-semibold text-ink">{viewer.firstName}</div>
                <div className="text-xs text-ink-soft">{viewer.email}</div>
              </div>
              {viewer.isMember && (
                <Link href="/profile" role="menuitem" className={menuItem}>
                  <UserIcon size={15} aria-hidden />
                  Profile & preferences
                </Link>
              )}
              <form action={logoutAction}>
                <button type="submit" role="menuitem" className={menuItem}>
                  <LogOut size={15} aria-hidden /> Log out
                </button>
              </form>
            </Dropdown>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="btn-ghost min-h-9">Log in</Link>
              <Link href="/signup" className="btn-primary min-h-9">Sign up</Link>
            </div>
          )}

          <button
            type="button"
            className="btn-ghost min-h-9 px-2.5 xl:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile" className="border-t border-line bg-surface px-4 py-4 shadow-lg xl:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1.5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={linkClass(link.href)}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
            {guideLink}
            {!viewer && (
              <div className="mt-3 flex gap-2 sm:hidden">
                <Link href="/login" className="btn-secondary flex-1">Log in</Link>
                <Link href="/signup" className="btn-primary flex-1">Sign up</Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
