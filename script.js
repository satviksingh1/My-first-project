const form = document.getElementById("tripForm");
const results = document.getElementById("results");
const cards = document.getElementById("budgetCards");
const expenseRows = document.getElementById("expenseRows");

let currentTrip = null;
let selectedPlan = "comfort";

const plans = {
  low: {
    name: "Essential Escape",
    level: "LOW BUDGET",
    emoji: "🪙",
    tagline: "Simple, practical and pocket-friendly.",
    hotel: 900, food: 450, local: 250, activities: 250, misc: 150,
    multiplier: { train: 1, car: 1.25, flight: 2.8 }
  },
  comfort: {
    name: "Comfort Explorer",
    level: "MODERATE BUDGET",
    emoji: "🌿",
    tagline: "A comfortable trip with balanced spending.",
    hotel: 2200, food: 850, local: 450, activities: 650, misc: 300,
    multiplier: { train: 1, car: 1.3, flight: 2.2 }
  },
  premium: {
    name: "Signature Luxe",
    level: "PREMIUM BUDGET",
    emoji: "✨",
    tagline: "Extra comfort and memorable experiences.",
    hotel: 6500, food: 1800, local: 1000, activities: 1800, misc: 700,
    multiplier: { train: 1.2, car: 1.5, flight: 1.8 }
  }
};

const money = value => "Rs. " + Math.round(value).toLocaleString("en-IN");

function estimate(plan, trip) {
  const p = plans[plan];
  const travelBase = { train: 900, car: 1800, flight: 4500 }[trip.mode];
  const travel = travelBase * p.multiplier[trip.mode] * trip.people;
  const hotel = p.hotel * trip.days * Math.ceil(trip.people / 2);
  const food = p.food * trip.days * trip.people;
  const local = p.local * trip.days * trip.people;
  const activities = p.activities * trip.days * trip.people;
  const misc = p.misc * trip.days * trip.people;
  const total = travel + hotel + food + local + activities + misc;
  return { travel, hotel, food, local, activities, misc, total };
}

function render() {
  const trip = currentTrip;
  document.getElementById("tripSummary").textContent =
    `${trip.from} → ${trip.destination} · ${trip.days} days · ${trip.people} traveller(s)`;
  cards.innerHTML = "";

  Object.entries(plans).forEach(([key, plan]) => {
    const estimateData = estimate(key, trip);
    const col = document.createElement("div");
    col.className = "col-md-4";
    col.innerHTML = `
      <div class="budget-card ${selectedPlan === key ? "active" : ""}" role="button" tabindex="0" aria-label="Select ${plan.name}">
        <span class="plan-pill">${plan.level}</span>
        <div class="emoji mt-3">${plan.emoji}</div>
        <h3>${plan.name}</h3>
        <p class="tagline">${plan.tagline}</p>
        <div class="price">${money(estimateData.total)}</div>
        <small>estimated total for this trip</small>
        <div class="mt-3 fw-bold text-primary">Select this plan →</div>
      </div>`;
    const card = col.querySelector(".budget-card");
    card.addEventListener("click", () => {
      selectedPlan = key;
      render();
    });
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectedPlan = key;
        render();
      }
    });
    cards.appendChild(col);
  });

  const plan = plans[selectedPlan];
  const data = estimate(selectedPlan, trip);
  document.getElementById("selectedPlanName").textContent = `${plan.name} · ${plan.level}`;
  const labels = [
    ["Intercity travel", data.travel],
    ["Hotel / stay", data.hotel],
    ["Food and meals", data.food],
    ["Local transport", data.local],
    ["Activities and sightseeing", data.activities],
    ["Miscellaneous", data.misc]
  ];
  expenseRows.innerHTML = labels.map(([label, amount]) =>
    `<div class="expense-row"><span>${label}</span><strong>${money(amount)}</strong></div>`
  ).join("");
  document.getElementById("grandTotal").textContent = money(data.total);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const days = Number(document.getElementById("days").value);
  const people = Number(document.getElementById("people").value);
  const from = document.getElementById("fromCity").value.trim();
  const destination = document.getElementById("destination").value.trim();

  if (!from || !destination || days < 1 || days > 60 || people < 1 || people > 20) {
    alert("Please enter valid trip details.");
    return;
  }

  currentTrip = {
    from, destination, days, people,
    mode: document.getElementById("travelMode").value
  };
  selectedPlan = "comfort";
  results.hidden = false;
  render();
  results.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("printBtn").addEventListener("click", () => window.print());
