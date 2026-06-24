import { Request, Response } from "express";
import ChallengeResponse from "../models/ChallengeResponse.js";

// Standard assessment identities
const DEFAULT_USER_ID = "partha_dey_22102004";
const DEFAULT_EMAIL_ID = "deypartha222004@gmail.com";
const DEFAULT_ROLL_NUMBER = "2110990000";

/**
 * Handles the graph structure calculations and saves results to MongoDB
 */
export const processGraphData = async (req: Request, res: Response) => {
  try {
    const { data, user_id: req_user_id, email_id: req_email_id, college_roll_number: req_roll } = req.body;

    const user_id = req_user_id || DEFAULT_USER_ID;
    const email_id = req_email_id || DEFAULT_EMAIL_ID;
    const college_roll_number = req_roll || DEFAULT_ROLL_NUMBER;

    // Validate request structure
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        user_id,
        email_id,
        college_roll_number,
        hierarchies: [],
        invalid_entries: [],
        duplicate_edges: [],
        summary: { total_trees: 0, total_cycles: 0, largest_tree_root: "" },
        error: "Invalid request payload. 'data' must be an array of relationship strings."
      });
    }

    const invalid_entries: string[] = [];
    const duplicate_edges_set = new Set<string>();
    const seen_edges = new Set<string>();
    const valid_edges: { parent: string; child: string; original: string }[] = [];

    // 1. Process Format Validation & Duplicate Edges
    for (const entry of data) {
      if (typeof entry !== "string") {
        invalid_entries.push(String(entry));
        continue;
      }

      const trimmed = entry.trim();

      // Enforce the uppercase pattern X->Y
      const match = trimmed.match(/^([A-Z])->([A-Z])$/);
      if (!match) {
        invalid_entries.push(entry);
        continue;
      }

      const parent = match[1];
      const child = match[2];

      // Self-loop validation
      if (parent === child) {
        invalid_entries.push(entry);
        continue;
      }

      const edgeKey = `${parent}->${child}`;
      if (seen_edges.has(edgeKey)) {
        duplicate_edges_set.add(edgeKey);
      } else {
        seen_edges.add(edgeKey);
        valid_edges.push({ parent, child, original: entry });
      }
    }

    const duplicate_edges = Array.from(duplicate_edges_set);

    // 2. Diamond / Multi-parent Edge Elimination
    // First encountered parent wins; subsequent ones are silently discarded.
    const childToParent = new Map<string, string>();
    const retained_edges: { parent: string; child: string }[] = [];

    for (const edge of valid_edges) {
      if (childToParent.has(edge.child)) {
        continue; // discard multi-parent silently
      } else {
        childToParent.set(edge.child, edge.parent);
        retained_edges.push({ parent: edge.parent, child: edge.child });
      }
    }

    // 3. Find Connected Components of the undirected graph
    const allNodes = new Set<string>();
    for (const edge of retained_edges) {
      allNodes.add(edge.parent);
      allNodes.add(edge.child);
    }

    const undirectedAdj = new Map<string, string[]>();
    for (const node of allNodes) {
      undirectedAdj.set(node, []);
    }
    for (const edge of retained_edges) {
      undirectedAdj.get(edge.parent)!.push(edge.child);
      undirectedAdj.get(edge.child)!.push(edge.parent);
    }

    const visitedNodes = new Set<string>();
    const components: string[][] = [];

    for (const node of allNodes) {
      if (!visitedNodes.has(node)) {
        const component: string[] = [];
        const queue: string[] = [node];
        visitedNodes.add(node);

        while (queue.length > 0) {
          const curr = queue.shift()!;
          component.push(curr);
          const neighbors = undirectedAdj.get(curr) || [];
          for (const neighbor of neighbors) {
            if (!visitedNodes.has(neighbor)) {
              visitedNodes.add(neighbor);
              queue.push(neighbor);
            }
          }
        }
        components.push(component);
      }
    }

    // Sort components chronologically by appearance in initial dataset
    const componentsWithMinIndex = components.map(comp => {
      const nodeSet = new Set(comp);
      let minIdx = Infinity;
      for (let i = 0; i < data.length; i++) {
        const entry = data[i];
        if (typeof entry === "string") {
          const trimmed = entry.trim();
          const match = trimmed.match(/^([A-Z])->([A-Z])$/);
          if (match) {
            const p = match[1];
            const c = match[2];
            if (nodeSet.has(p) || nodeSet.has(c)) {
              minIdx = Math.min(minIdx, i);
              break;
            }
          }
        }
      }
      return { comp, minIdx };
    });

    componentsWithMinIndex.sort((a, b) => a.minIdx - b.minIdx);
    const sortedComponents = componentsWithMinIndex.map(x => x.comp);

    // 4. Build Directed Adjacency & Analyze Components
    const directedAdj: Record<string, string[]> = {};
    for (const node of allNodes) {
      directedAdj[node] = [];
    }
    for (const edge of retained_edges) {
      directedAdj[edge.parent].push(edge.child);
    }

    const hierarchies: any[] = [];
    let total_trees = 0;
    let total_cycles = 0;
    let maxDepth = -1;
    let largest_tree_root = "";

    for (const component of sortedComponents) {
      const inDegree: Record<string, number> = {};
      for (const node of component) {
        inDegree[node] = 0;
      }
      for (const edge of retained_edges) {
        if (inDegree[edge.child] !== undefined) {
          inDegree[edge.child]++;
        }
      }

      const roots = component.filter(node => inDegree[node] === 0);

      let rootNode = "";
      let hasCycle = false;

      if (roots.length === 1) {
        rootNode = roots[0];
      } else if (roots.length === 0) {
        const sortedNodes = [...component].sort();
        rootNode = sortedNodes[0];
        hasCycle = true;
      } else {
        rootNode = roots.sort()[0];
      }

      if (!hasCycle) {
        hasCycle = hasDirectedCycle(component, directedAdj);
      }

      if (hasCycle) {
        total_cycles++;
        hierarchies.push({
          root: rootNode,
          tree: {},
          has_cycle: true
        });
      } else {
        total_trees++;

        const depth = calculateDepth(rootNode, directedAdj);
        const treeObj = buildNestedTree(rootNode, directedAdj);

        hierarchies.push({
          root: rootNode,
          tree: treeObj,
          depth: depth
        });

        if (depth > maxDepth) {
          maxDepth = depth;
          largest_tree_root = rootNode;
        } else if (depth === maxDepth) {
          if (rootNode < largest_tree_root) {
            largest_tree_root = rootNode;
          }
        }
      }
    }

    const responsePayload = {
      user_id,
      email_id,
      college_roll_number,
      hierarchies,
      invalid_entries,
      duplicate_edges,
      summary: {
        total_trees,
        total_cycles,
        largest_tree_root: total_trees > 0 ? largest_tree_root : ""
      }
    };

    // 5. Save the transaction log asynchronously to MongoDB if available
    try {
      await ChallengeResponse.create({
        user_id,
        email_id,
        college_roll_number,
        input_data: data,
        hierarchies,
        invalid_entries,
        duplicate_edges,
        summary: responsePayload.summary
      });
    } catch (saveError) {
      console.warn("⚠️ Could not write transaction log to MongoDB (skipping save):", saveError);
    }

    return res.json(responsePayload);

  } catch (err: any) {
    console.error("Endpoint handling exception:", err);
    return res.status(500).json({ error: "Internal Server Error", message: err.message });
  }
};

