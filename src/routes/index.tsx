import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Map as MapIcon,
  Newspaper,
  Sparkles,
  Check,
  ArrowRight,
  Activity,
  Globe2,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brand-mark";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AfriMin — African Mineral Intelligence" },
      {
        name: "description",
        content:
          "GIS, news and AI-powered briefings for Africa's mineral economy. Try the dashboard free.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Background glow */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 opacity-60"
        style={{
          background:
            "radial-gradient(800px 400px at 80% -10%, color-mix(in oklch, var(--accent) 18%, transparent), transparent), radial-gradient(900px 500px at -10% 30%, color-mix(in oklch, var(--primary) 14%, transparent), transparent)",
        }}
      />

      {/* Nav */}
      <header className="border-b border-border/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <BrandMark />
          <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Platform</a>
            <a href="#coverage" className="hover:text-foreground">Coverage</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Link to="/signup">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pt-20 pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
              Live intelligence · 54 countries · 9 commodities
            </div>
            <h1 className="mt-5 font-display text-5xl font-semibold tracking-tight md:text-6xl">
              The control room for{" "}
              <span className="text-accent">African mineral</span> markets.
            </h1>
            <p className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
              AfriMin fuses interactive GIS, real-time news and AI-generated briefs into a
              single workspace built for traders, analysts and policy teams covering the
              continent's mining economy.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Link to="/signup">
                  Start free <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/login">Open dashboard demo</Link>
              </Button>
            </div>
            <div className="mt-10 grid max-w-md grid-cols-3 gap-6 text-sm">
              <Stat label="Sites tracked" value="2,400+" />
              <Stat label="News sources" value="180" />
              <Stat label="AI briefs / day" value="1.2K" />
            </div>
          </div>

          {/* Hero preview card */}
          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-3xl bg-gradient-to-br from-primary/10 via-transparent to-accent/10 blur-2xl" />
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
              <div className="flex items-center gap-2 border-b border-border/70 px-4 py-2.5">
                <div className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-accent/70" />
                <div className="h-2.5 w-2.5 rounded-full bg-primary/70" />
                <span className="ml-2 text-[11px] uppercase tracking-widest text-muted-foreground">
                  Live · Tracking
                </span>
              </div>
              <div className="grid grid-cols-[1fr_220px]">
                <div
                  className="relative h-[320px] bg-secondary"
                  style={{
                    backgroundImage:
                      "radial-gradient(1px 1px at 20% 30%, var(--foreground) 50%, transparent 51%), radial-gradient(1px 1px at 60% 50%, var(--accent) 50%, transparent 51%), radial-gradient(1px 1px at 35% 70%, var(--primary) 50%, transparent 51%), radial-gradient(1px 1px at 80% 35%, var(--foreground) 50%, transparent 51%)",
                    backgroundSize: "60px 60px",
                  }}
                >
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-7xl font-bold text-foreground/5">
                    AFRICA
                  </div>
                  <div className="absolute bottom-3 left-3 rounded-md border border-border bg-background/80 px-2 py-1 text-[10px] uppercase tracking-widest text-muted-foreground backdrop-blur">
                    Kamoa-Kakula · Cu · 2.56%
                  </div>
                </div>
                <div className="border-l border-border/70 p-3">
                  <div className="text-[10px] uppercase tracking-widest text-accent">AI Brief</div>
                  <div className="mt-1 text-sm font-medium leading-snug">
                    DRC raises Q4 cobalt export cap by 18%
                  </div>
                  <ul className="mt-3 space-y-2 text-[11px] text-muted-foreground">
                    <li>• Glencore & CMOC absorb most flow</li>
                    <li>• LME cobalt may test $28/lb</li>
                    <li>• Indonesia supply remains swing factor</li>
                  </ul>
                  <div className="mt-3 border-t border-border/60 pt-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                    Reuters · 2h
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border/60 bg-card/30">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-2xl">
            <div className="text-xs uppercase tracking-[0.2em] text-accent">Platform</div>
            <h2 className="mt-2 font-display text-3xl font-semibold md:text-4xl">
              One workspace. Every signal that matters.
            </h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <Feature
              icon={<MapIcon className="h-5 w-5" />}
              title="GIS over Africa"
              body="Interactive MapLibre layers for every producing and developing site, color-coded by commodity with operator overlays."
            />
            <Feature
              icon={<Newspaper className="h-5 w-5" />}
              title="Curated news + video"
              body="Pulled from 180+ sources in 54 markets, filtered by country and commodity, with embedded broadcast video."
            />
            <Feature
              icon={<Sparkles className="h-5 w-5" />}
              title="AI briefings"
              body="Three-bullet TL;DRs on every story so your analysts skip the scroll and head straight to the position."
            />
            <Feature
              icon={<Activity className="h-5 w-5" />}
              title="Price telemetry"
              body="Spot indices and benchmark deltas streamed beside the assets that drive them."
            />
            <Feature
              icon={<Layers className="h-5 w-5" />}
              title="Policy layer"
              body="Royalty regimes, export quotas and license changes — surfaced before they hit the wire."
            />
            <Feature
              icon={<Globe2 className="h-5 w-5" />}
              title="Built for the continent"
              body="From the Copperbelt to the West African gold corridor — local context, not a global template."
            />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-6 py-24">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-[0.2em] text-accent">Pricing</div>
          <h2 className="mt-2 font-display text-3xl font-semibold md:text-4xl">
            Start free. Scale when the position does.
          </h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <Plan
            name="Explorer"
            price="Free"
            blurb="For analysts evaluating the platform."
            cta="Start free"
            features={[
              "Full GIS map across Africa",
              "Public news feed",
              "5 AI briefs per day",
              "Single workspace",
            ]}
          />
          <Plan
            name="Pro"
            price="$49"
            suffix="/ user / month"
            blurb="For desk-level coverage."
            cta="Upgrade in demo"
            highlight
            features={[
              "Everything in Explorer",
              "Unlimited AI briefs",
              "Premium video feed",
              "Policy & quota alerts",
              "Export to CSV / PDF",
            ]}
          />
          <Plan
            name="Enterprise"
            price="Custom"
            blurb="For trading floors & sovereign clients."
            cta="Talk to sales"
            features={[
              "SSO + audit logging",
              "API & webhook access",
              "Custom commodity baskets",
              "Dedicated analyst",
            ]}
          />
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-8 text-xs text-muted-foreground md:flex-row">
          <BrandMark />
          <div>© {new Date().getFullYear()} AfriMin Intelligence · Demo build</div>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-display text-2xl font-semibold tabular">{value}</div>
      <div className="mt-1 text-[11px] uppercase tracking-widest text-muted-foreground">{label}</div>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40">
      <div className="grid h-9 w-9 place-items-center rounded-md bg-secondary text-accent">
        {icon}
      </div>
      <div className="mt-4 font-display text-lg font-semibold">{title}</div>
      <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

function Plan({
  name,
  price,
  suffix,
  blurb,
  features,
  cta,
  highlight,
}: {
  name: string;
  price: string;
  suffix?: string;
  blurb: string;
  features: string[];
  cta: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        "relative rounded-xl border bg-card p-6 " +
        (highlight ? "border-primary/60 shadow-[0_0_0_1px_color-mix(in_oklch,var(--primary)_30%,transparent)]" : "border-border")
      }
    >
      {highlight && (
        <div className="absolute -top-3 right-5 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-accent-foreground">
          Most popular
        </div>
      )}
      <div className="font-display text-lg font-semibold">{name}</div>
      <div className="mt-3 flex items-baseline gap-1">
        <div className="font-display text-3xl font-bold tabular">{price}</div>
        {suffix && <div className="text-xs text-muted-foreground">{suffix}</div>}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{blurb}</p>
      <ul className="mt-5 space-y-2 text-sm">
        {features.map((f) => (
          <li key={f} className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <Button
        asChild
        className={
          "mt-6 w-full " +
          (highlight
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "bg-secondary text-secondary-foreground hover:bg-secondary/80")
        }
      >
        <Link to="/signup">{cta}</Link>
      </Button>
    </div>
  );
}
