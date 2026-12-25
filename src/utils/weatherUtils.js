export function getWeatherInfo(code, isDay = true) {
  if (code == null) return { label: "Unknown", shortLabel: "Unknown", icon: "🌡️" };
  if (code === 0) {
    return {
      label: isDay ? "Clear Sky" : "Clear Night",
      shortLabel: isDay ? "Sunny" : "Clear",
      icon: isDay ? "☀️" : "🌙",
    };
  }
  if (code === 1) {
    return {
      label: isDay ? "Mainly Clear" : "Mostly Clear",
      shortLabel: isDay ? "Sun & Cloud" : "Clear",
      icon: isDay ? "🌤️" : "🌙",
    };
  }
  if (code === 2) {
    return {
      label: "Partly Cloudy",
      shortLabel: "Partly Cloudy",
      icon: isDay ? "⛅" : "☁️",
    };
  }
  if (code === 3) {
    return { label: "Overcast", shortLabel: "Cloudy", icon: "☁️" };
  }
  if (code === 45 || code === 48) {
    return { label: "Foggy", shortLabel: "Foggy", icon: "🌫️" };
  }
  if (code >= 51 && code <= 57) {
    return { label: "Drizzle", shortLabel: "Drizzle", icon: "🌦️" };
  }
  if (code >= 61 && code <= 67) {
    return { label: "Rain", shortLabel: "Rainy", icon: "🌧️" };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: "Snow", shortLabel: "Snow", icon: "❄️" };
  }
  if (code >= 80 && code <= 82) {
    return { label: "Rain Showers", shortLabel: "Showers", icon: "🌦️" };
  }
  if (code >= 95) {
    return { label: "Thunderstorm", shortLabel: "Storm", icon: "⛈️" };
  }
  return { label: "Cloudy", shortLabel: "Cloudy", icon: "☁️" };
}

