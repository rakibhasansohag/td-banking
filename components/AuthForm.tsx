"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, signUp, startPreview } from "@/lib/actions/auth.actions";
import { authFormSchema } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import CustomInput from "./CustomInput";

export default function AuthForm({ type }: { type: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const register = type === "sign-up";
  const [pending, setPending] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const form = useForm({
    resolver: zodResolver(authFormSchema(type)),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  });

  const submit = form.handleSubmit(async ({ email, password, firstName, lastName }) => {
    if (pending || previewing) return;
    setPending(true);
    try {
      if (register) {
        await signUp({ email, password, name: `${firstName} ${lastName}`.trim() });
      } else {
        await signIn({ email, password });
      }
      router.replace("/");
      router.refresh();
    } catch {
      setPending(false);
      form.setError("root", {
        message: register
          ? "We couldn’t create your account. Check your details or try signing in."
          : "We couldn’t sign you in. Check your email and password and try again.",
      });
    }
  });

  return (
    <section aria-labelledby="auth-heading">
      <h1 id="auth-heading" className="text-3xl font-semibold tracking-tight text-gray-950 sm:text-4xl">
        {register ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-base leading-6 text-gray-600">
        {register ? "Try transfers and track spending with simulated money." : "Sign in to your TD Banking demo account."}
      </p>
      <Form {...form}>
        <form noValidate onSubmit={submit} aria-busy={pending} className="mt-7 space-y-5">
          {register && (
            <div className="grid gap-5 min-[400px]:grid-cols-2 min-[400px]:gap-4">
              <CustomInput control={form.control} name="firstName" label="First name" autoComplete="given-name" />
              <CustomInput control={form.control} name="lastName" label="Last name" autoComplete="family-name" />
            </div>
          )}
          <CustomInput control={form.control} name="email" label="Email address" autoComplete="username" placeholder="you@example.com" />
          <CustomInput control={form.control} name="password" label="Password" autoComplete={register ? "new-password" : "current-password"} />
          {form.formState.errors.root && (
            <p role="alert" className="text-sm text-red-700">{form.formState.errors.root.message}</p>
          )}
          <Button type="submit" disabled={pending || previewing} className="h-12 w-full gap-2 rounded-lg bg-blue-700 text-base font-semibold text-white hover:bg-blue-800 focus-visible:ring-blue-600">
            {pending && <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden />}
            {register ? (pending ? "Creating account…" : "Create account") : (pending ? "Signing in…" : "Sign in")}
          </Button>
        </form>
      </Form>
      {!register && (
        <div className="mt-3">
          <Button type="button" variant="outline" disabled={pending || previewing}
            className="h-12 w-full rounded-lg border-blue-200 text-base font-semibold text-blue-800 hover:bg-blue-50 focus-visible:ring-blue-600"
            onClick={async () => {
              setPreviewing(true);
              form.clearErrors();
              try {
                await startPreview();
                router.replace("/");
                router.refresh();
              } catch {
                setPreviewing(false);
                form.setError("root", { message: "Couldn’t open the demo. Please try again." });
              }
            }}>
            {previewing ? "Opening demo…" : "Try the demo"}
          </Button>
          <p className="mt-2 text-center text-xs leading-5 text-gray-600">Try a transfer without signing up. Your demo resets after 30 minutes.</p>
        </div>
      )}
      <p className="mt-6 text-center text-sm text-gray-600">
        {register ? "Already have an account?" : "New to TD Banking?"}{" "}
        <Link href={register ? "/sign-in" : "/sign-up"} className="font-semibold text-blue-700 underline-offset-4 hover:underline">
          {register ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </section>
  );
}
