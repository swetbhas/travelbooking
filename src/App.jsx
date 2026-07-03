import { useEffect, useMemo, useState } from 'react';

const productTabs = ['Stays', 'Flights', 'Cars', 'Packages', 'Things to do', 'Cruises'];

function App() {
  const [product, setProduct] = useState('Flights');
  const [trip, setTrip] = useState('Roundtrip');
  const [from, setFrom] = useState('Austin, TX (AUS)');
  const [to, setTo] = useState('');
  const [dates, setDates] = useState('Jul 16 - Jul 23');
  const [travelers, setTravelers] = useState('1 traveler');
  const [cabin, setCabin] = useState('Economy');
  const [bundle, setBundle] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([
    { role: 'assistant', text: 'Welcome. Try the tabs, swap origin and destination, then ask me anything in chat.' },
  ]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadResults();
  }, [product, trip]);

  const searchSummary = useMemo(() => `${from || 'Your city'} → ${to || 'Any destination'} · ${dates} · ${travelers} · ${cabin}`, [from, to, dates, travelers, cabin]);

  async function loadResults() {
    setLoading(true);
    try {
      if (product === 'Flights') {
        const originCode = (from.match(/\(([^)]+)\)/)?.[1] || 'AUS').slice(0, 3);
        const destinationCode = (to.match(/\(([^)]+)\)/)?.[1] || 'MIA').slice(0, 3);
        try {
          const params = new URLSearchParams({
            origin: originCode,
            destination: destinationCode,
            departureDate: '2026-07-16',
            returnDate: trip === 'Roundtrip' ? '2026-07-23' : '',
            adults: '1',
          });
          const response = await fetch(`/api/flights?${params}`);
          const data = await response.json();
          setResults(data.results || []);
        } catch {
          setResults([
            { id: 'F1', airline: 'Northstar Air', price: 248, duration: '4h 12m', stops: 0 },
            { id: 'F2', airline: 'Blue Horizon', price: 291, duration: '4h 45m', stops: 1 },
            { id: 'F3', airline: 'Sunline', price: 319, duration: '3h 58m', stops: 0 },
          ]);
        }
      } else if (product === 'Cars') {
        try {
          const response = await fetch(`/api/cars?city=${encodeURIComponent(to || from || 'Austin')}`);
          const data = await response.json();
          setResults(data.results || []);
        } catch {
          setResults([
            { id: 'C1', name: 'Compact', vendor: 'DriveNow', price: 44, city: to || from || 'Austin' },
            { id: 'C2', name: 'SUV', vendor: 'Roadwise', price: 68, city: to || from || 'Austin' },
            { id: 'C3', name: 'Luxury', vendor: 'Premier Wheels', price: 122, city: to || from || 'Austin' },
            { id: 'C4', name: 'Electric', vendor: 'Volt Rent', price: 76, city: to || from || 'Austin' },
          ]);
        }
      } else {
        setResults([
          { id: '1', name: `${product} starter`, price: 169, detail: searchSummary },
          { id: '2', name: `${product} value`, price: 241, detail: bundle ? 'Bundle savings applied' : searchSummary },
          { id: '3', name: `${product} premium`, price: 318, detail: searchSummary },
        ]);
      }
    } finally {
      setLoading(false);
    }
  }

  function swap() {
    setFrom(to);
    setTo(from);
  }

  function addChat(text, role = 'assistant') {
    setChat((prev) => [...prev, { role, text }]);
  }

  function respond(input) {
    const lower = input.toLowerCase();
    if (lower.includes('car')) return 'I can help with cars. Switch to the Cars tab and I will pull live car inventory from the backend.';
    if (lower.includes('flight')) return 'Tell me the origin and destination cities and I will look for flight options.';
    if (lower.includes('package')) return 'Packages are available. I can combine travel types and keep the search focused on value.';
    return 'Try asking for a flight from one city to another, or switch to cars for rental options.';
  }

  function submitChat(e) {
    e.preventDefault();
    if (!message.trim()) return;
    addChat(message, 'user');
    const next = message;
    setMessage('');
    window.setTimeout(() => addChat(respond(next)), 200);
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <div>
            <div className="brand-title">Travel Edit</div>
            <div className="brand-subtitle">Find flights, cars, stays, and deals</div>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="ghost-button" onClick={() => setChatOpen(true)}>Ask assistant</button>
          <button className="primary-button" onClick={() => setProduct('Flights')}>Start booking</button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">The Travel Edit: Deals & inspiration</p>
          <h1>Plan the trip, compare the options, and book with confidence.</h1>
          <p className="hero-text">Search flights, cars, stays, and packages from one polished dashboard.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => setProduct('Flights')}>Browse flights</button>
            <button className="secondary-button" onClick={() => setProduct('Cars')}>Explore cars</button>
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-card-label">Today’s deal</div>
          <div className="hero-card-title">Save up to 40% on select trips</div>
          <p>Flexible dates, refundable stays, and bundle savings across flights and cars.</p>
        </div>
      </section>

      <section className="search-panel">
        <nav className="product-tabs">
          {productTabs.map((tab) => (
            <button key={tab} className={`tab ${product === tab ? 'active' : ''}`} onClick={() => setProduct(tab)}>
              {tab}
            </button>
          ))}
        </nav>

        <div className="booking-card">
          <div className="search-mode-row">
            {['Roundtrip', 'One-way', 'Multi-city'].map((item) => (
              <button key={item} className={`mode ${trip === item ? 'active' : ''}`} onClick={() => setTrip(item)}>
                {item}
              </button>
            ))}
            <select value={cabin} onChange={(e) => setCabin(e.target.value)}>
              <option>Economy</option>
              <option>Premium economy</option>
              <option>Business</option>
              <option>First class</option>
            </select>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Leaving from</span>
              <input value={from} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <button className="swap-button" onClick={swap}>⇄</button>
            <label className="field">
              <span>Going to</span>
              <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Where to?" />
            </label>
            <label className="field">
              <span>Dates</span>
              <input value={dates} onChange={(e) => setDates(e.target.value)} />
            </label>
            <label className="field">
              <span>Travelers</span>
              <input value={travelers} onChange={(e) => setTravelers(e.target.value)} />
            </label>
            <button className="search-button" onClick={loadResults}>Search</button>
          </div>

          <label className="bundle-row">
            <input type="checkbox" checked={bundle} onChange={(e) => setBundle(e.target.checked)} />
            <span>Add a stay to bundle & save</span>
          </label>

          <div className="results">
            <div className="results-header">
              <div>
                <h2>Suggested options</h2>
                <p>{loading ? 'Loading live results...' : 'Interactive results update based on your search.'}</p>
              </div>
            </div>
            <div className="result-cards">
              {results.map((item) => (
                <article key={item.id} className="result-card">
                  <span className="tag">{product.toUpperCase()}</span>
                  <h3>{item.airline || item.vendor || item.name}</h3>
                  <div className="price">${item.price}</div>
                  <p>{item.duration || item.detail || item.city}</p>
                  <p>{item.stops !== undefined ? `${item.stops} stop(s)` : 'Flexible options available'}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <button className="chat-launcher" onClick={() => setChatOpen(true)}>Chat</button>

      {chatOpen ? (
        <aside className="chat-panel">
          <div className="chat-header">
            <div>
              <div className="chat-title">Travel assistant</div>
              <div className="chat-subtitle">Ask for flights, cars, dates, budgets, or destinations</div>
            </div>
            <button className="chat-close" onClick={() => setChatOpen(false)}>×</button>
          </div>
          <div className="chat-log">
            {chat.map((entry, i) => (
              <div key={i} className={`message ${entry.role}`}>
                <div className="bubble">{entry.text}</div>
              </div>
            ))}
          </div>
          <form className="chat-form" onSubmit={submitChat}>
            <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Try: Find me a flight from Dallas to Miami" />
            <button type="submit">Send</button>
          </form>
        </aside>
      ) : null}
    </div>
  );
}

export default App;
