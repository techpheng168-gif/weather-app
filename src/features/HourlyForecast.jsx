import { useWeather } from "../context/WeatherContext";

function getHourlyIcon(code, isNight) {
  if (code === 0) return isNight ? "🌙" : "☀️";
  if (code <= 3) return isNight ? "🌙" : "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 82) return "🌦️";
  return "⛈️";
}

export default function HourlyForecast() {
  const { weather, formatTemp } = useWeather();
  if (!weather?.hourly) return null;

  const { time, temperature_2m, weather_code, precipitation_probability } = weather.hourly;
  const currentHourStr = weather.current?.time?.slice(0, 13);
  const startIndex = Math.max(
    0,
    time.findIndex((t) => t.startsWith(currentHourStr))
  );
  const next24Hours = time.slice(startIndex, startIndex + 24);

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#141b29] p-6 shadow-xl">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-bold text-white">24-Hour Forecast</h3>
        <span className="text-xs text-slate-400">Scroll horizontally →</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2">
        {next24Hours.map((isoTime, offset) => {
          const idx = startIndex + offset;
          const hourNum = Number(isoTime.split("T")[1].slice(0, 2));
          const isNight = hourNum < 6 || hourNum >= 18;
          const hourLabel = offset === 0 ? "Now" : isoTime.split("T")[1];
          return (
            <div
              key={isoTime}
              className={
                "min-w-[82px] flex-shrink-0 rounded-xl border p-3 text-center " +
                (offset === 0
                  ? "border-amber-400/40 bg-amber-400/10"
                  : "border-slate-800/90 bg-slate-900/70")
              }
            >
              <p className="text-xs font-medium text-slate-300">{hourLabel}</p>
              <p className="my-2 text-2xl">{getHourlyIcon(weather_code[idx], isNight)}</p>
              <p className="text-sm font-bold text-white">
                {formatTemp(temperature_2m[idx])}°
              </p>
              <p className="mt-1 text-[11px] text-sky-400">
                💧 {precipitation_probability[idx] ?? 10}%
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}