const apiKey = "a9b0ec98f355dd4a7468fcd4ffb9388f"; // <-- Replace with your OpenWeatherMap API key
const form = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const weatherResult = document.getElementById('weatherResult');
const spinner = document.getElementById('spinner');
const locateBtn = document.getElementById('locateBtn');
const mapContainer = document.getElementById('map');

// Hide map initially
mapContainer.style.display = "none";

// Leaflet map/maker references
let myMap = null;
let myMarker = null;

function showSpinner(show) {
  spinner.style.display = show ? 'flex' : 'none';
  weatherResult.style.opacity = show ? '0.3' : '1';
}

function displayWeather(data) {
  const weather = data.weather[0];
  const temp = Math.round(data.main.temp);
  const feels = Math.round(data.main.feels_like);
  const icon = weather.icon;
  const humidity = data.main.humidity;
  const wind = data.wind.speed;
  const cityName = data.name;
  const country = data.sys.country;

  weatherResult.innerHTML = `
    <div class="bh-fade">
      <img class="bh-weather-icon" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${weather.main}">
      <div><strong>${cityName}, ${country}</strong></div>
      <div style="color:#00ff41;"><b>${weather.main}</b> – ${weather.description}</div>
      <div class="bh-weather-details">
        <div class="bh-info-row"><span>Temperature:</span><span>${temp}°C</span></div>
        <div class="bh-info-row"><span>Feels Like:</span><span>${feels}°C</span></div>
        <div class="bh-info-row"><span>Humidity:</span><span>${humidity}%</span></div>
        <div class="bh-info-row"><span>Wind Speed:</span><span>${wind} m/s</span></div>
      </div>
    </div>
  `;
}

function displayError(msg) {
  weatherResult.innerHTML = `<span style="color:#ff004c;font-weight:700;">${msg}</span>`;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;
  showSpinner(true);
  weatherResult.innerHTML = "";
  mapContainer.style.display = "none"; // Hide map on manual city search

  try {
    // Restrict search to Philippines
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},ph&appid=${apiKey}&units=metric`;
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Location not found in the Philippines.");
    showSpinner(false);
    displayWeather(data);
  } catch (err) {
    showSpinner(false);
    displayError(err.message || "Error fetching weather.");
  }
});

locateBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    displayError("Geo-location not supported by your device.");
    return;
  }
  showSpinner(true);
  weatherResult.innerHTML = "";

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const {latitude, longitude} = pos.coords;

    // Show the map
    mapContainer.style.display = "block";
    if (!myMap) {
      myMap = L.map('map').setView([latitude, longitude], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(myMap);
      myMarker = L.marker([latitude, longitude]).addTo(myMap)
        .bindPopup('You are here!').openPopup();
    } else {
      myMap.setView([latitude, longitude], 13);
      myMarker.setLatLng([latitude, longitude]);
      myMarker.getPopup().setContent('You are here!');
      myMarker.openPopup();
    }

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Geo-location not found!");
      showSpinner(false);
      displayWeather(data);
    } catch (err) {
      showSpinner(false);
      displayError(err.message || "Error fetching geo-location weather.");
    }
  }, () => {
    showSpinner(false);
    displayError("Unable to retrieve your location.");
  });
});