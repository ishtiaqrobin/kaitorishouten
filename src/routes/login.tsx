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
  const staff = mode === "staff";

  useEffect(() => {
    if (user) void navigate({ to: landingPathFor(user.role), replace: true });
  }, [user, navigate]);


  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = await signIn(email, password);
    if (!result) {
      setError("Those credentials don't match an account.");
      return;
    }
    setError("");
    toast.success(`Welcome back, ${result.name}`);
    void router.navigate({ to: landingPathFor(result.role) });
  }

  function fill(account: { email: string; password: string }) {
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  }


  return (
    <>
      <PageHeader
        title="Customer sign in"
        lead="Access your dashboard to follow assessments, payouts and notifications."
        crumbs={[{ label: "Sign in" }]}
      />
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Your credentials are checked on our server.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={onSubmit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="customer@kaitori.jp"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full">
                Sign in
              </Button>
              <p className="text-xs text-muted-foreground">
                No account?{" "}
                <Link to="/contact" className="underline hover:text-primary">
                  Contact us
                </Link>{" "}
                or{" "}
                <Link to="/reserve" className="underline hover:text-primary">
                  book as a guest
                </Link>
                .
              </p>
            </form>
          </CardContent>
        </Card>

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

      </div>
    </>
  );
}
