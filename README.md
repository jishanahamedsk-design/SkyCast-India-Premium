
# SkyCast India Premium

### A Smart Weather Information and Forecasting System

<p align="center">
  <strong>Weather made simple. Everywhere in India.</strong>
</p>

<p align="center">
  A browser-based weather application developed using HTML5, CSS3 and JavaScript.
</p>

---

## Project Information

| Details | Information |
|---|---|
| Project Name | SkyCast India Premium |
| Project Type | Mini Project-I |
| Project Code | BTY38101 / BTD38101 |
| Academic Year | 2026–2027 |
| Semester | Odd Semester (Semester III) |
| Year | 2nd Year |
| University | Brainware University |
| Department | Computer Science & Engineering – Cyber Security & Data Science |
| Programme | Bachelor of Technology (B.Tech) |

---

## About the Project

SkyCast India Premium is a browser-based weather information and forecasting system developed to make weather information easier to access.

The application allows users to search for Indian cities and locations and view available current weather conditions, hourly forecasts, daily forecasts, air-quality information and other weather-related details through a modern and user-friendly interface.

The project is developed using HTML5, CSS3 and JavaScript. It integrates external services, including Open-Meteo, for weather and environmental information.

The main objective is to provide useful weather information through a single website without requiring a separate application installation.

## Project Objectives

- To develop a browser-based weather information system.
- To provide a city and location search facility.
- To display current weather information.
- To provide available hourly and daily forecasts.
- To display additional environmental information where supported.
- To integrate interactive maps.
- To develop a responsive and user-friendly interface.
- To gain practical experience in frontend development and API integration.
- To manage project source code using Git and GitHub.

---

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Creates the structure of the website. |
| CSS3 | Controls layout, colours, typography, animations and responsive design. |
| JavaScript | Handles functionality, user interactions and API communication. |
| Open-Meteo API | Provides weather and environmental data. |
| Leaflet.js | Provides interactive map functionality. |
| OpenStreetMap | Provides map tiles. |
| CARTO | Provides a backup map tile service. |
| Nominatim | Supports reverse geocoding. |
| Google Fonts | Provides website typography. |
| Local Storage | Stores user preferences, favourites, widgets and local weather snapshots. |
| Browser APIs | Support geolocation, voice input and notifications. |

---

## Main Features

### 1. Current Weather Dashboard

- Current temperature.
- Feels-like temperature.
- Current weather conditions.
- Maximum and minimum temperatures.
- Humidity.
- Wind speed and direction.
- UV index.
- Atmospheric pressure.
- Cloud cover.
- Visibility.
- Rain probability.
- Wind gust information.

### 2. India Location Search

- Search for Indian cities and towns.
- Search for available districts and locations.
- Location-based weather updates.
- Browser geolocation support.
- Reverse geocoding for detected coordinates.

### 3. Weather Forecast

- 24-hour hourly forecast.
- Seven-day weather forecast.
- Daily maximum and minimum temperatures.
- Rain probability.
- Weather condition information.

### 4. Sunrise and Sunset

- Sunrise timing.
- Sunset timing.
- Animated sun-position indicator.
- Estimated morning golden hour.
- Estimated evening golden hour.

### 5. Interactive India Weather Map

- Interactive Leaflet map.
- OpenStreetMap integration.
- Selected location marker.
- Map zoom and navigation.
- Automatic map resizing.
- Backup map tile provider.

**Note:** The map displays geographical locations and markers. It does not provide live weather radar.

### 6. Air Quality Information

- US Air Quality Index (US AQI).
- PM2.5.
- PM10.
- Carbon monoxide (CO).
- Nitrogen dioxide (NO₂).
- Ozone (O₃).
- Pollen information where available from the provider.

### 7. Weather Alerts

Application-generated weather suggestions based on forecast conditions:

- Rain probability alerts.
- High-temperature alerts.
- Strong-wind alerts.
- High-UV alerts.
- Thunderstorm condition alerts.

These suggestions are not official government weather warnings.

### 8. SkyBot Weather Assistant

- Text-based weather questions.
- Rain-related information.
- Temperature information.
- Clothing suggestions.
- Travel-related weather information.
- Outdoor activity suggestions.
- Voice input support.

SkyBot uses rule-based responses based on the weather information loaded in the application. It is not a generative AI chatbot.

### 9. Smart Weather Tools

- What Should I Wear?
- Outdoor Activity Planner.
- City Comparison.
- Photography Planner.
- Golden Hour Information.
- Favourite Cities.
- Weather Widgets.

### 10. Weather History

- Recently viewed locations.
- Locally saved weather snapshots.
- Available historical weather information.
- Historical daily weather data through Open-Meteo.

### 11. Weather Notifications

- Browser notification support.
- Rain-related reminders.
- High-UV reminders.
- Strong-wind reminders.

Notifications require browser permission and depend on browser support.

### 12. User Interface and Experience

- Modern premium weather dashboard.
- Clean blue-and-white interface.
- Responsive design.
- Light and dark themes.
- Celsius and Fahrenheit temperature units.
- SVG-based weather icons.
- Dynamic weather backgrounds.
- Animated sunrise and sunset indicator.
- Smooth transitions and interactions.
- Floating SkyBot assistant.

---

## Homepage Preview

<p align="center">
  <img
    src="weather_information_system/screenshots/skycast%20homepage.jpeg"
    alt="SkyCast India Premium Homepage"
    width="100%"
  />
</p>

---

## Project Report

The complete academic project report for SkyCast India Premium is available below.

