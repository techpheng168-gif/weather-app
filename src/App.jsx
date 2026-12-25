import { useState } from "react";
import Navbar from "./components/Navbar";
import { WeatherProvider } from "./context/WeatherContext";
import { useWeather } from "./context/useWeather";
import AirQualityCard from "./features/AirQualityCard";
import CurrentWeatherCard from "./features/CurrentWeatherCard";
import ForecastList from "./features/ForecastList";
import HourlyForecast from "./features/HourlyForecast";
import SavedCitiesGrid from "./features/SavedCitiesGrid";
import WeatherAlerts from "./features/WeatherAlerts";

const MAP_LAYERS = [
  { id: "wind", label: "Wind" },
  { id: "rain", label: "Rain" },
  { id: "temp", label: "Temperature" },
  { id: "clouds", label: "Clouds" },
];

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900/70 lg:col-span-7" />
        <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900/70 lg:col-span-5" />
      </div>
      <div className="h-52 rounded-2xl border border-slate-800 bg-slate-900/70" />
      <div className="h-40 rounded-2xl border border-slate-800 bg-slate-900/70" />
    </div>
  );
}

function getPageAtmosphere(weather) {
  const current = weather?.current;
  if (!current) {
    return {
      bg: "bg-[#0b101b]",
      glowTop: "bg-sky-500/10",
      glowBottom: "bg-indigo-500/10",
    };
  }
  const isDay = current.is_day !== 0;
  const code = current.weather_code ?? 0;

  if (!isDay) {
    return {
      bg: "bg-gradient-to-b from-[#070b16] via-[#0c1224] to-[#080d18]",
      glowTop: "bg-indigo-500/15",
      glowBottom: "bg-blue-500/10",
    };
  }
  if (code >= 95) {
    return {
      bg: "bg-gradient-to-b from-[#0d111d] via-[#13192b] to-[#0a0f1a]",
      glowTop: "bg-purple-500/15",
      glowBottom: "bg-sky-500/10",
    };
  }
  if (code >= 51) {
    return {
      bg: "bg-gradient-to-b from-[#0a1320] via-[#0f1a2b] to-[#09101c]",
      glowTop: "bg-sky-500/15",
      glowBottom: "bg-cyan-500/10",
    };
  }
  if (code === 0 || code === 1) {
    return {
      bg: "bg-gradient-to-b from-[#0b1220] via-[#12192b] to-[#0b101b]",
      glowTop: "bg-amber-400/12",
      glowBottom: "bg-sky-500/10",
    };
  }
  return {
    bg: "bg-gradient-to-b from-[#0b111e] via-[#111827] to-[#0a0f1a]",
    glowTop: "bg-slate-400/10",
    glowBottom: "bg-sky-500/10",
  };
}

function DashboardContent() {
  const [mapLayer, setMapLayer] = useState("wind");
  const {
    activeTab,
    loading,
    error,
    clearError,
    refreshData,
    selectedCity,
    weather,
  } = useWeather();

  const atmosphere = getPageAtmosphere(weather);

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-hidden text-slate-100 transition-colors duration-700 ${atmosphere.bg}`}
    >
      <div
        className={`pointer-events-none fixed -left-24 top-16 h-96 w-96 rounded-full blur-3xl transition-colors duration-700 ${atmosphere.glowTop}`}
      />
      <div
        className={`pointer-events-none fixed -right-24 bottom-10 h-96 w-96 rounded-full blur-3xl transition-colors duration-700 ${atmosphere.glowBottom}`}
      />
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
            <span>{error}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={refreshData}
                className="cursor-pointer rounded-lg border border-red-400/40 px-3 py-1 text-xs font-medium text-red-100 hover:bg-red-500/20"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={clearError}
                aria-label="Dismiss error"
                className="cursor-pointer rounded-lg px-2 py-1 text-xs text-red-300 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {loading && !weather ? (
          <DashboardSkeleton />
        ) : (
          <>
            {activeTab === "dashboard" && (
              <div className={loading ? "space-y-5 opacity-70 transition" : "space-y-5"}>
                <WeatherAlerts />
                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <CurrentWeatherCard />
                  </div>
                  <div className="lg:col-span-5">
                    <AirQualityCard />
                  </div>
                </div>
                <ForecastList />
                <HourlyForecast />
              </div>
            )}

            {activeTab === "air" && (
              <div className="mx-auto max-w-2xl">
                <AirQualityCard expanded />
              </div>
            )}

            {activeTab === "maps" && (
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#141b29] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-white">
                    Live Weather Map — {selectedCity.name}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {MAP_LAYERS.map((layer) => (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => setMapLayer(layer.id)}
                        className={
                          "cursor-pointer rounded-lg border px-3 py-1 text-xs font-medium transition " +
                          (mapLayer === layer.id
                            ? "border-sky-500/60 bg-sky-500/20 text-sky-200"
                            : "border-slate-700 bg-slate-900/70 text-slate-400 hover:text-white")
                        }
                      >
                        {layer.label}
                      </button>
                    ))}
                  </div>
                </div>
                <iframe
                  title={`Live ${mapLayer} Map — ${selectedCity.name}`}
                  className="h-[460px] w-full rounded-xl border-0"
                  src={`https://embed.windy.com/embed2.html?lat=${selectedCity.latitude}&lon=${selectedCity.longitude}&zoom=7&level=surface&overlay=${mapLayer}&product=ecmwf&menu=&message=true&marker=true`}
                />
              </div>
            )}

            {activeTab === "saved" && <SavedCitiesGrid />}
          </>
        )}
      </main>

      <footer className="border-t border-slate-800/60 py-4 text-center text-xs text-slate-500">
        AeroSky • Live weather &amp; air quality data powered by{" "}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
          className="text-slate-400 underline hover:text-sky-400"
        >
          Open-Meteo
        </a>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <WeatherProvider>
      <DashboardContent />
    </WeatherProvider>
  );
}
