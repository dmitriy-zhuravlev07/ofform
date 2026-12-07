"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Select } from "@/components/ui/Select";
import { useAccount, useOrders } from "@/lib/account";
import { useHydrated } from "@/lib/cart";
import { emailError, required } from "@/lib/validate";
import styles from "./Help.module.css";

const TOPICS = ["An order", "A return", "Sizes", "A print", "Something else"];

export function ContactForm() {
  // the account is known only in the browser
  return useHydrated() ? <Form /> : <div className={styles.formWait} />;
}

function Form() {
  const asked = useSearchParams().get("order") ?? "";
  const account = useAccount();
  const orders = useOrders(account?.email);
  const [v, setV] = useState({ name: account?.first ?? "", email: account?.email ?? "", order: asked, text: "" });
  const [topic, setTopic] = useState(asked ? "A return" : TOPICS[0]);
  const [errors, setErrors] = useState<Partial<typeof v>>({});
  const [sent, setSent] = useState(false);

  const check = (x: typeof v) => ({
    name: required(x.name, "your name"),
    email: emailError(x.email),
    order: x.order && !/^(of-?)?\d{5}$/i.test(x.order.trim()) ? "It looks like OF-12345." : "",
    text: !x.text.trim() ? "Write what happened." : x.text.trim().length < 10 ? "A few more words, please." : "",
  });

  const bind = (k: keyof typeof v) => ({
    name: k,
    value: v[k],
    error: errors[k],
    onChange: (e: { target: { value: string } }) => {
      const next = { ...v, [k]: e.target.value };
      setV(next);
      if (errors[k]) setErrors({ ...errors, [k]: check(next)[k] });
    },
    onBlur: () => v[k] && setErrors({ ...errors, [k]: check(v)[k] }),
  });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const wrong = check(v);
    setErrors(wrong);
    const first = (["name", "email", "order", "text"] as const).find((k) => wrong[k]);
    if (first) return e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    setSent(true);
  };

  if (sent) {
    return (
      <div className={styles.sent} role="status">
        <Icon name="check" size={28} />
        <p>
          <strong>Thank you, {v.name.trim()}</strong>
          In a real shop the answer would come to {v.email.trim()} within a working day. This is a demo, so nothing was sent.
        </p>
        <Button
          variant="outline"
          onClick={() => {
            setSent(false);
            setV({ ...v, order: "", text: "" });
          }}
        >
          Write another
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={styles.form}>
      <Field label="Name" autoComplete="name" placeholder="Alex" {...bind("name")} />
      <Field label="Email" type="email" autoComplete="email" placeholder="name@mail.com" {...bind("email")} />
      <div>
        <p className={styles.fieldLabel}>About</p>
        <Select label="About" value={topic} options={TOPICS.map((value) => ({ value }))} onChange={setTopic} />
      </div>
      <Field label="Order" optional placeholder={orders[0]?.id ?? "OF-12345"} {...bind("order")} />
      <div className={styles.wide}>
        <TextField label="Message" rows={5} maxLength={1000} placeholder="What happened and what would make it right" {...bind("text")} />
      </div>
      <div className={styles.wide}>
        <Button type="submit">Send</Button>
      </div>
    </form>
  );
}
