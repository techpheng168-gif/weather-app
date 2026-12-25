import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchAirQuality,
  fetchWeather,
  reverseGeocodeCity,
  searchCity,
} from "../api/weatherApi";
import { isSameCity } from "../utils/weatherUtils";
import { WeatherContext } from "./weatherContextInstance";

const CACHE_TTL_MS = 5 * 60 * 1000;

const DEFAULT_CITY = {
  name: "Phnom Penh",
  country: "Cambodia",
  latitude: 11.5564,
  longitude: 104.9282,
};

const DEFAULT_SAVED_CITIES = [
  { name: "Phnom Penh", country: "Cambodia", latitude: 11.5564, longitude: 104.9282 },
  { name: "Siem Reap", country: "Cambodia", latitude: 13.3633, longitude: 103.8564 },
  { name: "Battambang", country: "Cambodia", latitude: 13.0957, longitude: 103.2022 },
  { name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503 },
  { name: "Sydney", country: "Australia", latitude: -33.8688, longitude: 151.2093 },
  { name: "Paris", country: "France", latitude: 48.8566, longitude: 2.3522 },
  { name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 },
];

function getCityCacheKey(lat, lon) {
  return `${Number(lat).toFixed(3)},${Number(lon).toFixed(3)}`;
}

function loadSavedCities() {
  try {
    const raw = localStorage.getItem("savedCities");
    if (!raw) return DEFAULT_SAVED_CITIES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Ignore corrupted storage and fall back to defaults
  }
  return DEFAULT_SAVED_CITIES;
}