export function getWindCompass(deg) {
  if (deg == null || Number.isNaN(deg)) return "";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

export function getAqiTheme(aqi) {
  if (aqi == null) {
    return {
      status: "Unavailable",
      subtitle: "No air quality reading available",
      advice: "Check back shortly for updated measurements.",
      banner: "border-slate-700 bg-slate-900/60",
      text: "text-slate-300",
      stroke: "#94a3b8",
    };
  }
  if (aqi <= 50) {
    return {
      status: "Good",
      subtitle: "Safe for outdoor activities",
      advice: "Air quality is satisfactory with little or no risk. Great time to open windows and exercise outside.",
      banner: "border-emerald-500/40 bg-emerald-950/70",
      text: "text-emerald-400",
      stroke: "#34d399",
    };
  }
  if (aqi <= 100) {
    return {
      status: "Moderate",
      subtitle: "Acceptable for most people",
      advice: "Unusually sensitive individuals should consider limiting prolonged outdoor exertion.",
      banner: "border-amber-500/40 bg-amber-950/60",
      text: "text-amber-400",
      stroke: "#fbbf24",
    };
  }
  if (aqi <= 150) {
    return {
      status: "Unhealthy (Sensitive)",
      subtitle: "Limit prolonged outdoor activity if sensitive",
      advice: "People with respiratory or heart conditions, children, and older adults should reduce prolonged outdoor exertion.",
      banner: "border-orange-500/40 bg-orange-950/60",
      text: "text-orange-400",
      stroke: "#fb923c",
    };
  }
  if (aqi <= 200) {
    return {
      status: "Unhealthy",
      subtitle: "Everyone may begin to experience health effects",
      advice: "Reduce prolonged or heavy outdoor exertion. Consider wearing a mask outdoors.",
      banner: "border-rose-500/40 bg-rose-950/60",
      text: "text-rose-400",
      stroke: "#fb7185",
    };
  }
  if (aqi <= 300) {
    return {
      status: "Very Unhealthy",
      subtitle: "Health alert: serious effects possible",
      advice: "Avoid prolonged outdoor exertion. Keep indoor spaces closed and run air filtration if available.",
      banner: "border-purple-500/40 bg-purple-950/60",
      text: "text-purple-400",
      stroke: "#c084fc",
    };
  }
  return {
    status: "Hazardous",
    subtitle: "Emergency health warning",
    advice: "Remain indoors and avoid all outdoor physical activity.",
    banner: "border-red-700/60 bg-red-950/80",
    text: "text-red-400",
    stroke: "#f87171",
  };
}

export function getUvInfo(uv) {
  if (uv == null) return { value: "--", label: "N/A", color: "text-slate-400" };
  const rounded = Math.round(uv);
  if (uv < 3) return { value: rounded, label: "Low", color: "text-emerald-400" };
  if (uv < 6) return { value: rounded, label: "Moderate", color: "text-amber-400" };
  if (uv < 8) return { value: rounded, label: "High", color: "text-orange-400" };
  if (uv < 11) return { value: rounded, label: "Very High", color: "text-rose-400" };
  return { value: rounded, label: "Extreme", color: "text-purple-400" };
}

export function isSameCity(a, b) {
  if (!a || !b) return false;
  return (
    Math.abs(a.latitude - b.latitude) < 0.01 &&
    Math.abs(a.longitude - b.longitude) < 0.01
  );
}

export function parseLocalDate(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatIsoClock(isoStr) {
  if (!isoStr || !isoStr.includes("T")) return "--:--";
  return isoStr.split("T")[1].slice(0, 5);
}

export function getCurrentHourIndex(weather) {
  const times = weather?.hourly?.time;
  if (!times?.length) return -1;
  const currentHourStr = weather?.current?.time?.slice(0, 13);
  if (!currentHourStr) return 0;
  const idx = times.findIndex((t) => t.startsWith(currentHourStr));
  return idx >= 0 ? idx : 0;
}

export function getSunProgress(currentIso, sunriseIso, sunsetIso) {
  const toMinutes = (iso) => {
    if (!iso || !iso.includes("T")) return null;
    const [h, m] = iso.split("T")[1].slice(0, 5).split(":").map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return null;
    return h * 60 + m;
  };
  const nowM = toMinutes(currentIso);
  const riseM = toMinutes(sunriseIso);
  const setM = toMinutes(sunsetIso);
  if (nowM == null || riseM == null || setM == null || setM <= riseM) return null;
  const raw = (nowM - riseM) / (setM - riseM);
  return Math.max(0, Math.min(1, raw));
}

export function getWeatherAlerts({ weather, airQuality }) {
  const alerts = [];
  const current = weather?.current;
  const aqi = airQuality?.current?.us_aqi;
  const uv = airQuality?.current?.uv_index;

  if (aqi != null && aqi > 150) {
    alerts.push({
      id: "aqi-high",
      level: "danger",
      icon: "😷",
      title: `Poor Air Quality (AQI ${Math.round(aqi)})`,
      message: "Limit outdoor exertion and consider wearing a mask outside.",
    });
  } else if (aqi != null && aqi > 100) {
    alerts.push({
      id: "aqi-sensitive",
      level: "warning",
      icon: "🌫️",
      title: `Air Quality Alert (AQI ${Math.round(aqi)})`,
      message: "Sensitive groups should reduce prolonged outdoor activity.",
    });
  }

  if (uv != null && uv >= 8) {
    alerts.push({
      id: "uv-very-high",
      level: "danger",
      icon: "🧴",
      title: `Very High UV Index (${Math.round(uv)})`,
      message: "Seek shade during midday, wear sunglasses, and apply SPF 30+ sunscreen.",
    });
  } else if (uv != null && uv >= 6) {
    alerts.push({
      id: "uv-high",
      level: "warning",
      icon: "☀️",
      title: `High UV Index (${Math.round(uv)})`,
      message: "Sun protection is recommended when spending time outdoors.",
    });
  }

  if (current) {
    if (current.weather_code >= 95) {
      alerts.push({
        id: "storm",
        level: "danger",
        icon: "⛈️",
        title: "Thunderstorm Active",
        message: "Lightning or heavy rain reported nearby. Stay indoors if possible.",
      });
    } else if (weather?.hourly?.time?.length) {
      const currentHourStr = current.time?.slice(0, 13);
      const idx = currentHourStr
        ? weather.hourly.time.findIndex((t) => t.startsWith(currentHourStr))
        : 0;
      const start = Math.max(0, idx);
      const nextProbs = (weather.hourly.precipitation_probability || []).slice(start, start + 3);
      const maxProb = nextProbs.length ? Math.max(...nextProbs.filter((v) => v != null), 0) : 0;
      if (maxProb >= 60) {
        alerts.push({
          id: "rain-soon",
          level: "info",
          icon: "☂️",
          title: `Rain Likely Soon (${maxProb}%)`,
          message: "High chance of precipitation in the next 3 hours. Pack an umbrella.",
        });
      }
    }

    if (current.apparent_temperature != null && current.apparent_temperature >= 38) {
      alerts.push({
        id: "heat",
        level: "danger",
        icon: "🥵",
        title: "Extreme Heat Advisory",
        message: "Feels dangerously hot outside. Stay hydrated and avoid midday sun.",
      });
    } else if (current.apparent_temperature != null && current.apparent_temperature <= 5) {
      alerts.push({
        id: "cold",
        level: "info",
        icon: "🧥",
        title: "Cold Weather Advisory",
        message: "Dress in warm layers when heading outdoors.",
      });
    }

    if (current.wind_speed_10m != null && current.wind_speed_10m >= 40) {
      alerts.push({
        id: "wind",
        level: "warning",
        icon: "💨",
        title: "Strong Wind Warning",
        message: "Gusty conditions reported. Secure loose outdoor items.",
      });
    }
  }

  return alerts;
}

export function getDailyAdvice({ weather, airQuality }) {
  const current = weather?.current;
  if (!current) return null;

  const parts = [];
  const feels = current.apparent_temperature ?? current.temperature_2m;
  const humidity = current.relative_humidity_2m;
  const uv = airQuality?.current?.uv_index;
  const aqi = airQuality?.current?.us_aqi;

  if (feels != null) {
    if (feels >= 35) parts.push("Very hot — wear light, breathable clothes and stay hydrated");
    else if (feels >= 28) parts.push(humidity >= 70 ? "Warm & humid — light clothing recommended" : "Warm weather — comfortable for outdoors");
    else if (feels >= 18) parts.push("Mild and pleasant — great weather to be outside");
    else if (feels >= 10) parts.push("Cool air — bring a light jacket");
    else parts.push("Cold outside — wear warm layers");
  }

  const idx = getCurrentHourIndex(weather);
  if (idx >= 0 && weather?.hourly?.precipitation_probability?.length) {
    const nextProbs = weather.hourly.precipitation_probability.slice(idx, idx + 6);
    const maxRain = Math.max(...nextProbs.filter((v) => v != null), 0);
    if (maxRain >= 50) {
      parts.push(`pack an umbrella (${maxRain}% rain chance soon)`);
    }
  }

  if (uv != null && uv >= 6 && current.is_day !== 0) {
    parts.push("use sunscreen & sunglasses");
  }

  if (aqi != null && aqi > 150) {
    parts.push("consider a mask outdoors");
  }

  if (!parts.length) return null;
  const [first, ...rest] = parts;
  return rest.length ? `${first}; ${rest.join(", ")}.` : `${first}.`;
}

