import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

// const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeeklyBarChart({
  dailyCounts = [], // [{ day: "Mon", count: 3 }, { day: "Tue", count: 0 }, ...]
  barColor = "#3b82f6", // can be del
  height = 200, // this may be del
  width = 500, // this may be del
}) {
  // Step 1: Create a map with all 7 days initialized to 0
  // const dayMap = new Map();
  // DAYS.forEach((day) => {
  //   dayMap.set(day, 0);
  // });

  // // Step 2: Fill in the actual counts from the API data
  // dailyCounts.forEach((entry) => {
  //   if (entry && entry.day && dayMap.has(entry.day)) {
  //     dayMap.set(entry.day, entry.count);
  //   }
  // });

  // // Step 3: Build the data array that recharts expects
  // const data = DAYS.map((day) => ({
  //   day,
  //   value: dayMap.get(day) || 0,
  // }));
  // data.forEach((entry) => {
  //   if (entry.day === "Mon" ) {
  //     entry.value = 4330;
  //   }
  // });
  // const colors = ["#3b82f6", "#22c55e", "#eab308", "#ef4444", "#8b5cf6", "#f97316", "#06b6d4"];

  return (
    <div className="w-full">
      {/* <ResponsiveContainer width="100%" height={height}> */}
        <BarChart
          width={width}
          height={height}
          // data={data}
          data={dailyCounts}
          margin={{ top: 10, right: 10, bottom: 30, left: 5 }}
        >
          {/* <CartesianGrid strokeDasharray="3 3" vertical={false}  opacity={0.2} /> */}

          <XAxis
            dataKey="day"
            // tick={{ fontSize: 11, fill: "#9ca3af" }}
          />

          <YAxis  />

          <Tooltip
            // formatter={(value) => `${value} ${value === 1 ? "tx" : "txs"}`}
            formatter={(count) => `${count} ${count === 1 ? "transaction" : "transactions"}`}
            contentStyle={{
              backgroundColor: "#1f2937",
              border: "1px solid #2773F5",
              borderRadius: "6px",
              color: "#f9fafb",
              fontSize: "15px",
            }}
          />

          <Bar dataKey="count" fill={barColor} />
            {/* {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))} */}
          {/* </Bar> */}
        </BarChart>
      {/* </ResponsiveContainer> */}

      <p className="text-xs text-gray-500 text-center mt-1">
        Last 7 days (Mon-Sun)
      </p>
    </div>
  );
}
