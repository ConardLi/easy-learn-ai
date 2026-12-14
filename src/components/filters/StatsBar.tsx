import React from "react";

interface StatsBarProps {
  label: string;
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  extras: { label: string; value: number }[];
}

export function StatsBar({ label, totalCount, filteredCount, hasActiveFilters, extras }: StatsBarProps) {
  const items = [{ label, value: totalCount }, ...extras];
  return (
    <dl className="mb-5 flex items-center justify-between sm:justify-start sm:gap-10">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col-reverse gap-1 sm:flex-row-reverse sm:items-baseline sm:gap-2">
          <dt className="text-xs font-semibold text-ink-secondary sm:text-sm">{item.label}</dt>
          <dd className="font-display text-2xl font-extrabold leading-none tabular-nums sm:text-3xl">{item.value}</dd>
        </div>
      ))}
      {hasActiveFilters && (
        <div aria-live="polite" className="flex flex-col-reverse gap-1 text-[#136958] sm:flex-row-reverse sm:items-baseline sm:gap-2">
          <dt className="text-xs font-bold sm:text-sm">筛选结果</dt>
          <dd className="font-display text-2xl font-extrabold leading-none tabular-nums sm:text-3xl">{filteredCount}</dd>
        </div>
      )}
    </dl>
  );
}
