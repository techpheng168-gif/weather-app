import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchAirQuality, fetchWeather, searchCity } from "../api/weatherApi";

const WeatherContext = createContext();

export function WeatherProvider({ children }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [unit, setUnit] = useState("C");
  const [selectedCity, setSelectedCity] = useState({
    name: "Phnom Penh",
    country: "Cambodia",
    latitude: 11.5564,
    longitude: 104.9282,
  });
  const [savedCities, setSavedCities] = useState(() => {
    const saved = localStorage.getItem("savedCities");
    return saved
      ? JSON.parse(saved)
      : [
          { name: "Phnom Penh", country: "Cambodia", latitude: 11.5564, longitude: 104.9282 },
          { name: "Siem Reap", country: "Cambodia", latitude: 13.3633, longitude: 103.8564 },
          { name: "Battambang", country: "Cambodia", latitude: 13.0957, longitude: 103.2022 },
          { name: "Tokyo", country: "Japan", latitude: 35.6762, longitude: 139.6503 },
          { name: "Sydney", country: "Australia", latitude: -33.8688, longitude: 151.2093 },
          { name: "Paris", country: "France", latitude: 48.8566, longitude: 2.3522 },
          { name: "New York", country: "United States", latitude: 40.7128, longitude: -74.006 },
        ];
  });
  const [weather, setWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("savedCities", JSON.stringify(savedCities));
  }, [savedCities]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [weatherData, airData] = await Promise.all([
        fetchWeather(selectedCity.latitude, selectedCity.longitude),
        fetchAirQuality(selectedCity.latitude, selectedCity.longitude),
      ]);
      setWeather(weatherData);
      setAirQuality(airData);
    } catch (err) {
      setError(err.message || "Unable to load live data.");
    } finally {
      setLoading(false);
    }
  }, [selectedCity]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const formatTemp = (celsius) => {
    if (celsius == null) return "--";
    const value = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
    return Math.round(value);
  };

  const selectCityByName = async (query) => {
    const results = await searchCity(query);
    if (!results.length) {
      setError('No city found for "' + query + '". Try another name.');
      return [];
    }
    setSelectedCity(results[0]);
    return results;
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSelectedCity({
          name: "My Location",
          country: "GPS",
          latitude: Number(pos.coords.latitude.toFixed(4)),
          longitude: Number(pos.coords.longitude.toFixed(4)),
        });
      },
      () => {
        setLoading(false);
        setError("Location permission denied. Please search or select a province.");
      }
    );
  };

  const toggleSaveCity = (city) => {
    const exists = savedCities.some(
      (c) => c.latitude === city.latitude && c.longitude === city.longitude
    );
    if (exists) {
      setSavedCities(
        savedCities.filter(
          (c) => !(c.latitude === city.latitude && c.longitude === city.longitude)
        )
      );
    } else {
      setSavedCities([...savedCities, city]);
    }
  };

  return (
    <WeatherContext.Provider
      value={{
        activeTab,
        setActiveTab,
        unit,
        setUnit,
        formatTemp,
        selectedCity,
        setSelectedCity,
        savedCities,
        toggleSaveCity,
        selectCityByName,
        useCurrentLocation,
        refreshData: loadData,
        weather,
        airQuality,
        loading,
        error,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

export const useWeather = () => useContext(WeatherContext);