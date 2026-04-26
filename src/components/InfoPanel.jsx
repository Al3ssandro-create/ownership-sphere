// Color per hierarchy level — must mirror Node.jsx LEVEL_COLORS
const LEVEL_META = [
  { level: -3, label: 'Level 3 parent',   color: '#7A6014' },
  { level: -2, label: 'Level 2 parent',   color: '#A07E1A' },
  { level: -1, label: 'Direct parent',    color: '#C9A227' },
  { level:  1, label: 'Direct child',     color: '#C8102E' },
  { level:  2, label: 'Level 2 child',    color: '#E03050' },
  { level:  3, label: 'Level 3 child',    color: '#A04050' },
];

export function InfoPanel({ selectedId, levelMap, visibleEdges, depth }) {
  if (!selectedId) return null;

  const pct = (v) => (isNaN(v) ? '—' : `${v}%`);

  // Build level → edge list map from visible edges
  const byLevel = new Map(); // level (non-zero) → [{id, pct}]
  for (const e of visibleEdges) {
    const isParentEdge = e.target === selectedId;
    const isChildEdge  = e.source === selectedId;
    // Direct edges from/to selected node
    if (isParentEdge) {
      const lvl = levelMap.get(e.source) ?? -1;
      if (!byLevel.has(lvl)) byLevel.set(lvl, []);
      byLevel.get(lvl).push({ id: e.source, pct: e.percentage });
    } else if (isChildEdge) {
      const lvl = levelMap.get(e.target) ?? 1;
      if (!byLevel.has(lvl)) byLevel.set(lvl, []);
      byLevel.get(lvl).push({ id: e.target, pct: e.percentage });
    }
  }

  // Active legend entries: only levels present in the current view, within depth
  const activeMeta = LEVEL_META.filter(m =>
    Math.abs(m.level) <= depth && byLevel.has(m.level)
  );

  return (
    <div
      style={{
        position: 'fixed',
        top: '56px',
        right: '16px',
        width: '252px',
        background: 'rgba(14,6,8,0.93)',
        border: '1px solid rgba(201,162,39,0.22)',
        borderTop: '2px solid #C8102E',
        borderRadius: '0 0 6px 6px',
        padding: '14px 16px',
        color: '#d8c8b8',
        fontSize: '12px',
        fontFamily: 'system-ui, sans-serif',
        zIndex: 100,
        backdropFilter: 'blur(16px)',
        maxHeight: 'calc(100vh - 80px)',
        overflowY: 'auto',
        lineHeight: '1.65',
        boxShadow: '0 4px 24px rgba(200,16,46,0.10)',
      }}
    >
      {/* Company name header */}
      <div style={{
        fontSize: '13px', fontWeight: 600, letterSpacing: '0.03em',
        marginBottom: '12px', paddingBottom: '10px',
        borderBottom: '1px solid rgba(201,162,39,0.15)',
        color: '#F0D060',
      }}>
        {selectedId}
      </div>

      {/* Legend — only levels active in current depth */}
      {activeMeta.length > 0 && (
        <div style={{
          marginBottom: '12px', paddingBottom: '10px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{ color: '#806050', fontSize: '9px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '6px' }}>
            LEGEND — depth {depth}
          </div>
          {activeMeta.map(m => (
            <div key={m.level} style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '3px' }}>
              <span style={{
                display: 'inline-block', width: '9px', height: '9px',
                borderRadius: '50%', background: m.color, flexShrink: 0,
              }} />
              <span style={{ color: '#7a6858', fontSize: '10.5px' }}>{m.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Nodes grouped by level */}
      {activeMeta.map(m => {
        const entries = byLevel.get(m.level);
        if (!entries?.length) return null;
        const isParent = m.level < 0;
        return (
          <section key={m.level} style={{ marginBottom: '10px' }}>
            <div style={{ color: m.color, fontSize: '9.5px', fontWeight: 600, letterSpacing: '0.10em', textTransform: 'uppercase', marginBottom: '5px' }}>
              {isParent ? '▲' : '▼'} {m.label}
            </div>
            {entries.map((entry) => (
              <div key={entry.id} style={{ display: 'flex', justifyContent: 'space-between', paddingLeft: '8px', color: '#a09080', marginBottom: '1px' }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '168px' }}>{entry.id}</span>
                <span style={{ color: m.color, marginLeft: '8px', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{pct(entry.pct)}</span>
              </div>
            ))}
          </section>
        );
      })}

      {activeMeta.length === 0 && (
        <div style={{ color: '#3a2820' }}>No connections</div>
      )}
    </div>
  );
}
