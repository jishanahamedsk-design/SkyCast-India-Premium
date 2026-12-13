
/* =========================================================
   SKYCAST INDIA PREMIUM
   Weather helpers — SVG icon support
   No emoji characters
========================================================= */

window.SkyCastPremium = (() => {

  "use strict";

  /* =========================================
     WEATHER CODE MAPPINGS
  ========================================= */

  const codes = {

    0:  ["Clear sky", "sun", "sunny"],
    1:  ["Mainly clear", "partly", "sunny"],
    2:  ["Partly cloudy", "partly", "cloudy"],
    3:  ["Overcast", "cloud", "cloudy"],

    45: ["Fog", "fog", "cloudy"],
    48: ["Rime fog", "fog", "cloudy"],

    51: ["Light drizzle", "rain", "rainy"],
    53: ["Drizzle", "rain", "rainy"],
    55: ["Heavy drizzle", "rain", "rainy"],

    56: ["Freezing drizzle", "rain", "rainy"],
    57: ["Freezing drizzle", "rain", "rainy"],

    61: ["Light rain", "rain", "rainy"],
    63: ["Rain", "rain", "rainy"],
    65: ["Heavy rain", "rain", "rainy"],

    66: ["Freezing rain", "rain", "rainy"],
    67: ["Freezing rain", "rain", "rainy"],

    71: ["Light snow", "snow", "snowy"],
    73: ["Snow", "snow", "snowy"],
    75: ["Heavy snow", "snow", "snowy"],
    77: ["Snow grains", "snow", "snowy"],

    80: ["Rain showers", "rain", "rainy"],
    81: ["Rain showers", "rain", "rainy"],
    82: ["Heavy showers", "storm", "stormy"],

    85: ["Snow showers", "snow", "snowy"],
    86: ["Heavy snow showers", "snow", "snowy"],

    95: ["Thunderstorm", "storm", "stormy"],
    96: ["Thunderstorm with hail", "storm", "stormy"],
    99: ["Thunderstorm with hail", "storm", "stormy"]

  };


  /* =========================================
     WEATHER INFORMATION
  ========================================= */

  function weather(code) {

    const result = codes[Number(code)];

    return result
      ? [...result]
      : ["Variable conditions", "partly", "cloudy"];

  }


  /* =========================================
     WEATHER ICON NAME
  ========================================= */

  function weatherIconName(code, isDay = true) {

    const condition = weather(code)[1];

    if (condition === "sun" && !isDay) {
      return "moon";
    }

    if (condition === "partly" && !isDay) {
      return "cloud";
    }

    return condition;

  }


  /* =========================================
     GENERIC SVG WEATHER ICON
  ========================================= */

  function weatherIcon(code, isDay = true, className = "") {

    const name = weatherIconName(code, isDay);

    const icons = {

      sun: `
        <circle cx="32" cy="32" r="12" fill="#F5C65B"/>

        <g stroke="#E7AD43" stroke-width="2.8" stroke-linecap="round">
          <path d="M32 7v7"/>
          <path d="M32 50v7"/>
          <path d="M7 32h7"/>
          <path d="M50 32h7"/>
          <path d="m14 14 5 5"/>
          <path d="m45 45 5 5"/>
          <path d="m50 14-5 5"/>
          <path d="m19 45-5 5"/>
        </g>
      `,

      moon: `
        <path
          d="M44 11a23 23 0 1 0 13 37A21 21 0 0 1 44 11Z"
          fill="#E1EBFA"
          stroke="#A9C3E4"
          stroke-width="2"
        />
      `,

      partly: `
        <circle cx="44" cy="19" r="10" fill="#F5C65B"/>

        <path
          d="M16 43h33a9 9 0 0 0 0-18 14 14 0 0 0-27-3A11 11 0 0 0 16 43Z"
          fill="#F8FCFF"
          stroke="#D6E6F3"
          stroke-width="2"
        />
      `,

      cloud: `
        <path
          d="M15 43h34a10 10 0 0 0 0-20 15 15 0 0 0-29-4A11 11 0 0 0 15 43Z"
          fill="#F7FBFF"
          stroke="#D0E1F0"
          stroke-width="2"
        />
      `,

      fog: `
        <path
          d="M15 37h34a9 9 0 0 0 0-18 13 13 0 0 0-25-3A10 10 0 0 0 15 37Z"
          fill="#F7FBFF"
          stroke="#D0E1F0"
          stroke-width="2"
        />

        <g
          stroke="#8FA9C0"
          stroke-width="2.5"
          stroke-linecap="round"
        >
          <path d="M11 45h42"/>
          <path d="M17 53h30"/>
        </g>
      `,

      rain: `
        <path
          d="M15 36h34a9 9 0 0 0 0-18 13 13 0 0 0-25-3A10 10 0 0 0 15 36Z"
          fill="#F5FAFF"
          stroke="#D0E0EF"
          stroke-width="2"
        />

        <g
          stroke="#559ED8"
          stroke-width="3"
          stroke-linecap="round"
        >
          <path d="m23 43-4 9"/>
          <path d="m34 43-4 9"/>
          <path d="m45 43-4 9"/>
        </g>
      `,

      snow: `
        <path
          d="M15 35h34a9 9 0 0 0 0-18 13 13 0 0 0-25-3A10 10 0 0 0 15 35Z"
          fill="#F8FCFF"
          stroke="#D0E0EF"
          stroke-width="2"
        />

        <g
          stroke="#64A8D8"
          stroke-width="2"
          stroke-linecap="round"
        >
          <path d="M23 43v11m-5.5-5.5h11m-9-3.5 7 7m0-7-7 7"/>
          <path d="M44 43v11m-5.5-5.5h11m-9-3.5 7 7m0-7-7 7"/>
        </g>
      `,

      storm: `
        <path
          d="M15 36h34a9 9 0 0 0 0-18 13 13 0 0 0-25-3A10 10 0 0 0 15 36Z"
          fill="#F5FAFF"
          stroke="#D0E0EF"
          stroke-width="2"
        />

        <path
          d="m35 38-10 14h8l-3 10 15-18h-9l4-6Z"
          fill="#F0BD52"
          stroke="#D9A441"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      `

    };

    return `
      <svg
        class="weather-symbol ${escapeClass(className)} symbol-${name}"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="${escapeHTML(weather(code)[0])}"
      >
        ${icons[name] || icons.cloud}
      </svg>
    `;

  }


  /* =========================================
     UV INDEX EXPLANATION
  ========================================= */

  function uvLabel(value) {

    const v = Number(value);

    if (!Number.isFinite(v)) return "Unavailable";

    return v < 3 ? "Low" :
           v < 6 ? "Moderate" :
           v < 8 ? "High" :
           v < 11 ? "Very high" :
           "Extreme";

  }


  /* =========================================
     AIR QUALITY — US AQI
  ========================================= */

  function aqiLabel(value) {

    const v = Number(value);

    if (!Number.isFinite(v)) {
      return [
        "Unavailable",
        "Air quality information is not currently available."
      ];
    }

    return v <= 50
      ? [
          "Good",
          "Air quality is considered satisfactory."
        ]

    : v <= 100
      ? [
          "Moderate",
          "Sensitive people may wish to reduce prolonged outdoor exertion."
        ]

    : v <= 150
      ? [
          "Unhealthy for sensitive groups",
          "Sensitive groups should limit prolonged outdoor exertion."
        ]

    : v <= 200
      ? [
          "Unhealthy",
          "Consider reducing prolonged outdoor exertion."
        ]

    : v <= 300
      ? [
          "Very unhealthy",
          "Limit outdoor exertion, especially for sensitive groups."
        ]

    : [
        "Hazardous",
        "Avoid prolonged outdoor exertion where possible."
      ];

  }


  /* =========================================
     WIND DIRECTION
  ========================================= */

  function windDirection(degrees) {

    const d = Number(degrees);

    if (!Number.isFinite(d)) return "—";

    const directions = [
      "N", "NE", "E", "SE",
      "S", "SW", "W", "NW"
    ];

    const index = Math.round(
      ((d % 360) + 360) % 360 / 45
    ) % 8;

    return directions[index];

  }


  /* =========================================
     SAFE NUMBER FORMATTING
  ========================================= */

  function safe(value, digits = 0) {

    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return "—";
    }

    const number = Number(value);

    return Number.isFinite(number)
      ? number.toFixed(digits)
      : "—";

  }


  /* =========================================
     INDIA STANDARD TIME
  ========================================= */

  function time(iso) {

    if (!iso) return "—";

    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Kolkata"
    }).format(date);

  }


  /* =========================================
     DATE FORMATTING
  ========================================= */

  function date(iso) {

    if (!iso) return "—";

    const value = new Date(
      String(iso).slice(0, 10) + "T12:00:00+05:30"
    );

    if (Number.isNaN(value.getTime())) return "—";

    return new Intl.DateTimeFormat("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "Asia/Kolkata"
    }).format(value);

  }


  /* =========================================
     HTML ESCAPING
  ========================================= */

  function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));

  }


  function escapeClass(value) {

    return String(value ?? "").replace(/[^a-zA-Z0-9_-]/g, "");

  }


  /* =========================================
     EXPORT HELPERS
  ========================================= */

  return {

    weather,
    weatherIcon,
    weatherIconName,

    uvLabel,
    aqiLabel,

    windDirection,

    safe,
    time,
    date

  };

})();
