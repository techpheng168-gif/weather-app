export async function searchCity(cityName, { signal } = {}) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?name=" +
    encodeURIComponent(cityName) +
    "&count=6&language=en&format=json";
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("Failed to search city.");
  const data = await res.json();
  return data.results || [];
}

export async function reverseGeocodeCity(lat, lon, { signal } = {}) {
  const url =
    "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" +
    encodeURIComponent(lat) +
    "&longitude=" +
    encodeURIComponent(lon) +
    "&localityLanguage=en";
  const res = await fetch(url, { signal });
  if (!res.ok) return null;
  const data = await res.json();
  const name =
    data.city ||
    data.locality ||
    data.principalSubdivision ||
    "";
  const country = data.countryName || "";
  if (!name) return null;
  return { name, country };
}

export async function fetchWeather(lat, lon, { signal } = {}) {
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    encodeURIComponent(lat) +
    "&longitude=" +
    encodeURIComponent(lon) +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m" +
    "&hourly=temperature_2m,dew_point_2m,weather_code,precipitation_probability,visibility,wind_speed_10m,is_day" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max,wind_speed_10m_max" +
    "&forecast_days=7&timezone=auto&cell_selection=land";
  const res = await fetch(url, { signal, cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch weather data.");
  return res.json();
}

export async function fetchAirQuality(lat, lon, { signal } = {}) {
  const url =
    "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" +
    encodeURIComponent(lat) +
    "&longitude=" +
    encodeURIComponent(lon) +
    "&current=us_aqi,pm2_5,pm10,uv_index,ozone,nitrogen_dioxide" +
    "&hourly=us_aqi&forecast_days=2&timezone=auto";
  const res = await fetch(url, { signal, cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch air quality data.");
  return res.json();
}

export async function fetchBatchSummaries(cities, { signal } = {}) {
  if (!cities.length) return [];

  const lats = cities.map((c) => c.latitude).join(",");
  const lons = cities.map((c) => c.longitude).join(",");

  const weatherUrl =
    "https://api.open-meteo.com/v1/forecast?latitude=" +
    encodeURIComponent(lats) +
    "&longitude=" +
    encodeURIComponent(lons) +
    "&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code,is_day" +
    "&daily=precipitation_probability_max&forecast_days=1&timezone=auto&cell_selection=land";

  const airUrl =
    "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=" +
    encodeURIComponent(lats) +
    "&longitude=" +
    encodeURIComponent(lons) +
    "&current=us_aqi&timezone=auto";

  const [weatherRes, airRes] = await Promise.all([
    fetch(weatherUrl, { signal, cache: "no-store" }),
    fetch(airUrl, { signal, cache: "no-store" }),
  ]);

  if (!weatherRes.ok) throw new Error("Failed to fetch saved cities weather.");
  const weatherJson = await weatherRes.json();
  const weatherList = Array.isArray(weatherJson) ? weatherJson : [weatherJson];

  let airList = [];
  if (airRes.ok) {
    const airJson = await airRes.json();
    airList = Array.isArray(airJson) ? airJson : [airJson];
  }

  return cities.map((_, idx) => ({
    temperature: weatherList[idx]?.current?.temperature_2m ?? null,
    apparentTemperature: weatherList[idx]?.current?.apparent_temperature ?? null,
    windSpeed: weatherList[idx]?.current?.wind_speed_10m ?? null,
    precipProb: weatherList[idx]?.daily?.precipitation_probability_max?.[0] ?? null,
    weatherCode: weatherList[idx]?.current?.weather_code ?? null,
    isDay: weatherList[idx]?.current?.is_day !== 0,
    aqi: airList[idx]?.current?.us_aqi ?? null,
  }));
}
