import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/bookings")({
  head: () => ({ meta: [{ title: "Bookings" }, { name: "robots", content: "noindex" }] }),
  component: AdminBookingsPage,
});

type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  service: string;
  home_size: string | null;
  preferred_date: string;
  preferred_time: string;
  notes: string | null;
  status: string;
  created_at: string;
};

const STATUSES = ["new", "contacted", "confirmed", "completed", "cancelled"];

function AdminBookingsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        navigate({ to: "/login" });
        return;
      }
      const { data: adminRow } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", sessionData.session.user.id)
        .maybeSingle();

      if (!adminRow) {
        if (mounted) {
          setAuthorized(false);
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false });

      if (!mounted) return;
      if (error) setError(error.message);
      else setBookings((data ?? []) as Booking[]);
      setAuthorized(true);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [navigate]);

  const updateStatus = async (id: string, status: string) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) setError(error.message);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  };

  if (loading) {
    return <main className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</main>;
  }

  if (!authorized) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold mb-2">Not authorized</h1>
          <p className="text-muted-foreground mb-4">
            Your account isn't an admin yet. Ask the site owner to grant access.
          </p>
          <button onClick={signOut} className="text-sm underline">Sign out</button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-6 py-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold">Booking requests</h1>
            <p className="text-sm text-muted-foreground">{bookings.length} total</p>
          </div>
          <div className="flex gap-3 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-foreground">Site</Link>
            <button onClick={signOut} className="text-muted-foreground hover:text-foreground">Sign out</button>
          </div>
        </div>

        {error && <p className="text-sm text-destructive mb-4">{error}</p>}

        {bookings.length === 0 ? (
          <p className="text-muted-foreground">No bookings yet.</p>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b.id} className="bg-card border border-border rounded-xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <h2 className="font-semibold text-lg">{b.name}</h2>
                    <p className="text-sm text-muted-foreground">
                      {new Date(b.created_at).toLocaleString()}
                    </p>
                  </div>
                  <select
                    value={b.status}
                    onChange={(e) => updateStatus(b.id, e.target.value)}
                    className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div><span className="text-muted-foreground">Email:</span> <a className="underline" href={`mailto:${b.email}`}>{b.email}</a></div>
                  <div><span className="text-muted-foreground">Phone:</span> <a className="underline" href={`tel:${b.phone}`}>{b.phone}</a></div>
                  <div className="md:col-span-2"><span className="text-muted-foreground">Address:</span> {b.address}, {b.city}</div>
                  <div><span className="text-muted-foreground">Service:</span> {b.service}</div>
                  <div><span className="text-muted-foreground">Home size:</span> {b.home_size ?? "—"}</div>
                  <div><span className="text-muted-foreground">Date:</span> {b.preferred_date}</div>
                  <div><span className="text-muted-foreground">Time:</span> {b.preferred_time}</div>
                  {b.notes && (
                    <div className="md:col-span-2"><span className="text-muted-foreground">Notes:</span> {b.notes}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
