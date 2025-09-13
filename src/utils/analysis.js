import { fmtAmount } from "./formatting";

// aggregate transactions per client (convert USD/EUR to KZT for sums)
function aggregateTransactions(
  transactions = [],
  usdRate = 470,
  eurRate = 510
) {
  const agg = {};
  for (const tx of transactions) {
    const c = tx.client_code;
    if (!agg[c])
      agg[c] = { total: 0, byCategory: {}, byCurrency: {}, monthCounts: {} };

    let amt = Number(tx.amount || 0);
    // keep original currency totals too
    agg[c].byCurrency[tx.currency] =
      (agg[c].byCurrency[tx.currency] || 0) + amt;

    // convert to KZT for totals if needed
    let kzt = amt;
    if (tx.currency === "USD") kzt = amt * usdRate;
    if (tx.currency === "EUR") kzt = amt * eurRate;

    agg[c].total += kzt;
    agg[c].byCategory[tx.category] =
      (agg[c].byCategory[tx.category] || 0) + kzt;

    const month = tx.date ? new Date(tx.date).getMonth() : 0;
    agg[c].monthCounts[month] = (agg[c].monthCounts[month] || 0) + 1;
  }
  return agg;
}

function aggregateTransfers(transfers = [], usdRate = 470, eurRate = 510) {
  const agg = {};
  for (const tr of transfers) {
    const c = tr.client_code;
    if (!agg[c]) agg[c] = { in: 0, out: 0, types: {} };

    let amt = Number(tr.amount || 0);
    let kzt = amt;
    if (tr.currency === "USD") kzt = amt * usdRate;
    if (tr.currency === "EUR") kzt = amt * eurRate;

    if (tr.direction === "in") agg[c].in += kzt;
    else agg[c].out += kzt;

    agg[c].types[tr.type] =
      (agg[c].types[tr.type] || 0) + (Number(tr.amount) || 0);
  }
  return agg;
}

