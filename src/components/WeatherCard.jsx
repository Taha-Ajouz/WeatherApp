import './WeatherCard.css';
import { useCallback, useEffect, useState } from 'react';

const API_KEY = '4eabe9e91b134742a0e131426251311';
const DEFAULT_CITY = 'Beirut';

// which background animation suits the condition text from the API
function skyEffect(text = '') {
  if (/thunder/i.test(text)) return 'storm';
  if (/snow|sleet|blizzard|ice/i.test(text)) return 'snow';
  if (/rain|drizzle|shower/i.test(text)) return 'rain';
  if (/cloud|overcast|mist|fog/i.test(text)) return 'clouds';
  return 'clear';
}

const DROPS = { rain: 60, storm: 80, snow: 45, clouds: 5, clear: 0 };

function Sky({ effect }) {
  // spread the pieces with fixed steps so they look random but stay stable
  return (
    <div className={`sky ${effect}`} aria-hidden="true">
      {Array.from({ length: DROPS[effect] }, (_, i) => (
        <i
          key={`${effect}-${i}`}
          style={{ '--x': `${(i * 37) % 100}%`, '--d': `${(i * 13) % 20}`, '--n': i }}
        />
      ))}
    </div>
  );
}

function WeatherCard() {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWeather = useCallback(async (city) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(city)}`
      );
      const json = await res.json();
      if (!res.ok || json.error) {
        // keep showing the last result instead of clearing the card
        setError(json.error?.message || 'Could not load the weather.');
      } else {
        setData(json);
        setQuery('');
      }
    } catch (err) {
      setError('No connection. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(DEFAULT_CITY);
  }, [loadWeather]);

  function handleSubmit(e) {
    e.preventDefault();
    const city = query.trim();
    if (city) loadWeather(city);
  }

  const current = data?.current;
  const place = data?.location;
  const theme = current && !current.is_day ? 'night' : 'day';

  const effect = current ? skyEffect(current.condition.text) : 'clear';

  return (
    <main className={`weather ${theme}`}>
      <Sky effect={effect} />
      <section className="card">
        <form className="search" onSubmit={handleSubmit}>
          <input
            type="search"
            aria-label="City"
            placeholder="Search a city"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            enterKeyHint="search"
          />
          <button type="submit" aria-label="Search" disabled={loading}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </button>
        </form>

        {error && <p className="message error" role="alert">{error}</p>}
        {loading && !data && <p className="message">Loading weather...</p>}

        {data && (
          <div key={`${place.name}-${place.country}`} className={loading ? 'result busy' : 'result'}>
            <h1>{place.name}</h1>
            <p className="country">{place.country}</p>
            <img
              className="icon"
              src={`https:${current.condition.icon.replace('64x64', '128x128')}`}
              alt={current.condition.text}
            />
            <p className="temp">{Math.round(current.temp_c)}&deg;</p>
            <p className="condition">{current.condition.text}</p>
            <dl className="details">
              <div>
                <dt>Feels like</dt>
                <dd>{Math.round(current.feelslike_c)}&deg;C</dd>
              </div>
              <div>
                <dt>Humidity</dt>
                <dd>{current.humidity}%</dd>
              </div>
              <div>
                <dt>Wind</dt>
                <dd>{Math.round(current.wind_kph)} km/h</dd>
              </div>
            </dl>
          </div>
        )}
      </section>
    </main>
  );
}

export default WeatherCard;
