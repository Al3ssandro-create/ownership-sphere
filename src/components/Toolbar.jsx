const SAMPLE_CSV = `master,slave,percentage
Generali Group,Assicurazioni Generali,60
Generali Group,Generali Deutschland,51
Generali Group,Generali France,80
Generali Group,Generali CEE,75
Generali Group,Generali International,75
Generali Group,Generali Ventures,70
Assicurazioni Generali,GRE Kenya Mobility,51
Generali Deutschland,GH Hungary Agriculture,51
Generali France,GAM UAE Direct,100
Generali France,GRE Ireland Investments,80
Generali CEE,AM Slovakia Reinsurance,60
Generali CEE,AM Hungary Marine,100
Generali CEE,Alleanza UK Care,85
Generali International,GH Mexico Energy,80
Generali Ventures,Dialog UAE Energy,75
Generali Ventures,Cosmos Hungary Solutions,90
GRE Kenya Mobility,Cosmos Spain Casualty,60
GRE Kenya Mobility,Cattolica Chile Direct,90
GRE Kenya Mobility,GEB Finland Energy,70
GH Hungary Agriculture,AM Australia Asset Mgmt,85
GH Hungary Agriculture,AM Ireland Aviation,70
GH Hungary Agriculture,GAM Morocco Energy,65
GAM UAE Direct,GEB Croatia Agriculture,75
GAM UAE Direct,AM Singapore Solutions,70
GAM UAE Direct,Alleanza Croatia Asset Mgmt,65
GRE Ireland Investments,GRE Vietnam Solutions,100
GRE Ireland Investments,Alleanza Russia Digital,95
AM Slovakia Reinsurance,Cattolica Thailand Finance,90
AM Slovakia Reinsurance,GEB Italy Advisory,65
AM Slovakia Reinsurance,GEB India Advisory,100
AM Hungary Marine,GEB Slovakia Property,95
AM Hungary Marine,AM Italy Real Estate,75
Alleanza UK Care,Alleanza Poland Aviation,60
Alleanza UK Care,GEB Qatar Health,65
GH Mexico Energy,Cattolica Egypt Agriculture,75
GH Mexico Energy,GEB USA Pension,70
Dialog UAE Energy,GEB Sweden Broking,90
Dialog UAE Energy,AM Serbia Health,51
Dialog UAE Energy,Alleanza Colombia Digital,51
Cosmos Hungary Solutions,GEB Czech Technology,70
Cosmos Hungary Solutions,GH Ireland Investments,100
Cosmos Spain Casualty,Alleanza Switzerland Direct,60
Cosmos Spain Casualty,GRE Egypt Travel,90
Cosmos Spain Casualty,Alleanza Qatar Energy,51
Cosmos Spain Casualty,Dialog Sweden Technology,70
Cattolica Chile Direct,Cattolica Brazil Travel,75
Cattolica Chile Direct,GAM Russia Health,95
GEB Finland Energy,Alleanza Poland Digital,70
AM Australia Asset Mgmt,GRE Norway Casualty,51
AM Australia Asset Mgmt,Cosmos Spain Travel,90
AM Ireland Aviation,GAM Denmark Care,65
AM Ireland Aviation,GH Netherlands Life,95
AM Ireland Aviation,GEB Poland Trust,95
GAM Morocco Energy,Alleanza Poland Investments,100
GAM Morocco Energy,GH Czech Real Estate,70
GEB Croatia Agriculture,GH Peru Energy,100
AM Singapore Solutions,AM UK Construction,70
AM Singapore Solutions,Cosmos UK Energy,90
AM Singapore Solutions,GAM Slovenia Digital,100`;

function downloadSampleCSV() {
  const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'sample-ownership.csv';
  a.click();
  URL.revokeObjectURL(url);
}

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

      <button
        onClick={downloadSampleCSV}
        style={{
          cursor: 'pointer',
          background: 'rgba(201,162,39,0.08)',
          color: '#A07E1A',
          border: '1px solid rgba(201,162,39,0.25)',
          padding: '4px 12px',
          borderRadius: '4px',
          fontSize: '12px',
          letterSpacing: '0.03em',
        }}
      >
        ↓ Sample CSV
      </button>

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
