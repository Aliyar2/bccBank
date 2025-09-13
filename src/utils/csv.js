export function parseCSV(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const header = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = line.split(",");
    const obj = {};
    for (let i = 0; i < header.length; i++)
      obj[header[i]] = (cols[i] || "").trim();
    return obj;
  });
}
