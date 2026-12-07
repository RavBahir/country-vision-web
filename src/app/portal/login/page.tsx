"use client";

import { ArrowLeft, ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { showToast } from "@/components/CustomToast";
import { InputField, PasswordField } from "@/app/login/AuthCard";
import { useLoginUser } from "@/modules/auth/auth-api";
import { allRoutes } from "@/routes/routes";

export default function StaffLoginPage() {
  const router = useRouter();
  const loginUser = useLoginUser();
  const [remember, setRemember] = useState(true);
  const [status, setStatus] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loginUser.isPending) return;
    setStatus(null);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    loginUser.mutate(
      { email, password, remember },
      {
        onSuccess: () => {
          showToast({
            title: "Login successful",
            message: "You have successfully logged in!",
            type: "success",
          });
          router.replace(allRoutes.PORTAL + allRoutes.DASHBOARD);
        },
        onError: (error) => setStatus(error.message || "Something went wrong."),
      },
    );
  };

  return (
    <div className="grid min-h-screen place-items-center bg-[#FAF5EE] px-5 py-10 text-[#1F1A15]">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 text-sm text-[#1F1A15]/65 hover:text-[#1F1A15]"
        >
          <ArrowLeft size={16} /> Back to homepage
        </Link>

        <section
          aria-labelledby="staff-auth-title"
          className="rounded-[2rem] border border-[#E6D9C6] bg-white p-6 sm:p-9"
        >
          <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-2xl bg-[#1F1A15]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/images/logo.png" className="h-12 w-12" alt="" />
          </span>

          <h1 id="staff-auth-title" className="mt-4 text-4xl font-semibold tracking-tight">
            Staff sign in
          </h1>
          <p className="mt-1 max-w-lg text-sm leading-relaxed text-[#1F1A15]/60">
            Sign in to the Country Vision Portal to manage appointments, orders and customers.
          </p>

          <form className="mt-5 grid gap-5" onSubmit={onSubmit} noValidate>
            <InputField
              label="Email"
              name="email"
              type="email"
              placeholder="e.g. joe@example.com"
              autoComplete="username"
              icon={Mail}
            />
            <PasswordField autoComplete="current-password" />

            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 accent-[#1F1A15]"
                />
                Remember me
              </label>
              <Link
                href={allRoutes.FORGOT_PASSWORD}
                className="border-b border-[#8A6A4A]/50 font-medium"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loginUser.isPending}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#1F1A15] text-[15px] font-medium text-white transition-colors hover:bg-[#3a3027] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loginUser.isPending ? "Please wait…" : "Sign in to the portal"}
              {!loginUser.isPending && <ArrowRight size={17} />}
            </button>

            {status && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {status}
              </p>
            )}
          </form>

          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-[#1F1A15]/55">
            <Lock size={14} /> 256-bit encrypted
          </p>

          <p className="mt-4 text-center text-sm text-[#1F1A15]/55">
            Not staff?{" "}
            <Link href={allRoutes.LOGIN} className="border-b border-[#8A6A4A]/50 font-medium text-[#1F1A15]">
              Sign in as a patient
            </Link>
          </p>
        </section>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-[#1F1A15]/45">
          <ShieldCheck size={13} /> For Country Vision staff only
        </p>
      </div>
    </div>
  );
}
