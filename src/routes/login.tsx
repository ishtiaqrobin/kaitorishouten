import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/components/auth-context";
import { landingPathFor, roleLabels } from "@/lib/roles";

/** Public demo customer logins only — staff passwords stay on the server. */
const customerDemoLogins = [
  { email: "customer@kaitori.jp", password: "demo1234", name: "Hana Sato" },
  { email: "guest@kaitori.jp", password: "guest1234", name: "Kenji Mori" },
];

import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Customer Login | Kaitori Shouten" },
      {
        name: "description",
        content:
          "Sign in to your Kaitori Shouten customer account to track buyback orders, payouts and notifications.",
      },
      { property: "og:title", content: "Customer Login | Kaitori Shouten" },
      {
        property: "og:description",
        content: "Sign in to track your buyback orders, payouts and notifications.",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const router = useRouter();
  const [mode, setMode] = useState<"customer" | "staff">("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const staff = mode === "staff";

  useEffect(() => {
    if (user) void navigate({ to: landingPathFor(user.role), replace: true });
  }, [user, navigate]);

  function switchMode(next: "customer" | "staff") {
    setMode(next);
    setError("");
    setFieldErrors({});
  }

  function validate() {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "That doesn't look like a valid email address.";
    if (!password) next.password = "Enter your password.";
    else if (password.length < 8) next.password = "Passwords are at least 8 characters.";
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      const result = await signIn(email.trim(), password);
      if (!result) {
        setError(
          staff
            ? "Those staff credentials weren't recognised. Check with the owner if you need access."
            : "Those credentials don't match a customer account.",
        );
        return;
      }
      setFieldErrors({});
      if (staff && result.role === "customer") {
        toast.success(`Signed in as ${result.name}`);
        void router.navigate({ to: "/account" });
        return;
      }
      toast.success(
        staff ? `Welcome back, ${result.name} — opening the console` : `Welcome back, ${result.name}`,
      );
      void router.navigate({ to: landingPathFor(result.role) });
    } finally {
      setSubmitting(false);
    }
  }

  function fill(account: { email: string; password: string }) {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
    setFieldErrors({});
  }

  return (
    <>
      <PageHeader
        title={staff ? "Staff & owner sign in" : "Customer sign in"}
        lead={
          staff
            ? "Sign in with your team account to open the admin console for orders, reservations and reports."
            : "Access your dashboard to follow assessments, payouts and notifications."
        }
        crumbs={[{ label: "Sign in" }]}
      />
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader>
            <div className="mb-4 inline-flex rounded-md border border-border bg-band p-1">
              {(["customer", "staff"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => switchMode(value)}
                  aria-pressed={mode === value}
                  className={`rounded px-4 py-1.5 text-sm font-medium transition-colors ${
                    mode === value
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {value === "customer" ? "Customer" : "Staff / Owner"}
                </button>
              ))}
            </div>
            <CardTitle>{staff ? "Team sign in" : "Sign in"}</CardTitle>
            <CardDescription>
              {staff
                ? "Owner and staff credentials are verified on our server; access depends on your assigned role."
                : "Your credentials are checked on our server."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={onSubmit} noValidate>
              <div className="space-y-2">
                <Label htmlFor="email">{staff ? "Work email" : "Email"}</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={staff ? "admin@kaitori.jp" : "customer@kaitori.jp"}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "email-error" : undefined}
                />
                {fieldErrors.email && (
                  <p id="email-error" className="text-sm text-destructive">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "password-error" : undefined}
                />
                {fieldErrors.password && (
                  <p id="password-error" className="text-sm text-destructive">
                    {fieldErrors.password}
                  </p>
                )}
              </div>
              {error && (
                <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Checking…" : staff ? "Sign in to console" : "Sign in"}
              </Button>
              <p className="text-xs text-muted-foreground">
                {staff ? (
                  <>
                    Lost access?{" "}
                    <Link to="/contact" className="underline hover:text-primary">
                      Ask the owner
                    </Link>{" "}
                    to review your role.
                  </>
                ) : (
                  <>
                    No account?{" "}
                    <Link to="/contact" className="underline hover:text-primary">
                      Contact us
                    </Link>{" "}
                    or{" "}
                    <Link to="/reserve" className="underline hover:text-primary">
                      book as a guest
                    </Link>
                    .
                  </>
                )}
              </p>
            </form>
          </CardContent>
        </Card>

        {staff ? (
          <Card className="h-fit bg-band">
            <CardHeader>
              <CardTitle className="text-base">What each role can open</CardTitle>
              <CardDescription>Access is decided after sign in.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="rounded-md border border-border bg-background p-3">
                <span className="block font-medium">{roleLabels.owner}</span>
                <span className="block text-muted-foreground">
                  Full console: dashboard, products, reports, settings and user roles.
                </span>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <span className="block font-medium">{roleLabels.admin}</span>
                <span className="block text-muted-foreground">
                  Day-to-day work: orders, reservations and customers.
                </span>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <span className="block font-medium">{roleLabels.customer}</span>
                <span className="block text-muted-foreground">
                  Personal dashboard only — you'll land on your account pages.
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Staff and owner passwords are never shown here; they are verified on our server.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="h-fit bg-band">
            <CardHeader>
              <CardTitle className="text-base">Demo customer logins</CardTitle>
              <CardDescription>Click to fill the form.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {customerDemoLogins.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fill(account)}
                  className="w-full rounded-md border border-border bg-background p-3 text-left text-sm transition-colors hover:border-primary"
                >
                  <span className="block font-medium">{account.name}</span>
                  <span className="block text-muted-foreground">{account.email}</span>
                  <span className="block text-muted-foreground">{account.password}</span>
                  <span className="mt-1 block text-xs uppercase tracking-wide text-primary">
                    {roleLabels.customer}
                  </span>
                </button>
              ))}
              <p className="text-xs text-muted-foreground">
                Staff and owner sign-ins are verified on our server and are not shown here.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
