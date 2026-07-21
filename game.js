"use strict";

const WEIGHT_LIMIT = 25;
const TIME_LIMIT = 20;

// Every student receives this same fixed museum.
const artifacts = [
  { name: "Jeweled Crown", value: 7000, weight: 0.5, time: 1, description: "Small and easy to carry, but carefully displayed." },
  { name: "Bronze Astrolabe", value: 14000, weight: 7, time: 2, description: "Heavy, valuable, and mounted near an exit." },
  { name: "Miniature Portrait", value: 7600, weight: 7.5, time: 2, description: "Its reinforced frame adds surprising weight." },
  { name: "Ceremonial Dagger", value: 9700, weight: 4.5, time: 4, description: "Secured inside a glass presentation case." },
  { name: "Ancient Coin Set", value: 9100, weight: 3.5, time: 4, description: "Many individual pieces must be packed together." },
  { name: "Porcelain Mask", value: 17000, weight: 5.5, time: 7, description: "Extremely valuable, but fragile and slow to remove." },
  { name: "Silver Reliquary", value: 13600, weight: 6.5, time: 3, description: "Dense silver construction with simple restraints." },
  { name: "Carved Jade Seal", value: 14600, weight: 7, time: 3, description: "Solid stone in a moderately secure display." },
  { name: "Illuminated Manuscript", value: 5200, weight: 1.5, time: 4, description: "Lightweight, but delicate pages require care." },
  { name: "Gold Funeral Amulet", value: 5700, weight: 1, time: 3, description: "Compact, valuable, and protected by a small case." },
  { name: "Ivory Chess Set", value: 13100, weight: 1.5, time: 7, description: "Dozens of pieces make it slow to collect." },
  { name: "Crystal Goblet", value: 7700, weight: 1, time: 7, description: "Very light, very fragile, and difficult to pack." },
  { name: "Roman Signet Ring", value: 11800, weight: 4, time: 2, description: "A small object inside a surprisingly heavy mount." },
  { name: "Silk Tapestry Fragment", value: 6600, weight: 0.5, time: 5, description: "Almost weightless, but pinned along every edge." },
  { name: "Clockwork Orrery", value: 8800, weight: 4, time: 2, description: "Bulky, mechanical, and quick to detach." },
  { name: "Emerald Brooch", value: 8100, weight: 2, time: 5, description: "Small, intricate, and secured in a fitted setting." }
];

const selected = new Set();

const artifactGrid = document.getElementById("artifact-grid");
const totalValueElement = document.getElementById("total-value");
const totalWeightElement = document.getElementById("total-weight");
const totalTimeElement = document.getElementById("total-time");
const itemCountElement = document.getElementById("item-count");
const weightMeter = document.getElementById("weight-meter");
const timeMeter = document.getElementById("time-meter");
const constraintMessage = document.getElementById("constraint-message");
const submitButton = document.getElementById("submit-button");
const clearButton = document.getElementById("clear-button");
const resultPanel = document.getElementById("result-panel");
const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");
const resultDetails = document.getElementById("result-details");

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

function calculateTotals(indexes = selected) {
  return [...indexes].reduce(
    (totals, index) => {
      const artifact = artifacts[index];
      totals.value += artifact.value;
      totals.weight += artifact.weight;
      totals.time += artifact.time;
      totals.count += 1;
      return totals;
    },
    { value: 0, weight: 0, time: 0, count: 0 }
  );
}

function findOptimalHaul() {
  let best = { value: 0, weight: 0, time: 0, count: 0 };
  const combinationCount = 2 ** artifacts.length;

  for (let mask = 0; mask < combinationCount; mask += 1) {
    let value = 0;
    let weight = 0;
    let time = 0;
    let count = 0;

    for (let index = 0; index < artifacts.length; index += 1) {
      if ((mask & (1 << index)) !== 0) {
        value += artifacts[index].value;
        weight += artifacts[index].weight;
        time += artifacts[index].time;
        count += 1;
      }
    }

    if (weight <= WEIGHT_LIMIT && time <= TIME_LIMIT && value > best.value) {
      best = { value, weight, time, count };
    }
  }

  return best;
}

const optimalHaul = findOptimalHaul();

