const resultsDiv = document.getElementById("results");
const loader = document.getElementById("loader");
const recentDiv = document.getElementById("recentCities");
const input = document.getElementById("cityInput");
const button = document.getElementById("searchBtn");

// Eventos
button.addEventListener("click", () => getWeather());
input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") getWeather();
});

// Inicializar recientes
loadRecentCities();

async function getWeather(cityParam) {
  const city = cityParam || input.value.trim();

  if (!city) {
    alert("Por favor ingresa una ciudad");
    return;
  }

  loader.textContent = "⏳ Cargando...";

  try {
    // API Geocoding
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
    );
    const geoData = await geoRes.json();

    if (!geoData.results) {
      showError("Ciudad no encontrada");
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // API Clima
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );
    const weatherData = await weatherRes.json();

    const weather = weatherData.current_weather;

    loader.textContent = "";

    // Guardar ciudad
    saveRecentCity(name);

    renderWeather(name, country, weather);
    input.value = "";

  } catch (error) {
    showError("Error al obtener datos");
    console.error(error);
  }
}

function renderWeather(name, country, weather) {
  const desc = getWeatherDescription(weather.weathercode);
  const icon = getWeatherIcon(weather.weathercode);

  const card = `
    <div class="card">
      <h3>${name}, ${country}</h3>
      <p style="font-size:40px">${icon}</p>
      <p>🌡️ ${weather.temperature} °C</p>
      <p>💨 ${weather.windspeed} km/h</p>
      <p>${desc}</p>
    </div>
  `;

  resultsDiv.innerHTML = card + resultsDiv.innerHTML;
}

function showError(message) {
  loader.textContent = "";
  resultsDiv.innerHTML = `<p>❌ ${message}</p>`;
}

// Traducción
function getWeatherDescription(code) {
  const map = {
    0: "Despejado",
    1: "Mayormente despejado",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Niebla",
    61: "Lluvia ligera",
    63: "Lluvia",
    65: "Lluvia fuerte"
  };
  return map[code] || "Desconocido";
}

// Íconos
function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code >= 45) return "🌫️";
  if (code >= 61) return "🌧️";
  return "🌍";
}

// LocalStorage
function saveRecentCity(city) {
  let cities = JSON.parse(localStorage.getItem("cities")) || [];

  if (!cities.includes(city)) {
    cities.unshift(city);
    if (cities.length > 5) cities.pop();
    localStorage.setItem("cities", JSON.stringify(cities));
  }

  loadRecentCities();
}

function loadRecentCities() {
  let cities = JSON.parse(localStorage.getItem("cities")) || [];
  recentDiv.innerHTML = "";

  cities.forEach(city => {
    const btn = document.createElement("button");
    btn.textContent = city;
    btn.onclick = () => getWeather(city);
    recentDiv.appendChild(btn);
  });
}