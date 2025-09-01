const apiKey = 'd71d1c88587b963b9eccbd957997bca9';

function toggleLoading(show) {
  document.getElementById('loading').classList.toggle('hidden', !show);
}

function displayWeather(data) {
  const location = `${data.name}, ${data.sys.country}`;
  const description = data.weather[0].description;
  const temperature = `${Math.round(data.main.temp)}°C`;
  const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  const humidity = `Humidity: ${data.main.humidity}%`;
  const wind = `Wind: ${data.wind.speed} m/s`;
  const sunrise = `Sunrise: ${new Date(data.sys.sunrise * 1000).toLocaleTimeString()}`;
  const sunset = `Sunset: ${new Date(data.sys.sunset * 1000).toLocaleTimeString()}`;

  document.getElementById('location').textContent = location;
  document.getElementById('description').textContent = description;
  document.getElementById('temperature').textContent = temperature;
  document.getElementById('icon').src = iconUrl;
  document.getElementById('humidity').textContent = humidity;
  document.getElementById('wind').textContent = wind;
  document.getElementById('sunrise').textContent = sunrise;
  document.getElementById('sunset').textContent = sunset;
}

function displayForecast(data) {
  const forecastContainer = document.getElementById('forecast');
  forecastContainer.innerHTML = '';

  const dailyForecast = data.list.filter(f => f.dt_txt.includes('12:00:00')).slice(0, 5);

  dailyForecast.forEach(day => {
    const date = new Date(day.dt * 1000);
    const temp = `${Math.round(day.main.temp)}°C`;
    const desc = day.weather[0].description;
    const icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

    const dayElem = document.createElement('div');
    dayElem.className = 'forecast-day';
    dayElem.innerHTML = `
      <p>${date.toLocaleDateString(undefined, { weekday: 'short' })}</p>
      <img src="${icon}" width="50"/>
      <p>${temp}</p>
      <p>${desc}</p>
    `;

    forecastContainer.appendChild(dayElem);
  });
}

async function fetchWeatherAndForecast(urlWeather, urlForecast) {
  toggleLoading(true);
  try {
    const [weatherRes, forecastRes] = await Promise.all([
      fetch(urlWeather),
      fetch(urlForecast)
    ]);
    const weatherData = await weatherRes.json();
    const forecastData = await forecastRes.json();

    if (weatherData.cod !== 200) {
      alert("City not found.");
    } else {
      displayWeather(weatherData);
      displayForecast(forecastData);
    }
  } catch (error) {
    alert("Error fetching weather data.");
  }
  toggleLoading(false);
}

function getWeatherByCity() {
  const city = document.getElementById('cityInput').value;
  if (city === '') {
    alert("Please enter a city name.");
    return;
  }

  const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
  fetchWeatherAndForecast(weatherURL, forecastURL);
}

function getWeatherByLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude } = position.coords;
      const weatherURL = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;
      const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;
      fetchWeatherAndForecast(weatherURL, forecastURL);
    }, () => {
      alert("Unable to retrieve your location.");
    });
  } else {
    alert("Geolocation is not supported by this browser.");
  }
}
