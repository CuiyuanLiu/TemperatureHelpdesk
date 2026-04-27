export const INITIAL_COORDINATES = { lat: 31.2304, lon: 121.4737 };

export const WEATHER_LABELS = {
  0: "Clear Sky",
  1: "Mainly Clear",
  2: "Partly Cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing Rime Fog",
  51: "Light Drizzle",
  53: "Moderate Drizzle",
  55: "Dense Drizzle",
  56: "Light Freezing Drizzle",
  57: "Dense Freezing Drizzle",
  61: "Slight Rain",
  63: "Moderate Rain",
  65: "Heavy Rain",
  66: "Light Freezing Rain",
  67: "Heavy Freezing Rain",
  71: "Slight Snow Fall",
  73: "Moderate Snow Fall",
  75: "Heavy Snow Fall",
  77: "Snow Grains",
  80: "Slight Rain Showers",
  81: "Moderate Rain Showers",
  82: "Violent Rain Showers",
  85: "Slight Snow Showers",
  86: "Heavy Snow Showers",
  95: "Thunderstorm",
  96: "Thunderstorm With Hail",
  99: "Severe Thunderstorm With Hail",
};

const toFahrenheit = (celsius) => (celsius * 9) / 5 + 32;

export const formatCoordinate = (value) => Number(value).toFixed(4);

export const formatTemperaturePair = (value) => {
  const celsius = Number(value);
  return `${celsius.toFixed(1)}°C / ${toFahrenheit(celsius).toFixed(1)}°F`;
};

export const formatWeatherTime = (timestamp) => {
  if (!timestamp) {
    return "--";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp));
};

export const buildOutingPlan = (weatherCode, temperatureC) => {
  if ([95, 96, 99].includes(weatherCode)) {
    return {
      title: "Indoor-First Plan",
      detail: "Best window: 11:00 AM to 4:00 PM. Keep the plan mostly indoors.",
    };
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)) {
    return {
      title: "Compact City Route",
      detail: "Best window: 10:30 AM to 3:30 PM. Keep travel short and stay close to indoor stops.",
    };
  }

  if (temperatureC >= 30) {
    return {
      title: "Heat-Aware Schedule",
      detail: "Best windows: 7:00 AM to 10:00 AM and after 6:00 PM. Avoid midday heat.",
    };
  }

  if (temperatureC <= 8) {
    return {
      title: "Midday Comfort Window",
      detail: "Best window: 10:00 AM to 3:30 PM. Add warm indoor breaks.",
    };
  }

  return {
    title: "Prime Walking Hours",
    detail: "Best windows: 8:30 AM to 11:30 AM and 4:30 PM to 7:30 PM.",
  };
};

export const buildPlaceLabel = (feature) => feature?.place_name || feature?.text || "";
