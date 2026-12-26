"use client";

import { Plus, Search, Trash2 } from "lucide-react";

import { useEffect, useMemo, useRef, useState } from "react";

import Link from "next/link";

import { BuildPlannerLayout } from "~/components/build-planner/BuildPlannerLayout";
import { Button } from "~/components/ui/Button";
import { Input } from "~/components/ui/Input";
import { Text } from "~/components/ui/Text";

import {
  MAX_SKILL_GROUPS,
  SUPPORT_SOCKETS,
  type SkillEntry,
  type SkillGroup,
  emptySkillGroup,
  filterSkills,
  parseSkills,
  readSkillGroups,
  skillTypeCounts,
} from "~/lib/build-planner/skills";
import { useBuildSection } from "~/lib/build-planner/useBuildSection";
import type { AllItemData } from "~/types/itemTypes";

/** The socket being filled: `support` is null for the skill gem itself. */
type Target = { group: number; support: number | null };

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50";

const socketClass = (selected: boolean, filled: boolean) =>
  `rounded-lg border-2 text-sm transition-colors ${focusRing} ${
    selected
      ? "border-primary bg-primary/5"
      : filled
        ? "border-primary/50 hover:bg-primary/5"
        : "border-dashed border-border/50 text-foreground/60 hover:border-primary/50"
  }`;

