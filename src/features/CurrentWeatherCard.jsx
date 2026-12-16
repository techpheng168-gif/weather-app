import { useWeather } from "../context/WeatherContext";

function getWeatherInfo(code) {
  if (code === 0) return { label: "Mostly Clear", icon: "☀️" };
  if (code <= 3) return { label: "Partly Cloudy", icon: "⛅" };
  if (code <= 48) return { label: "Foggy", icon: "🌫️" };
  if (code <= 67) return { label: "Rainy", icon: "🌧️" };
  if (code <= 77) return { label: "Snow", icon: "❄️" };
  if (code <= 82) return { label: "Scattered Showers", icon: "🌦️" };
  return { label: "Thunderstorm", icon: "⛈️" };
}

function getWindCompass(deg) {
  if (deg == null) return "";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

export default function CurrentWeatherCard() {
  const { selectedCity, weather, savedCities, toggleSaveCity, unit, formatTemp } =
    useWeather();
  if (!weather?.current) return null;

  const {
    temperature_2m,
    apparent_temperature,
    relative_humidity_2m,
    wind_speed_10m,
    wind_direction_10m,
    visibility,
    surface_pressure,
    precipitation_probability,
    weather_code,
  } = weather.current;

  const condition = getWeatherInfo(weather_code ?? 0);
  const visibilityKm = visibility != null ? Math.round(visibility / 1000) : 21;
  const pressureHpa = surface_pressure != null ? Math.round(surface_pressure) : 1008;
  const precipProb =
    precipitation_probability ?? weather.daily?.precipitation_probability_max?.[0] ?? 29;

  const isSaved = savedCities.some(
    (c) => c.latitude === selectedCity.latitude && c.longitude === selectedCity.longitude
  );

  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-700/70 bg-gradient-to-br from-[#232a38] via-[#2c2a29] to-[#1a2232] p-6 shadow-xl">
      <div className="pointer-events-none absolute right-10 top-6 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl" />

      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">
            {selectedCity.name}
            {selectedCity.country ? ", " + selectedCity.country : ""}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">Updated just now</p>
        </div>

        <button
          onClick={() => toggleSaveCity(selectedCity)}
          className="rounded-lg border border-slate-600/60 bg-slate-900/50 px-3 py-1 text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          {isSaved ? "♥ Saved" : "♡ Save"}
        </button>
      </div>

      <div className="my-6 flex items-center justify-between pr-4">
        <div>
          <div className="text-6xl font-bold tracking-tight text-white sm:text-7xl">
            {formatTemp(temperature_2m)}°{unit}
          </div>
          <p className="mt-2 text-sm text-slate-300">
            Feels like {formatTemp(apparent_temperature)}°{unit} • {condition.label}
          </p>
        </div>

        <div className="select-none text-7xl drop-shadow-lg sm:text-8xl">
          {condition.icon}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 border-t border-slate-700/60 pt-4 sm:grid-cols-5">
        <div>
          <p className="text-xs text-slate-400">Humidity:</p>
          <p className="mt-0.5 text-sm font-semibold text-white">
            {relative_humidity_2m}%
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Wind:</p>
          <p className="mt-0.5 text-sm font-semibold text-white">
            {Math.round(wind_speed_10m)} km/h {getWindCompass(wind_direction_10m)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Visibility:</p>
          <p className="mt-0.5 text-sm font-semibold text-white">{visibilityKm} km</p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Pressure:</p>
          <p className="mt-0.5 text-sm font-semibold text-white">{pressureHpa} hPa</p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Precipitation:</p>
          <p className="mt-0.5 text-sm font-semibold text-white">{precipProb}%</p>
        </div>
      </div>
    </div>
  );
}