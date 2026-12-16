import { useState } from "react";
import { CAMBODIA_PROVINCES } from "../data/cambodiaProvinces";
import { useWeather } from "../context/WeatherContext";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const {
    selectCityByName,
    useCurrentLocation,
    savedCities,
    setSelectedCity,
    selectedCity,
  } = useWeather();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    await selectCityByName(query.trim());
    setQuery("");
  };

  const handleProvinceChange = (e) => {
    const provinceName = e.target.value;
    if (!provinceName) return;
    const found = CAMBODIA_PROVINCES.find((p) => p.name === provinceName);
    if (found) setSelectedCity(found);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row">
        <form onSubmit={handleSubmit} className="flex flex-1 gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any city worldwide (e.g., Tokyo, Paris, Seoul)..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-white placeholder-slate-400 focus:border-sky-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-sky-500 px-5 py-3 font-semibold text-white transition hover:bg-sky-400 cursor-pointer"
          >
            Search
          </button>
          <button
            type="button"
            onClick={useCurrentLocation}
            title="Use My Current Location"
            className="rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-sky-500 hover:text-white cursor-pointer"
          >
            📍 GPS
          </button>
        </form>

        <select
          value={
            CAMBODIA_PROVINCES.some((p) => p.name === selectedCity.name)
              ? selectedCity.name
              : ""
          }
          onChange={handleProvinceChange}
          className="rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-white focus:border-sky-500 focus:outline-none cursor-pointer md:w-72"
        >
          <option value="" disabled>
            🇰🇭 Cambodia Provinces (25)
          </option>
          {CAMBODIA_PROVINCES.map((province) => (
            <option key={province.name} value={province.name}>
              {province.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400">Saved Cities:</span>
        {savedCities.map((city) => {
          const isActive =
            city.latitude === selectedCity.latitude &&
            city.longitude === selectedCity.longitude;
          return (
            <button
              key={`${city.name}-${city.latitude}`}
              onClick={() => setSelectedCity(city)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                isActive
                  ? "bg-sky-500 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}