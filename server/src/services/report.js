const readings = require("../repositories/readings");
module.exports = async (user, date, period, from) => {
  let start = period === "daily" ? date : date.slice(0, 8) + "01";
  if (period === "range") start = from;
  let end = date;
  if (period === "monthly") {
    const previous = new Date(start + "T00:00:00Z");
    previous.setUTCDate(0);
    end = previous.toISOString().slice(0, 10);
    start = end.slice(0, 8) + "01";
  }
  const rows = await readings.range(user, start, end);
  const values = rows.map((row) => row.value);
  const count = values.length;
  return {
    start,
    end,
    count,
    rows,
    highest: count ? Math.max(...values) : null,
    lowest: count ? Math.min(...values) : null,
    average: count
      ? Math.round((values.reduce((a, b) => a + b, 0) * 10) / count) / 10
      : null,
  };
};
