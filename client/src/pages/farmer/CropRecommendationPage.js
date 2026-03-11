import React, { useState } from 'react';
import axios from 'axios';
import './CropRecommendationPage.css';

export default function CropRecommendationPage() {
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [soilType, setSoilType] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [error, setError] = useState(null);

  const soilTypes = ['Clay', 'Sandy', 'Loamy', 'Silt', 'Peaty', 'Saline'];

  const getLocation = () => {
    setLoadingLocation(true);
    setError(null);
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setLoadingLocation(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLoadingLocation(false);
      },
      (err) => {
        setError('Unable to retrieve your location. Please ensure location access is allowed.');
        setLoadingLocation(false);
      }
    );
  };

  const fetchRecommendations = async (e) => {
    e.preventDefault();
    if (!location.lat || !location.lng || !soilType) {
      setError('Please provide location and select soil type.');
      return;
    }
    setLoadingData(true);
    setError(null);
    try {
      const response = await axios.post('/api/recommendations/crop', {
        latitude: location.lat,
        longitude: location.lng,
        soilType
      });
      setRecommendations(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching recommendations.');
    } finally {
      setLoadingData(false);
    }
  };

  const getWeatherIcon = (code) => {
    // Basic interpretation of WMO Weather interpretation codes
    if (code === 0) return '☀️'; // Clear
    if (code >= 1 && code <= 3) return '⛅'; // Partly cloudy
    if (code >= 45 && code <= 48) return '🌫️'; // Fog
    if (code >= 51 && code <= 67) return '🌧️'; // Rain/Drizzle
    if (code >= 71 && code <= 77) return '❄️'; // Snow
    if (code >= 80 && code <= 82) return '🌧️'; // Rain showers
    if (code >= 95 && code <= 99) return '⛈️'; // Thunderstorm
    return '🌡️'; // Default
  };

  return (
    <div className="crop-rec-page fade-in">
      <div className="crop-rec-header">
        <h1>Intelligent Crop Advisor 🌱</h1>
        <p>Get AI-powered crop recommendations customized to your current local weather and soil conditions.</p>
      </div>

      <div className="crop-rec-container">
        <div className="crop-rec-form-card">
          <h2>Input Conditions</h2>
          {error && <div className="crop-rec-error">{error}</div>}
          
          <form onSubmit={fetchRecommendations}>
            <div className="form-group location-group">
              <label>Current Location</label>
              <div className="location-inputs">
                <input 
                  type="text" 
                  readOnly 
                  value={location.lat ? `Lat: ${location.lat.toFixed(4)}, Lng: ${location.lng.toFixed(4)}` : 'Location not set'} 
                  placeholder="Click to detect"
                />
                <button type="button" onClick={getLocation} disabled={loadingLocation} className="btn-secondary">
                  {loadingLocation ? 'Detecting...' : '📍 Detect My Location'}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Soil Type</label>
              <select value={soilType} onChange={(e) => setSoilType(e.target.value)} required>
                <option value="" disabled>Select dominant soil type</option>
                {soilTypes.map(type => (
                  <option key={type} value={type}>{type} Soil</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn-primary calculate-btn" disabled={loadingData || !location.lat || !soilType}>
              {loadingData ? 'Analyzing...' : 'Get Recommendations ✨'}
            </button>
          </form>
        </div>

        {recommendations && (
          <div className="crop-rec-results slide-up">
            <h2>Analysis Results</h2>
            <div className="weather-widget">
              <div className="weather-icon">{getWeatherIcon(recommendations.weather.weatherCode)}</div>
              <div className="weather-details">
                <span className="weather-temp">{recommendations.weather.temperature}°C</span>
                <span className="weather-desc">Wind: {recommendations.weather.windSpeed} km/h</span>
                <span className="weather-soil">Soil: {recommendations.soilType}</span>
              </div>
            </div>

            <div className="recommendation-list">
              <h3>Recommended Crops for You</h3>
              <div className="crop-grid">
                {recommendations.recommendations.length > 0 ? (
                  recommendations.recommendations.map((crop, idx) => (
                    <div key={idx} className="crop-card">
                      <div className="crop-icon">🌾</div>
                      <div className="crop-name">{crop}</div>
                    </div>
                  ))
                ) : (
                  <p>No ideal crops found for these extreme conditions, please review local expert advice.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
