const amountEl = document.getElementById("amount");
const fromEl = document.getElementById("from");
const toEl = document.getElementById("to");
const swapEl = document.getElementById("swap");
const convertEl = document.getElementById("convert");
const resultEl = document.getElementById("result");
const infoEl = document.getElementById("info");

async function convert() {
  const amount = Number(amountEl.value);
  const from = fromEl.value;
  const to = toEl.value;

  if (Number.isFinite(amount) == false) {
    resultEl.textContent = "—";
    infoEl.textContent = "invalid amount";
    return;
  }

  resultEl.textContent = "...";
  infoEl.textContent = "...";

  try {
    const r = await fetch("/rates?base=" + encodeURIComponent(from));
    const data = await r.json();

    const rate = data.rates[to]

    //data.rates in JSON [USD/EUR/etc..] element

    if (Number.isFinite(rate) == false) {
      resultEl.textContent = "—";
      infoEl.textContent = "rate missing";
      return;
    }

    resultEl.textContent = (amount * rate) + " " + to;
    //amount from element, rate from JSON data.rates[to]

    infoEl.textContent = "updated " + new Date(data.updated * 1000).toLocaleString();

  } 
  
  catch {
    resultEl.textContent = "—";
    infoEl.textContent = "fetch failed";
  }
}

swapEl.addEventListener("click", () => {
  const tmp = fromEl.value;
  fromEl.value = toEl.value;
  toEl.value = tmp;
  convert();
});

convertEl.addEventListener("click", convert);
convert();