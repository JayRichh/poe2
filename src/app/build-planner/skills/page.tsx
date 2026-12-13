"use client";

import { Search } from "lucide-react";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import { BuildPlannerLayout } from "~/components/build-planner/BuildPlannerLayout";
import { Button } from "~/components/ui/Button";
import { Input } from "~/components/ui/Input";
import { Text } from "~/components/ui/Text";

import { filterSkills, parseSkills, type SkillEntry, skillTypeCounts } from "~/lib/build-planner/skills";
import { useBuildSection } from "~/lib/build-planner/useBuildSection";

const GEM_SLOTS = [
  { name: "Weapon", slots: 3 },
  { name: "Body Armour", slots: 6 },
  { name: "Helmet", slots: 4 },
  { name: "Gloves", slots: 4 },
  { name: "Boots", slots: 4 },
] as const;

type GemSlot = { itemId: string | null; name: string | null };

export default function SkillsPage() {
  // Categories, counts and search come from public/data/skills.json, nothing hardcoded.
  const [skills, setSkills] = useState<SkillEntry[] | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedSocket, setSelectedSocket] = useState<{ item: string; slot: number } | null>(null);
  const [gemSlots, setGemSlots] = useState<Record<string, GemSlot[]>>(() =>
    GEM_SLOTS.reduce(
      (acc, item) => ({
        ...acc,
        [item.name]: Array(item.slots).fill({ itemId: null, name: null }),
      }),
      {}
    )
  );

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

  const typeCounts = useMemo(() => skillTypeCounts(skills ?? []), [skills]);
  const results = useMemo(() => filterSkills(skills ?? [], selectedType, query), [skills, selectedType, query]);
  const selectedName = selectedSocket ? gemSlots[selectedSocket.item]?.[selectedSocket.slot]?.name : null;
  const selectedSkill = skills?.find((skill) => skill.name === selectedName) ?? null;

  const assignSkill = (skill: SkillEntry | null) => {
    if (!selectedSocket) return;
    setGemSlots((current) => ({
      ...current,
      [selectedSocket.item]: (current[selectedSocket.item] ?? []).map((slot, i) =>
        i === selectedSocket.slot ? { itemId: skill?.name ?? null, name: skill?.name ?? null } : slot
      ),
    }));
  };

  // Hydrate by overlaying stored sockets onto the default skeleton, so a build
  // shared from another version (or one missing a slot GEM_SLOTS later added)
  // can't leave `gemSlots[name]` undefined and crash the render below.
  const { save, saved } = useBuildSection<Record<string, GemSlot[]>>("skills", (stored) =>
    setGemSlots((current) => {
      if (typeof stored !== "object" || stored === null) return current;
      const merged: Record<string, GemSlot[]> = { ...current };
      for (const item of GEM_SLOTS) {
        const slots = (stored as Record<string, GemSlot[]>)[item.name];
        if (Array.isArray(slots)) merged[item.name] = slots;
      }
      return merged;
    })
  );

  const handleSave = () => save(gemSlots);

  return (
    <BuildPlannerLayout
      title="Skills"
      description="Configure your character's skills and gem setup"
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/build-planner/import-export"
            className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm font-medium transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Import / Export
          </Link>
          <Button variant="primary" size="sm" onClick={handleSave}>
            {saved ? "Saved!" : "Save"}
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Gem Slots */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Text className="font-medium">Sockets</Text>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setGemSlots(
                  GEM_SLOTS.reduce(
                    (acc, item) => ({
                      ...acc,
                      [item.name]: Array(item.slots).fill({ itemId: null, name: null }),
                    }),
                    {}
                  )
                );
                setSelectedSocket(null);
              }}
            >
              Clear All
            </Button>
          </div>
          {/* Issue #59: the per-item grid predates 1.0, where support gems socket into skill gems. */}
          <Text className="text-sm text-foreground/70">
            A note-taking grid, not the in-game layout: in Path of Exile 2 1.0 support gems go in the
            sockets of each skill gem, which this page does not model yet.
          </Text>
          {GEM_SLOTS.map((item) => (
            <div key={item.name} className="p-4 rounded-lg border border-border/50 space-y-4">
              <Text className="font-medium">{item.name}</Text>
              <div className="grid grid-cols-2 gap-4">
                {(gemSlots[item.name] ?? []).map((socket, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedSocket({ item: item.name, slot: i })}
                    className={`aspect-square rounded-lg border-2 flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                      selectedSocket?.item === item.name && selectedSocket?.slot === i
                        ? "border-primary bg-primary/5"
                        : socket.itemId
                          ? "border-solid border-primary/50 hover:bg-primary/5"
                          : "border-dashed border-border/50 hover:border-primary/50"
                    }`}
                    aria-label={`${item.name} socket ${i + 1}: ${socket.name ?? "empty"}`}
                    aria-pressed={selectedSocket?.item === item.name && selectedSocket?.slot === i}
                  >
                    <Text
                      className={`text-sm ${
                        socket.itemId ? "text-foreground" : "text-foreground/40"
                      }`}
                    >
                      {socket.name || "Empty Socket"}
                    </Text>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Skill browser: works from the skill data that exists */}
        <div className="space-y-6">
          <div
            className={`p-4 rounded-lg border transition-colors ${
              selectedSocket ? "border-primary/50 bg-primary/5" : "border-border/50"
            }`}
          >
            <Text className="font-medium">Selected Socket</Text>
            <Text className="text-sm text-foreground/70 mt-2">
              {selectedSocket
                ? `${selectedSocket.item} socket ${selectedSocket.slot + 1}: pick a skill below to place it here.`
                : "Select a socket, then pick a skill below."}
            </Text>
            {selectedSkill && (
              <div className="mt-3 space-y-2">
                <Text className="font-semibold">
                  {selectedSkill.name} <span className="text-sm font-normal text-foreground/70">· {selectedSkill.type}</span>
                </Text>
                <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/80">
                  {selectedSkill.stats.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <Button variant="ghost" size="sm" onClick={() => assignSkill(null)}>
                  Remove from socket
                </Button>
              </div>
            )}
          </div>

          <div className="p-4 rounded-lg border border-border/50 space-y-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Skill type">
              {[{ type: null as string | null, count: skills?.length ?? 0 }, ...typeCounts].map(({ type, count }) => (
                <button
                  key={type ?? "all"}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  aria-pressed={selectedType === type}
                  className={`min-h-9 rounded-lg px-3 py-1.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    selectedType === type ? "bg-primary/10 text-primary" : "hover:bg-muted/50"
                  }`}
                >
                  {type ?? "All"} <span className="tabular-nums text-foreground/60">{count}</span>
                </button>
              ))}
            </div>

            <div className="relative">
              <Input
                type="search"
                placeholder="Search skills..."
                className="pl-10"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search skills"
              />
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/40"
                aria-hidden="true"
              />
            </div>

            {skills === null ? (
              <Text className="text-sm text-foreground/70">Loading skills…</Text>
            ) : results.length === 0 ? (
              <Text className="text-sm text-foreground/70">No skills match.</Text>
            ) : (
              <ul className="space-y-2" aria-live="polite">
                {results.map((skill) => (
                  <li key={skill.name}>
                    <button
                      type="button"
                      onClick={() => assignSkill(skill)}
                      disabled={!selectedSocket}
                      className="flex w-full min-h-11 items-center justify-between gap-3 rounded-lg border border-border/50 px-3 py-2 text-left text-sm transition-colors hover:border-primary/50 disabled:cursor-default disabled:hover:border-border/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                    >
                      <span className="font-medium">{skill.name}</span>
                      <span className="text-foreground/60">{skill.type}</span>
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

