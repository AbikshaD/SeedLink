const express = require('express');
const axios = require('axios');
const router = express.Router();

// Rules for Crop Recommendation based on Soil and Temperature
const recommendationRules = {
  'Clay': [
    { minTemp: 15, maxTemp: 30, crops: ['Rice', 'Wheat', 'Sugarcane', 'Cotton'] },
    { minTemp: 10, maxTemp: 25, crops: ['Cabbage', 'Broccoli', 'Peas'] },
    { minTemp: 20, maxTemp: 35, crops: ['Paddy', 'Soybean'] }
  ],
  'Sandy': [
    { minTemp: 20, maxTemp: 35, crops: ['Melons', 'Coconut', 'Peanuts', 'Potatoes'] },
    { minTemp: 15, maxTemp: 30, crops: ['Carrots', 'Radish', 'Corn'] },
    { minTemp: 25, maxTemp: 40, crops: ['Dates', 'Millet'] }
  ],
  'Loamy': [
    { minTemp: 15, maxTemp: 25, crops: ['Wheat', 'Sugarcane', 'Cotton', 'Jute'] },
    { minTemp: 10, maxTemp: 20, crops: ['Apples', 'Plums', 'Cherries'] },
    { minTemp: 20, maxTemp: 35, crops: ['Tomatoes', 'Peppers', 'Eggplant'] }
  ],
  'Silt': [
    { minTemp: 15, maxTemp: 30, crops: ['Wheat', 'Macaroni Wheat', 'Barley'] },
    { minTemp: 20, maxTemp: 35, crops: ['Rice', 'Lentils', 'Onions'] }
  ],
  'Peaty': [
    { minTemp: 10, maxTemp: 20, crops: ['Root crops', 'Cabbage', 'Spinach'] },
    { minTemp: 15, maxTemp: 25, crops: ['Potatoes', 'Celery'] }
  ],
  'Saline': [
    { minTemp: 20, maxTemp: 35, crops: ['Barley', 'Sugarbeet', 'Cabbage', 'Spinach'] },
    { minTemp: 25, maxTemp: 40, crops: ['Date Palm', 'Saltbush'] }
  ]
};

// @route   POST /api/recommendations/crop
// @desc    Get crop recommendations based on location and soil type
// @access  Public
router.post('/crop', async (req, res) => {
  try {
    const { latitude, longitude, soilType } = req.body;

    if (!latitude || !longitude || !soilType) {
      return res.status(400).json({ message: 'Latitude, longitude, and soilType are required' });
    }

    if (!recommendationRules[soilType]) {
      return res.status(400).json({ message: 'Invalid soil type provided' });
    }

    // Fetch weather data from Open-Meteo API
    const weatherResponse = await axios.get(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
    );

    const weatherData = weatherResponse.data;
    if (!weatherData || !weatherData.current_weather) {
      return res.status(500).json({ message: 'Failed to fetch weather data' });
    }

    const currentTemp = weatherData.current_weather.temperature;
    const windSpeed = weatherData.current_weather.windspeed;
    const weatherCode = weatherData.current_weather.weathercode;

    // Find suitable crops
    let recommendedCrops = new Set();
    const rules = recommendationRules[soilType];

    for (const rule of rules) {
      if (currentTemp >= rule.minTemp && currentTemp <= rule.maxTemp) {
        rule.crops.forEach(crop => recommendedCrops.add(crop));
      }
    }

    // Default recommendations if no exact match (fallback logic)
    if (recommendedCrops.size === 0) {
      // Find the closest temperature range
      let closestRule = rules[0];
      let minDiff = Math.min(
        Math.abs(currentTemp - rules[0].minTemp),
        Math.abs(currentTemp - rules[0].maxTemp)
      );

      for (let i = 1; i < rules.length; i++) {
        let diff = Math.min(
          Math.abs(currentTemp - rules[i].minTemp),
          Math.abs(currentTemp - rules[i].maxTemp)
        );
        if (diff < minDiff) {
          minDiff = diff;
          closestRule = rules[i];
        }
      }
      closestRule.crops.forEach(crop => recommendedCrops.add(crop));
    }

    res.json({
      weather: {
        temperature: currentTemp,
        windSpeed: windSpeed,
        weatherCode: weatherCode
      },
      soilType: soilType,
      recommendations: Array.from(recommendedCrops)
    });

  } catch (err) {
    console.error('Crop Recommendation Error:', err.message);
    res.status(500).json({ message: 'Server error while fetching recommendations' });
  }
});

module.exports = router;