function renderArtifacts() {
  artifactGrid.innerHTML = "";

  artifacts.forEach((artifact, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "artifact-card";
    card.dataset.index = String(index);
    card.setAttribute("aria-pressed", "false");

    card.innerHTML = `
      <span class="selection-marker" aria-hidden="true">✓</span>
      <h3>${artifact.name}</h3>
      <p class="artifact-description">${artifact.description}</p>
      <dl class="artifact-stats">
        <div><dt>Value</dt><dd>${moneyFormatter.format(artifact.value)}</dd></div>
        <div><dt>Weight</dt><dd>${artifact.weight} kg</dd></div>
        <div><dt>Time</dt><dd>${artifact.time} min</dd></div>
      </dl>
    `;

    card.addEventListener("click", () => toggleArtifact(index, card));
    artifactGrid.appendChild(card);
  });
}

function toggleArtifact(index, card) {
  if (selected.has(index)) {
    selected.delete(index);
    card.classList.remove("selected");
    card.setAttribute("aria-pressed", "false");
  } else {
    selected.add(index);
    card.classList.add("selected");
    card.setAttribute("aria-pressed", "true");
  }

  hideResult();
  updateStatus();
}

function updateStatus() {
  const totals = calculateTotals();
  const overweight = totals.weight > WEIGHT_LIMIT;
  const overtime = totals.time > TIME_LIMIT;
  const isValid = !overweight && !overtime;

  totalValueElement.textContent = moneyFormatter.format(totals.value);
  totalWeightElement.textContent = formatNumber(totals.weight);
  totalTimeElement.textContent = String(totals.time);
  itemCountElement.textContent = String(totals.count);

  updateMeter(weightMeter, totals.weight, WEIGHT_LIMIT, overweight);
  updateMeter(timeMeter, totals.time, TIME_LIMIT, overtime);

  submitButton.disabled = totals.count === 0 || !isValid;

  if (overweight && overtime) {
    setConstraintMessage("Your plan exceeds both the weight and time limits.", true);
  } else if (overweight) {
    setConstraintMessage(`Your plan is ${formatNumber(totals.weight - WEIGHT_LIMIT)} kg over the weight limit.`, true);
  } else if (overtime) {
    setConstraintMessage(`Your plan is ${totals.time - TIME_LIMIT} minutes over the time limit.`, true);
  } else {
    setConstraintMessage("Your plan is currently valid.", false);
  }
}

function updateMeter(meter, amount, limit, exceeded) {
  meter.style.width = `${Math.min((amount / limit) * 100, 100)}%`;
  meter.classList.toggle("over-limit", exceeded);
}

function setConstraintMessage(message, isError) {
  constraintMessage.textContent = message;
  constraintMessage.classList.toggle("invalid", isError);
}

function makeHeist() {
  const totals = calculateTotals();
  const scorePercent = Math.round((totals.value / optimalHaul.value) * 1000) / 10;
  const difference = optimalHaul.value - totals.value;
  const isOptimal = difference === 0;

  resultTitle.textContent = isOptimal ? "Optimal heist!" : "Heist complete";
  resultMessage.textContent = isOptimal
    ? "You found the most valuable possible haul."
    : "Your haul has been compared with the best possible haul for this museum.";

  resultDetails.innerHTML = `
    <div class="result-stat">
      <span>Your haul</span>
      <strong>${moneyFormatter.format(totals.value)}</strong>
    </div>
    <div class="result-stat">
      <span>Optimal haul</span>
      <strong>${moneyFormatter.format(optimalHaul.value)}</strong>
    </div>
    <div class="result-stat">
      <span>Your score</span>
      <strong>${scorePercent}%</strong>
    </div>
    <div class="result-stat">
      <span>Value left behind</span>
      <strong>${moneyFormatter.format(difference)}</strong>
    </div>
  `;

  resultPanel.classList.remove("hidden");
  resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function clearChoices() {
  selected.clear();
  document.querySelectorAll(".artifact-card.selected").forEach((card) => {
    card.classList.remove("selected");
    card.setAttribute("aria-pressed", "false");
  });
  hideResult();
  updateStatus();
}

function hideResult() {
  resultPanel.classList.add("hidden");
}

function formatNumber(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

submitButton.addEventListener("click", makeHeist);
clearButton.addEventListener("click", clearChoices);

document.getElementById("weight-limit").textContent = String(WEIGHT_LIMIT);
document.getElementById("time-limit").textContent = String(TIME_LIMIT);

renderArtifacts();
updateStatus();
