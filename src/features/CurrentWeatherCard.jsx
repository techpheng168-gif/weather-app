import { useState } from "react";
import WeatherIcon from "../components/WeatherIcon";
import { useWeather } from "../context/useWeather";
import {
  formatIsoClock,
  getCurrentHourIndex,
  getDailyAdvice,
  getSunProgress,
  getWeatherInfo,
  getWindCompass,
} from "../utils/weatherUtils";

export default function CurrentWeatherCard() {
  const {
    selectedCity,
    weather,
    airQuality,
    isCitySaved,
    toggleSaveCity,
    unit,
    formatTemp,
    formatWind,
    lastUpdated,
  } = useWeather();
  const [showDecimal, setShowDecimal] = useState(false);

  if (!weather?.current) return null;

  const {
    temperature_2m,
    apparent_temperature,
    relative_humidity_2m,
    wind_speed_10m,
    wind_direction_10m,
    wind_gusts_10m,
    pressure_msl,
    surface_pressure,
    cloud_cover,
    weather_code,
    is_day,
    time,
  } = weather.current;

  const hourIdx = getCurrentHourIndex(weather);
  const hourlyVisibility =
    hourIdx >= 0 ? weather.hourly?.visibility?.[hourIdx] : null;
  const hourlyPrecipProb =
    hourIdx >= 0 ? weather.hourly?.precipitation_probability?.[hourIdx] : null;
  const hourlyDewPoint =
    hourIdx >= 0 ? weather.hourly?.dew_point_2m?.[hourIdx] : null;

  const isDay = is_day !== 0;
  const condition = getWeatherInfo(weather_code, isDay);

  const todayHigh = weather.daily?.temperature_2m_max?.[0];
  const todayLow = weather.daily?.temperature_2m_min?.[0];

  const visibilityKm =
    hourlyVisibility != null
      ? `${(hourlyVisibility / 1000).toFixed(hourlyVisibility < 10000 ? 1 : 0)} km`
      : "--";
  const pressureVal = pressure_msl ?? surface_pressure;
  const pressureHpa = pressureVal != null ? `${Math.round(pressureVal)} hPa` : "--";
  const humidityText =
    relative_humidity_2m != null ? `${Math.round(relative_humidity_2m)}%` : "--";
  const dewPointText =
    hourlyDewPoint != null ? `Dew ${formatTemp(hourlyDewPoint)}°` : null;
  const windText =
    wind_speed_10m != null
      ? `${formatWind(wind_speed_10m)} ${getWindCompass(wind_direction_10m)}`
      : "--";
  const gustText =
    wind_gusts_10m != null ? `Gusts ${formatWind(wind_gusts_10m)}` : null;
  const cloudText = cloud_cover != null ? `${Math.round(cloud_cover)}%` : "--";
  const precipVal =
    hourlyPrecipProb ?? weather.daily?.precipitation_probability_max?.[0];
  const precipText = precipVal != null ? `${Math.round(precipVal)}%` : "--";

  const sunriseIso = weather.daily?.sunrise?.[0];
  const sunsetIso = weather.daily?.sunset?.[0];
  const sunrise = formatIsoClock(sunriseIso);
  const sunset = formatIsoClock(sunsetIso);
  const sunProgress = getSunProgress(time, sunriseIso, sunsetIso);
  const dailyAdvice = getDailyAdvice({ weather, airQuality });

  const cityLocalClock = formatIsoClock(time);
  const updatedText = lastUpdated
    ? lastUpdated.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const isSaved = isCitySaved(selectedCity);

  const glowClass = !isDay
    ? "bg-indigo-500/20"
    : weather_code >= 51
      ? "bg-sky-400/20"
      : "bg-amber-400/20";

  const gradientClass = !isDay
    ? "from-[#141a2e] via-[#1a223b] to-[#0f1626]"
    : weather_code >= 51
      ? "from-[#162235] via-[#1c2b42] to-[#121b2b]"
      : "from-[#1f293d] via-[#262b38] to-[#151e2e]";

  // Sun arc SVG math (semi-circle from (10, 38) to (130, 38))
  const arcX = sunProgress != null ? 10 + sunProgress * 120 : 70;
  const arcAngle = sunProgress != null ? Math.PI * (1 - sunProgress) : Math.PI / 2;
  const sunDotX = 70 + 60 * Math.cos(arcAngle);
  const sunDotY = 38 - 30 * Math.sin(arcAngle);

  return (
    <div
      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-br p-6 shadow-2xl ${gradientClass}`}
    >
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-56 w-56 rounded-full blur-3xl ${glowClass}`}
      />

      {/* Header */}
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {selectedCity.name}
              {selectedCity.country ? `, ${selectedCity.country}` : ""}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Live
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Local time <span className="font-medium text-slate-300">{cityLocalClock}</span>
            {updatedText ? ` • Synced ${updatedText}` : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleSaveCity(selectedCity)}
          className={
            "cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition " +
            (isSaved
              ? "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
              : "border-slate-600/60 bg-slate-900/50 text-slate-200 hover:border-slate-500 hover:bg-slate-800")
          }
        >
          {isSaved ? "♥ Saved" : "♡ Save"}
        </button>
      </div>

      {/* Main Temperature & Icon */}
      <div className="relative my-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-baseline gap-2">
            <button
              type="button"
              onClick={() => setShowDecimal((v) => !v)}
              title="Click to toggle 0.1° precision"
              className="cursor-pointer text-left text-6xl font-extrabold tracking-tight text-white tabular-nums transition hover:text-sky-100 sm:text-7xl"
            >
              {formatTemp(temperature_2m, showDecimal ? 1 : 0)}°
              <span className="text-3xl font-semibold text-slate-300 sm:text-4xl">
                {unit}
              </span>
            </button>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-semibold text-white">{condition.label}</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300">
              Feels like{" "}
              <strong className="font-semibold text-white">
                {formatTemp(apparent_temperature, showDecimal ? 1 : 0)}°{unit}
              </strong>
            </span>
            {todayHigh != null && todayLow != null && (
              <>
                <span className="text-slate-500">•</span>
                <span className="text-xs font-medium text-slate-300 tabular-nums">
                  H: <strong className="text-amber-300">{formatTemp(todayHigh)}°</strong>{" "}
                  L: <strong className="text-sky-300">{formatTemp(todayLow)}°</strong>
                </span>
              </>
            )}
          </div>

          {dailyAdvice && (
            <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl border border-slate-700/40 bg-slate-900/40 px-3 py-1.5 text-xs text-slate-200">
              <span className="text-sky-300">✦</span>
              <span>{dailyAdvice}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Sun Path Arc */}
          {(sunrise !== "--:--" || sunset !== "--:--") && (
            <div className="hidden flex-col items-center rounded-2xl border border-slate-700/40 bg-slate-900/35 px-3 py-2 sm:flex">
              <svg viewBox="0 0 140 44" className="h-10 w-28 overflow-visible">
                <path
                  d="M 10 38 A 60 30 0 0 1 130 38"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.25)"
                  strokeWidth="2"
                  strokeDasharray="3 3"
                />
                {sunProgress != null && isDay && (
                  <>
                    <path
                      d="M 10 38 A 60 30 0 0 1 130 38"
                      fill="none"
                      stroke="rgba(251, 191, 36, 0.55)"
                      strokeWidth="2"
                      strokeDasharray={`${sunProgress * 145} 200`}
                    />
                    <circle
                      cx={sunDotX}
                      cy={sunDotY}
                      r="4"
                      fill="#fde047"
                      stroke="#f97316"
                      strokeWidth="1.5"
                    />
                  </>
                )}
                {sunProgress != null && !isDay && (
                  <circle cx={arcX > 70 ? 130 : 10} cy="38" r="3" fill="#818cf8" />
                )}
              </svg>
              <div className="flex w-full justify-between gap-3 text-[10px] text-slate-400 tabular-nums">
                <span>🌅 {sunrise}</span>
                <span>🌇 {sunset}</span>
              </div>
            </div>
          )}

          <WeatherIcon
            code={weather_code}
            isDay={isDay}
            className="animate-float-slow h-24 w-24 sm:h-28 sm:w-28"
          />
        </div>
      </div>

      {/* 6-Metric Glass Grid */}
      <div className="relative grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-700/40 bg-slate-900/45 px-3 py-2.5">
          <p className="text-[11px] text-slate-400">Humidity</p>
          <p className="mt-0.5 text-sm font-bold text-white tabular-nums">{humidityText}</p>
          {dewPointText && (
            <p className="text-[10px] text-slate-400 tabular-nums">{dewPointText}</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-700/40 bg-slate-900/45 px-3 py-2.5">
          <p className="text-[11px] text-slate-400">Wind</p>
          <p className="mt-0.5 text-sm font-bold text-white tabular-nums">{windText}</p>
          {gustText && (
            <p className="text-[10px] text-slate-400 tabular-nums">{gustText}</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-700/40 bg-slate-900/45 px-3 py-2.5">
          <p className="text-[11px] text-slate-400">Rain Chance</p>
          <p className="mt-0.5 text-sm font-bold text-sky-300 tabular-nums">{precipText}</p>
          <p className="text-[10px] text-slate-400">This hour</p>
        </div>

        <div className="rounded-xl border border-slate-700/40 bg-slate-900/45 px-3 py-2.5">
          <p className="text-[11px] text-slate-400">Pressure</p>
          <p className="mt-0.5 text-sm font-bold text-white tabular-nums">{pressureHpa}</p>
          <p className="text-[10px] text-slate-400">Sea level</p>
        </div>

        <div className="rounded-xl border border-slate-700/40 bg-slate-900/45 px-3 py-2.5">
          <p className="text-[11px] text-slate-400">Visibility</p>
          <p className="mt-0.5 text-sm font-bold text-white tabular-nums">{visibilityKm}</p>
          <p className="text-[10px] text-slate-400">Clear sight</p>
        </div>

        <div className="rounded-xl border border-slate-700/40 bg-slate-900/45 px-3 py-2.5">
          <p className="text-[11px] text-slate-400">Cloud Cover</p>
          <p className="mt-0.5 text-sm font-bold text-white tabular-nums">{cloudText}</p>
          <p className="text-[10px] text-slate-400">Sky coverage</p>
        </div>
      </div>
    </div>
  );
}
