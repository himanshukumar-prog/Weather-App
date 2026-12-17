
// =====================================
// SKYCAST - WEATHER APP
// Powered by Open-Meteo
// No API Key Required
// =====================================

// HTML ELEMENTS

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherContent = document.getElementById("weatherContent");

const cityName = document.getElementById("cityName");
const currentDate = document.getElementById("currentDate");
const temperature = document.getElementById("temperature");
const weatherIcon = document.getElementById("weatherIcon");
const weatherDescription = document.getElementById("weatherDescription");
const feelsLike = document.getElementById("feelsLike");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");
const cloudiness = document.getElementById("cloudiness");

const forecastContainer = document.getElementById("forecastContainer");

// API URLS

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

// WEATHER CODE DESCRIPTION

function getWeatherInfo(code) {

    const weatherCodes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌦️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Moderate Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        77: ["Snow Grains", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Moderate Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        85: ["Snow Showers", "🌨️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weatherCodes[code] || ["Unknown", "🌡️"];
}

// SEARCH BUTTON
document.getElementById("citiesSection").style.display = "none";

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});

// MAIN SEARCH FUNCTION

async function searchWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        showMessage("Please enter a city name.", true);
        return;
    }

    try {

        searchBtn.disabled = true;
        searchBtn.textContent = "Searching...";

        showMessage("Searching for your city...");

        // GET CITY COORDINATES

        const geoResponse = await fetch(
            `${GEO_URL}?name=${encodeURIComponent(city)}&count=10&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to search for city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        // FIRST MATCHING CITY

        const location = geoData.results[0];

        // FETCH WEATHER DATA

        const weatherResponse = await fetch(
            `${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();

        // DISPLAY WEATHER

        displayCurrentWeather(location, weatherData);
        displayForecast(weatherData);

        weatherContent.classList.remove("hidden");

        showMessage(`Weather updated for ${location.name}.`);

    } catch (error) {

        showMessage(error.message, true);

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// DISPLAY CURRENT WEATHER

function displayCurrentWeather(location, data) {

    const current = data.current;

    const weather = getWeatherInfo(current.weather_code);

    cityName.textContent = `${location.name}, ${location.country}`;

    currentDate.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    weatherIcon.src = getIconURL(current.weather_code, current.is_day);

    weatherIcon.alt = weather[0];

    weatherDescription.textContent = weather[0];

    feelsLike.textContent =
        `Feels like ${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    pressure.textContent =
        `${Math.round(current.surface_pressure)} hPa`;

    cloudiness.textContent =
        `${current.cloud_cover}%`;
}

// WEATHER ICON

function getIconURL(code, isDay = 1) {

    const day = isDay ? "day" : "night";

    const icons = {
        0: ["clear", "clear"],
        1: ["mainly-clear", "mainly-clear"],
        2: ["partly-cloudy", "partly-cloudy"],
        3: ["overcast", "overcast"],
        45: ["fog", "fog"],
        48: ["fog", "fog"],
        51: ["drizzle", "drizzle"],
        53: ["drizzle", "drizzle"],
        55: ["drizzle", "drizzle"],
        61: ["rain", "rain"],
        63: ["rain", "rain"],
        65: ["rain", "rain"],
        71: ["snow", "snow"],
        73: ["snow", "snow"],
        75: ["snow", "snow"],
        77: ["snow", "snow"],
        80: ["rain", "rain"],
        81: ["rain", "rain"],
        82: ["rain", "rain"],
        85: ["snow", "snow"],
        86: ["snow", "snow"],
        95: ["thunderstorms", "thunderstorms"],
        96: ["thunderstorms", "thunderstorms"],
        99: ["thunderstorms", "thunderstorms"]
    };

    const iconName = icons[code] || ["not-available", "not-available"];

    return `https://basmilius.github.io/weather-icons/production/fill/all/${day}-${iconName[0]}.svg`;
}

// DISPLAY FIVE-DAY FORECAST

function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const daily = data.daily;

    for (let i = 0; i < 5; i++) {

        const date = new Date(daily.time[i] + "T12:00:00");

        const dayName = date.toLocaleDateString(
            "en-IN",
            { weekday: "short" }
        );

        const weather = getWeatherInfo(daily.weather_code[i]);

        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);

        const forecastCard = document.createElement("div");

        forecastCard.className = "forecast-card";

        const heading = document.createElement("h3");
        heading.textContent = i === 0 ? "Today" : dayName;

        const icon = document.createElement("div");
        icon.style.fontSize = "38px";
        icon.style.margin = "12px 0";
        icon.textContent = weather[1];

        const description = document.createElement("p");
        description.className = "forecast-desc";
        description.textContent = weather[0];

        const temp = document.createElement("p");
        temp.className = "forecast-temp";
        temp.textContent = `${maxTemp}° / ${minTemp}°C`;

        forecastCard.append(heading, icon, description, temp);

        forecastContainer.appendChild(forecastCard);
    }
}

// MESSAGE FUNCTION

function showMessage(text, isError = false) {

    message.textContent = text;

    message.classList.toggle("error", isError);

}


// =====================================
// WEATHER ACROSS INDIA
// =====================================

const popularCities = [
    { name: "New Delhi", lat: 28.6139, lon: 77.2090 },
    { name: "Mumbai", lat: 19.0760, lon: 72.8777 },
    { name: "Ghaziabad", lat: 28.6692, lon: 77.4538 },
    { name: "Gurugram", lat: 28.4595, lon: 77.0266 },
    { name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
    { name: "Hyderabad", lat: 17.3850, lon: 78.4867 },
    { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
    { name: "Chennai", lat: 13.0827, lon: 80.2707 }
];

const citiesGrid = document.getElementById("citiesGrid");
const refreshCities = document.getElementById("refreshCities");

async function loadPopularCities() {

    try {

        citiesGrid.innerHTML =
            '<p class="loading-text">Updating city weather...</p>';

        const latitudes = popularCities
            .map(city => city.lat).join(",");

        const longitudes = popularCities
            .map(city => city.lon).join(",");

        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitudes}&longitude=${longitudes}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to load city weather.");
        }

        const data = await response.json();

        // Multiple coordinates return multiple weather objects
        const weatherList = Array.isArray(data) ? data : [data];

        citiesGrid.innerHTML = "";

        popularCities.forEach((city, index) => {

            const weather = weatherList[index].current;
            const info = getWeatherInfo(weather.weather_code);

            const card = document.createElement("div");

            card.className = "city-card";

            const name = document.createElement("h3");
            name.textContent = city.name;

            const icon = document.createElement("div");
            icon.textContent = info[1];
            icon.style.fontSize = "30px";
            icon.style.marginTop = "10px";

            const temp = document.createElement("div");
            temp.className = "city-temp";
            temp.textContent =
                `${Math.round(weather.temperature_2m)}°C`;

            const condition = document.createElement("p");
            condition.className = "city-condition";
            condition.textContent = info[0];

            const extra = document.createElement("div");
            extra.className = "city-extra";

            const humidityText = document.createElement("span");
            humidityText.textContent =
                `💧 ${weather.relative_humidity_2m}%`;

            const windText = document.createElement("span");
            windText.textContent =
                `💨 ${weather.wind_speed_10m} km/h`;

            extra.append(humidityText, windText);

            card.append(name, icon, temp, condition, extra);

            card.addEventListener("click", () => {
                cityInput.value = city.name;
                searchWeather();
                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
            });

            citiesGrid.appendChild(card);

        });

    } catch (error) {

        citiesGrid.innerHTML = "";

        const errorText = document.createElement("p");
        errorText.className = "loading-text";
        errorText.textContent = error.message;

        citiesGrid.appendChild(errorText);

    }
}

// Manual refresh

refreshCities.addEventListener("click", loadPopularCities);

// Initial loading

loadPopularCities();

// Automatic refresh every 10 minutes

setInterval(loadPopularCities, 10 * 60 * 1000);
