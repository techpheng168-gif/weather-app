import { useState } from "react";
import { CAMBODIA_PROVINCES } from "../data/cambodiaProvinces";
import { useWeather } from "../context/WeatherContext";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const {
    activeTab,
    setActiveTab,
    unit,
    setUnit,
    selectCityByName,
    savedCities,
    selectedCity,
    setSelectedCity,
    refreshData,
    useCurrentLocation,
  } = useWeather();

  const now = new Date();
  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    await selectCityByName(query.trim());
    setQuery("");
  };

  const handleProvinceSelect = (e) => {
    const found = CAMBODIA_PROVINCES.find((p) => p.name === e.target.value);
    if (found) setSelectedCity(found);
  };

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "air", label: "Air Quality", icon: "≋" },
    { id: "maps", label: "Maps", icon: "🗺️" },
    { id: "saved", label: "Saved Cities", icon: "🔖" },
  ];

  return (
    <header className="border-b border-slate-800/80 bg-[#0d1320] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">⛅</span>
            <div>
              <span className="block text-lg font-bold leading-tight text-white">
                AeroSky
              </span>
              <span className="block text-[11px] text-slate-400">
                Weather & Air Quality
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5">
            <form onSubmit={handleSearch} className="relative w-full max-w-sm">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                🔍
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city (e.g. Tokyo, London, Phnom Penh)..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-sky-500 focus:outline-none"
              />
            </form>

            <select
              value={
                CAMBODIA_PROVINCES.some((p) => p.name === selectedCity.name)
                  ? selectedCity.name
                  : ""
              }
              onChange={handleProvinceSelect}
              className="rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
            >
              <option value="" disabled>
                🇰🇭 Cambodia (25)
              </option>
              {CAMBODIA_PROVINCES.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>

            <button
              onClick={useCurrentLocation}
              className="rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white cursor-pointer"
            >
              📍 GPS
            </button>

            <button
              onClick={refreshData}
              title="Refresh Data"
              className="rounded-xl border border-slate-700/80 bg-slate-900/90 px-2.5 py-2 text-xs text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
            >
              ↻
            </button>

            <div className="hidden rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2 text-xs text-slate-300 lg:block">
              {formattedDate} • {formattedTime}
            </div>
          </div>
        </div>

        {/* Bottom Row: Tabs + Saved City Pills + °C/°F Switcher */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/60 pt-3">
          <nav className="flex items-center gap-1.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer " +
                  (activeTab === tab.id
                    ? "bg-slate-800 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200")
                }
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-1.5">
            {savedCities.map((city) => {
              const isActive =
                city.latitude === selectedCity.latitude &&
                city.longitude === selectedCity.longitude;
              return (
                <button
                  key={city.name + "-" + city.latitude}
                  onClick={() => setSelectedCity(city)}
                  className={
                    "flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition cursor-pointer " +
                    (isActive
                      ? "border-slate-600 bg-slate-800 text-white"
                      : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200")
                  }
                >
                  <span>{city.name}</span>
                  {isActive && <span className="text-slate-300">♥</span>}
                </button>
              );
            })}

            <div className="ml-1 flex rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5 text-xs font-semibold">
              <button
                onClick={() => setUnit("C")}
                className={
                  "rounded-md px-2 py-0.5 cursor-pointer " +
                  (unit === "C" ? "bg-slate-700 text-white" : "text-slate-400")
                }
              >
                °C
              </button>
              <button
                onClick={() => setUnit("F")}
                className={
                  "rounded-md px-2 py-0.5 cursor-pointer " +
                  (unit === "F" ? "bg-slate-700 text-white" : "text-slate-400")
                }
              >
                °F
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}