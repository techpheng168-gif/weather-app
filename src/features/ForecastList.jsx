import { useState } from "react";
import WeatherIcon from "../components/WeatherIcon";
import { useWeather } from "../context/useWeather";
import {
  formatIsoClock,
  getUvInfo,
  getWeatherInfo,
  parseLocalDate,
} from "../utils/weatherUtils";

export default function ForecastList() {
  const {
    weather,
    formatTemp,
    formatWind,
    unit,
    selectedDayIndex,
    setSelectedDayIndex,
  } = useWeather();
  const [viewMode, setViewMode] = useState("cards");

  if (!weather?.daily?.time?.length) return null;

  const {
    time,
    weather_code,
    temperature_2m_max,
    temperature_2m_min,
    precipitation_probability_max,
    sunrise,
    sunset,
    uv_index_max,
    wind_speed_10m_max,
  } = weather.daily;

  const weekMin = Math.min(...temperature_2m_min);
  const weekMax = Math.max(...temperature_2m_max);
  const weekSpan = Math.max(1, weekMax - weekMin);
  const currentTemp = weather.current?.temperature_2m;
  const todayDotPct =
    currentTemp != null
      ? Math.max(0, Math.min(100, ((currentTemp - weekMin) / weekSpan) * 100))
      : null;

  const safeIdx = Math.min(selectedDayIndex, time.length - 1);
  const selDate = parseLocalDate(time[safeIdx]);
  const selTitle =
    safeIdx === 0
      ? "Today"
      : selDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        });
  const selUv = getUvInfo(uv_index_max?.[safeIdx]);
  const selSunrise = formatIsoClock(sunrise?.[safeIdx]);
  const selSunset = formatIsoClock(sunset?.[safeIdx]);
  const selWind = formatWind(wind_speed_10m_max?.[safeIdx]);
  const selPrecip = precipitation_probability_max?.[safeIdx];

  // 7-day SVG chart geometry
  const CHART_W = 720;
  const CHART_H = 190;
  const PAD_X = 42;
  const PAD_TOP = 26;
  const PAD_BOTTOM = 34;
  const usableW = CHART_W - PAD_X * 2;
  const usableH = CHART_H - PAD_TOP - PAD_BOTTOM;

  const chartDays = time.map((dateStr, idx) => {
    const dateObj = parseLocalDate(dateStr);
    const label =
      idx === 0
        ? "Today"
        : dateObj.toLocaleDateString("en-US", { weekday: "short" });
    const high = temperature_2m_max[idx];
    const low = temperature_2m_min[idx];
    const precip = precipitation_probability_max?.[idx] ?? 0;
    const x = PAD_X + (idx / Math.max(1, time.length - 1)) * usableW;
    const yHigh = PAD_TOP + usableH - ((high - weekMin) / weekSpan) * usableH * 0.78;
    const yLow = PAD_TOP + usableH - ((low - weekMin) / weekSpan) * usableH * 0.78;
    const rainH = (Math.min(100, Math.max(0, precip)) / 100) * 42;
    return { idx, dateStr, label, high, low, precip, x, yHigh, yLow, rainH };
  });

  const highPath = chartDays
    .map((d, i) => `${i === 0 ? "M" : "L"}${d.x.toFixed(1)},${d.yHigh.toFixed(1)}`)
    .join(" ");
  const lowPath = chartDays
    .map((d, i) => `${i === 0 ? "M" : "L"}${d.x.toFixed(1)},${d.yLow.toFixed(1)}`)
    .join(" ");
  const baselineY = CHART_H - PAD_BOTTOM;

  return (
    <div className="rounded-3xl border border-slate-800/90 bg-[#131a29] p-6 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">7-Day Forecast</h3>
          <span className="text-xs text-slate-400">
            Select a day to inspect its hourly forecast
          </span>
        </div>

        <div className="flex rounded-lg border border-slate-700/80 bg-slate-900/90 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setViewMode("cards")}
            className={
              "cursor-pointer rounded-md px-3 py-1 transition " +
              (viewMode === "cards"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-slate-200")
            }
          >
            Cards
          </button>
          <button
            type="button"
            onClick={() => setViewMode("chart")}
            className={
              "cursor-pointer rounded-md px-3 py-1 transition " +
              (viewMode === "chart"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-slate-200")
            }
          >
            Chart
          </button>
        </div>
      </div>

      {viewMode === "cards" ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {time.map((dateStr, idx) => {
          const dateObj = parseLocalDate(dateStr);
          const dayName =
            idx === 0
              ? "Today"
              : dateObj.toLocaleDateString("en-US", { weekday: "short" });
          const shortDate = dateObj.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          const meta = getWeatherInfo(weather_code?.[idx], true);
          const high = temperature_2m_max[idx];
          const low = temperature_2m_min[idx];
          const precip = precipitation_probability_max?.[idx];

          const leftPct = Math.max(0, Math.min(85, ((low - weekMin) / weekSpan) * 100));
          const widthPct = Math.max(
            15,
            Math.min(100 - leftPct, ((high - low) / weekSpan) * 100)
          );
          const isSelected = idx === safeIdx;

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => setSelectedDayIndex(idx)}
              className={
                "flex cursor-pointer flex-col items-center justify-between rounded-xl border p-4 text-center transition " +
                (isSelected
                  ? "border-sky-500/70 bg-sky-500/10 ring-1 ring-sky-500/30"
                  : "border-slate-800/90 bg-slate-900/70 hover:border-slate-600")
              }
            >
              <div>
                <span className="block text-xs font-semibold text-slate-200">
                  {dayName}
                </span>
                <span className="block text-[10px] text-slate-500">{shortDate}</span>
              </div>

              <WeatherIcon code={weather_code?.[idx]} isDay className="my-2.5 h-11 w-11" />
              <span className="text-[11px] font-medium text-slate-400">
                {meta.shortLabel}
              </span>

              <div className="mt-3 flex w-full items-center justify-between gap-1.5 text-xs tabular-nums">
                <span className="text-slate-400">{formatTemp(low)}°</span>
                <div className="relative h-1.5 flex-1 overflow-visible rounded-full bg-slate-800">
                  <div
                    className="absolute top-0 h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                    }}
                  />
                  {idx === 0 && todayDotPct != null && (
                    <span
                      title="Current temperature"
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-950 bg-white shadow"
                      style={{ left: `${todayDotPct}%` }}
                    />
                  )}
                </div>
                <span className="font-bold text-white">{formatTemp(high)}°</span>
              </div>

              <span className="mt-2.5 text-[11px] text-sky-400">
                💧 {precip != null ? `${precip}%` : "--"}
              </span>
            </button>
          );
        })}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="custom-scrollbar overflow-x-auto pb-1">
            <svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} className="h-52 w-full min-w-[540px]">
              {chartDays.map((d) => (
                <rect
                  key={`rain-${d.dateStr}`}
                  x={d.x - 10}
                  y={baselineY - d.rainH}
                  width="20"
                  height={Math.max(0, d.rainH)}
                  rx="3"
                  fill="rgba(56, 189, 248, 0.25)"
                />
              ))}
              <line
                x1={PAD_X}
                y1={baselineY}
                x2={CHART_W - PAD_X}
                y2={baselineY}
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="1"
              />
              {highPath && (
                <path
                  d={highPath}
                  fill="none"
                  stroke="#fb923c"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {lowPath && (
                <path
                  d={lowPath}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {chartDays.map((d) => {
                const isSelected = d.idx === safeIdx;
                return (
                  <g
                    key={d.dateStr}
                    onClick={() => setSelectedDayIndex(d.idx)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <line
                        x1={d.x}
                        y1={PAD_TOP - 8}
                        x2={d.x}
                        y2={baselineY}
                        stroke="rgba(56, 189, 248, 0.4)"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={d.x}
                      cy={d.yHigh}
                      r={isSelected ? 5.5 : 4}
                      fill="#fb923c"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <text
                      x={d.x}
                      y={d.yHigh - 10}
                      textAnchor="middle"
                      fill="#fed7aa"
                      fontSize="11"
                      fontWeight="700"
                    >
                      {formatTemp(d.high)}°
                    </text>
                    <circle
                      cx={d.x}
                      cy={d.yLow}
                      r={isSelected ? 5.5 : 4}
                      fill="#38bdf8"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    <text
                      x={d.x}
                      y={d.yLow + 16}
                      textAnchor="middle"
                      fill="#bae6fd"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {formatTemp(d.low)}°
                    </text>
                    <text
                      x={d.x}
                      y={CHART_H - 12}
                      textAnchor="middle"
                      fill={isSelected ? "#ffffff" : "#94a3b8"}
                      fontSize="11"
                      fontWeight={isSelected ? "700" : "500"}
                    >
                      {d.label}
                    </text>
                    <rect
                      x={d.x - usableW / 14}
                      y={0}
                      width={usableW / 7}
                      height={CHART_H}
                      fill="transparent"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-3 rounded-sm bg-orange-400" />
              High (°{unit})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-3 rounded-sm bg-sky-400" />
              Low (°{unit})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-3 rounded-sm bg-sky-400/40" />
              Rain Chance (%)
            </span>
          </div>
        </div>
      )}

      {/* Selected Day Detail Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/50 px-4 py-3 text-xs">
        <span className="font-semibold text-sky-300">{selTitle} Summary</span>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-slate-300">
          <span>
            🌅 {selSunrise} &nbsp;•&nbsp; 🌇 {selSunset}
          </span>
          <span>
            Max Wind: <strong className="text-white">{selWind}</strong>
          </span>
          <span>
            Max UV:{" "}
            <strong className={selUv.color}>
              {selUv.value} ({selUv.label})
            </strong>
          </span>
          <span>
            Rain Chance:{" "}
            <strong className="text-sky-400">
              {selPrecip != null ? `${selPrecip}%` : "--"}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
}
