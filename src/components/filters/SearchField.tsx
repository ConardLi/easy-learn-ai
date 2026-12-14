import React, { useRef } from "react";
import { Search, X } from "lucide-react";

export interface SearchFieldProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  inDialog?: boolean;
}

export function SearchField({ placeholder, value, onChange, inDialog }: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);

  const clear = () => {
    onChange("");
    input.current?.focus({ preventScroll: true });
  };

  return (
    <div className={inDialog ? "relative" : "relative min-w-0 grow basis-full sm:basis-[270px]"}>
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-ink-secondary pointer-events-none"
        aria-hidden
      />
      <input
        ref={input}
        type="text"
        inputMode="search"
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape" && !inDialog && value) clear();
          if (event.key === "Enter" && !inDialog && window.matchMedia("(pointer: coarse)").matches) {
            input.current?.blur();
          }
        }}
        placeholder={placeholder}
        className={`w-full h-12 pl-11 pr-11 bg-white border-2 rounded-full text-base md:text-sm text-ink placeholder:text-ink/60 transition-colors focus:border-ink focus:outline-none focus:ring-2 focus:ring-butter focus:ring-offset-1 ${
          inDialog ? "border-ink/30" : "border-ink shadow-stamp"
        }`}
      />
      {value && (
        <button
          type="button"
          onClick={clear}
          aria-label="清除搜索"
          className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 grid place-items-center text-ink-secondary hover:text-ink hover:bg-ink/5 rounded-full transition-colors"
        >
          <X className="w-4 h-4" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}
