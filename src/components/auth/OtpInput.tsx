"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  length?: number;
  label?: string;
}

export function OtpInput({
  value,
  onChange,
  disabled = false,
  length = 8,
  label = "8-Digit Verification Code",
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  function updateAt(index: number, char: string) {
    const clean = char.replace(/\D/g, "");
    const next = [...digits];
    next[index] = clean.slice(-1);
    onChange(next.join(""));
    if (clean && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    inputsRef.current[focusIdx]?.focus();
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-semibold uppercase tracking-wider text-[#4A4958]">
        {label}
      </legend>
      <div
        className={cn(
          "grid gap-1.5 sm:gap-2",
          length === 6 ? "max-w-sm grid-cols-6" : "max-w-md grid-cols-8"
        )}
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputsRef.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${index + 1} of ${length}`}
            disabled={disabled}
            value={digit}
            onChange={(e) => updateAt(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={cn(
              "h-11 w-full rounded-xl border border-[#D1CCE6] bg-white text-center font-mono text-base font-bold text-[#111018] transition-colors sm:h-12 sm:text-lg",
              "focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20",
              "disabled:cursor-not-allowed disabled:bg-[#FAF9FE] disabled:opacity-60"
            )}
          />
        ))}
      </div>
    </fieldset>
  );
}
