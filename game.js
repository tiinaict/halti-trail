const TOTAL_KM = 55;

const WAYPOINTS = [
  { name: "Kilpisjärvi", km: 0, legKm: 0, desc: "Lähtöpaikka." },
  { name: "Saarijärvi", km: 11, legKm: 11, desc: "Ensimmäinen tupa." },
  { name: "Kuonjarjoki", km: 25, legKm: 14, desc: "Tupa joen varrella." },
  { name: "Meekonjärvi", km: 35, legKm: 10, desc: "Upea järvimaisema." },
  { name: "Pitsusjärvi", km: 47, legKm: 12, desc: "Viimeinen tupa ennen Haltia." },
  { name: "Halti", km: 55, legKm: 8, desc: "Perillä Suomen korkeimmalla kohdalla." }
];

const WEATHER = [
  { name: "Aurinkoinen", energyMod: 0, waterMod: -5 },
  { name: "Pilvinen", energyMod: -2, waterMod: 0 },
  { name: "Sade", energyMod: -8, waterMod: 0 },
  { name: "Kova tuuli", energyMod: -10, waterMod: -3 },
  { name: "Sumu", energyMod: -6, waterMod: 0 }
];

let state;

const $ = (id) => document.getElementById(id);

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

function randomWeather() {
  return WEATHER[Math.floor(Math.random() * WEATHER.length)];
}

function newGame() {
  const name = $("player-name").value.trim() || "Vaeltaja";

  state = {
    playerName: name,
    day: 1,
    locationIndex: 0,
    energy: 100,
    food: 6,
    water: 100,
    warmth: 100,
    weather: randomWeather(),
    gameOver: false,
    victory: false
  };

  showScreen("screen-game");
  renderGame();
}

function currentLocation() {
  return WAYPOINTS[state.locationIndex];
}

function nextLocation() {
  return WAYPOINTS[state.locationIndex + 1] || null;
}

function distanceTraveled() {
  return currentLocation().km;
}

function distanceRemaining() {
  return TOTAL_KM - distanceTraveled();
}

function travelCost() {
  const next = nextLocation();
  if (!next) return null;

  const km = next.legKm;
  const energy = Math.round(km * 2 + Math.abs(state.weather.energyMod));
  const water = Math.round(km * 1.5 + Math.abs(state.weather.waterMod));

  return {
    km,
    energy,
    water,
    food: 1
  };
}

function canTravel() {
  const cost = travelCost();
  if (!cost) return false;

  return (
    state.energy >= cost.energy &&
    state.water >= cost.water &&
    state.food >= cost.food &&
    state.warmth > 20
  );
}

function travelNext() {
  const cost = travelCost();

  if (!canTravel()) {
    setStory(
      "Varusteet tai voimat eivät riitä seuraavalle etapille. Lepää tai täytä vettä ennen lähtöä."
    );
    return;
  }

  state.energy = clamp(state.energy - cost.energy);
  state.water = clamp(state.water - cost.water);
  state.food -= cost.food;
  state.warmth = clamp(state.warmth + state.weather.energyMod);

  state.locationIndex++;
  state.day++;
  state.weather = randomWeather();

  if (state.locationIndex === WAYPOINTS.length - 1) {
    state.victory = true;
    state.gameOver = true;
    showEnd();
    return;
  }

  renderGame();
}

function restDay() {
  state.day++;
  state.energy = clamp(state.energy + 30);
  state.warmth = clamp(state.warmth + 20);
  state.food -= 1;
  state.weather = randomWeather();

  if (state.food < 0) {
    state.gameOver = true;
    showEnd("Ruoka loppui kesken vaelluksen.");
    return;
  }

  renderGame("Lepäsit tuvalla yhden päivän. Energia palautui, mutta yksi ruoka-annos kului.");
}

function refillWater() {
  state.water = 100;
  renderGame("Täytit vesivarastot tuvan läheltä.");
}

function updateStats() {
  $("val-energy").textContent = Math.round(state.energy);
  $("bar-energy").style.width = state.energy + "%";

  $("val-food").textContent = state.food;
  $("bar-food").style.width = Math.min(100, state.food * 16) + "%";

  $("val-water").textContent = Math.round(state.water);
  $("bar-water").style.width = state.water + "%";

  $("val-warmth").textContent = Math.round(state.warmth);
  $("bar-warmth").style.width = state.warmth + "%";
}

