import { useState } from "react";
import WeatherIcon from "../components/WeatherIcon";
import { useWeather } from "../context/useWeather";
import { formatIsoClock, getWeatherInfo, parseLocalDate } from "../utils/weatherUtils";

function buildSmoothPath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  let d = `M${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

export default function HourlyForecast() {
  const { weather, formatTemp, formatWind, unit, selectedDayIndex } = useWeather();
  const [viewMode, setViewMode] = useState("cards");
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!weather?.hourly?.time?.length) return null;

  const {
    time,
    temperature_2m,
    weather_code,
    precipitation_probability,
    wind_speed_10m,
    is_day,
  } = weather.hourly;

  const selectedDateStr = weather.daily?.time?.[selectedDayIndex];
  const isToday = selectedDayIndex === 0;

  let startIndex = 0;
  if (isToday) {
    const currentHourStr = weather.current?.time?.slice(0, 13);
    const foundIndex = currentHourStr
      ? time.findIndex((t) => t.startsWith(currentHourStr))
      : 0;
    startIndex = Math.max(0, foundIndex);
  } else if (selectedDateStr) {
    const foundDateIndex = time.findIndex((t) => t.startsWith(selectedDateStr));
    startIndex = Math.max(0, foundDateIndex);
  }

  const items = time.slice(startIndex, startIndex + 24).map((isoTime, offset) => {
    const idx = startIndex + offset;
    const isDay =
      is_day?.[idx] != null
        ? is_day[idx] === 1
        : (() => {
            const hourNum = Number(isoTime.split("T")[1]?.slice(0, 2) ?? 12);
            return hourNum >= 6 && hourNum < 18;
          })();
    return {
      isoTime,
      label: isToday && offset === 0 ? "Now" : formatIsoClock(isoTime),
      tempC: temperature_2m?.[idx],
      tempDisplay: formatTemp(temperature_2m?.[idx]),
      precip: precipitation_probability?.[idx] ?? 0,
      hasPrecip: precipitation_probability?.[idx] != null,
      wind: wind_speed_10m?.[idx],
      weatherCode: weather_code?.[idx],
      isDay,
      info: getWeatherInfo(weather_code?.[idx], isDay),
      isNow: isToday && offset === 0,
    };
  });

  const heading = isToday
    ? "24-Hour Forecast"
    : selectedDateStr
      ? `Hourly Forecast — ${parseLocalDate(selectedDateStr).toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        })}`
      : "24-Hour Forecast";

  // SVG chart coordinates
  const CHART_W = 760;
  const CHART_H = 190;
  const PAD_X = 28;
  const PAD_TOP = 26;
  const PAD_BOTTOM = 34;
  const usableW = CHART_W - PAD_X * 2;
  const usableH = CHART_H - PAD_TOP - PAD_BOTTOM;

  const validTemps = items.map((d) => d.tempC).filter((v) => typeof v === "number");
  const minT = validTemps.length ? Math.min(...validTemps) : 0;
  const maxT = validTemps.length ? Math.max(...validTemps) : 1;
  const spanT = Math.max(1, maxT - minT);

  const chartPoints = items.map((item, i) => {
    const x = PAD_X + (i / Math.max(1, items.length - 1)) * usableW;
    const t = typeof item.tempC === "number" ? item.tempC : minT;
    const y = PAD_TOP + usableH - ((t - minT) / spanT) * usableH * 0.78;
    const rainH = (Math.min(100, Math.max(0, item.precip)) / 100) * 42;
    return { ...item, x, y, rainH, index: i };
  });

  const linePath = buildSmoothPath(chartPoints);

  const baselineY = CHART_H - PAD_BOTTOM;
  const areaPath =
    chartPoints.length > 0
      ? `${linePath} L${chartPoints[chartPoints.length - 1].x.toFixed(1)},${baselineY} L${chartPoints[0].x.toFixed(1)},${baselineY} Z`
      : "";

  const activePoint = hoveredIdx != null ? chartPoints[hoveredIdx] : chartPoints[0];

  return (
    <div className="rounded-3xl border border-slate-800/90 bg-[#131a29] p-6 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">{heading}</h3>
          <span className="text-xs text-slate-400">
            {viewMode === "cards"
              ? "Scroll horizontally to explore →"
              : "Hover points to inspect temperature & rain chance"}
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
        <div className="custom-scrollbar flex gap-3 overflow-x-auto pb-2">
          {items.map((item) => (
            <div
              key={item.isoTime}
              className={
                "min-w-[84px] flex-shrink-0 rounded-xl border p-3 text-center transition " +
                (item.isNow
                  ? "border-amber-400/50 bg-amber-400/10"
                  : "border-slate-800/90 bg-slate-900/70 hover:border-slate-700")
              }
            >
              <p className="text-xs font-medium text-slate-300">{item.label}</p>
              <div className="my-2 flex justify-center">
                <WeatherIcon code={item.weatherCode} isDay={item.isDay} className="h-9 w-9" />
              </div>
              <p className="text-sm font-bold text-white tabular-nums">{item.tempDisplay}°</p>
              <p className="mt-1 text-[11px] text-sky-400 tabular-nums">
                💧 {item.hasPrecip ? `${item.precip}%` : "--"}
              </p>
              {item.wind != null && (
                <p className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
                  💨 {formatWind(item.wind)}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {activePoint && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/60 px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <WeatherIcon
                  code={activePoint.weatherCode}
                  isDay={activePoint.isDay}
                  className="h-7 w-7"
                />
                <span className="font-semibold text-white">{activePoint.label}</span>
                <span className="text-slate-400">{activePoint.info.label}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-amber-300 tabular-nums">
                  {activePoint.tempDisplay}°{unit}
                </span>
                <span className="text-sky-400 tabular-nums">
                  💧 {activePoint.hasPrecip ? `${activePoint.precip}%` : "--"}
                </span>
                {activePoint.wind != null && (
                  <span className="text-slate-300 tabular-nums">
                    💨 {formatWind(activePoint.wind)}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="custom-scrollbar overflow-x-auto pb-1">
            <svg
              viewBox={`0 0 ${CHART_W} ${CHART_H}`}
              className="h-52 w-full min-w-[600px]"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Precipitation bars */}
              {chartPoints.map((p) => (
                <rect
                  key={`rain-${p.isoTime}`}
                  x={p.x - 6}
                  y={baselineY - p.rainH}
                  width="12"
                  height={Math.max(0, p.rainH)}
                  rx="2"
                  fill="rgba(56, 189, 248, 0.28)"
                />
              ))}

              {/* Baseline */}
              <line
                x1={PAD_X}
                y1={baselineY}
                x2={CHART_W - PAD_X}
                y2={baselineY}
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="1"
              />

              {/* Area & temperature line */}
              {areaPath && <path d={areaPath} fill="url(#tempAreaGrad)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data points, labels & hover hit targets */}
              {chartPoints.map((p, i) => {
                const isHovered = hoveredIdx === i;
                const showTick = i % 3 === 0 || i === chartPoints.length - 1;
                return (
                  <g
                    key={p.isoTime}
                    onMouseEnter={() => setHoveredIdx(i)}
                    className="cursor-pointer"
                  >
                    {isHovered && (
                      <line
                        x1={p.x}
                        y1={PAD_TOP - 8}
                        x2={p.x}
                        y2={baselineY}
                        stroke="rgba(251, 191, 36, 0.35)"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHovered ? 5.5 : showTick ? 3.5 : 2}
                      fill={isHovered ? "#fef08a" : "#fbbf24"}
                      stroke="#0f172a"
                      strokeWidth="1.5"
                    />
                    {(showTick || isHovered) && (
                      <text
                        x={p.x}
                        y={p.y - 10}
                        textAnchor="middle"
                        fill={isHovered ? "#ffffff" : "#e2e8f0"}
                        fontSize="11"
                        fontWeight={isHovered ? "700" : "500"}
                      >
                        {p.tempDisplay}°
                      </text>
                    )}
                    {showTick && (
                      <text
                        x={p.x}
                        y={CHART_H - 12}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10"
                      >
                        {p.label}
                      </text>
                    )}
                    <rect
                      x={p.x - usableW / 48}
                      y={0}
                      width={usableW / 24}
                      height={CHART_H}
                      fill="transparent"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="flex items-center justify-end gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-3 rounded-sm bg-amber-400" />
              Temperature (°{unit})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2 w-3 rounded-sm bg-sky-400/50" />
              Rain Probability (%)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