function loadStorageEnum(key, allowed, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (allowed.includes(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return fallback;
}

function loadInitialCity() {
  try {
    const raw = localStorage.getItem("lastCity");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.latitude === "number" && typeof parsed.longitude === "number") {
        return { city: parsed, hadSavedCity: true };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return { city: DEFAULT_CITY, hadSavedCity: false };
}

function loadOfflineSnapshot(cacheKey) {
  try {
    const raw = localStorage.getItem("lastWeatherSnapshot");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.cacheKey === cacheKey && parsed.weather) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function WeatherProvider({ children }) {
  const [hadSavedCityOnMount] = useState(() => loadInitialCity().hadSavedCity);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [unit, setUnit] = useState(() => loadStorageEnum("tempUnit", ["C", "F"], "C"));
  const [windUnit, setWindUnit] = useState(() =>
    loadStorageEnum("windUnit", ["kmh", "mph"], "kmh")
  );
  const [autoLocate, setAutoLocate] = useState(() => {
    try {
      return localStorage.getItem("autoLocate") === "true";
    } catch {
      return false;
    }
  });
  const [selectedCity, setSelectedCityState] = useState(
    () => loadInitialCity().city
  );
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [savedCities, setSavedCities] = useState(loadSavedCities);
  const [weather, setWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const cacheRef = useRef(new Map());
  const skipCacheRef = useRef(false);

  const setSelectedCity = useCallback((city) => {
    setSelectedCityState(city);
    setSelectedDayIndex(0);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("savedCities", JSON.stringify(savedCities));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedCities]);

  useEffect(() => {
    try {
      localStorage.setItem("tempUnit", unit);
    } catch {
      // Ignore storage quota errors
    }
  }, [unit]);

  useEffect(() => {
    try {
      localStorage.setItem("windUnit", windUnit);
    } catch {
      // Ignore storage quota errors
    }
  }, [windUnit]);

  useEffect(() => {
    try {
      localStorage.setItem("autoLocate", String(autoLocate));
    } catch {
      // Ignore storage quota errors
    }
  }, [autoLocate]);

  useEffect(() => {
    try {
      localStorage.setItem("lastCity", JSON.stringify(selectedCity));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedCity]);

  // Auto-detect location on first visit, or on every open when autoLocate is enabled
  useEffect(() => {
    if (hadSavedCityOnMount && !autoLocate) return;
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        let label = {
          name: "My Location",
          country: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
        };
        try {
          const resolved = await reverseGeocodeCity(lat, lon);
          if (resolved) label = resolved;
        } catch {
          // Keep coordinate fallback
        }
        setSelectedCity({
          name: label.name,
          country: label.country,
          latitude: lat,
          longitude: lon,
        });
      },
      () => {
        // Silently keep default city if user declines location on first load
      },
      { timeout: 6000 }
    );
  }, [autoLocate, hadSavedCityOnMount, setSelectedCity]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const cacheKey = getCityCacheKey(selectedCity.latitude, selectedCity.longitude);
    const shouldSkipCache = skipCacheRef.current;
    skipCacheRef.current = false;

    async function load() {
      if (!shouldSkipCache) {
        const cached = cacheRef.current.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
          setWeather(cached.weather);
          setAirQuality(cached.airQuality);
          setLastUpdated(new Date(cached.timestamp));
          setError("");
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      setError("");
      try {
        const [weatherData, airData] = await Promise.all([
          fetchWeather(selectedCity.latitude, selectedCity.longitude, {
            signal: controller.signal,
          }),
          fetchAirQuality(selectedCity.latitude, selectedCity.longitude, {
            signal: controller.signal,
          }),
        ]);
        if (!active) return;
        const nowTs = Date.now();
        cacheRef.current.set(cacheKey, {
          weather: weatherData,
          airQuality: airData,
          timestamp: nowTs,
        });
        setWeather(weatherData);
        setAirQuality(airData);
        setLastUpdated(new Date(nowTs));
        try {
          localStorage.setItem(
            "lastWeatherSnapshot",
            JSON.stringify({
              cacheKey,
              weather: weatherData,
              airQuality: airData,
              timestamp: nowTs,
            })
          );
        } catch {
          // Ignore storage quota errors
        }
      } catch (err) {
        if (!active || err.name === "AbortError") return;
        const offline = loadOfflineSnapshot(cacheKey);
        if (offline) {
          setWeather(offline.weather);
          if (offline.airQuality) setAirQuality(offline.airQuality);
          setLastUpdated(new Date(offline.timestamp));
          setError("Offline mode — showing last saved weather data.");
        } else {
          setError(err.message || "Unable to load live data. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedCity.latitude, selectedCity.longitude, refreshTick]);

  const refreshData = useCallback(() => {
    skipCacheRef.current = true;
    setRefreshTick((t) => t + 1);
  }, []);

  // Auto-refresh every 5 minutes so live temperature stays accurate
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") {
        skipCacheRef.current = true;
        setRefreshTick((t) => t + 1);
      }
    }, CACHE_TTL_MS);
    return () => clearInterval(id);
  }, []);

  const clearError = useCallback(() => {
    setError("");
  }, []);

  const formatTemp = useCallback(
    (celsius, decimals = 0) => {
      if (celsius == null || Number.isNaN(celsius)) return "--";
      const value = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
      if (decimals > 0) return value.toFixed(decimals);
      return Math.round(value);
    },
    [unit]
  );

  const formatWind = useCallback(
    (kmh) => {
      if (kmh == null || Number.isNaN(kmh)) return "--";
      if (windUnit === "mph") {
        return `${Math.round(kmh * 0.621371)} mph`;
      }
      return `${Math.round(kmh)} km/h`;
    },
    [windUnit]
  );

  const selectCityByName = useCallback(
    async (query) => {
      try {
        const results = await searchCity(query);
        if (!results.length) {
          setError(`No city found for "${query}". Try another name.`);
          return [];
        }
        setError("");
        setSelectedCity(results[0]);
        return results;
      } catch (err) {
        setError(err.message || "Failed to search for that city.");
        return [];
      }
    },
    [setSelectedCity]
  );

  const useCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        let label = {
          name: "My Location",
          country: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
        };
        try {
          const resolved = await reverseGeocodeCity(lat, lon);
          if (resolved) label = resolved;
        } catch {
          // Keep coordinate fallback label
        }
        setSelectedCity({
          name: label.name,
          country: label.country,
          latitude: lat,
          longitude: lon,
        });
        skipCacheRef.current = true;
        setRefreshTick((t) => t + 1);
      },
      () => {
        setError("Location permission denied. Please search or select a province.");
      }
    );
  }, [setSelectedCity]);

  const isCitySaved = useCallback(
    (city) => savedCities.some((c) => isSameCity(c, city)),
    [savedCities]
  );

  const toggleSaveCity = useCallback((city) => {
    setSavedCities((prev) => {
      const exists = prev.some((c) => isSameCity(c, city));
      if (exists) {
        return prev.filter((c) => !isSameCity(c, city));
      }
      return [
        ...prev,
        {
          name: city.name,
          country: city.country || "",
          latitude: city.latitude,
          longitude: city.longitude,
        },
      ];
    });
  }, []);

  const removeSavedCity = useCallback((city) => {
    setSavedCities((prev) => prev.filter((c) => !isSameCity(c, city)));
  }, []);

  const moveSavedCity = useCallback((fromIndex, toIndex) => {
    setSavedCities((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  return (
    <WeatherContext.Provider
      value={{
        activeTab,
        setActiveTab,
        unit,
        setUnit,
        windUnit,
        setWindUnit,
        autoLocate,
        setAutoLocate,
        formatTemp,
        formatWind,
        selectedCity,
        setSelectedCity,
        selectedDayIndex,
        setSelectedDayIndex,
        savedCities,
        isCitySaved,
        toggleSaveCity,
        removeSavedCity,
        moveSavedCity,
        selectCityByName,
        useCurrentLocation,
        refreshData,
        weather,
        airQuality,
        loading,
        error,
        clearError,
        lastUpdated,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}
