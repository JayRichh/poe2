import { readFileSync } from "node:fs";
import { join } from "node:path";

import Link from "next/link";

import { ascendanciesByBaseClass } from "~/lib/ascendancies/data";

import treeVersion from "../../../public/data/passive-tree-version.json";

type NodesFile = { keystones: unknown[]; notables: unknown[]; ascendancies: unknown[] };

let counts: { keystones: number; notables: number; ascendancyNodes: number } | undefined;

/** Node counts straight from the shipped tree data, read once per server process. */
function treeCounts() {
  if (!counts) {
    const nodes = JSON.parse(
      readFileSync(join(process.cwd(), "public", "data", "nodes.json"), "utf8")
    ) as NodesFile;
    counts = {
      keystones: nodes.keystones.length,
      notables: nodes.notables.length,
      ascendancyNodes: nodes.ascendancies.length,
    };
  }
  return counts;
}

/** Server-rendered description of the planner, shown below the full-screen tree. */
export function SkillTreeAbout() {
  const { keystones, notables, ascendancyNodes } = treeCounts();

  return (
    <section className="border-t border-border/50 bg-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6 text-foreground/80">
        <h2 className="text-2xl font-semibold text-foreground">About the POE2 skill tree planner</h2>
        <p>
          Plan a Path of Exile 2 passive skill tree in your browser. Pick an ascendancy, allocate
          nodes, search the tree by name or stat, and track the stats your allocation adds. Undo,
          redo and reset are built in. Export the tree to a file, import a build file, or copy a
          share link that reopens the same tree.
        </p>
        <p>
          The tree data holds {keystones} keystones, {notables} notables and {ascendancyNodes}{" "}
          ascendancy nodes. It matches game version {treeVersion.gameVersion}, taken from the
          official GGG passive tree export ({treeVersion.source}).
        </p>
        <div>
          <h3 className="mb-3 text-lg font-semibold text-foreground">Ascendancies</h3>
          <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
            {ascendanciesByBaseClass.map(({ base, ascendancies }) => (
              <li key={base.id}>
                <span className="text-sm font-medium text-foreground">{base.name}</span>
                <ul className="mt-1 space-y-1">
                  {ascendancies.map((a) => (
                    <li key={a.id}>
                      <Link href={`/ascendancies/${a.id}`} className="text-primary hover:underline">
                        {a.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
