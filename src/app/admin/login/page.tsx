"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid credentials");
        toast.error(data.error || "Invalid credentials");
        return;
      }
      toast.success(`Welcome back, ${data.admin.name}!`);
      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMsg("Unable to sign in right now.");
      toast.error("Unable to sign in right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#fffefe] flex flex-col items-center justify-center px-6 py-16 md:py-[128px]">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-[540px] flex flex-col gap-8"
      >
        <div className="flex flex-col w-full">
          <div className="pb-10 pt-3 px-2 md:px-6">
            <h1 className="font-bold text-[44px] md:text-[48px] leading-[48px] tracking-[-0.96px] text-[#ef6890]">
              Login
            </h1>
          </div>

          <div className="flex flex-col gap-2 px-2 md:px-6 py-2">
            <Label htmlFor="admin-name">Name:</Label>
            <Input
              id="admin-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seepia Admin"
              autoComplete="name"
            />
          </div>

          <div className="flex flex-col gap-2 px-2 md:px-6 py-2">
            <Label htmlFor="admin-email">Email Address:</Label>
            <Input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@seepia.com"
              autoComplete="email"
            />
          </div>

          {errorMsg && (
            <p className="px-2 md:px-6 pt-2 text-sm text-[#ef326a] font-medium">
              {errorMsg}
            </p>
          )}
        </div>

        <div className="px-2 md:px-6 pt-2">
          <Button
            type="submit"
            variant="seepia"
            disabled={loading}
            className="w-full h-[48px] rounded-[8px] font-bold italic text-[24px] leading-[20px] tracking-[-0.48px] text-[#faf2f5]"
          >
            {loading ? <Loader2 className="size-6 animate-spin" /> : "Login"}
          </Button>
        </div>
      </form>
    </main>
  );
}
