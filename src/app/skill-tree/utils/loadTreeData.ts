import { NodeDataJSON, NodeType, NodesJSON, TreeData, TreeNodeData } from "../components/TreeViewer/data";
import { cleanStatLines, keywordsForLines, skillsForLines } from "./textHighlighting";

async function fetchJson<T>(path: string): Promise<T> {
  try {
    const response = await fetch(path, {
      next: {
        revalidate: false,
        tags: ["skill-tree-data"],
      },
      cache: "force-cache",
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to load ${path} (${response.status})`);
    }

    const data = await response.json();
    if (!data) {
      throw new Error(`No data returned from ${path}`);
    }

    return data;
  } catch (error) {
    console.error(`Error fetching ${path}:`, error);
    throw error;
  }
}

function validateNodeData(data: any): data is NodesJSON {
  return (
    data &&
    typeof data === "object" &&
    Array.isArray(data.keystones) &&
    Array.isArray(data.notables) &&
    Array.isArray(data.smalls) &&
    Array.isArray(data.ascendancies)
  );
}

interface BaseNode {
  id: string;
  x: number;
  y: number;
  kind: "keystone" | "notable" | "small";
  class?: string;
}

function enrichNode(
  nodeId: string,
  position: { x: number; y: number },
  type: NodeType,
  ascendancy: string | null,
  descriptions: NodeDataJSON
): TreeNodeData {
  const nodeDesc = descriptions[nodeId];
  const lines = cleanStatLines(nodeDesc?.stats ?? []);

  return {
    id: nodeId,
    type,
    position,
    name: nodeDesc?.name ?? nodeId,
    description: lines,
    skills: skillsForLines(lines),
    keywords: keywordsForLines(lines),
    connections: [],
    ascendancy,
  };
}

export function mapNodeType(kind: string, id = ""): NodeType {
  // The export marks masteries only by id ("mastery_life135"); "Temporal Mastery" is a notable.
  if (id.startsWith("mastery_")) return "mastery";
  switch (kind) {
    case "keystone":
      return "keystone";
    case "notable":
      return "notable";
    default:
      return "normal";
  }
}

export async function loadTreeData(): Promise<TreeData> {
  try {
    // Load all required data files
    try {
      // Earlier builds cached a 2 MB copy of the old tree shape here; free it.
      globalThis.window?.sessionStorage.removeItem("skill-tree-data");
    } catch {
      // Storage can be unavailable; nothing to free.
    }

    // Skill and keyword text is bundled through textHighlighting.ts, so only the node files are fetched.
    const [nodesData, descriptions] = await Promise.all([
      fetchJson<NodesJSON>("/data/nodes.json"),
      fetchJson<NodeDataJSON>("/data/nodes_desc.json"),
    ]);

    // Validate node data
    if (!validateNodeData(nodesData)) {
      throw new Error("Invalid nodes data structure");
    }

    // Create enriched data
    const enrichedData: TreeData = {
      // null prototype: ids like "constructor" or "__proto__" must not resolve to inherited members
      nodes: Object.create(null) as TreeData["nodes"],
    };

    // Flatten and process all node types
    const allNodes = [
      ...nodesData.keystones.map((n: BaseNode) => ({ ...n, type: mapNodeType(n.kind, n.id) })),
      ...nodesData.notables.map((n: BaseNode) => ({ ...n, type: mapNodeType(n.kind, n.id) })),
      ...nodesData.smalls.map((n: BaseNode) => ({ ...n, type: mapNodeType(n.kind, n.id) })),
      ...nodesData.ascendancies.map((n: BaseNode) => ({ ...n, type: mapNodeType(n.kind, n.id) })),
    ];

    // Process nodes
    allNodes.forEach((node) => {
      try {
        enrichedData.nodes[node.id] = enrichNode(
          node.id,
          { x: node.x, y: node.y },
          node.type,
          node.class || null,
          descriptions
        );
      } catch (error) {
        console.error(`Error processing node ${node.id}:`, error);
      }
    });

    // Add connections
    if (nodesData.connections) {
      nodesData.connections.forEach(([from, to]: [string, string]) => {
        if (enrichedData.nodes[from]) {
          enrichedData.nodes[from].connections.push(to);
        }
        if (enrichedData.nodes[to]) {
          enrichedData.nodes[to].connections.push(from);
        }
      });
    }

    // Validate enriched data
    if (Object.keys(enrichedData.nodes).length === 0) {
      throw new Error("No valid nodes after processing");
    }

    return enrichedData;
  } catch (error) {
    console.error("Error loading tree data:", error);
    throw error;
  }
}