**[View / Download Mini Project Report (PDF)](weather_information_system/Report/Mini%20Project%20Report.pdf)**

The report includes:

1. Introduction.
2. Problem Identification.
3. Objectives of the Project.
4. System Design.
5. Development and Implementation.
6. Hardware and Software Requirements.
7. Major Modules.
8. Results and Demonstration.
9. Testing.
10. Advantages and Limitations.
11. Future Scope.
12. Conclusion.
13. References.

---

## Project Folder Structure

```text
Weatherline_Weather_Information_System/
│
├── README.md
│
└── weather_information_system/
    │
    ├── index.html
    ├── style.css
    ├── script.js
    ├── premium.js
    ├── README.txt
    │
    ├── Report/
    │   └── Mini Project Report.pdf
    │
    └── screenshots/
        └── skycast homepage.jpeg
```

---

## How to Run the Project

### Requirements

- Windows, Linux or macOS.
- Visual Studio Code.
- Modern web browser.
- Internet connection.
- Live Server extension for Visual Studio Code.

### Installation and Execution

**Step 1:** Clone the GitHub repository.

```bash
git clone https://github.com/jishanahamedsk-design/SkyCast-India-Premium.git
```

**Step 2:** Open the downloaded project folder.

```bash
cd SkyCast-India-Premium
```

**Step 3:** Open the application folder.

```bash
cd weather_information_system
```

**Step 4:** Open the project in Visual Studio Code.

**Step 5:** Open `index.html`.

**Step 6:** Right-click and select **Open with Live Server**.

**Step 7:** The SkyCast India Premium application will open in your web browser.

No separate frontend build process or package installation is required for the current application.

An active internet connection is required to retrieve external weather, geocoding and map information.

---

## APIs and External Services

### 1. Open-Meteo Weather API

Provides current weather and forecast information.

https://open-meteo.com/en/docs

### 2. Open-Meteo Geocoding API

Supports location search.

https://open-meteo.com/en/docs/geocoding-api

### 3. Open-Meteo Air Quality API

Provides available air-quality information.

https://open-meteo.com/en/docs/air-quality-api

### 4. Open-Meteo Historical Weather API

Provides available historical weather information.

https://open-meteo.com/en/docs/historical-weather-api

### 5. Leaflet.js

JavaScript library used for interactive maps.

https://leafletjs.com/

### 6. OpenStreetMap

Primary map tile provider.

https://www.openstreetmap.org/

### 7. CARTO

Backup map tile provider.

https://carto.com/

### 8. Nominatim

Used for reverse geocoding.

https://nominatim.org/

### 9. Google Fonts

Used for website typography.

https://fonts.google.com/

---

## Hardware and Software Requirements

### Hardware Requirements

- Computer or laptop.
- Minimum 4 GB RAM recommended.
- Keyboard and mouse or touchpad.
- Internet connection.

### Software Requirements

- Operating System: Windows, Linux or macOS.
- Code Editor: Visual Studio Code.
- Browser: Google Chrome, Microsoft Edge or Mozilla Firefox.
- Technologies: HTML5, CSS3 and JavaScript.
- Version Control: Git and GitHub.

---

## Important Notes and Limitations

- An internet connection is required to retrieve updated weather information.
- Weather information depends on the availability of external API services.
- Weather forecasts are estimates and may change.
- Some weather information may not be available for every location.
- SkyBot provides rule-based responses and is not a generative AI chatbot.
- Weather alerts are application-generated suggestions, not official government warnings.
- Air-quality information uses the provider's US AQI scale, not India's CPCB AQI scale.
- Pollen measurements may not be available for every location.
- Historical weather information depends on provider availability.
- Browser geolocation requires user permission and a supported browser environment.
- Browser notifications require user permission and supported browser functionality.
- Map availability depends on external map tile services.

---

## Team Information

**University:** Brainware University

**Department:** Computer Science & Engineering – Cyber Security & Data Science

**Programme:** Bachelor of Technology in Computer Science & Engineering – CS & DS

**Project:** Mini Project-I

**Academic Year:** 2026–2027

### Submitted By

1. **SK JISHAN AHAMED**
2. **RAJ SEKH**
3. **NAIM HASAN**

**Project Guide:** Prem Kumar

---

## Future Scope

The project can be improved further through:

- Integration of official weather warning sources.
- Additional language support.
- Mobile application support.
- Offline access to previously retrieved information.
- Advanced weather comparison.
- More detailed weather visualizations.
- Improved accessibility.
- Additional location-based weather tools.

---

## References

1. Open-Meteo – Weather API Documentation  
   https://open-meteo.com/en/docs

2. Open-Meteo – Geocoding API Documentation  
   https://open-meteo.com/en/docs/geocoding-api

3. Mozilla Developer Network – HTML Documentation  
   https://developer.mozilla.org/en-US/docs/Web/HTML

4. Mozilla Developer Network – CSS Documentation  
   https://developer.mozilla.org/en-US/docs/Web/CSS

5. Mozilla Developer Network – JavaScript Documentation  
   https://developer.mozilla.org/en-US/docs/Web/JavaScript

6. Leaflet – Leaflet Documentation  
   https://leafletjs.com/reference.html

7. GitHub – SkyCast India Premium Project Repository  
   https://github.com/jishanahamedsk-design/SkyCast-India-Premium

---

<p align="center">
  <strong>SKYCAST INDIA PREMIUM</strong>
  <br>
  Weather made simple. Everywhere in India.
</p>
