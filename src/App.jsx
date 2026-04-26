import { useState, useEffect, useRef } from 'react';
import { useGraphData } from './hooks/useGraphData';
import { useSphereLayout } from './hooks/useSphereLayout';
import { useHierarchy } from './hooks/useHierarchy';
import { Scene } from './components/Scene';
import { InfoPanel } from './components/InfoPanel';
import { Toolbar } from './components/Toolbar';
import { SearchPanel } from './components/SearchPanel';

const DEFAULT_CSV = '/data.csv';

export default function App() {
  const [csvSource, setCsvSource] = useState(DEFAULT_CSV);
  const [selectedId, setSelectedId] = useState(null);
  const [depth, setDepth] = useState(2);
  const [sphereOpacity, setSphereOpacity] = useState(0.08);
  const didAutoSelect = useRef(false); // track per-csv initial auto-selection

  const { nodes, edges, adjacency, loading, error } = useGraphData(csvSource);
  const positionedNodes = useSphereLayout(nodes);
  const { visibleNodes, visibleEdges, levelMap } = useHierarchy(selectedId, adjacency, edges, depth);

  // Reset auto-select flag when CSV changes
  useEffect(() => { didAutoSelect.current = false; }, [csvSource]);

  // Auto-select root node (no parents) on first data load
  useEffect(() => {
    if (loading || nodes.size === 0 || adjacency.size === 0) return;
    if (didAutoSelect.current) return;
    didAutoSelect.current = true;
    for (const [id, adj] of adjacency) {
      if (adj.parents.length === 0) {
        setSelectedId(id);
        return;
      }
    }
    // Fallback: select first node if no clear root found
    setSelectedId(adjacency.keys().next().value);
  }, [loading, nodes, adjacency]);

  const handleSelect = (id) => {
    setSelectedId(id);
  };

  return (
    <>
      <Toolbar
        nodeCount={nodes.size}
        selectedId={selectedId}
        depth={depth}
        onDepthChange={setDepth}
        sphereOpacity={sphereOpacity}
        onSphereOpacityChange={setSphereOpacity}
        onFileUpload={(file) => { setCsvSource(file); setSelectedId(null); }}
      >
        <SearchPanel nodes={nodes} selectedId={selectedId} onSelect={setSelectedId} />
      </Toolbar>

      {loading && (
        <div style={overlayStyle}>Loading...</div>
      )}
      {error && (
        <div style={{ ...overlayStyle, color: '#ff6b6b' }}>Error: {error}</div>
      )}

      {!loading && !error && nodes.size === 0 && (
        <div style={overlayStyle}>
          No data. Upload a CSV or add /public/data.csv to the project.
        </div>
      )}

      {nodes.size > 0 && (
        <Scene
          positionedNodes={positionedNodes}
          edges={edges}
          visibleNodes={visibleNodes}
          visibleEdges={visibleEdges}
          levelMap={levelMap}
          selectedId={selectedId}
          onSelect={handleSelect}
          onBgClick={() => {}}
          sphereOpacity={sphereOpacity}
        />
      )}

      <InfoPanel selectedId={selectedId} levelMap={levelMap} visibleEdges={visibleEdges} depth={depth} />
    </>
  );
}

const overlayStyle = {
  position: 'fixed',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  color: '#aaa',
  fontSize: '16px',
  zIndex: 50,
};
