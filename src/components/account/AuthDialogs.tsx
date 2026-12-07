"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { AUTH_OPEN, useAccount, WELCOME_OPEN, type AuthMode } from "@/lib/account";
import { AuthForm } from "./AuthForm";
import styles from "./AuthDialogs.module.css";

/** Sign-in popup and the one after registration that explains the demo */
export function AuthDialogs() {
  const auth = useRef<HTMLDialogElement>(null);
  const welcome = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<AuthMode | null>(null);
  const account = useAccount();
  const path = usePathname();

  useEffect(() => {
    const onAuth = (e: Event) => {
      setMode((e as CustomEvent<AuthMode>).detail);
      if (!auth.current?.open) auth.current?.showModal();
    };
    const onWelcome = () => {
      auth.current?.close();
      if (!welcome.current?.open) welcome.current?.showModal();
    };
    window.addEventListener(AUTH_OPEN, onAuth);
    window.addEventListener(WELCOME_OPEN, onWelcome);
    return () => {
      window.removeEventListener(AUTH_OPEN, onAuth);
      window.removeEventListener(WELCOME_OPEN, onWelcome);
    };
  }, []);

  useEffect(() => {
    auth.current?.close();
    welcome.current?.close();
  }, [path]);

  return (
    <>
      <Drawer ref={auth} title="Account" sheet narrow onClose={() => setMode(null)}>
        {mode && <AuthForm start={mode} onDone={() => auth.current?.close()} />}
      </Drawer>

      <Drawer ref={welcome} title="You are in" sheet narrow>
        <div className={styles.welcome}>
          <p className={styles.big}>Welcome{account ? `, ${account.first}` : ""}</p>
          <p>In a real shop an account would have been created now and a letter would be on its way to {account?.email}.</p>
          <p>This is a portfolio project. The profile comes with two sample orders and an address in it, and is gone when you close the tab. Your password was not saved.</p>
          <div className={styles.actions}>
            <Button href="/account">
              Open my account
            </Button>
            <Button variant="outline" onClick={() => welcome.current?.close()}>
              Stay here
            </Button>
          </div>
        </div>
      </Drawer>
    </>
  );
}
