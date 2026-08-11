import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useSyncExternalStore } from "react";
import { MailPlus, ShieldCheck, Trash2, UserCog, Users } from "lucide-react";
import { AdminHeading, StatCard } from "@/components/admin-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/components/auth-context";
import { roleLabels, type Role } from "@/lib/roles";
import { userAccessStore, type AccessStatus, type ManagedUser } from "@/lib/user-access-store";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({
  head: () => ({
    meta: [
      { title: "Users & Roles | Kaitori Shouten Admin" },
      {
        name: "description",
        content: "Owner-only console to invite teammates and assign Owner, Staff admin or Customer roles.",
      },
      { property: "og:title", content: "Users & Roles | Kaitori Shouten Admin" },
      {
        property: "og:description",
        content: "Invite teammates and control who can access the Kaitori Shouten admin console.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminUsers,
});

const roleOrder: Role[] = ["owner", "admin", "customer"];

const statusVariant: Record<AccessStatus, "default" | "secondary" | "outline"> = {
  active: "default",
  invited: "secondary",
  suspended: "outline",
};

function AdminUsers() {
  const { user } = useAuth();
  const users = useSyncExternalStore(
    userAccessStore.subscribe,
    userAccessStore.getSnapshot,
    userAccessStore.getServerSnapshot,
  );

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("admin");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q),
    );
  }, [users, query]);

  const owners = users.filter((u) => u.role === "owner").length;
  const staff = users.filter((u) => u.role === "admin").length;
  const pending = users.filter((u) => u.status === "invited").length;

  function onInvite(event: React.FormEvent) {
    event.preventDefault();
    const result = userAccessStore.invite({
      email,
      name,
      role,
      invitedBy: user?.email ?? "owner",
    });
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Invite sent to ${result.user.email} as ${roleLabels[result.user.role]}`);
    setEmail("");
    setName("");
    setRole("admin");
  }

  function changeRole(target: ManagedUser, next: Role) {
    if (target.role === "owner" && next !== "owner" && owners <= 1) {
      toast.error("Keep at least one owner.");
      return;
    }
    userAccessStore.setRole(target.id, next);
    toast.success(`${target.name} is now ${roleLabels[next]}`);
  }

  function toggleStatus(target: ManagedUser) {
    const next: AccessStatus = target.status === "suspended" ? "active" : "suspended";
    if (next === "suspended" && target.email === user?.email) {
      toast.error("You can't suspend your own access.");
      return;
    }
    userAccessStore.setStatus(target.id, next);
    toast.success(next === "suspended" ? "Access suspended" : "Access restored");
  }

  function remove(target: ManagedUser) {
    if (target.email === user?.email) {
      toast.error("You can't remove your own access.");
      return;
    }
    if (target.role === "owner" && owners <= 1) {
      toast.error("Keep at least one owner.");
      return;
    }
    userAccessStore.remove(target.id);
    toast.success(`${target.name} removed`);
  }

  return (
    <>
      <AdminHeading
        title="Users & roles"
        lead="Owner-only. Invite teammates and decide what each person can open in the console."
        action={
          <Button variant="outline" onClick={() => userAccessStore.reset()}>
            Reset demo access list
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<ShieldCheck className="h-4 w-4" />} label="Owners" value={String(owners)} hint="Full console access" />
        <StatCard icon={<UserCog className="h-4 w-4" />} label="Staff admins" value={String(staff)} hint="Orders, reservations, customers" />
        <StatCard icon={<Users className="h-4 w-4" />} label="Pending invites" value={String(pending)} hint="Awaiting first sign-in" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MailPlus className="h-4 w-4" />
              Invite a user
            </CardTitle>
            <CardDescription>Demo invite — no email is actually sent.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={onInvite}>
              <div className="space-y-2">
                <Label htmlFor="invite-email">Email</Label>
                <Input
                  id="invite-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teammate@kaitori.jp"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-name">Name</Label>
                <Input
                  id="invite-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Yuki Ito"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invite-role">Role</Label>
                <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                  <SelectTrigger id="invite-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOrder.map((r) => (
                      <SelectItem key={r} value={r}>
                        {roleLabels[r]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">
                Send invite
              </Button>
              <p className="text-xs text-muted-foreground">
                Owners manage everything. Staff admins see orders, reservations and customers only.
                Customers get the account dashboard.
              </p>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="gap-3">
            <CardTitle className="text-base">Access list</CardTitle>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or email"
              className="max-w-xs"
            />
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <span className="block font-medium">{u.name}</span>
                      <span className="block text-xs text-muted-foreground">{u.email}</span>
                    </TableCell>
                    <TableCell>
                      <Select value={u.role} onValueChange={(v) => changeRole(u, v as Role)}>
                        <SelectTrigger className="w-[150px]" aria-label={`Role for ${u.name}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {roleOrder.map((r) => (
                            <SelectItem key={r} value={r}>
                              {roleLabels[r]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[u.status]}>{u.status}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{u.addedAt}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => toggleStatus(u)}>
                          {u.status === "suspended" ? "Restore" : "Suspend"}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              aria-label={`Remove ${u.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remove {u.name}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                They will lose access to the console and account dashboard in this
                                demo.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Keep access</AlertDialogCancel>
                              <AlertDialogAction onClick={() => remove(u)}>Remove</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                      No users match that search.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
