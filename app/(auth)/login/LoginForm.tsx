"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { motion } from "framer-motion";
import { DoLogo } from "@/components/brand/DoLogo";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Toast, type ToastState } from "@/components/ui/Toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { pageVariants } from "@/lib/animations";
import type { Tables } from "@/lib/supabase/types";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setToast(null);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setLoading(false);
      setToast({ tone: "danger", message: error.message });
      return;
    }

    const { data: profileData } = await supabase.from("profiles").select("*").eq("email", email.toLowerCase()).single();
    const profile = profileData as Tables<"profiles"> | null;
    const requestedNext = searchParams.get("next");
    const fallback = profile?.role === "admin" ? "/admin/dashboard" : "/";
    router.replace(requestedNext || fallback);
    router.refresh();
  };

  return (
    <motion.main
      variants={pageVariants}
      initial="initial"
      animate="animate"
      className="grid min-h-screen place-items-center px-6 py-10"
    >
      <section className="w-full max-w-md">
        <DoLogo />
        <div className="glass-card mt-8 p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--do-orange)]">Secure Login</p>
          <h1 className="mt-3 font-display text-3xl font-bold">Enter your ExamDO account</h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            Student accounts are created by Do Originals teachers only.
          </p>

          <form className="mt-7 grid gap-4" onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <Button type="submit" disabled={loading} icon={<LogIn className="size-4" />}>
              {loading ? "Signing in..." : "Login"}
            </Button>
          </form>
        </div>
      </section>
      <Toast toast={toast} />
    </motion.main>
  );
}
