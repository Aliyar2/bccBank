export function fmtAmount(n) {
  if (isNaN(n)) return n;
  const parts = Number(n).toFixed(0).split("");
  let res = "";
  for (let i = parts.length - 1, cnt = 0; i >= 0; i--) {
    res = parts[i] + res;
    cnt++;
    if (cnt % 3 === 0 && i !== 0) res = " " + res;
  }
  return res + " ₸";
}
