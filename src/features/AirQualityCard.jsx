import { useWeather } from "../context/useWeather";
import { getAqiTheme, getUvInfo } from "../utils/weatherUtils";

const RING_RADIUS = 15;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function AirQualityCard({ expanded = false }) {
  const { airQuality, weather } = useWeather();
  if (!airQuality?.current) return null;

  const { us_aqi, pm2_5, pm10, nitrogen_dioxide, ozone, uv_index } = airQuality.current;
  const units = airQuality.current_units || {};
  const theme = getAqiTheme(us_aqi);
  const uv = getUvInfo(uv_index);

  const markerPercent =
    us_aqi != null ? Math.min(97, Math.max(3, (us_aqi / 300) * 100)) : 0;

  const ringProgress =
    us_aqi != null ? Math.min(1, Math.max(0.04, us_aqi / 300)) : 0;
  const dashArray = `${ringProgress * RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;

  // Build next 12-hour AQI trend starting from current city hour
  const hourlyTimes = airQuality.hourly?.time || [];
  const hourlyValues = airQuality.hourly?.us_aqi || [];
  const currentHourPrefix = (weather?.current?.time || airQuality.current.time)?.slice(0, 13);
  const foundIdx = currentHourPrefix
    ? hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix))
    : 0;
  const startIdx = Math.max(0, foundIdx);
  const trendValues = hourlyValues
    .slice(startIdx, startIdx + 12)
    .filter((v) => typeof v === "number" && !Number.isNaN(v));

  let points = "";
  if (trendValues.length >= 2) {
    const minVal = Math.min(...trendValues);
    const maxVal = Math.max(...trendValues);
    const span = maxVal - minVal;
    points = trendValues
      .map((val, i) => {
        const x = (i / (trendValues.length - 1)) * 120;
        const y = span === 0 ? 13 : 22 - ((val - minVal) / span) * 18;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-800/90 bg-[#131a29] p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-white">Air Quality &amp; Health</h3>
        <span className="text-[11px] text-slate-400">US AQI Scale</span>
      </div>

      {/* AQI Banner with accurate SVG Ring */}
      <div className={"mt-4 flex items-center gap-4 rounded-xl border p-4 " + theme.banner}>
        <div className="relative flex h-14 w-14 flex-shrink-0 items-center justify-center">
          <svg className="h-14 w-14 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="3.5"
            />
            {us_aqi != null && (
              <circle
                cx="18"
                cy="18"
                r={RING_RADIUS}
                fill="none"
                stroke={theme.stroke}
                strokeWidth="3.5"
                strokeDasharray={dashArray}
                strokeLinecap="round"
              />
            )}
          </svg>
          <span className="absolute text-xs font-bold text-white">
            {us_aqi != null ? Math.round(us_aqi) : "--"}
          </span>
        </div>

        <div>
          <p className={"text-lg font-bold leading-snug " + theme.text}>
            {theme.status}
          </p>
          <p className="text-xs text-slate-300">{theme.subtitle}</p>
        </div>
      </div>

      {/* Accurate multi-stop AQI Scale Bar */}
      <div className="my-4">
        <div
          className="relative h-2 w-full rounded-full"
          style={{
            background:
              "linear-gradient(90deg, #34d399 0%, #fbbf24 25%, #fb923c 45%, #fb7185 65%, #a855f7 85%, #ef4444 100%)",
          }}
        >
          {us_aqi != null && (
            <span
              className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-900 bg-white shadow-md transition-all"
              style={{ left: `${markerPercent}%` }}
            />
          )}
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-slate-500">
          <span>0</span>
          <span>50</span>
          <span>100</span>
          <span>150</span>
          <span>200</span>
          <span>300+</span>
        </div>
      </div>

      {/* 2x3 Pollutant & Trend Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">PM2.5</p>
          <p className="mt-1 text-sm font-bold text-white">
            {pm2_5 != null ? `${pm2_5} ${units.pm2_5 || "µg/m³"}` : "--"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">PM10</p>
          <p className="mt-1 text-sm font-bold text-white">
            {pm10 != null ? `${pm10} ${units.pm10 || "µg/m³"}` : "--"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">O₃ (Ozone)</p>
          <p className="mt-1 text-sm font-bold text-white">
            {ozone != null ? `${Math.round(ozone)} ${units.ozone || "µg/m³"}` : "--"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">NO₂</p>
          <p className="mt-1 text-sm font-bold text-white">
            {nitrogen_dioxide != null
              ? `${Math.round(nitrogen_dioxide)} ${units.nitrogen_dioxide || "µg/m³"}`
              : "--"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">UV Index</p>
          <p className="mt-1 text-sm font-bold text-white">
            {uv.value}{" "}
            <span className={`text-xs font-medium ${uv.color}`}>({uv.label})</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-3">
          <p className="text-[11px] text-slate-400">12h AQI Trend</p>
          {points ? (
            <svg
              className="mt-1.5 h-6 w-full"
              viewBox="0 0 120 26"
              preserveAspectRatio="none"
            >
              <polyline
                fill="none"
                stroke={theme.stroke}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
            </svg>
          ) : (
            <p className="mt-1 text-sm font-bold text-slate-500">--</p>
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-5 space-y-3 border-t border-slate-800/80 pt-5">
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Health Guidance
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{theme.advice}</p>
          </div>
          <div className="grid gap-3 text-xs text-slate-400 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3">
              <strong className="text-slate-200">PM2.5 / PM10:</strong> Fine and coarse
              airborne dust particles that can affect lungs and heart health.
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3">
              <strong className="text-slate-200">O₃ &amp; NO₂:</strong> Ground-level ozone
              and traffic-related nitrogen dioxide that irritate airways at high levels.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
