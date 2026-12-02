"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { Delete } from "lucide-react";
import { loginWithPasscode } from "@/actions/auth";
import { cn } from "cn";

const KEYS = [
  { digit: "1", letters: "" },
  { digit: "2", letters: "ABC" },
  { digit: "3", letters: "DEF" },
  { digit: "4", letters: "GHI" },
  { digit: "5", letters: "JKL" },
  { digit: "6", letters: "MNO" },
  { digit: "7", letters: "PQRS" },
  { digit: "8", letters: "TUV" },
  { digit: "9", letters: "WXYZ" },
] as const;

export function LoginForm() {
  const [state, action, pending] = useActionState(loginWithPasscode, { error: null });
  const [digits, setDigits] = useState("");
  const [wasPending, setWasPending] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  if (pending !== wasPending) {
    setWasPending(pending);
    if (!pending && state.error) {
      setDigits("");
      setShakeKey((key) => key + 1);
    }
  }

  const append = useCallback(
    (digit: string) => {
      if (pending) return;
      setDigits((current) => (current.length >= 6 ? current : current + digit));
    },
    [pending],
  );

  const remove = useCallback(() => {
    if (pending) return;
    setDigits((current) => current.slice(0, -1));
  }, [pending]);

  const submittedRef = useRef("");

  useEffect(() => {
    if (digits.length !== 6) {
      submittedRef.current = "";
      return;
    }
    if (submittedRef.current === digits) return;
    submittedRef.current = digits;
    formRef.current?.requestSubmit();
  }, [digits]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        append(event.key);
      } else if (event.key === "Backspace") {
        event.preventDefault();
        remove();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [append, remove]);

  const locked = pending || digits.length === 6;

  return (
    <form
      ref={formRef}
      action={action}
      className="flex flex-1 flex-col items-center justify-center gap-8 py-8"
    >
      <input type="hidden" name="passcode" value={digits} />
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="flex size-16 items-center justify-center rounded-[22px] bg-gold text-2xl font-semibold text-[#3a2a14] shadow-sm">
          $
        </span>
        <div className="flex flex-col items-center gap-3">
          <h1 className="text-[28px] font-semibold tracking-tight">Two Loonies</h1>
          <p className="text-[17px]">Enter Passcode</p>
          <div
            key={shakeKey}
            className={cn("flex gap-4", shakeKey > 0 && "passcode-shake")}
            aria-label={`${digits.length} of 6 digits entered`}
          >
            {Array.from({ length: 6 }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "size-3 rounded-full border-2 border-foreground",
                  index < digits.length && "bg-foreground",
                )}
              />
            ))}
          </div>
          <p className="min-h-5 max-w-xs text-center text-sm text-destructive" role="status">
            {pending ? <span className="text-muted-foreground">Checking…</span> : state.error}
          </p>
        </div>
      </div>

      <div className="grid w-full max-w-[320px] grid-cols-3 justify-items-center gap-x-6 gap-y-3.5 select-none">
        {KEYS.map((key) => (
          <KeypadButton
            key={key.digit}
            digit={key.digit}
            letters={key.letters}
            disabled={locked}
            onPress={append}
          />
        ))}
        <span />
        <KeypadButton digit="0" letters="" disabled={locked} onPress={append} />
        <button
          type="button"
          aria-label="Delete"
          disabled={locked || digits.length === 0}
          onClick={remove}
          className="flex size-[76px] items-center justify-center text-foreground disabled:opacity-30"
        >
          <Delete className="size-8" strokeWidth={1.75} />
        </button>
      </div>
    </form>
  );
}

function KeypadButton({
  digit,
  letters,
  disabled,
  onPress,
}: {
  digit: string;
  letters: string;
  disabled: boolean;
  onPress: (digit: string) => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={digit}
      onClick={() => onPress(digit)}
      className="flex size-[76px] flex-col items-center justify-center rounded-full bg-black/5 text-foreground transition-transform active:scale-[0.97] active:bg-foreground active:text-background disabled:opacity-50 dark:bg-white/12"
    >
      <span className={cn("text-[32px] leading-none font-light", letters && "-mt-1")}>{digit}</span>
      <span className="mt-0.5 h-2.5 text-[9px] font-semibold tracking-[0.18em]">
        {letters}
      </span>
    </button>
  );
}