function computeBenefits(
  profile,
  txAgg = { total: 0, byCategory: {}, byCurrency: {} },
  trAgg = { in: 0, out: 0, types: {} },
  params
) {
  const benefits = {};
  const topCats = Object.entries(txAgg.byCategory || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map((x) => x[0]);
  const travelSpend =
    (txAgg.byCategory["Путешествия"] || 0) +
    (txAgg.byCategory["Отели"] || 0) +
    (txAgg.byCategory["Такси"] || 0);
  const usdEurSpend =
    (txAgg.byCurrency["USD"] || 0) * params.usdRate +
    (txAgg.byCurrency["EUR"] || 0) * params.eurRate;

  // Travel
  benefits["Карта для путешествий"] = {
    val: Math.min(params.cashbackLimit, 0.04 * travelSpend),
    reason: `траты на поездки/такси ${Math.round(travelSpend)} ₸`,
  };

  // Premium
  const balance = Number(profile.avg_monthly_balance_KZT || 0);
  const tier = balance > 1_000_000 ? 0.04 : balance > 200_000 ? 0.03 : 0.02;
  const premiumExtra =
    ((txAgg.byCategory["Ювелирные украшения"] || 0) +
      (txAgg.byCategory["Косметика и Парфюмерия"] || 0) +
      (txAgg.byCategory["Кафе и рестораны"] || 0)) *
    0.04;
  const savedFees = Math.min(
    5000,
    trAgg.types["atm_withdrawal"] ? trAgg.types["atm_withdrawal"] * 0.005 : 0
  );
  benefits["Премиальная карта"] = {
    val: Math.min(
      params.cashbackLimit,
      tier * (txAgg.total || 0) + premiumExtra + savedFees
    ),
    reason: `остаток ${Math.round(balance)} ₸, рестораны/косметика/ювелирка`,
  };

  // Credit card
  const onlineSpends =
    (txAgg.byCategory["Едим дома"] || 0) +
    (txAgg.byCategory["Смотрим дома"] || 0) +
    (txAgg.byCategory["Играем дома"] || 0);
  const topCatVal = Object.values(txAgg.byCategory || {})[0] || 0;
  const ccBenefit = Math.min(
    params.cashbackLimit,
    0.1 *
      Math.max(
        ...Object.values(txAgg.byCategory || {})
          .slice(0, 3)
          .concat([0])
      ) +
      0.1 * onlineSpends
  );
  benefits["Кредитная карта"] = {
    val: ccBenefit,
    reason: `топ-категории ${topCats.join(", ")}`,
  };

  // FX
  const fxActivity =
    (trAgg.types["fx_buy"] || 0) + (trAgg.types["fx_sell"] || 0);
  const fxVal =
    usdEurSpend > 0
      ? Math.min(8000, 0.01 * usdEurSpend + 0.002 * fxActivity)
      : 0;
  benefits["Обмен валют"] = {
    val: fxVal,
    reason: `траты в USD/EUR ${Math.round(usdEurSpend)} ₸`,
  };

  // Cash loan
  const deficit = Math.max(0, trAgg.out - trAgg.in - balance);
  const loanVal = deficit > 100000 ? Math.min(20000, 0.02 * deficit) : 0;
  benefits["Кредит наличными"] = {
    val: loanVal,
    reason: `кассовый разрыв ${Math.round(deficit)} ₸`,
  };

  // Deposits / invest / gold - simplified heuristics
  benefits["Депозит мультивалютный"] = {
    val:
      balance > 200000 && usdEurSpend > 0
        ? Math.min(12000, 0.015 * balance + 0.002 * usdEurSpend)
        : 0,
    reason: `баланс ${Math.round(balance)} ₸ + FX`,
  };
  benefits["Депозит сберегательный"] = {
    val:
      Object.keys(txAgg.monthCounts || {}).length < 50 && balance > 300000
        ? Math.min(18000, 0.02 * balance)
        : 0,
    reason: `стабильный остаток ${Math.round(balance)} ₸`,
  };
  benefits["Депозит накопительный"] = {
    val:
      balance > 50000 && Object.values(trAgg.types || {}).some((v) => v > 0)
        ? Math.min(10000, 0.01 * balance)
        : 0,
    reason: `регулярные пополнения`,
  };
  benefits["Инвестиции"] = {
    val: balance > 100000 ? Math.min(12000, 0.01 * balance) : 0,
    reason: `свободные средства ${Math.round(balance)} ₸`,
  };
  benefits["Золотые слитки"] = {
    val:
      (txAgg.byCategory["Ювелирные украшения"] || 0) > 50000
        ? Math.min(10000, 0.01 * (txAgg.byCategory["Ювелирные украшения"] || 0))
        : 0,
    reason: `интерес к ювелирке`,
  };

  return { benefits, topCats, travelSpend, usdEurSpend };
}

// parse templates: expect lines like "{travel}: text..."
function parseTemplates(tplText) {
  const lines = (tplText || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const map = {};
  for (const line of lines) {
    if (!line.includes(":")) continue;
    const [left, ...rest] = line.split(":");
    const key = left.replace(/[{}]/g, "").trim();
    map[key] = rest.join(":").trim();
  }
  return map;
}

function generatePush(templates, productName, profile, context = {}) {
  const tplMap = parseTemplates(templates);
  // map productName to keys used in templates
  let key = "";
  if (productName === "Карта для путешествий") key = "travel";
  else if (productName === "Премиальная карта") key = "premium";
  else if (productName === "Кредитная карта") key = "cc";
  else if (productName === "Обмен валют") key = "fx";
  else if (productName.includes("Депозит") || productName === "Инвестиции")
    key = productName.toLowerCase().includes("накопительный")
      ? "deposit"
      : "invest";
  else if (productName === "Кредит наличными") key = "cashloan";
  else key = "deposit";

  let template =
    tplMap[key] ||
    Object.values(tplMap)[0] ||
    "{name}, у вас есть выгодное предложение.";
  const name = profile.name || "";
  const month = new Date().toLocaleString("ru-RU", { month: "long" });
  const fx_curr = (context.usdEurSpend || 0) > 0 ? "USD/EUR" : "валюта";
  const cat1 = (context.topCats && context.topCats[0]) || "";
  const cat2 = (context.topCats && context.topCats[1]) || "";
  const cat3 = (context.topCats && context.topCats[2]) || "";

  let text = template
    .replace(/{name}/g, name)
    .replace(/{month}/g, month)
    .replace(/{fx_curr}/g, fx_curr)
    .replace(/{cat1}/g, cat1)
    .replace(/{cat2}/g, cat2)
    .replace(/{cat3}/g, cat3);

  // length and CTA enforcement
  text = text.replace(/\s+/g, " ").trim();
  if (text.length > 220) text = text.slice(0, 217) + "...";
  if (!/(Открыть|Оформить|Настроить|Узнать|Подключите|Откройте)/i.test(text))
    text += " Открыть.";
  return text;
}

// main
export function runAnalysis(
  profiles = [],
  transactions = [],
  transfers = [],
  params = { usdRate: 470, eurRate: 510, cashbackLimit: 15000 },
  templates = ""
) {
  const txAgg = aggregateTransactions(
    transactions,
    params.usdRate,
    params.eurRate
  );
  const trAgg = aggregateTransfers(transfers, params.usdRate, params.eurRate);

  const results = [];

  for (const p of profiles) {
    const clientCode = p.client_code;
    const t = txAgg[clientCode] || {
      total: 0,
      byCategory: {},
      byCurrency: {},
      monthCounts: {},
    };
    const tr = trAgg[clientCode] || { in: 0, out: 0, types: {} };

    const comp = computeBenefits(p, t, tr, params);
    const entries = Object.entries(comp.benefits || {}).map(([k, v]) => ({
      product: k,
      val: v.val,
      reason: v.reason,
    }));
    entries.sort((a, b) => b.val - a.val);
    const best = entries[0];

    if (best && best.val > 0) {
      const push = generatePush(templates, best.product, p, {
        ...comp,
        usdEurSpend: comp.usdEurSpend,
      });
      results.push({
        client_code: p.client_code,
        client_name: p.name,
        client_status: p.status,
        client_city: p.city,
        product: best.product,
        value: Math.round(best.val),
        push,
        reason: best.reason,
      });
    }
  }

  return results;
}
