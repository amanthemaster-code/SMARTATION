import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { getFirebase } from "@/lib/firebase";
import { child, get, ref, set } from "firebase/database";
import { toast } from "sonner";

export function AddDeviceForm({ onSuccess }: { onSuccess?: () => void }) {
  const { user } = useAuth();
  const { db } = getFirebase();
  const [deviceId, setDeviceId] = useState("");
  const [devicePassword, setDevicePassword] = useState("");
  const [deviceName, setDeviceName] = useState("");
  const [busy, setBusy] = useState(false);

  const addDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !user) return;
    setBusy(true);
    try {
      const devicePath = `devices/${deviceId}`;
      const passwordSnap = await get(child(ref(db), `${devicePath}/password`));
      if (!passwordSnap.exists()) {
        toast.error("Device not found");
        return;
      }
      const expected = String(passwordSnap.val());
      if (expected !== devicePassword) {
        toast.error("Invalid device password");
        return;
      }
      await set(ref(db, `users/${user.uid}/devices/${deviceId}`), {
        name: deviceName || null,
        addedAt: Date.now(),
      });
      toast.success("Device added");
      setDeviceId("");
      setDevicePassword("");
      setDeviceName("");
      onSuccess?.();
    } catch (err: any) {
      toast.error(err?.message || "Failed to add device");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={addDevice} className="grid gap-4 md:grid-cols-4">
      <div className="grid gap-2 md:col-span-1">
        <Label htmlFor="deviceId">Device ID</Label>
        <Input id="deviceId" value={deviceId} onChange={(e) => setDeviceId(e.target.value)} placeholder="ABC123" required />
      </div>
      <div className="grid gap-2 md:col-span-1">
        <Label htmlFor="devicePassword">Device Password</Label>
        <Input id="devicePassword" type="password" value={devicePassword} onChange={(e) => setDevicePassword(e.target.value)} placeholder="••••••" required />
      </div>
      <div className="grid gap-2 md:col-span-1">
        <Label htmlFor="deviceName">Device Name (optional)</Label>
        <Input id="deviceName" value={deviceName} onChange={(e) => setDeviceName(e.target.value)} placeholder="Living Room Lamp" />
      </div>
      <div className="flex items-end md:col-span-1">
        <Button type="submit" disabled={busy} className="w-full bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400">Add Device</Button>
      </div>
    </form>
  );
}
