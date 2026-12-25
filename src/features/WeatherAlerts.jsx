import { useWeather } from "../context/useWeather";
import { getWeatherAlerts } from "../utils/weatherUtils";

const LEVEL_STYLES = {
  danger: "border-rose-500/40 bg-rose-950/50 text-rose-100",
  warning: "border-amber-500/40 bg-amber-950/40 text-amber-100",
  info: "border-sky-500/40 bg-sky-950/40 text-sky-100",
};

export default function WeatherAlerts() {
  const { weather, airQuality } = useWeather();
  const alerts = getWeatherAlerts({ weather, airQuality });

  if (!alerts.length) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={
            "flex items-start gap-3 rounded-xl border px-4 py-3 " +
            (LEVEL_STYLES[alert.level] || LEVEL_STYLES.info)
          }
        >
          <span className="mt-0.5 text-lg leading-none">{alert.icon}</span>
          <div className="min-w-0">
            <p className="text-xs font-bold">{alert.title}</p>
            <p className="mt-0.5 text-[11px] opacity-85">{alert.message}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
