import { useState, useEffect } from 'react';
import { parseCSV } from '../utils/csvParser';
import { buildGraph } from '../utils/graphUtils';

/**
 * Load CSV from a File object or a URL string, parse it, build graph.
 * Returns { nodes, edges, adjacency, loading, error }
 */
export function useGraphData(source) {
  const [state, setState] = useState({
    nodes: new Map(),
    edges: [],
    adjacency: new Map(),
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!source) return;
    setState((s) => ({ ...s, loading: true, error: null }));

    const load = async () => {
      try {
        let text;
        if (source instanceof File) {
          text = await source.text();
        } else {
          const res = await fetch(source);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          text = await res.text();
        }
        const rawEdges = parseCSV(text);
        const graph = buildGraph(rawEdges);
        setState({ ...graph, loading: false, error: null });
      } catch (err) {
        setState((s) => ({ ...s, loading: false, error: err.message }));
      }
    };

    load();
  }, [source]);

  return state;
}
