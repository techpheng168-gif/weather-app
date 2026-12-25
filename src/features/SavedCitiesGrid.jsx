import { useEffect, useState } from "react";
import { fetchBatchSummaries } from "../api/weatherApi";
import WeatherIcon from "../components/WeatherIcon";
import { useWeather } from "../context/useWeather";
import { getAqiTheme, getWeatherInfo, isSameCity } from "../utils/weatherUtils";

export default function SavedCitiesGrid() {
  const {
    savedCities,
    selectedCity,
    setSelectedCity,
    removeSavedCity,
    moveSavedCity,
    setActiveTab,
    formatTemp,
    formatWind,
    unit,
  } = useWeather();

  const [viewMode, setViewMode] = useState("cards");
  const [summariesByKey, setSummariesByKey] = useState({});
  const [loadingSummaries, setLoadingSummaries] = useState(false);

  const citySignature = savedCities
    .map((c) => `${c.latitude.toFixed(3)},${c.longitude.toFixed(3)}`)
    .join("|");

  useEffect(() => {
    if (!savedCities.length) return;

    const controller = new AbortController();
    let active = true;

    async function loadSummaries() {
      setLoadingSummaries(true);
      try {
        const list = await fetchBatchSummaries(savedCities, {
          signal: controller.signal,
        });
        if (!active) return;
        const map = {};
        savedCities.forEach((city, idx) => {
          const key = `${city.latitude.toFixed(3)},${city.longitude.toFixed(3)}`;
          map[key] = list[idx];
        });
        setSummariesByKey(map);
      } catch (err) {
        if (err.name !== "AbortError") {
          // Leave previously fetched summaries intact on transient errors
        }
      } finally {
        if (active) setLoadingSummaries(false);
      }
    }

    loadSummaries();

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [citySignature]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#141b29] p-6 shadow-xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-white">
            Saved Cities ({savedCities.length})
          </h3>
          <p className="text-xs text-slate-400">
            Live weather &amp; air quality overview • Click any city to open its dashboard
          </p>
        </div>
        <div className="flex items-center gap-3">
          {loadingSummaries && (
            <span className="text-xs text-sky-400">Updating previews...</span>
          )}
          {savedCities.length > 0 && (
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
                onClick={() => setViewMode("compare")}
                className={
                  "cursor-pointer rounded-md px-3 py-1 transition " +
                  (viewMode === "compare"
                    ? "bg-slate-700 text-white"
                    : "text-slate-400 hover:text-slate-200")
                }
              >
                Compare
              </button>
            </div>
          )}
        </div>
      </div>

      {savedCities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 py-12 text-center text-sm text-slate-400">
          No saved cities yet. Search for a city and click{" "}
          <span className="text-slate-200">♡ Save</span> to pin it here.
        </div>
      ) : viewMode === "compare" ? (
        <div className="custom-scrollbar overflow-x-auto rounded-xl border border-slate-800/90 bg-slate-900/60">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3 font-semibold">City</th>
                <th className="px-4 py-3 font-semibold">Condition</th>
                <th className="px-4 py-3 font-semibold">Temp</th>
                <th className="px-4 py-3 font-semibold">Feels Like</th>
                <th className="px-4 py-3 font-semibold">Rain</th>
                <th className="px-4 py-3 font-semibold">Wind</th>
                <th className="px-4 py-3 font-semibold">US AQI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {savedCities.map((city) => {
                const key = `${city.latitude.toFixed(3)},${city.longitude.toFixed(3)}`;
                const summary = summariesByKey[key];
                const info = summary
                  ? getWeatherInfo(summary.weatherCode, summary.isDay)
                  : null;
                const aqiTheme =
                  summary?.aqi != null ? getAqiTheme(summary.aqi) : null;
                const isActive = isSameCity(city, selectedCity);

                return (
                  <tr
                    key={`${city.name}-${key}`}
                    onClick={() => {
                      setSelectedCity(city);
                      setActiveTab("dashboard");
                    }}
                    className={
                      "cursor-pointer transition " +
                      (isActive
                        ? "bg-sky-500/10"
                        : "hover:bg-slate-800/60")
                    }
                  >
                    <td className="px-4 py-3">
                      <div className="font-bold text-white">{city.name}</div>
                      <div className="text-[11px] text-slate-400">{city.country}</div>
                    </td>
                    <td className="px-4 py-3">
                      {summary ? (
                        <div className="flex items-center gap-2">
                          <WeatherIcon
                            code={summary.weatherCode}
                            isDay={summary.isDay}
                            className="h-7 w-7"
                          />
                          <span className="text-slate-200">{info.shortLabel}</span>
                        </div>
                      ) : (
                        <span className="text-slate-500">Loading...</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-white tabular-nums">
                      {summary ? `${formatTemp(summary.temperature)}°${unit}` : "--"}
                    </td>
                    <td className="px-4 py-3 text-slate-300 tabular-nums">
                      {summary?.apparentTemperature != null
                        ? `${formatTemp(summary.apparentTemperature)}°${unit}`
                        : "--"}
                    </td>
                    <td className="px-4 py-3 text-sky-400 tabular-nums">
                      {summary?.precipProb != null ? `${summary.precipProb}%` : "--"}
                    </td>
                    <td className="px-4 py-3 text-slate-300 tabular-nums">
                      {summary?.windSpeed != null ? formatWind(summary.windSpeed) : "--"}
                    </td>
                    <td className="px-4 py-3">
                      {aqiTheme ? (
                        <span
                          className={
                            "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold " +
                            aqiTheme.banner +
                            " " +
                            aqiTheme.text
                          }
                        >
                          {Math.round(summary.aqi)} • {aqiTheme.status}
                        </span>
                      ) : (
                        <span className="text-slate-500">--</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {savedCities.map((city, idx) => {
            const key = `${city.latitude.toFixed(3)},${city.longitude.toFixed(3)}`;
            const summary = summariesByKey[key];
            const info = summary
              ? getWeatherInfo(summary.weatherCode, summary.isDay)
              : null;
            const aqiTheme = summary?.aqi != null ? getAqiTheme(summary.aqi) : null;
            const isActive = isSameCity(city, selectedCity);

            return (
              <div
                key={`${city.name}-${key}`}
                className={
                  "group flex flex-col justify-between rounded-xl border p-4 transition " +
                  (isActive
                    ? "border-sky-500/60 bg-sky-500/5"
                    : "border-slate-800 bg-slate-900/80 hover:border-sky-500/50")
                }
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCity(city);
                    setActiveTab("dashboard");
                  }}
                  className="flex w-full cursor-pointer items-start justify-between gap-3 text-left"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-white group-hover:text-sky-300">
                      {city.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">{city.country}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {info && (
                        <span className="text-xs text-slate-300">{info.shortLabel}</span>
                      )}
                      {aqiTheme && (
                        <span
                          className={
                            "rounded-full border px-2 py-0.5 text-[10px] font-semibold " +
                            aqiTheme.banner +
                            " " +
                            aqiTheme.text
                          }
                        >
                          AQI {Math.round(summary.aqi)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-shrink-0 items-center gap-2">
                    {summary ? (
                      <>
                        <WeatherIcon
                          code={summary.weatherCode}
                          isDay={summary.isDay}
                          className="h-10 w-10"
                        />
                        <span className="text-2xl font-bold text-white tabular-nums">
                          {formatTemp(summary.temperature)}°
                          <span className="text-xs font-medium text-slate-400">
                            {unit}
                          </span>
                        </span>
                      </>
                    ) : (
                      <div className="h-8 w-16 animate-pulse rounded-lg bg-slate-800" />
                    )}
                  </div>
                </button>

                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveSavedCity(idx, idx - 1)}
                      disabled={idx === 0}
                      title="Move up"
                      aria-label={`Move ${city.name} up`}
                      className="cursor-pointer rounded-md border border-slate-800 px-2 py-0.5 text-[11px] text-slate-400 transition hover:border-slate-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSavedCity(idx, idx + 1)}
                      disabled={idx === savedCities.length - 1}
                      title="Move down"
                      aria-label={`Move ${city.name} down`}
                      className="cursor-pointer rounded-md border border-slate-800 px-2 py-0.5 text-[11px] text-slate-400 transition hover:border-slate-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      ↓
                    </button>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => moveSavedCity(idx, 0)}
                        title="Pin to top"
                        aria-label={`Pin ${city.name} to top`}
                        className="cursor-pointer rounded-md border border-slate-800 px-2 py-0.5 text-[11px] text-slate-400 transition hover:border-amber-500/40 hover:text-amber-300"
                      >
                        Pin
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeSavedCity(city)}
                    title={`Remove ${city.name}`}
                    aria-label={`Remove ${city.name} from saved cities`}
                    className="cursor-pointer rounded-md px-2 py-0.5 text-[11px] text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
