import { useId } from "react";

function getIconType(code) {
  if (code == null) return "partly";
  if (code === 0) return "clear";
  if (code === 1) return "mainly-clear";
  if (code === 2) return "partly";
  if (code === 3) return "overcast";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if (code >= 61 && code <= 67) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 80 && code <= 82) return "showers";
  if (code >= 95) return "storm";
  return "overcast";
}

function SunOrb({ gradId, cx = 32, cy = 32, r = 13, rays = true }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 5} fill="#fbbf24" opacity="0.18" />
      {rays &&
        [0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const x1 = cx + Math.cos(rad) * (r + 3.5);
          const y1 = cy + Math.sin(rad) * (r + 3.5);
          const x2 = cx + Math.cos(rad) * (r + 7.5);
          const y2 = cy + Math.sin(rad) * (r + 7.5);
          return (
            <line
              key={angle}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#fde047"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          );
        })}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
    </g>
  );
}

function MoonOrb({ gradId, cx = 32, cy = 32, scale = 1 }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle cx="0" cy="0" r="18" fill="#818cf8" opacity="0.14" />
      <path
        d="M5 -13 A14 14 0 1 0 15 7 A11 11 0 1 1 5 -13 Z"
        fill={`url(#${gradId})`}
      />
      <circle cx="11" cy="-9" r="1.4" fill="#e0e7ff" />
      <circle cx="15" cy="-3" r="1" fill="#c7d2fe" />
    </g>
  );
}

function CloudShape({ gradId, x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path
        d="M18 44 H46 C51.5 44 56 39.5 56 34 C56 28.8 52 24.5 46.9 24.1 C45.2 17.2 39 12 31.5 12 C22.9 12 16 18.8 15.8 27.3 C11.4 28.2 8 32.1 8 36.8 C8 41.3 12.2 44 18 44 Z"
        fill={`url(#${gradId})`}
      />
    </g>
  );
}

export default function WeatherIcon({ code, isDay = true, className = "h-12 w-12" }) {
  const uid = useId().replace(/:/g, "");
  const type = getIconType(code);

  const sunGrad = `sun-${uid}`;
  const moonGrad = `moon-${uid}`;
  const cloudGrad = `cloud-${uid}`;
  const darkCloudGrad = `dcloud-${uid}`;
  const rainGrad = `rain-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={`select-none drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={sunGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        <linearGradient id={moonGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0e7ff" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
        <linearGradient id={cloudGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id={darkCloudGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={rainGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>

      {type === "clear" &&
        (isDay ? <SunOrb gradId={sunGrad} /> : <MoonOrb gradId={moonGrad} />)}

      {type === "mainly-clear" && (
        <>
          {isDay ? (
            <SunOrb gradId={sunGrad} cx={26} cy={26} r={11} />
          ) : (
            <MoonOrb gradId={moonGrad} cx={26} cy={25} scale={0.9} />
          )}
          <CloudShape gradId={cloudGrad} x={4} y={8} scale={0.82} />
        </>
      )}

      {type === "partly" && (
        <>
          {isDay ? (
            <SunOrb gradId={sunGrad} cx={23} cy={23} r={10} />
          ) : (
            <MoonOrb gradId={moonGrad} cx={23} cy={23} scale={0.85} />
          )}
          <CloudShape gradId={cloudGrad} x={2} y={7} scale={0.92} />
        </>
      )}

      {type === "overcast" && (
        <>
          <CloudShape gradId={darkCloudGrad} x={8} y={-2} scale={0.82} />
          <CloudShape gradId={cloudGrad} x={0} y={7} scale={0.96} />
        </>
      )}

      {type === "fog" && (
        <>
          <CloudShape gradId={cloudGrad} x={0} y={-2} scale={0.92} />
          <line
            x1="12"
            y1="45"
            x2="52"
            y2="45"
            stroke="#cbd5e1"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.85"
          />
          <line
            x1="16"
            y1="52"
            x2="48"
            y2="52"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          />
        </>
      )}

      {(type === "drizzle" || type === "showers") && (
        <>
          {isDay && <SunOrb gradId={sunGrad} cx={22} cy={20} r={9} rays={false} />}
          <CloudShape gradId={cloudGrad} x={0} y={2} scale={0.92} />
          <line
            x1="22"
            y1="46"
            x2="19"
            y2="54"
            stroke={`url(#${rainGrad})`}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="33"
            y1="46"
            x2="30"
            y2="56"
            stroke={`url(#${rainGrad})`}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="44"
            y1="46"
            x2="41"
            y2="54"
            stroke={`url(#${rainGrad})`}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </>
      )}

      {type === "rain" && (
        <>
          <CloudShape gradId={darkCloudGrad} x={0} y={1} scale={0.95} />
          <line
            x1="20"
            y1="45"
            x2="16"
            y2="55"
            stroke={`url(#${rainGrad})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line
            x1="31"
            y1="45"
            x2="27"
            y2="57"
            stroke={`url(#${rainGrad})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line
            x1="42"
            y1="45"
            x2="38"
            y2="55"
            stroke={`url(#${rainGrad})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </>
      )}

      {type === "snow" && (
        <>
          <CloudShape gradId={cloudGrad} x={0} y={1} scale={0.95} />
          {[
            { cx: 21, cy: 50 },
            { cx: 32, cy: 54 },
            { cx: 43, cy: 50 },
          ].map((f, i) => (
            <circle key={i} cx={f.cx} cy={f.cy} r="2.6" fill="#e0f2fe" />
          ))}
        </>
      )}

      {type === "storm" && (
        <>
          <CloudShape gradId={darkCloudGrad} x={0} y={0} scale={0.96} />
          <polygon points="33,38 25,50 31,50 28,60 40,46 34,46" fill="#fde047" />
          <line
            x1="18"
            y1="46"
            x2="15"
            y2="54"
            stroke={`url(#${rainGrad})`}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1="46"
            y1="46"
            x2="43"
            y2="54"
            stroke={`url(#${rainGrad})`}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
