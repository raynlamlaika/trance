const MINUTE_MS = 60_000;

export function buildPoolSeries(snapshot, observedAt) {
  const start = Date.parse(snapshot.window_start);
  const end = Date.parse(observedAt);
  const cashFlow = [];
  for (let at = start; at <= end; at += MINUTE_MS) {
    cashFlow.push({ at, inflowMinor: 0, outflowMinor: 0 });
  }

  let balanceMinor = snapshot.opening_cash_minor;
  const liquidity = [{ at: start, balanceMinor, type: "Opening balance", amountMinor: 0 }];
  for (const transaction of snapshot.transactions) {
    const at = Date.parse(transaction.at);
    const minute = cashFlow[Math.floor((at - start) / MINUTE_MS)];
    balanceMinor += transaction.amount_minor;
    if (transaction.amount_minor >= 0) {
      minute.inflowMinor += transaction.amount_minor;
    } else {
      minute.outflowMinor += transaction.amount_minor;
    }
    liquidity.push({
      at, balanceMinor, type: transaction.type, amountMinor: transaction.amount_minor,
    });
  }
  liquidity.push({ at: end, balanceMinor, type: "Latest balance", amountMinor: 0 });
  return { liquidity, cashFlow };
}

function downloadCsv(filename, rows) {
  const csv = rows.join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportPoolSeries(liquidity, currency) {
  downloadCsv("pool-analytics.csv", [
    "timestamp_utc,event,currency,change,available_cash",
    ...liquidity.map(({ at, type, amountMinor, balanceMinor }) => [
      new Date(at).toISOString(),
      `"${type.replaceAll('"', '""')}"`,
      currency,
      (amountMinor / 100).toFixed(2),
      (balanceMinor / 100).toFixed(2),
    ].join(",")),
  ]);
}
