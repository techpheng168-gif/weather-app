import Navbar from "./components/Navbar";
import { WeatherProvider, useWeather } from "./context/WeatherContext";
import AirQualityCard from "./features/AirQualityCard";
import CurrentWeatherCard from "./features/CurrentWeatherCard";
import ForecastList from "./features/ForecastList";
import HourlyForecast from "./features/HourlyForecast";

function DashboardContent() {
  const {
    activeTab,
    loading,
    error,
    selectedCity,
    savedCities,
    setSelectedCity,
    setActiveTab,
  } = useWeather();

  return (
    <div className="min-h-screen bg-[#0b101b] text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-slate-400">
            Loading real-time weather & air quality data...
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <>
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
              </>
            )}

            {activeTab === "air" && (
              <div className="mx-auto max-w-2xl">
                <AirQualityCard />
              </div>
            )}

            {activeTab === "maps" && (
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#141b29] p-4">
                <h3 className="mb-3 text-base font-bold text-white">
                  Live Wind & Weather Map — {selectedCity.name}
                </h3>
                <iframe
                  title="Live Weather Map"
                  className="h-[460px] w-full rounded-xl border-0"
                  src={`https://embed.windy.com/embed2.html?lat=${selectedCity.latitude}&lon=${selectedCity.longitude}&zoom=7&level=surface&overlay=wind&product=ecmwf&menu=&message=true&marker=true`}
                />
              </div>
            )}

            {activeTab === "saved" && (
              <div className="rounded-2xl border border-slate-800 bg-[#141b29] p-6">
                <h3 className="mb-4 text-base font-bold text-white">Saved Cities</h3>
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {savedCities.map((city) => (
                    <button
                      key={`${city.name}-${city.latitude}`}
                      onClick={() => {
                        setSelectedCity(city);
                        setActiveTab("dashboard");
                      }}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-left hover:border-sky-500 cursor-pointer"
                    >
                      <div>
                        <p className="font-bold text-white">{city.name}</p>
                        <p className="text-xs text-slate-400">{city.country}</p>
                      </div>
                      <span className="text-rose-400">♥</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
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