export default function SkillsPage() {
  const [skills, setSkills] = useState<SkillEntry[] | null>(null);
  const [supports, setSupports] = useState<SkillEntry[] | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [groups, setGroups] = useState<SkillGroup[]>(() => [emptySkillGroup()]);
  const [target, setTarget] = useState<Target>({ group: 0, support: null });

  const pickerRef = useRef<HTMLDivElement>(null);

  const pickingSupport = target.support !== null;

  useEffect(() => {
    let cancelled = false;
    fetch("/data/skills.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => !cancelled && setSkills(parseSkills(raw)))
      .catch(() => !cancelled && setSkills([]));
    return () => {
      cancelled = true;
    };
  }, []);

  // items.json is large, so it loads only once a support socket is selected.
  useEffect(() => {
    if (!pickingSupport || supports !== null) return;
    let cancelled = false;
    fetch("/data/items.json")
      .then((res) => (res.ok ? (res.json() as Promise<AllItemData>) : null))
      .then((data) => {
        if (cancelled) return;
        const gems = data?.Gems?.Support_Gems?.items ?? [];
        setSupports(
          gems
            .filter((gem) => gem.tabSource?.startsWith("Support Gems"))
            .map((gem) => ({ name: gem.name, type: "Support", stats: [] }))
        );
      })
      .catch(() => !cancelled && setSupports([]));
    return () => {
      cancelled = true;
    };
  }, [pickingSupport, supports]);

  const { save, saved } = useBuildSection<unknown>("skills", (stored) => {
    const restored = readSkillGroups(stored);
    if (restored.length > 0) setGroups(restored);
  });

  const typeCounts = useMemo(() => skillTypeCounts(skills ?? []), [skills]);
  const available = pickingSupport ? supports : skills;
  const results = useMemo(
    () => filterSkills(available ?? [], pickingSupport ? null : selectedType, query),
    [available, pickingSupport, selectedType, query]
  );

  const current = groups[target.group];
  const currentName = target.support === null ? current?.skill : current?.supports[target.support];
  const currentSkill = pickingSupport ? null : skills?.find((skill) => skill.name === currentName);

  const select = (next: Target) => {
    if ((next.support === null) !== (target.support === null)) setQuery("");
    setTarget(next);
  };

  /** Below lg the picker sits under every skill card, so bring it to the user. */
  const openPicker = (next: Target) => {
    select(next);
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    pickerRef.current?.focus({ preventScroll: true });
    pickerRef.current?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  };

  const assign = (name: string | null) =>
    setGroups((all) =>
      all.map((group, i) => {
        if (i !== target.group) return group;
        if (target.support === null) return { ...group, skill: name };
        return {
          ...group,
          supports: group.supports.map((gem, s) => (s === target.support ? name : gem)),
        };
      })
    );

  const addGroup = () => {
    setGroups((all) => [...all, emptySkillGroup()]);
    select({ group: groups.length, support: null });
  };

  const removeGroup = (index: number) => {
    const next = groups.filter((_, i) => i !== index);
    setGroups(next.length > 0 ? next : [emptySkillGroup()]);
    select({ group: 0, support: null });
  };

  const targetLabel =
    target.support === null
      ? `Skill ${target.group + 1}`
      : `Skill ${target.group + 1}, support socket ${target.support + 1}`;

  return (
    <BuildPlannerLayout
      title="Skills"
      description="Pick your skill gems and the support gems socketed into each one"
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/build-planner/import-export"
            className="inline-flex h-9 items-center whitespace-nowrap rounded-md border border-border px-3 text-sm font-medium transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Import / Export
          </Link>
          <Button variant="primary" size="sm" onClick={() => save({ groups })}>
            {saved ? "Saved!" : "Save"}
          </Button>
        </div>
      }
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 p-4 sm:p-6 md:p-8 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Text className="font-medium">Skill gems</Text>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setGroups([emptySkillGroup()]);
                select({ group: 0, support: null });
              }}
            >
              Clear All
            </Button>
          </div>
          <Text className="text-sm text-foreground/70">
            Each skill gem holds up to {SUPPORT_SOCKETS} support gems. Jeweller&apos;s Orbs add the
            sockets.
          </Text>

          {groups.map((group, g) => {
            const skillSelected = target.group === g && target.support === null;
            return (
              <div key={g} className="space-y-3 rounded-lg border border-border/50 p-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPicker({ group: g, support: null })}
                    aria-pressed={skillSelected}
                    aria-label={`Skill ${g + 1}: ${group.skill ?? "empty"}`}
                    className={`min-h-11 min-w-0 flex-1 px-3 py-2 text-left font-medium ${socketClass(skillSelected, group.skill !== null)}`}
                  >
                    {group.skill ?? "Choose a skill gem"}
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeGroup(g)}
                    aria-label={`Remove skill ${g + 1}`}
                    className="min-h-11 min-w-11 text-foreground/60 hover:text-error"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {group.supports.map((gem, s) => {
                    const selected = target.group === g && target.support === s;
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => openPicker({ group: g, support: s })}
                        aria-pressed={selected}
                        aria-label={`Skill ${g + 1} support socket ${s + 1}: ${gem ?? "empty"}`}
                        className={`min-h-14 break-words px-2 py-1 text-center ${socketClass(selected, gem !== null)}`}
                      >
                        {gem ?? "Support"}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {groups.length < MAX_SKILL_GROUPS && (
            <Button variant="outline" size="sm" onClick={addGroup}>
              <Plus className="mr-1 h-4 w-4" aria-hidden="true" /> Add skill
            </Button>
          )}
        </div>

        <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div
            ref={pickerRef}
            tabIndex={-1}
            role="group"
            aria-label={targetLabel}
            className={`scroll-mt-44 rounded-lg border border-primary/50 bg-primary/5 p-4 ${focusRing}`}
          >
            <Text className="font-medium">{targetLabel}</Text>
            <Text className="mt-2 text-sm text-foreground/70">
              {currentName ??
                (pickingSupport ? "Pick a support gem below." : "Pick a skill gem below.")}
            </Text>
            {currentSkill && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/80">
                {currentSkill.stats.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
            {currentName && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={() => {
                  assign(null);
                  pickerRef.current?.focus({ preventScroll: true });
                }}
              >
                Remove gem
              </Button>
            )}
          </div>

          <div className="space-y-4 rounded-lg border border-border/50 p-4">
            {!pickingSupport && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Skill type">
                {[{ type: null as string | null, count: skills?.length ?? 0 }, ...typeCounts].map(
                  ({ type, count }) => (
                    <button
                      key={type ?? "all"}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      aria-pressed={selectedType === type}
                      className={`min-h-9 rounded-lg px-3 py-1.5 text-sm transition-colors ${focusRing} ${
                        selectedType === type ? "bg-primary/10 text-primary" : "hover:bg-muted/50"
                      }`}
                    >
                      {type ?? "All"}{" "}
                      <span className="tabular-nums text-foreground/60">{count}</span>
                    </button>
                  )
                )}
              </div>
            )}

            <div className="relative">
              <Input
                type="search"
                placeholder={pickingSupport ? "Search support gems..." : "Search skills..."}
                className="pl-10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={pickingSupport ? "Search support gems" : "Search skills"}
              />
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40"
                aria-hidden="true"
              />
            </div>

            <p className="sr-only" role="status">
              {available === null ? "Loading gems" : `${results.length} gems`}
            </p>
            {available === null ? (
              <Text className="text-sm text-foreground/70">Loading gems…</Text>
            ) : available.length === 0 ? (
              <Text className="text-sm text-foreground/70">
                The gem list did not load. Reload the page to try again.
              </Text>
            ) : results.length === 0 ? (
              <Text className="text-sm text-foreground/70">No gems match.</Text>
            ) : (
              <ul className="max-h-[32rem] space-y-2 overflow-y-auto p-0.5">
                {results.map((gem) => (
                  <li key={gem.name}>
                    <button
                      type="button"
                      onClick={() => assign(gem.name)}
                      aria-pressed={gem.name === currentName}
                      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors hover:border-primary/50 ${focusRing} ${
                        gem.name === currentName ? "border-primary" : "border-border/50"
                      }`}
                    >
                      <span className="font-medium">{gem.name}</span>
                      <span className="text-foreground/60">{gem.type}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </BuildPlannerLayout>
  );
}
