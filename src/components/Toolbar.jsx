export function Toolbar({ nodeCount, depth, onDepthChange, sphereOpacity, onSphereOpacityChange, onFileUpload, children }) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: '9px 20px',
        background: 'rgba(14,6,8,0.92)',
        borderBottom: '1px solid rgba(201,162,39,0.18)',
        zIndex: 100,
        backdropFilter: 'blur(16px)',
        flexWrap: 'wrap',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      {/* Brand wordmark */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{
          width: '6px', height: '22px',
          background: 'linear-gradient(to bottom, #C9A227, #C8102E)',
          borderRadius: '2px',
        }} />
        <span style={{ color: '#e8d0b0', fontWeight: 600, fontSize: '13px', letterSpacing: '0.10em', textTransform: 'uppercase' }}>
          Ownership&nbsp;<span style={{ color: '#C9A227' }}>Graph</span>
        </span>
      </div>

      <label
        style={{
          cursor: 'pointer',
          background: 'rgba(200,16,46,0.10)',
          color: '#e0806a',
          border: '1px solid rgba(200,16,46,0.35)',
          padding: '4px 12px',
          borderRadius: '4px',
          fontSize: '12px',
          letterSpacing: '0.03em',
        }}
      >
        Upload CSV
        <input type="file" accept=".csv" style={{ display: 'none' }} onChange={(e) => onFileUpload(e.target.files[0])} />
      </label>

      <a
        href={window.location.href}
        download="ownership-graph.html"
        style={{
          cursor: 'pointer',
          background: 'rgba(201,162,39,0.10)',
          color: '#C9A227',
          border: '1px solid rgba(201,162,39,0.35)',
          padding: '4px 12px',
          borderRadius: '4px',
          fontSize: '12px',
          letterSpacing: '0.03em',
          textDecoration: 'none',
          userSelect: 'none',
        }}
      >
        ↓ Download
      </a>

      {/* Search slot */}
      {children}

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
        <span style={{ color: '#806050', fontSize: '11px', letterSpacing: '0.05em' }}>DEPTH&nbsp;{depth}</span>
        <input
          type="range" min={1} max={4} value={depth}
          onChange={(e) => onDepthChange(Number(e.target.value))}
          style={{ width: '72px', accentColor: '#C8102E' }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ color: '#806050', fontSize: '11px', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>
          <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'linear-gradient(135deg,#C9A227,#C8102E)', marginRight: '5px', verticalAlign: 'middle' }} />
          SPHERE
        </span>
        <input
          type="range" min={0} max={0.35} step={0.01} value={sphereOpacity}
          onChange={(e) => onSphereOpacityChange(Number(e.target.value))}
          style={{ width: '72px', accentColor: '#C9A227' }}
        />
      </div>

      <span style={{ color: '#3a2820', fontSize: '11px' }}>{nodeCount} nodes</span>
    </div>
  );
}
