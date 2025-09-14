import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { getFirebase } from "@/lib/firebase";
import { get, onValue, ref, update } from "firebase/database";
import { toast } from "sonner";

interface DeviceState {
  id: string;
  state: boolean;
  name?: string | null;
}

function toBool(v: any): boolean {
  if (v === true) return true;
  if (v === false) return false;
  if (typeof v === "number") return v === 1;
  if (typeof v === "string") {
    const s = v.toLowerCase();
    return s === "1" || s === "true" || s === "on";
  }
  return !!v;
}

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { db } = getFirebase();
  const [devices, setDevices] = useState<Record<string, DeviceState>>({});

  useEffect(() => {
    if (!loading && !user) navigate("/");
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!db || !user) return;
    const userDevicesRef = ref(db, `users/${user.uid}/devices`);
    const unsub = onValue(userDevicesRef, async (snap) => {
      const val = (snap.val() || {}) as Record<string, any>;
      const entries = Object.keys(val);
      const next: Record<string, DeviceState> = {};
      await Promise.all(
        entries.map(async (id) => {
          const deviceRef = ref(db, `devices/${id}/state`);
          const s = await get(deviceRef);
          const current = toBool(s.val());
          const meta = val[id];
          const name = meta && typeof meta === "object" ? meta.name ?? null : null;
          next[id] = { id, state: current, name };
        }),
      );
      setDevices(next);
      entries.forEach((id) => {
        const deviceRef = ref(db, `devices/${id}/state`);
        onValue(deviceRef, (s) => {
          const current = toBool(s.val());
          setDevices((prev) => ({ ...prev, [id]: { id, state: current, name: prev[id]?.name ?? null } }));
        });
      });
    });
    return () => unsub();
  }, [db, user]);


  const toggle = async (id: string, next: boolean) => {
    if (!db) return;
    setDevices((prev) => ({ ...prev, [id]: { ...prev[id], state: next } }));
    try {
      await update(ref(db, `devices/${id}`), { state: next });
    } catch (e: any) {
      setDevices((prev) => ({ ...prev, [id]: { ...prev[id], state: !next } }));
      toast.error(e?.message || "Failed to toggle");
    }
  };

  const deviceList = useMemo(() => Object.values(devices), [devices]);

  if (!user) return null;

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Your devices</h2>
        {deviceList.length === 0 ? (
          <p className="text-muted-foreground">No devices yet. Use the “Add Device” button in the top bar.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {deviceList.map((d) => (
              <li key={d.id} className="group rounded-xl border border-slate-800/60 bg-slate-900/60 p-5 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Device</p>
                    <h3 className="text-lg font-medium">{d.name || d.id}</h3>
                    {d.name ? <p className="text-xs text-muted-foreground">ID: {d.id}</p> : null}
                  </div>
                  <button
                    aria-label={d.state ? "Turn off" : "Turn on"}
                    onClick={() => toggle(d.id, !d.state)}
                    className={`relative inline-flex h-10 w-20 items-center rounded-full transition-all duration-300 focus:outline-none ${d.state ? "bg-emerald-500/30 ring-2 ring-emerald-400/60" : "bg-slate-700 ring-1 ring-slate-600"}`}
                  >
                    <span
                      className={`absolute left-1 top-1 h-8 w-8 rounded-full bg-white transition-transform duration-300 will-change-transform ${d.state ? "translate-x-10 shadow-[0_0_0_4px_rgba(16,185,129,0.35)]" : "translate-x-0"}`}
                    />
                    <span className={`ml-auto mr-3 text-xs font-semibold ${d.state ? "text-emerald-300" : "text-slate-300"}`}>{d.state ? "ON" : "OFF"}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
