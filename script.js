const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const cityName = document.getElementById("city-name");
const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const hiLo = document.getElementById("hi-lo");
const feelsLike = document.getElementById("feels-like");
const daylightInfo = document.getElementById("daylight-info");
const dateBadge = document.getElementById("date-badge");
const wind = document.getElementById("wind");
const humidity = document.getElementById("humidity");
const hourlyList = document.getElementById("hourly-list");
const dailyList = document.getElementById("daily-list");
const cBtn = document.getElementById("c-btn");
const fBtn = document.getElementById("f-btn");

let currentUnit = "C";
let latestWeatherData = null;

function convertTemp(celsius) {
  if (currentUnit === "F") {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

function getWeatherCondition(code) {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mostly sunny";
  if (code === 2 || code === 3) return "Partly cloudy";
  if (code >= 45 && code <= 48) return "Foggy";
  if (code >= 51 && code <= 67) return "Rain / Drizzle";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code >= 95) return "Thunderstorm";
  return "Partly cloudy";
}

function getWeatherIcon(code) {
  if (code === 0 || code === 1) return "☀️";
  if (code === 2 || code === 3) return "⛅";
  if (code >= 45 && code <= 48) return "🌫️";
  if (code >= 51 && code <= 82) return "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 95) return "⛈️";
  return "🌤️";
}

function formatHourLabel(isoString, index) {
  if (index === 0) return "Now";
  const hour = Number(isoString.split("T")[1].split(":")[0]);
  const suffix = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 || 12;
  return `${twelveHour} ${suffix}`;
}

function formatShortDay(dateStr, index) {
  if (index === 0) return "Today";
  const dateObj = new Date(`${dateStr}T12:00:00`);
  return dateObj.toLocaleDateString("en-US", { weekday: "short" });
}

function formatSunset(isoSunset) {
  if (!isoSunset) return "Daylight until 5:00 PM";
  const [, timePart] = isoSunset.split("T");
  const [hStr, mStr] = timePart.split(":");
  const hour = Number(hStr);
  const suffix = hour >= 12 ? "PM" : "AM";
  const twelveHour = hour % 12 || 12;
  return `Daylight until ${twelveHour}:${mStr} ${suffix}`;
}

function renderWeather(weatherData) {
  latestWeatherData = weatherData;
  const current = weatherData.current;
  const daily = weatherData.daily;

  const nowDate = new Date();
  dateBadge.textContent = nowDate
    .toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" })
    .toUpperCase();

  temp.textContent = `${convertTemp(current.temperature_2m)}°`;
  condition.textContent = getWeatherCondition(current.weather_code);
  feelsLike.textContent = `Feels like ${convertTemp(current.apparent_temperature)}°`;
  wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  humidity.textContent = `${current.relative_humidity_2m}%`;

  if (daily && daily.temperature_2m_max && daily.temperature_2m_min) {
    const highToday = convertTemp(daily.temperature_2m_max[0]);
    const lowToday = convertTemp(daily.temperature_2m_min[0]);
    hiLo.textContent = `H: ${highToday}°  L: ${lowToday}°`;
    daylightInfo.textContent = formatSunset(daily.sunset?.[0]);
  }

  if (hourlyList && weatherData.hourly) {
    hourlyList.innerHTML = "";
    const currentTimeStr = current.time.slice(0, 13);
    let startIdx = weatherData.hourly.time.findIndex((t) => t.startsWith(currentTimeStr));
    if (startIdx === -1) startIdx = 0;

    for (let i = 0; i < 6; i++) {
      const idx = startIdx + i;
      if (idx >= weatherData.hourly.time.length) break;

      const slot = document.createElement("div");
      slot.className = i === 0 ? "hour-slot active-hour" : "hour-slot";

      const timeEl = document.createElement("span");
      timeEl.textContent = formatHourLabel(weatherData.hourly.time[idx], i);

      const iconEl = document.createElement("span");
      iconEl.className = "hour-icon";
      iconEl.textContent = getWeatherIcon(weatherData.hourly.weather_code[idx]);

      const tempEl = document.createElement("span");
      tempEl.className = "hour-temp";
      tempEl.textContent = `${convertTemp(weatherData.hourly.temperature_2m[idx])}°`;

      slot.append(timeEl, iconEl, tempEl);
      hourlyList.appendChild(slot);
    }
  }

  if (dailyList && daily) {
    dailyList.innerHTML = "";
    const count = Math.min(3, daily.time.length);
    const minAll = Math.min(...daily.temperature_2m_min.slice(0, count));
    const maxAll = Math.max(...daily.temperature_2m_max.slice(0, count));
    const spanAll = Math.max(1, maxAll - minAll);

    for (let i = 0; i < count; i++) {
      const row = document.createElement("div");
      row.className = "day-row";

      const dayLabel = document.createElement("span");
      dayLabel.textContent = formatShortDay(daily.time[i], i + 1);

      const iconEl = document.createElement("span");
      iconEl.textContent = getWeatherIcon(daily.weather_code[i]);

      const lowEl = document.createElement("span");
      lowEl.className = "day-low";
      lowEl.textContent = `${convertTemp(daily.temperature_2m_min[i])}°`;

      const track = document.createElement("div");
      track.className = "temp-bar-track";

      const fill = document.createElement("div");
      fill.className = "temp-bar-fill";
      const leftPct = ((daily.temperature_2m_min[i] - minAll) / spanAll) * 60;
      const widthPct = Math.max(22, ((daily.temperature_2m_max[i] - daily.temperature_2m_min[i]) / spanAll) * 100);
      fill.style.marginLeft = `${leftPct}%`;
      fill.style.width = `${Math.min(100 - leftPct, widthPct)}%`;
      track.appendChild(fill);

      const highEl = document.createElement("span");
      highEl.className = "day-high";
      highEl.textContent = `${convertTemp(daily.temperature_2m_max[i])}°`;

      row.append(dayLabel, iconEl, lowEl, track, highEl);
      dailyList.appendChild(row);
    }
  }
}

function getWeather(city) {
  if (!city) {
    condition.textContent = "Please enter a city name";
    return;
  }

  condition.textContent = "Loading...";

  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

  fetch(geoUrl)
    .then((res) => res.json())
    .then((data) => {
      if (!data.results || data.results.length === 0) {
        condition.textContent = "City not found";
        return null;
      }

      const { latitude, longitude, name } = data.results[0];
      cityName.textContent = name;

      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunset&timezone=auto`;
      return fetch(weatherUrl);
    })
    .then((res) => (res ? res.json() : null))
    .then((weatherData) => {
      if (!weatherData) return;
      renderWeather(weatherData);
    })
    .catch(() => {
      condition.textContent = "Error fetching weather data";
    });
}

cBtn.addEventListener("click", () => {
  currentUnit = "C";
  cBtn.classList.add("active");
  fBtn.classList.remove("active");
  if (latestWeatherData) renderWeather(latestWeatherData);
});

fBtn.addEventListener("click", () => {
  currentUnit = "F";
  fBtn.classList.add("active");
  cBtn.classList.remove("active");
  if (latestWeatherData) renderWeather(latestWeatherData);
});

searchBtn.addEventListener("click", () => {
  getWeather(cityInput.value.trim());
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    getWeather(cityInput.value.trim());
  }
});

getWeather("Lahore");