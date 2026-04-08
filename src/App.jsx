import { useEffect, useState } from 'react';
import { Cloud, Thermometer, MapPin, RefreshCw, AlertTriangle, Info } from 'lucide-react';

function App() {
  const [weather, setWeather] = useState({ 
    pressure: null, 
    temperature: null, 
    location: 'Detecting location...',
    loading: true,
    error: null
  });

  const fetchWeather = async () => {
    setWeather(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      // First, get user's location from IP
      const geoResponse = await fetch('https://ipapi.co/json/');
      if (!geoResponse.ok) throw new Error('Failed to detect location');
      const geoData = await geoResponse.json();
      
      const lat = geoData.latitude;
      const lon = geoData.longitude;
      const locationName = geoData.city && geoData.region 
        ? `${geoData.city}, ${geoData.region}` 
        : geoData.ip || 'Your location';

      // Fetch weather data from Open-Meteo
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=surface_pressure&temperature_unit=fahrenheit`;
      const weatherResponse = await fetch(weatherUrl);
      if (!weatherResponse.ok) throw new Error('Failed to fetch weather');
      const weatherData = await weatherResponse.json();
      
      const temperature = weatherData.current_weather?.temperature;
      const pressureHpa = weatherData.current_weather?.surface_pressure ?? weatherData.hourly?.surface_pressure?.[0];
      
      if (temperature === undefined || !pressureHpa) {
        throw new Error('No pressure data available');
      }
      
      // Convert hPa to inHg (1 hPa = 0.02953 inHg)
      const pressureInHg = (pressureHpa * 0.02953).toFixed(2);
      
      setWeather({
        pressure: parseFloat(pressureInHg),
        temperature: Math.round(temperature),
        location: locationName,
        loading: false,
        error: null
      });
    } catch (err) {
      setWeather(prev => ({
        ...prev,
        loading: false,
        error: err.message || 'Failed to load weather data'
      }));
    }
  };

  useEffect(() => {
    fetchWeather();
    // Auto-refresh every 10 minutes
    const interval = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const getPressureStatus = (pressure) => {
    if (pressure === null) return 'neutral';
    if (pressure < 29.80) return 'danger'; // Very low - storm system
    if (pressure < 29.92) return 'warning'; // Below average
    if (pressure >= 30.00 && pressure <= 30.20) return 'good'; // Ideal range
    if (pressure > 30.40) return 'warning'; // Very high
    return 'neutral';
  };

  const getPressureLabel = (status) => {
    switch (status) {
      case 'danger': return 'Very Low — Storm System';
      case 'warning': return 'Below Average';
      case 'good': return 'Optimal Range';
      case 'neutral': return 'Average';
      default: return '';
    }
  };

  const status = getPressureStatus(weather.pressure);
  
  const statusClasses = {
    good: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    danger: 'border-red-500/30 bg-red-500/10 text-red-300',
    neutral: 'border-slate-500/30 bg-slate-500/10 text-slate-300'
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white">
      <div className="mx-auto max-w-2xl px-6 py-12">
        {/* Header */}
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/50 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-slate-400">
            <Cloud className="h-4 w-4" />
            Migraine & Pressure Tracker
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Barometric Pressure
          </h1>
          <p className="mt-4 text-lg text-slate-400">
            Monitor atmospheric pressure to predict migraine triggers
          </p>
        </header>

        {/* Main Pressure Card */}
        <div className="mb-6 rounded-3xl border border-slate-700/50 bg-slate-800/30 p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <MapPin className="h-4 w-4" />
              {weather.location}
            </div>
            <button 
              onClick={fetchWeather}
              disabled={weather.loading}
              className="flex items-center gap-2 rounded-full border border-slate-600 bg-slate-700/50 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-600/50 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${weather.loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {weather.error ? (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertTriangle className="h-12 w-12 text-amber-400 mb-4" />
              <p className="text-lg text-slate-300">{weather.error}</p>
              <button 
                onClick={fetchWeather}
                className="mt-4 rounded-full bg-amber-500/20 border border-amber-500/30 px-6 py-2 text-amber-300 hover:bg-amber-500/30"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="mb-6 text-center">
                <div className="text-7xl font-bold tracking-tight">
                  {weather.loading ? (
                    <span className="text-slate-600">—</span>
                  ) : weather.pressure !== null ? (
                    <span className={
                      status === 'danger' ? 'text-red-400' :
                      status === 'warning' ? 'text-amber-400' :
                      status === 'good' ? 'text-emerald-400' :
                      'text-white'
                    }>{weather.pressure}</span>
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </div>
                <div className="mt-2 text-2xl text-slate-400 font-medium">inHg</div>
              </div>

              {weather.pressure !== null && (
                <div className={`flex items-center gap-3 rounded-full border px-5 py-2 ${statusClasses[status]}`}>
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-sm font-medium">{getPressureLabel(status)}</span>
                </div>
              )}

              {weather.temperature !== null && (
                <div className="mt-8 flex items-center gap-2 text-slate-400">
                  <Thermometer className="h-5 w-5" />
                  <span className="text-lg">{weather.temperature}°F</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Info Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20">
                <span className="text-xl">🌊</span>
              </div>
              <h3 className="text-lg font-semibold">Low Pressure</h3>
            </div>
            <p className="text-sm text-slate-400">
              Below 29.80 inHg may indicate a storm system. Many migraine sufferers report triggers during rapid pressure drops.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700/50 bg-slate-800/30 p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20">
                <span className="text-xl">📊</span>
              </div>
              <h3 className="text-lg font-semibold">Track Your Triggers</h3>
            </div>
            <p className="text-sm text-slate-400">
              Standard sea-level pressure is 29.92 inHg. Your personal threshold may vary—track patterns over time.
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-10 text-center text-sm text-slate-500">
          <p className="flex items-center justify-center gap-2">
            <Info className="h-4 w-4" />
            Data from Open-Meteo API • Auto-updates every 10 minutes
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;