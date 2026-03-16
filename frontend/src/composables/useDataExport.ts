export function useDataExport() {
  function toCSV(columns: Array<{ key: string; label: string }>, data: Record<string, unknown>[]): string {
    const header = columns.map((c) => `"${c.label}"`).join(',');
    const rows = data.map((row) =>
      columns.map((c) => {
        const val = row[c.key];
        if (val === null || val === undefined) return '';
        const str = String(val);
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      }).join(',')
    );
    return [header, ...rows].join('\n');
  }

  function toJSON(data: unknown): string {
    return JSON.stringify(data, null, 2);
  }

  function download(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportCSV(
    columns: Array<{ key: string; label: string }>,
    data: Record<string, unknown>[],
    filename = 'export.csv'
  ) {
    download(toCSV(columns, data), filename, 'text/csv;charset=utf-8;');
  }

  function exportJSON(data: unknown, filename = 'export.json') {
    download(toJSON(data), filename, 'application/json;charset=utf-8;');
  }

  return { exportCSV, exportJSON };
}
