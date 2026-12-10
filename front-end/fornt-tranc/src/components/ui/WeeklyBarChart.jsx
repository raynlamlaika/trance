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

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeeklyBarChart({
  dailyCounts = [], // [{ day: "Mon", count: 3 }, { day: "Tue", count: 0 }, ...]
  barColor = "#3b82f6", // can be del
  height = 200, // this may be del
  width = 500, // this may be del
}) {
  const now = new Date();
  const dayNow = now.toLocaleDateString('en-US', { weekday: 'short' });
  // Step 1: Create a map with all 7 days initialized to 0
  // const dayMap = new Map();
  // DAYS.forEach((day) => {
  //   dayMap.set(day, 0);
  // });

  const findDayObj = (day) => {
    for (let i = 0; i < dailyCounts.length; i++) {
      if (dailyCounts[i].day === day) {
        return dailyCounts[i];
      }
    }
    return null;
  }
  const dayListOfObj = [];
  let startzero = false;
  DAYS.forEach((day) => {
    if(dayNow === day) {
      startzero = true;
    }
    if (startzero) {
      dayListOfObj.push({ day: day, count: 0 });
    }
    else {
      const dayObj = findDayObj(day);
      // dayListOfObj.push({ day: day, count: dayObj ? dayObj.count : 0 });
      dayListOfObj.push(dayObj || { day: day, count: 0 });
    }
  });


  console.log("dayListOfObj: ", dayListOfObj);

  return (
    <div className="w-full">
      
        <BarChart
          width={width}
          height={height}
          // data={data}
          data={dayListOfObj}
          margin={{ top: 10, right: 10, bottom: 30, left: 5 }}
        >
          

          <XAxis
            dataKey="day"
          />

          <YAxis  />

          <Tooltip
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
        </BarChart>

      <p className="text-xs text-gray-500 text-center mt-1">
        Last 7 days (Mon-Sun)
      </p>
    </div>
  );
}
