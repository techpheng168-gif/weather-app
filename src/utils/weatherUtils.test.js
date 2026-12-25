import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatIsoClock,
  getAqiTheme,
  getCurrentHourIndex,
  getDailyAdvice,
  getSunProgress,
  getUvInfo,
  getWeatherAlerts,
  getWeatherInfo,
  getWindCompass,
  isSameCity,
} from "./weatherUtils.js";

describe("weatherUtils", () => {
  it("maps WMO weather codes for day and night", () => {
    assert.equal(getWeatherInfo(0, true).label, "Clear Sky");
    assert.equal(getWeatherInfo(0, false).label, "Clear Night");
    assert.equal(getWeatherInfo(63, true).label, "Rain");
    assert.equal(getWeatherInfo(95, true).label, "Thunderstorm");
    assert.equal(getWeatherInfo(null, true).label, "Unknown");
  });

  it("maps wind degrees to 8-point compass", () => {
    assert.equal(getWindCompass(0), "N");
    assert.equal(getWindCompass(90), "E");
    assert.equal(getWindCompass(180), "S");
    assert.equal(getWindCompass(270), "W");
    assert.equal(getWindCompass(null), "");
  });

  it("classifies AQI thresholds", () => {
    assert.equal(getAqiTheme(25).status, "Good");
    assert.equal(getAqiTheme(80).status, "Moderate");
    assert.equal(getAqiTheme(180).status, "Unhealthy");
    assert.equal(getAqiTheme(350).status, "Hazardous");
    assert.equal(getAqiTheme(null).status, "Unavailable");
  });

  it("classifies UV index levels", () => {
    assert.equal(getUvInfo(1.4).label, "Low");
    assert.equal(getUvInfo(6.2).label, "High");
    assert.equal(getUvInfo(11.5).label, "Extreme");
  });

  it("computes sun progress and ISO clock formatting", () => {
    assert.equal(formatIsoClock("2026-12-26T06:15"), "06:15");
    assert.equal(formatIsoClock(null), "--:--");
    assert.equal(
      getSunProgress("2026-12-26T12:00", "2026-12-26T06:00", "2026-12-26T18:00"),
      0.5
    );
    assert.equal(
      getSunProgress("2026-12-26T04:00", "2026-12-26T06:00", "2026-12-26T18:00"),
      0
    );
  });

  it("finds current hour index and compares city coordinates", () => {
    const idx = getCurrentHourIndex({
      current: { time: "2026-12-26T14:15" },
      hourly: { time: ["2026-12-26T13:00", "2026-12-26T14:00", "2026-12-26T15:00"] },
    });
    assert.equal(idx, 1);
    assert.equal(
      isSameCity({ latitude: 11.5564, longitude: 104.9282 }, { latitude: 11.556, longitude: 104.928 }),
      true
    );
  });

  it("generates weather and air quality alerts", () => {
    const alerts = getWeatherAlerts({
      weather: {
        current: {
          weather_code: 95,
          apparent_temperature: 40,
          wind_speed_10m: 45,
          time: "2026-12-26T12:00",
        },
      },
      airQuality: {
        current: {
          us_aqi: 165,
          uv_index: 9,
        },
      },
    });
    const ids = alerts.map((a) => a.id);
    assert.ok(ids.includes("aqi-high"));
    assert.ok(ids.includes("uv-very-high"));
    assert.ok(ids.includes("storm"));
    assert.ok(ids.includes("heat"));
    assert.ok(ids.includes("wind"));
  });

  it("builds practical daily advice", () => {
    const advice = getDailyAdvice({
      weather: {
        current: {
          apparent_temperature: 33,
          relative_humidity_2m: 78,
          is_day: 1,
          time: "2026-12-26T12:00",
        },
        hourly: {
          time: ["2026-12-26T12:00", "2026-12-26T13:00"],
          precipitation_probability: [20, 75],
        },
      },
      airQuality: {
        current: { uv_index: 8, us_aqi: 45 },
      },
    });
    assert.match(advice, /Warm & humid/);
    assert.match(advice, /umbrella/);
    assert.match(advice, /sunscreen/);
  });
});
