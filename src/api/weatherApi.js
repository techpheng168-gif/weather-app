export async function searchCity(cityName) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(cityName) +
    "&count=5&language=en&format=json";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to search city");
  const data = await res.json();
  return data.results || [];
}

export async function fetchWeather(lat, lon) {
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    lat +
    "&longitude=" +
    lon +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,visibility,precipitation_probability&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=7&timezone=auto";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch weather data");
  return res.json();
}

export async function fetchAirQuality(lat, lon) {
  const url =
    "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" +
    lat +
    "&longitude=" +
    lon +
    "&current=us_aqi,pm2_5,pm10,uv_index,ozone,nitrogen_dioxide&hourly=us_aqi&forecast_days=1&timezone=auto";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch air quality data");
  return res.json();
}