function updateMeta() {
  const current = currentLocation();
  const next = nextLocation();

  $("mode-display").textContent = "Tupavaellus";
  $("day-num").textContent = state.day;
  $("weather-display").textContent = state.weather.name;
  $("distance-display").textContent = `${distanceTraveled()} / ${TOTAL_KM} km`;
  $("location-display").textContent = current.name;

  $("route-progress").style.width = `${(distanceTraveled() / TOTAL_KM) * 100}%`;

  $("next-leg-display").textContent = next
    ? `Seuraava: ${next.name} (${next.legKm} km)`
    : "Olet perillä.";

  const legend = $("route-legend");
  legend.innerHTML = WAYPOINTS.map((wp, index) => {
    const reached = index <= state.locationIndex ? "reached" : "";
    const currentClass = index === state.locationIndex ? "current" : "";
    return `
      <li class="route-stop ${reached} ${currentClass}">
        <span class="route-km">${wp.km} km</span>
        ${wp.name}
        ${wp.legKm ? `<span class="route-leg">→ ${wp.legKm} km</span>` : ""}
      </li>
    `;
  }).join("");

  const markers = $("route-markers");
  markers.innerHTML = "";

  WAYPOINTS.forEach((wp, index) => {
    const marker = document.createElement("div");
    marker.className = "progress-marker";
    marker.style.left = `${(wp.km / TOTAL_KM) * 100}%`;

    if (index <= state.locationIndex) marker.classList.add("reached");
    if (index === state.locationIndex) marker.classList.add("current");

    markers.appendChild(marker);
  });
}

function setStory(text) {
  $("story-text").innerHTML = text;
}

function setHint(text) {
  $("hint-text").textContent = text;
}

function renderChoices() {
  const container = $("choices-container");
  container.innerHTML = "";

  const choices = [
    {
      title: "Jatka seuraavalle tuvalle",
      desc: nextLocation()
        ? `Vaella ${nextLocation().legKm} km kohti ${nextLocation().name}.`
        : "Olet jo perillä.",
      action: travelNext,
      disabled: !nextLocation()
    },
    {
      title: "Lepää tuvalla",
      desc: "Palauttaa energiaa, mutta kuluttaa yhden ruoka-annoksen.",
      action: restDay
    },
    {
      title: "Täytä vesivarastot",
      desc: "Täyttää veden takaisin täyteen.",
      action: refillWater
    }
  ];

  choices.forEach((choice) => {
    const button = document.createElement("button");
    button.className = "btn btn-choice";
    button.disabled = choice.disabled;

    button.innerHTML = `
      <span class="choice-title">${choice.title}</span>
      <span class="choice-desc">${choice.desc}</span>
    `;

    button.addEventListener("click", choice.action);
    container.appendChild(button);
  });
}

function renderGame(extraText = "") {
  const current = currentLocation();
  const next = nextLocation();
  const cost = travelCost();

  updateStats();
  updateMeta();
  renderChoices();

  let story = `
    <strong>${current.name}</strong><br>
    ${current.desc}<br><br>
    Olet kulkenut ${distanceTraveled()} km. Matkaa Haltille on jäljellä ${distanceRemaining()} km.<br>
    Sää tänään: <strong>${state.weather.name}</strong>.
  `;

  if (next && cost) {
    story += `
      <br><br>
      Seuraava etappi on <strong>${next.name}</strong>, ${cost.km} km.
      Arvioitu kulutus:
      energia -${cost.energy}, vesi -${cost.water}, ruoka -${cost.food} annos.
    `;
  }

  if (extraText) {
    story += `<br><br><em>${extraText}</em>`;
  }

  setStory(story);

  setHint(
    canTravel()
      ? "Voit jatkaa seuraavalle tuvalle."
      : "Resurssit voivat olla liian vähissä seuraavalle etapille."
  );
}

function showEnd(reason = "") {
  showScreen("screen-end");

  if (state.victory) {
    $("end-title").textContent = "Saavuit Haltille!";
    $("end-story").textContent =
      `${state.playerName}, pääsit Kilpisjärveltä Haltille ${state.day} päivässä.`;
  } else {
    $("end-title").textContent = "Vaellus keskeytyi";
    $("end-story").textContent = reason || "Resurssit loppuivat.";
  }

  $("end-stats").innerHTML = `
    <div><dt>Matka</dt><dd>${distanceTraveled()} / ${TOTAL_KM} km</dd></div>
    <div><dt>Päiviä</dt><dd>${state.day}</dd></div>
    <div><dt>Viimeinen paikka</dt><dd>${currentLocation().name}</dd></div>
    <div><dt>Ruokaa jäljellä</dt><dd>${state.food} annosta</dd></div>
  `;
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.remove("active");
  });

  $(id).classList.add("active");
}

function init() {
  $("btn-start").addEventListener("click", newGame);
  $("btn-restart").addEventListener("click", () => {
    showScreen("screen-start");
  });
}

init();