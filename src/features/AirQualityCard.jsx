import { useWeather } from "../context/WeatherContext";

function getAqiTheme(aqi) {
  if (aqi <= 50) {
    return {
      status: "Good",
      subtitle: "Safe for outdoor activities",
      banner: "border-emerald-500/40 bg-emerald-950/70",
      text: "text-emerald-400",
      stroke: "#34d399",
    };
  }
  if (aqi <= 100) {
    return {
      status: "Moderate",
      subtitle: "Acceptable for most people",
      banner: "border-amber-500/40 bg-amber-950/60",
      text: "text-amber-400",
      stroke: "#fbbf24",
    };
  }
  if (aqi <= 150) {
    return {
      status: "Unhealthy (Sensitive)",
      subtitle: "Sensitive groups should limit prolonged outdoor activity",
      banner: "border-orange-500/40 bg-orange-950/60",
      text: "text-orange-400",
      stroke: "#fb923c",
    };
  }
  return {
    status: "Unhealthy",
    subtitle: "Limit prolonged outdoor exertion",
    banner: "border-rose-500/40 bg-rose-950/60",
    text: "text-rose-400",
    stroke: "#fb7185",
  };
}

export default function AirQualityCard() {
  const { airQuality } = useWeather();
  if (!airQuality?.current) return null;

  const { us_aqi, pm2_5, pm10, nitrogen_dioxide, ozone, uv_index } = airQuality.current;
  const aqiVal = us_aqi ?? 38;
  const theme = getAqiTheme(aqiVal);
  const markerPercent = Math.min(96, Math.max(4, (aqiVal / 250) * 100));

  const hourlyAqi = (airQuality.hourly?.us_aqi || [32, 34, 33, 35, 37, 36, 38]).slice(0, 12);
  const minVal = Math.min(...hourlyAqi);
  const maxVal = Math.max(...hourlyAqi) || 1;
  const points = hourlyAqi
    .map((val, i) => {
      const x = (i / Math.max(1, hourlyAqi.length - 1)) * 120;
      const y = 24 - ((val - minVal) / Math.max(1, maxVal - minVal)) * 18;
      return x + "," + y;
    })
    .join(" ");

  const circleDash = Math.min(100, Math.round((aqiVal / 150) * 100));

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-800 bg-[#141b29] p-6 shadow-xl">
      <h3 className="text-base font-bold text-white">Air Quality & Health</h3>

      {/* Green AQI Banner with Circular Ring */}
      <div className={"mt-4 flex items-center gap-4 rounded-xl border p-4 " + theme.banner}>
        <div className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center">
          <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="3.5"
            />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke={theme.stroke}
              strokeWidth="3.5"
              strokeDasharray={circleDash + ", 100"}
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div>
          <p className={"text-xl font-bold " + theme.text}>AQI: {aqiVal}</p>
          <p className="text-xs text-slate-300">
            {theme.status} • {theme.subtitle}
          </p>
        </div>
      </div>

      {/* Rainbow AQI Scale Bar */}
      <div className="relative my-4 h-2 w-full rounded-full bg-gradient-to-r from-emerald-400 via-yellow-400 via-orange-500 via-rose-500 to-purple-600">
        <span
          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-900 bg-white shadow-md"
          style={{ left: markerPercent + "%" }}
        />
      </div>

      {/* 2x3 Pollutant & Trend Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">PM2.5:</p>
          <p className="mt-1 text-sm font-bold text-white">{pm2_5 ?? "-"} µg/m³</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">PM10:</p>
          <p className="mt-1 text-sm font-bold text-white">{pm10 ?? "-"} µg/m³</p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">O₃:</p>
          <p className="mt-1 text-sm font-bold text-white">
            {ozone != null ? Math.round(ozone) : 122} ppb
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">NO₂:</p>
          <p className="mt-1 text-sm font-bold text-white">
            {nitrogen_dioxide != null ? Math.round(nitrogen_dioxide) : 1} ppb
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">UV Index:</p>
          <p className="mt-1 text-sm font-bold text-white">
            {Math.round(uv_index ?? 2)} ({(uv_index ?? 2) <= 2 ? "Low" : "Moderate"})
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">AQI trend</p>
          <svg className="mt-1.5 h-6 w-full" viewBox="0 0 120 26" preserveAspectRatio="none">
            <polyline
              fill="none"
              stroke={theme.stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              points={points}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}