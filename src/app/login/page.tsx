import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import LoginForm from "../../components/forms/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your ChemFlow workspace.",
};

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-app-background">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5" aria-label="ChemFlow home">
          <Image
            src="/images/logo.png"
            alt=""
            width={34}
            height={34}
            priority
            className="h-8.5 w-8.5 rounded-lg object-cover"
          />
          <span className="text-base font-bold tracking-tight text-app-text-secondary">
            Chem<span className="text-app-accent">Flow</span>
          </span>
        </Link>
        <Link
          href="/"
          className="text-xs font-medium text-app-text-muted transition hover:text-app-text"
        >
          Back to home
        </Link>
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-68px)] w-full max-w-7xl items-center justify-center px-6 py-6">
        <section className="mx-auto w-full max-w-[340px] rounded-xl border border-app-border/60 bg-app-surface px-7 py-8 shadow-sm">
          <div className="mx-auto mb-6 max-w-[280px] text-center">
            <h1 className="text-2xl font-bold tracking-tight text-app-text">
              Sign in
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-app-text-muted">
              Enter your account details to continue.
            </p>
          </div>
          <LoginForm />
        </section>
      </div>
    </main>
  );
}