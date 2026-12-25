import { useEffect, useRef, useState } from "react";
import { searchCity } from "../api/weatherApi";
import WeatherIcon from "./WeatherIcon";
import { useWeather } from "../context/useWeather";
import { CAMBODIA_PROVINCES } from "../data/cambodiaProvinces";
import { isSameCity } from "../utils/weatherUtils";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [now, setNow] = useState(() => new Date());
  const searchRef = useRef(null);
  const settingsRef = useRef(null);

  const {
    activeTab,
    setActiveTab,
    unit,
    setUnit,
    windUnit,
    setWindUnit,
    autoLocate,
    setAutoLocate,
    selectCityByName,
    savedCities,
    selectedCity,
    setSelectedCity,
    refreshData,
    useCurrentLocation,
    loading,
  } = useWeather();

  // Keep navbar clock fresh
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  // Close search dropdown & settings popover on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setDropdownOpen(false);
        setActiveIndex(-1);
      }
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced autocomplete city search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchCity(trimmed, { signal: controller.signal });
        setSuggestions(results);
        setActiveIndex(-1);
        setDropdownOpen(true);
      } catch (err) {
        if (err.name !== "AbortError") {
          setSuggestions([]);
          setActiveIndex(-1);
        }
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const formattedDate = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const formattedTime = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const handleSelectSuggestion = (city) => {
    setSelectedCity({
      name: city.name,
      country: city.country || city.admin1 || "",
      latitude: city.latitude,
      longitude: city.longitude,
    });
    setQuery("");
    setSuggestions([]);
    setDropdownOpen(false);
    setActiveIndex(-1);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    if (dropdownOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      handleSelectSuggestion(suggestions[activeIndex]);
      return;
    }
    if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0]);
      return;
    }
    await selectCityByName(trimmed);
    setQuery("");
    setSuggestions([]);
    setDropdownOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setDropdownOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!dropdownOpen || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    }
  };

  const handleProvinceSelect = (e) => {
    const found = CAMBODIA_PROVINCES.find((p) => p.name === e.target.value);
    if (found) setSelectedCity(found);
  };

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "air", label: "Air Quality", icon: "≋" },
    { id: "maps", label: "Maps", icon: "🗺️" },
    { id: "saved", label: "Saved Cities", icon: "🔖", count: savedCities.length },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0d1320]/95 text-slate-200 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className="flex cursor-pointer items-center gap-2.5 text-left"
          >
            <WeatherIcon code={1} isDay className="h-9 w-9" />
            <div>
              <span className="block text-lg font-bold leading-tight tracking-tight text-white">
                AeroSky
              </span>
              <span className="block text-[11px] text-slate-400">
                Weather &amp; Air Quality
              </span>
            </div>
          </button>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            <div ref={searchRef} className="relative w-full max-w-sm">
              <form onSubmit={handleSearch} className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  🔍
                </span>
                <input
                  type="text"
                  role="combobox"
                  aria-expanded={dropdownOpen && suggestions.length > 0}
                  aria-controls="city-search-listbox"
                  aria-autocomplete="list"
                  value={query}
                  onFocus={() => suggestions.length > 0 && setDropdownOpen(true)}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setQuery(nextVal);
                    if (nextVal.trim().length < 2) {
                      setSuggestions([]);
                      setSearching(false);
                      setActiveIndex(-1);
                    }
                  }}
                  placeholder="Search city (e.g. Tokyo, London, Phnom Penh)..."
                  aria-label="Search city"
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 py-2 pl-9 pr-8 text-sm text-white placeholder-slate-400 transition focus:border-sky-500 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setSuggestions([]);
                      setDropdownOpen(false);
                      setActiveIndex(-1);
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-xs text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                )}
              </form>

              {dropdownOpen && (query.trim().length >= 2 || searching) && (
                <div className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900 shadow-2xl">
                  {searching ? (
                    <div className="px-4 py-3 text-xs text-slate-400">
                      Searching cities...
                    </div>
                  ) : suggestions.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-400">
                      No matching cities found.
                    </div>
                  ) : (
                    <ul id="city-search-listbox" role="listbox">
                      {suggestions.map((city, idx) => (
                        <li
                          key={`${city.id ?? city.name}-${city.latitude}-${city.longitude}`}
                          role="option"
                          aria-selected={idx === activeIndex}
                        >
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => handleSelectSuggestion(city)}
                            className={
                              "flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-xs transition " +
                              (idx === activeIndex
                                ? "bg-sky-500/20 text-white"
                                : "hover:bg-slate-800")
                            }
                          >
                            <span className="font-medium text-white">{city.name}</span>
                            <span className="ml-2 truncate text-slate-400">
                              {[city.admin1, city.country].filter(Boolean).join(", ")}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <select
              aria-label="Select Cambodia province"
              value={
                CAMBODIA_PROVINCES.some((p) => p.name === selectedCity.name)
                  ? selectedCity.name
                  : ""
              }
              onChange={handleProvinceSelect}
              className="cursor-pointer rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs text-slate-200 transition focus:border-sky-500 focus:outline-none"
            >
              <option value="" disabled>
                Cambodia ({CAMBODIA_PROVINCES.length})
              </option>
              {CAMBODIA_PROVINCES.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={useCurrentLocation}
              title="Use my current location"
              className="cursor-pointer rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:text-white"
            >
              📍 GPS
            </button>

            <button
              type="button"
              onClick={refreshData}
              disabled={loading}
              title="Refresh Data (bypass cache)"
              aria-label="Refresh weather data"
              className="cursor-pointer rounded-xl border border-slate-700/80 bg-slate-900/90 px-2.5 py-2 text-xs text-slate-300 transition hover:border-slate-600 hover:text-white disabled:opacity-50"
            >
              <span className={loading ? "inline-block animate-spin" : "inline-block"}>
                ↻
              </span>
            </button>

            <div ref={settingsRef} className="relative">
              <button
                type="button"
                onClick={() => setSettingsOpen((o) => !o)}
                aria-expanded={settingsOpen}
                aria-label="Weather settings"
                title="Units & GPS Settings"
                className={
                  "cursor-pointer rounded-xl border px-3 py-2 text-xs font-medium transition " +
                  (settingsOpen
                    ? "border-sky-500/60 bg-sky-500/15 text-sky-200"
                    : "border-slate-700/80 bg-slate-900/90 text-slate-200 hover:border-slate-600 hover:text-white")
                }
              >
                ⚙ <span className="hidden sm:inline">°{unit}</span>
              </button>

              {settingsOpen && (
                <div className="absolute right-0 top-full z-40 mt-2 w-64 space-y-3.5 rounded-2xl border border-slate-700/80 bg-slate-900/95 p-4 shadow-2xl backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">Temperature</span>
                    <div
                      className="flex rounded-lg border border-slate-700/80 bg-slate-950/70 p-0.5 text-xs font-semibold"
                      role="group"
                      aria-label="Temperature unit"
                    >
                      <button
                        type="button"
                        onClick={() => setUnit("C")}
                        className={
                          "cursor-pointer rounded-md px-2.5 py-1 transition " +
                          (unit === "C"
                            ? "bg-slate-700 text-white"
                            : "text-slate-400 hover:text-slate-200")
                        }
                      >
                        °C
                      </button>
                      <button
                        type="button"
                        onClick={() => setUnit("F")}
                        className={
                          "cursor-pointer rounded-md px-2.5 py-1 transition " +
                          (unit === "F"
                            ? "bg-slate-700 text-white"
                            : "text-slate-400 hover:text-slate-200")
                        }
                      >
                        °F
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-300">Wind Speed</span>
                    <div
                      className="flex rounded-lg border border-slate-700/80 bg-slate-950/70 p-0.5 text-[11px] font-semibold"
                      role="group"
                      aria-label="Wind speed unit"
                    >
                      <button
                        type="button"
                        onClick={() => setWindUnit("kmh")}
                        className={
                          "cursor-pointer rounded-md px-2 py-1 transition " +
                          (windUnit === "kmh"
                            ? "bg-slate-700 text-white"
                            : "text-slate-400 hover:text-slate-200")
                        }
                      >
                        km/h
                      </button>
                      <button
                        type="button"
                        onClick={() => setWindUnit("mph")}
                        className={
                          "cursor-pointer rounded-md px-2 py-1 transition " +
                          (windUnit === "mph"
                            ? "bg-slate-700 text-white"
                            : "text-slate-400 hover:text-slate-200")
                        }
                      >
                        mph
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                    <div>
                      <p className="text-xs font-medium text-slate-200">Auto-GPS on open</p>
                      <p className="text-[10px] text-slate-400">
                        Update location when travelling
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={autoLocate}
                      onClick={() => setAutoLocate((v) => !v)}
                      className={
                        "relative inline-flex h-5 w-9 cursor-pointer items-center rounded-full transition " +
                        (autoLocate ? "bg-sky-500" : "bg-slate-700")
                      }
                    >
                      <span
                        className={
                          "inline-block h-3.5 w-3.5 transform rounded-full bg-white transition " +
                          (autoLocate ? "translate-x-4.5" : "translate-x-1")
                        }
                      />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="hidden rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2 text-xs text-slate-300 lg:block">
              {formattedDate} • {formattedTime}
            </div>
          </div>
        </div>

        {/* Bottom Row: Tabs + Saved City Pills */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/60 pt-3">
          <nav className="flex flex-wrap items-center gap-1.5" aria-label="Primary navigation">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={
                  "flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition " +
                  (activeTab === tab.id
                    ? "bg-slate-800 text-white shadow-sm"
                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200")
                }
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.count != null && (
                  <span className="rounded-full bg-slate-700/80 px-1.5 text-[10px] text-slate-200">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="custom-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5">
            {savedCities.slice(0, 5).map((city) => {
              const isActive = isSameCity(city, selectedCity);
              return (
                <button
                  key={`${city.name}-${city.latitude}-${city.longitude}`}
                  type="button"
                  onClick={() => {
                    setSelectedCity(city);
                    if (activeTab === "saved") setActiveTab("dashboard");
                  }}
                  className={
                    "flex flex-shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs transition " +
                    (isActive
                      ? "border-sky-500/60 bg-slate-800 text-white"
                      : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200")
                  }
                >
                  <span>{city.name}</span>
                  {isActive && <span className="text-rose-400">♥</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
