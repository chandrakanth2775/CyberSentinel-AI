
"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function changeMode(nextMode: "signin" | "register") {
    setMode(nextMode);
    setError("");
    setMessage("");
    setOtp("");
    setOtpSent(false);
    setOtpVerified(false);
    setPassword("");
  }

  function changeEmail(value: string) {
    setEmail(value);
    setOtp("");
    setOtpSent(false);
    setOtpVerified(false);
    setError("");
    setMessage("");
  }

  async function sendOtp() {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/register/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to send verification code."
        );
      }

      setOtpSent(true);
      setOtpVerified(false);
      setOtp("");
      setMessage(
        "A six-digit verification code has been sent. Check your inbox."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send verification code."
      );
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/register/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Email verification failed."
        );
      }

      setOtpVerified(true);
      setMessage("Email verified. You can now create your account.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Email verification failed."
      );
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (mode === "register") {
        if (!otpVerified) {
          throw new Error(
            "Verify your email before creating an account."
          );
        }

        const response = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Registration failed.");
        }

        setMessage("Account created. Signing you in...");
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: "/",
      });

      if (result?.error) {
        throw new Error("Email or password is incorrect.");
      }

      window.location.assign("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to continue. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function googleLogin() {
    setBusy(true);
    setError("");
    await signIn("google", { callbackUrl: "/" });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <section className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
        <p className="text-xs font-semibold tracking-[.25em] text-emerald-400">
          BLACKSHIELD
        </p>

        <h1 className="mt-3 text-3xl font-bold">
          CyberSentinel AI
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Secure access to your security operations workspace.
        </p>

        <div className="mt-7 grid grid-cols-2 rounded-xl bg-slate-950 p-1 text-sm">
          <button
            type="button"
            onClick={() => changeMode("signin")}
            className={`rounded-lg p-2 ${
              mode === "signin"
                ? "bg-slate-800 text-white"
                : "text-slate-400"
            }`}
          >
            Sign in
          </button>

          <button
            type="button"
            onClick={() => changeMode("register")}
            className={`rounded-lg p-2 ${
              mode === "register"
                ? "bg-slate-800 text-white"
                : "text-slate-400"
            }`}
          >
            Create account
          </button>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={googleLogin}
          className="mt-5 w-full rounded-xl border border-slate-700 bg-white px-4 py-3 font-semibold text-slate-900 disabled:opacity-60"
        >
          Continue with Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-slate-700" />
          <span>OR WITH EMAIL</span>
          <span className="h-px flex-1 bg-slate-700" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === "register" && (
            <label className="block text-sm text-slate-300">
              Name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={80}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3"
                placeholder="Your name"
              />
            </label>
          )}

          <label className="block text-sm text-slate-300">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => changeEmail(e.target.value)}
              maxLength={254}
              autoComplete="email"
              disabled={otpVerified}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 disabled:opacity-60"
              placeholder="you@example.com"
            />
          </label>

          {mode === "register" && (
            <div className="space-y-3">
              {!otpVerified && (
                <button
                  type="button"
                  disabled={busy || !email.trim()}
                  onClick={sendOtp}
                  className="w-full rounded-xl border border-emerald-700 px-4 py-3 text-sm font-semibold text-emerald-300 hover:bg-emerald-950/50 disabled:opacity-50"
                >
                  {busy
                    ? "Please wait..."
                    : otpSent
                      ? "Resend verification code"
                      : "Send email verification code"}
                </button>
              )}

              {otpSent && !otpVerified && (
                <div className="space-y-3">
                  <label className="block text-sm text-slate-300">
                    Six-digit email OTP
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) =>
                        setOtp(
                          e.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 tracking-[.35em]"
                      placeholder="000000"
                    />
                  </label>

                  <button
                    type="button"
                    disabled={busy || otp.length !== 6}
                    onClick={verifyOtp}
                    className="w-full rounded-xl bg-slate-700 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-600 disabled:opacity-50"
                  >
                    {busy ? "Please wait..." : "Verify email"}
                  </button>
                </div>
              )}

              {otpVerified && (
                <p className="rounded-lg border border-emerald-900 bg-emerald-950/50 p-3 text-sm text-emerald-300">
                  ✓ Email address verified
                </p>
              )}
            </div>
          )}

          {(mode === "signin" || otpVerified) && (
            <label className="block text-sm text-slate-300">
              Password
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  mode === "register"
                    ? "new-password"
                    : "current-password"
                }
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3"
                placeholder="At least 8 characters"
              />
            </label>
          )}

          {mode === "register" && otpVerified && (
            <p className="text-xs text-slate-500">
              Use at least 8 characters, including uppercase,
              lowercase and a number.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-950 p-3 text-sm text-red-300"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              role="status"
              className="rounded-lg bg-emerald-950 p-3 text-sm text-emerald-300"
            >
              {message}
            </p>
          )}

          {(mode === "signin" || otpVerified) && (
            <button
              disabled={busy}
              className="w-full rounded-xl bg-emerald-400 px-4 py-3 font-bold text-slate-950 disabled:opacity-60"
            >
              {busy
                ? "Please wait..."
                : mode === "signin"
                  ? "Sign in"
                  : "Create verified account"}
            </button>
          )}
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Authorized defensive security use only.
        </p>
      </section>
    </main>
  );
}
