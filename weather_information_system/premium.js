
/* SkyCast Premium helpers:
   safe formatting, weather rules and browser capability checks.
*/

window.SkyCastPremium = (() => {

  const codes = {
    0:["Clear sky","☀️","sunny"],
    1:["Mainly clear","🌤️","sunny"],
    2:["Partly cloudy","⛅","cloudy"],
    3:["Overcast","☁️","cloudy"],

    45:["Fog","🌫️","cloudy"],
    48:["Rime fog","🌫️","cloudy"],

    51:["Light drizzle","🌦️","rainy"],
    53:["Drizzle","🌦️","rainy"],
    55:["Heavy drizzle","🌧️","rainy"],

    56:["Freezing drizzle","🌧️","rainy"],
    57:["Freezing drizzle","🌧️","rainy"],

    61:["Light rain","🌦️","rainy"],
    63:["Rain","🌧️","rainy"],
    65:["Heavy rain","🌧️","rainy"],

    66:["Freezing rain","🌧️","rainy"],
    67:["Freezing rain","🌧️","rainy"],

    71:["Light snow","🌨️","snowy"],
    73:["Snow","🌨️","snowy"],
    75:["Heavy snow","❄️","snowy"],
    77:["Snow grains","🌨️","snowy"],

    80:["Rain showers","🌦️","rainy"],
    81:["Rain showers","🌧️","rainy"],
    82:["Heavy showers","⛈️","stormy"],

    85:["Snow showers","🌨️","snowy"],
    86:["Heavy snow showers","❄️","snowy"],

    95:["Thunderstorm","⛈️","stormy"],
    96:["Thunderstorm with hail","⛈️","stormy"],
    99:["Thunderstorm with hail","⛈️","stormy"]
  };

  /* Weather code to condition and icon */

  const weather = code =>
    codes[Number(code)] ||
    ["Variable conditions","🌤️","cloudy"];

  /* UV index explanation */

  const uvLabel = v =>
    v < 3 ? "Low" :
    v < 6 ? "Moderate" :
    v < 8 ? "High" :
    v < 11 ? "Very high" :
    "Extreme";

  /* Air quality explanation using US AQI */

  const aqiLabel = v =>

    v <= 50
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

  /* Wind direction */

  const windDirection = d =>
    ["N","NE","E","SE","S","SW","W","NW"][
      Math.round(Number(d)/45)%8
    ];

  /* Safe number formatting */

  const safe = (value,digits=0) =>
    Number.isFinite(Number(value))
      ? Number(value).toFixed(digits)
      : "—";

  /* India Standard Time formatting */

  const time = iso =>
    iso
      ? new Intl.DateTimeFormat("en-IN",{
          hour:"numeric",
          minute:"2-digit",
          timeZone:"Asia/Kolkata"
        }).format(new Date(iso))
      : "—";

  /* Date formatting */

  const date = iso =>
    iso
      ? new Intl.DateTimeFormat("en-IN",{
          weekday:"short",
          day:"numeric",
          month:"short",
          timeZone:"Asia/Kolkata"
        }).format(new Date(iso+"T12:00:00+05:30"))
      : "—";

  return {
    weather,
    uvLabel,
    aqiLabel,
    windDirection,
    safe,
    time,
    date
  };

})();
