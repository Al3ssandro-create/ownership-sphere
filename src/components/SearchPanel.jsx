import { useState, useRef, useEffect } from 'react';

export function SearchPanel({ nodes, selectedId, onSelect }) {
  const [query, setQuery]     = useState('');
  const [open, setOpen]       = useState(false);
  const containerRef          = useRef();

  // Derived: sorted node id array for fast searching
  const allIds = [...nodes.keys()].sort();

  const matches = query.trim().length === 0
    ? []
    : allIds.filter((id) => id.toLowerCase().includes(query.toLowerCase())).slice(0, 40);

  const handlePick = (id) => {
    onSelect(id);
    setQuery('');
    setOpen(false);
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
        <span style={{
          color: '#806050', fontSize: '12px', padding: '4px 8px',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(201,162,39,0.20)',
          borderRight: 'none', borderRadius: '4px 0 0 4px',
          userSelect: 'none',
        }}>⌕</span>
        <input
          type="text"
          placeholder="Search node…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(201,162,39,0.20)',
            borderLeft: 'none',
            borderRadius: '0 4px 4px 0',
            color: '#e0d0c0',
            fontSize: '12px',
            padding: '4px 10px',
            width: '176px',
            outline: 'none',
            fontFamily: 'system-ui, sans-serif',
          }}
        />
      </div>

      {open && matches.length > 0 && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          width: '220px',
          background: 'rgba(14,6,8,0.97)',
          border: '1px solid rgba(201,162,39,0.22)',
          borderRadius: '4px',
          zIndex: 200,
          maxHeight: '260px',
          overflowY: 'auto',
          boxShadow: '0 6px 24px rgba(0,0,0,0.5)',
        }}>
          {matches.map((id) => (
            <div
              key={id}
              onMouseDown={() => handlePick(id)}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                cursor: 'pointer',
                color: id === selectedId ? '#F0D060' : '#b0a090',
                background: id === selectedId ? 'rgba(240,208,96,0.07)' : 'transparent',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(200,16,46,0.15)'; e.currentTarget.style.color = '#ffffff'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = id === selectedId ? 'rgba(240,208,96,0.07)' : 'transparent'; e.currentTarget.style.color = id === selectedId ? '#F0D060' : '#b0a090'; }}
            >
              {id}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
