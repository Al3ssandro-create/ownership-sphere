import Papa from 'papaparse';

/**
 * Parse CSV text into a raw list of ownership edges.
 * Expected columns: master, slave, percentage
 */
export function parseCSV(csvText) {
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });

  const edges = [];
  const seen = new Map(); // "master|slave" -> index in edges, for dedup

  for (const row of result.data) {
    const master = (row['master'] || '').trim();
    const slave = (row['slave'] || '').trim();
    const rawPct = (row['percentage'] || '').trim();

    if (!master || !slave) continue;

    const percentage = rawPct === '' ? NaN : parseFloat(rawPct);
    if (!isNaN(percentage) && percentage > 100) {
      console.warn(`Ownership > 100% for ${master} → ${slave}: ${percentage}`);
    }

    const key = `${master}|${slave}`;
    if (seen.has(key)) {
      // overwrite with last occurrence
      edges[seen.get(key)].percentage = percentage;
    } else {
      seen.set(key, edges.length);
      edges.push({ source: master, target: slave, percentage });
    }
  }

  return edges;
}
