const locationInput = document.getElementById('locationInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const errorMsg = document.getElementById('errorMsg');
const weatherContent = document.getElementById('weatherContent');

const cityName = document.getElementById('cityName');
const weatherDesc = document.getElementById('weatherDesc');
const temperature = document.getElementById('temperature');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');
const pressure = document.getElementById('pressure');

// Open-Meteo Geocoding API to get coords from city name
async function getCoordinates(city) {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const res = await fetch(geoUrl);
    const data = await res.json();
    if (data.results && data.results.length > 0) {
        return {
            lat: data.results[0].latitude,
            lon: data.results[0].longitude,
            name: data.results[0].name
        };
    }
    throw new Error('City not found');
}

// Open-Meteo Weather API
async function getWeather(lat, lon, name) {
    try {
        errorMsg.style.display = 'none';
        weatherContent.style.opacity = '0.5';
        
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,apparent_temperature,surface_pressure,weather_code`;
        const res = await fetch(weatherUrl);
        const data = await res.json();
        const current = data.current;
        
        cityName.innerText = name;
        temperature.innerText = `${Math.round(current.temperature_2m)}°`;
        humidity.innerText = `${current.relative_humidity_2m}%`;
        windSpeed.innerText = `${current.wind_speed_10m} km/h`;
        feelsLike.innerText = `${Math.round(current.apparent_temperature)}°`;
        pressure.innerText = `${current.surface_pressure} hPa`;
        
        // Simple mapping for WMO Weather interpretation codes
        const codeMap = {
            0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
            45: "Fog", 48: "Depositing Rime Fog",
            51: "Light Drizzle", 53: "Moderate Drizzle", 55: "Dense Drizzle",
            61: "Slight Rain", 63: "Moderate Rain", 65: "Heavy Rain",
            71: "Slight Snow", 73: "Moderate Snow", 75: "Heavy Snow",
            95: "Thunderstorm"
        };
        weatherDesc.innerText = codeMap[current.weather_code] || "Variable";
        
        weatherContent.style.opacity = '1';
    } catch (err) {
        showError();
    }
}

function showError() {
    errorMsg.style.display = 'block';
    weatherContent.style.opacity = '0';
}

searchBtn.addEventListener('click', async () => {
    const city = locationInput.value.trim();
    if (!city) return;
    try {
        const coords = await getCoordinates(city);
        getWeather(coords.lat, coords.lon, coords.name);
    } catch (err) {
        showError();
    }
});

locationInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') searchBtn.click();
});

locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            try {
                const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
                const data = await res.json();
                const locName = data.city || data.locality || "Current Location";
                getWeather(lat, lon, locName);
            } catch (err) {
                getWeather(lat, lon, "Your Location");
            }
        }, () => {
            showError();
        });
    } else {
        alert("Geolocation is not supported by this browser.");
    }
});

// Initial load
getWeather(51.5085, -0.1257, "London");
