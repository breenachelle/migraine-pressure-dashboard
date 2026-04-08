# Migraine & Pressure Dashboard

Track barometric pressure to predict migraine triggers. Anyone can use this to check pressure trends for their location.

## Features

- **Real-time barometric pressure** in inHg (inches of mercury)
- **Temperature display** in Fahrenheit
- **Location-based** — uses your IP address to find your area
- **Auto-updates** every 10 minutes

## How to Use

### Option 1: Use the Live Dashboard

Visit: https://baronessbree.github.io/migraine-pressure-dashboard

The dashboard automatically detects your location via your IP address and displays current pressure and temperature.

### Option 2: Run Locally

```bash
# Clone the repo
git clone https://github.com/baronessbree/migraine-pressure-dashboard.git
cd migraine-pressure-dashboard

# Start a local server (requires Node.js)
npx serve .
```

Then open http://localhost:3000

### Option 3: Deploy to Vercel, Netlify, or Cloudflare Pages

This is a static React app. Deploy to any static hosting:

```bash
# Vercel
npx vercel deploy

# Netlify
netlify deploy --prod --dir .
```

## API (For Developers)

The weather API returns pressure data. Use it directly:

```bash
# Get pressure for your IP location
curl https://baronessbree.github.io/migraine-pressure-dashboard/api/weather

# Get pressure for a specific location (lat/lon)
curl "https://baronessbree.github.io/migraine-pressure-dashboard/api/weather?lat=40.7128&lon=-74.0060"
```

Response:
```json
{
  "pressure": "30.12",
  "unit": "inHg",
  "temperature": 72.5,
  "tempUnit": "°F",
  "location": "New York, NY",
  "source": "Open-Meteo"
}
```

## About Migraine & Barometric Pressure

Barometric pressure (atmospheric pressure) changes can trigger migraines in some people. Common observations:

- **Rapid pressure drops** often correlate with migraine onset
- **Low pressure systems** may trigger symptoms
- **Pressure below 29.92 inHg** is considered below average (standard sea-level pressure)

Keep track of your triggers and compare them with pressure changes to find your pattern.

## Tech Stack

- React (Vite)
- Tailwind CSS
- Open-Meteo API (free, no API key required)
- IP-based geolocation via ipapi.co