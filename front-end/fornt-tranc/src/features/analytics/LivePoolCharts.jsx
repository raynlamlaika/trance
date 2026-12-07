import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildPoolSeries, exportPoolSeries } from "./poolSeries";

const clockFormat = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });
const detailTimeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit", minute: "2-digit", second: "2-digit",
});
const amountFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const timeLabel = (at) => clockFormat.format(at);
const amountLabel = (amountMinor) => amountFormat.format(amountMinor / 100);

export default function LivePoolCharts() {
  const [snapshot, setSnapshot] = useState(null);
  const [observedAt, setObservedAt] = useState(null);
  const [status, setStatus] = useState("Connecting…");

  useEffect(() => {
    let stream;
    let retry;

    function connect() {
      stream = new EventSource("/m2/api/v1/pool/analytics/stream");
      stream.addEventListener("pool", ({ data }) => {
        const next = JSON.parse(data);
        setSnapshot(next);
        setObservedAt(next.observed_at);
        setStatus("Live");
      });
      stream.addEventListener("clock", ({ data }) => setObservedAt(data));
      stream.onerror = () => {
        setStatus("Reconnecting…");
        if (stream.readyState === EventSource.CLOSED) {
          retry = setTimeout(connect, 5000);
        }
      };
    }

    connect();
    return () => {
      clearTimeout(retry);
      stream.close();
    };
  }, []);

  const series = snapshot && buildPoolSeries(snapshot, observedAt);
  const currency = snapshot?.currency;
  const formatAmount = (amountMinor) => `${amountLabel(amountMinor)} ${currency}`;

  return (
    <section className="flex flex-col gap-6" aria-labelledby="live-pool-heading">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="live-pool-heading" className="text-xl font-semibold text-white">Live pool data</h2>
          <p className="text-sm text-muted-foreground">
            <span role="status" className={status === "Live" ? "text-emerald-400" : ""}>{status}</span>
            {observedAt && ` · Updated ${detailTimeFormat.format(Date.parse(observedAt))}`}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={!series}
          onClick={() => exportPoolSeries(series.liquidity, currency)}
        >
          <Download aria-hidden="true" size={16} /> Export pool CSV
        </Button>
      </header>

      {!series && (
        <p className="text-sm text-muted-foreground">
          Waiting for pool data…
        </p>
      )}

      {series && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Pool liquidity</CardTitle>
              <p className="text-2xl font-semibold tabular-nums">{formatAmount(snapshot.available_cash_minor)}</p>
              <p className="text-sm text-muted-foreground">Available cash · Last hour</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={series.liquidity} aria-label="Available pool cash over time">
                  <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.12} />
                  <XAxis
                    dataKey="at"
                    type="number"
                    domain={["dataMin", "dataMax"]}
                    tickFormatter={timeLabel}
                    minTickGap={26}
                  />
                  <YAxis tickFormatter={amountLabel} width={68} />
                  <Tooltip
                    labelFormatter={(value) => detailTimeFormat.format(Number(value))}
                    formatter={formatAmount}
                    contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
                  />
                  <Area
                    type="stepAfter"
                    dataKey="balanceMinor"
                    name="Available cash"
                    stroke="#60a5fa"
                    fill="#60a5fa"
                    fillOpacity={0.16}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pool cash flow</CardTitle>
              <p className="text-sm text-muted-foreground">Committed inflows and outflows per minute · {currency}</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={series.cashFlow} stackOffset="sign" aria-label="Pool inflows and outflows per minute">
                  <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.12} />
                  <XAxis dataKey="at" tickFormatter={timeLabel} minTickGap={26} />
                  <YAxis tickFormatter={amountLabel} width={68} />
                  <ReferenceLine y={0} stroke="currentColor" strokeOpacity={0.5} />
                  <Tooltip
                    labelFormatter={(value) => timeLabel(Number(value))}
                    formatter={formatAmount}
                    contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }}
                  />
                  <Legend />
                  <Bar dataKey="inflowMinor" name="Inflow" fill="#34d399" stackId="flow" isAnimationActive={false} />
                  <Bar dataKey="outflowMinor" name="Outflow" fill="#fb7185" stackId="flow" isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}
    </section>
  );
}