// Cycle check
function hasDirectedCycle(nodes: string[], adj: Record<string, string[]>): boolean {
  const visited = new Map<string, "white" | "gray" | "black">();
  for (const node of nodes) {
    visited.set(node, "white");
  }

  function dfs(u: string): boolean {
    visited.set(u, "gray");
    const children = adj[u] || [];
    for (const v of children) {
      const state = visited.get(v);
      if (state === "gray") return true;
      if (state === "white" && dfs(v)) return true;
    }
    visited.set(u, "black");
    return false;
  }

  for (const node of nodes) {
    if (visited.get(node) === "white") {
      if (dfs(node)) return true;
    }
  }
  return false;
}

// Depth count
function calculateDepth(u: string, adj: Record<string, string[]>): number {
  const children = adj[u] || [];
  if (children.length === 0) return 1;
  let maxChildDepth = 0;
  for (const child of children) {
    maxChildDepth = Math.max(maxChildDepth, calculateDepth(child, adj));
  }
  return 1 + maxChildDepth;
}

// Tree building
function buildNestedTree(u: string, adj: Record<string, string[]>): Record<string, any> {
  const children = [...(adj[u] || [])].sort();
  const subTree: Record<string, any> = {};
  for (const child of children) {
    const childTree = buildNestedTree(child, adj);
    subTree[child] = childTree[child];
  }
  return { [u]: subTree };
}
