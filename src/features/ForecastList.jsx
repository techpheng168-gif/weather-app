import { useWeather } from "../context/WeatherContext";

function getForecastMeta(code) {
  if (code === 0) return { label: "Sunny", icon: "☀️" };
  if (code === 1) return { label: "Sun & Cloud", icon: "🌤️" };
  if (code <= 3) return { label: "Partly Cloudy", icon: "⛅" };
  if (code <= 48) return { label: "Cloudy", icon: "☁️" };
  if (code <= 67) return { label: "Scattered Showers", icon: "🌧️" };
  if (code <= 82) return { label: "Rain Showers", icon: "🌦️" };
  return { label: "Thunderstorm", icon: "⛈️" };
}

export default function ForecastList() {
  const { weather, formatTemp } = useWeather();
  if (!weather?.daily) return null;

  const {
    time,
    weather_code,
    temperature_2m_max,
    temperature_2m_min,
    precipitation_probability_max,
  } = weather.daily;

  const weekMin = Math.min(...temperature_2m_min);
  const weekMax = Math.max(...temperature_2m_max);

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#141b29] p-6 shadow-xl">
      <h3 className="mb-4 text-base font-bold text-white">7-Day Forecast</h3>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {time.map((dateStr, idx) => {
          const dayName = new Date(dateStr).toLocaleDateString("en-US", {
            weekday: "long",
          });
          const meta = getForecastMeta(weather_code?.[idx] ?? 0);
          const high = temperature_2m_max[idx];
          const low = temperature_2m_min[idx];
          const barWidth = Math.max(
            35,
            Math.round(((high - low) / Math.max(1, weekMax - weekMin)) * 100)
          );

          return (
            <div
              key={dateStr}
              className="flex flex-col items-center justify-between rounded-xl border border-slate-800/90 bg-slate-900/70 p-4 text-center transition hover:border-slate-700"
            >
              <span className="text-xs font-semibold text-slate-200">{dayName}</span>
              <span className="my-3 text-4xl drop-shadow">{meta.icon}</span>
              <span className="text-[11px] font-medium text-slate-400">
                {meta.label}
              </span>

              <div className="mt-3 flex w-full items-center justify-between gap-1.5 text-xs">
                <span className="font-bold text-white">{formatTemp(high)}°</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
                    style={{ width: barWidth + "%" }}
                  />
                </div>
                <span className="text-slate-400">{formatTemp(low)}°</span>
              </div>

              <span className="mt-2.5 text-[11px] text-sky-400">
                💧 {precipitation_probability_max[idx] ?? 10}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}