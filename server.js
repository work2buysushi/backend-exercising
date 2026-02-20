const express = require("express");
const app = express();
const PORT = 3000;

app.use(express.static("public"));

app.get("/rates", async (req, res) => {
  const allowed = new Set(["USD", "EUR", "UAH", "CNY"]);
  const base = String(req.query.base || "USD").toUpperCase();
  const safeBase = allowed.has(base) ? base : "USD";

  try {
    const url = `https://open.er-api.com/v6/latest/${encodeURIComponent(safeBase)}`;
    const r = await fetch(url);
    const data = await r.json();

    res.json({
      base: safeBase,
      rates: {
        USD: data.rates?.USD,
        EUR: data.rates?.EUR,
        UAH: data.rates?.UAH,
        CNY: data.rates?.CNY,
      },
      updated: data.time_last_update_unix,
    });
  } catch {
    res.status(500).json({ error: "Failed to fetch rates" });
  }
});

app.listen(PORT, () =>
     console.log(`http://localhost:${PORT}`

     ));