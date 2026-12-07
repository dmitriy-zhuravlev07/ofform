"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Check, Field } from "@/components/ui/Field";
import { emailTaken, register, signIn, type AuthMode } from "@/lib/account";
import { notify } from "@/lib/cart";
import { emailError, passwordError, required } from "@/lib/validate";
import styles from "./AuthForm.module.css";

type Values = { first: string; last: string; email: string; password: string };
type Errors = Partial<Record<keyof Values, string>>;

const check = (v: Values, mode: AuthMode): Errors => {
  const e: Errors = { email: emailError(v.email), password: passwordError(v.password) };
  if (mode === "new") {
    e.first = required(v.first, "your first name");
    if (!e.email && emailTaken(v.email)) e.email = "There is an account with this email. Sign in instead.";
  }
  return e;
};

export function AuthForm({ start = "in", email = "", onDone }: { start?: AuthMode; email?: string; onDone?: () => void }) {
  const [mode, setMode] = useState<AuthMode>(start);
  const [v, setV] = useState<Values>({ first: "", last: "", email, password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [news, setNews] = useState(false);
  const [forgot, setForgot] = useState(false);

  const set = (k: keyof Values) => ({
    value: v[k],
    error: errors[k],
    onChange: (e: { target: { value: string } }) => {
      const next = { ...v, [k]: e.target.value };
      setV(next);
      if (errors[k]) setErrors({ ...errors, [k]: check(next, mode)[k] });
    },
    onBlur: () => v[k] && setErrors({ ...errors, [k]: check(v, mode)[k] }),
  });

  const turn = (m: AuthMode) => {
    setMode(m);
    setErrors({});
    setForgot(false);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const wrong = check(v, mode);
    setErrors(wrong);
    const first = (["first", "last", "email", "password"] as const).find((k) => wrong[k]);
    if (first) return e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
    if (mode === "new") register({ ...v, news });
    else {
      signIn(v.email);
      notify({ title: "Signed in", detail: v.email.trim() });
    }
    onDone?.();
  };

  const remind = () => {
    const wrong = emailError(v.email);
    setErrors({ email: wrong });
    setForgot(!wrong);
  };

  return (
    <div className={styles.auth}>
      <div className={styles.tabs} role="group" aria-label="Account">
        <button type="button" aria-pressed={mode === "in"} onClick={() => turn("in")}>
          Sign in
        </button>
        <button type="button" aria-pressed={mode === "new"} onClick={() => turn("new")}>
          Create account
        </button>
      </div>

      <form onSubmit={submit} noValidate className={styles.form}>
        {mode === "new" && (
          <div className={styles.pair}>
            <Field label="First name" name="first" autoComplete="given-name" placeholder="Alex" {...set("first")} />
            <Field label="Last name" name="last" autoComplete="family-name" placeholder="Rivera" optional {...set("last")} />
          </div>
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="name@mail.com" {...set("email")} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete={mode === "new" ? "new-password" : "current-password"}
          placeholder="Eight characters or more"
          {...set("password")}
        />

        {mode === "new" ? (
          <Check label="Write to me about new drops" checked={news} onChange={setNews} />
        ) : forgot ? (
          <p className={styles.note} role="status">
            A real shop would now send a link to {v.email.trim()}. Here any password of eight characters works.
          </p>
        ) : (
          <button type="button" className={styles.link} onClick={remind}>
            Forgot the password?
          </button>
        )}

        <Button type="submit" block className={styles.go}>
          {mode === "new" ? "Create account" : "Sign in"}
        </Button>
        <p className={styles.demo}>Demo shop: any email and any password of eight characters work. The password is not stored, please do not use a real one.</p>
      </form>
    </div>
  );
}
