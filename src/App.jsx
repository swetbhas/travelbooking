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
  const [resultsView, setResultsView] = useState(false);
  const [flowStep, setFlowStep] = useState('browse');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([
    { role: 'assistant', text: 'Welcome. Try the tabs, swap origin and destination, then ask me anything in chat.' },
  ]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const filterCounts = [
    ['British Airways', 21],
    ['Delta', 21],
    ['KLM', 14],
    ['United', 14],
    ['American Airlines', 12],
    ['Air France', 9],
    ['Iberia', 8],
    ['Air Canada', 5],
    ['Aeromexico', 1],
    ['Alaska Airlines', 2],
    ['Finnair', 1],
    ['JetBlue Airways', 3],
    ['Condor', 4],
  ];

  useEffect(() => {
    loadResults();
  }, [product, trip]);

  const searchSummary = useMemo(() => `${from || 'Your city'} → ${to || 'Any destination'} · ${dates} · ${travelers} · ${cabin}`, [from, to, dates, travelers, cabin]);

  async function loadResults(nextFrom = from, nextTo = to) {
    setLoading(true);
    try {
      if (product === 'Flights') {
        const originCode = (nextFrom.match(/\(([^)]+)\)/)?.[1] || 'AUS').slice(0, 3);
        const destinationCode = (nextTo.match(/\(([^)]+)\)/)?.[1] || 'MIA').slice(0, 3);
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
          const response = await fetch(`/api/cars?city=${encodeURIComponent(nextTo || nextFrom || 'Austin')}`);
          const data = await response.json();
          setResults(data.results || []);
        } catch {
          setResults([
            { id: 'C1', name: 'Compact', vendor: 'DriveNow', price: 44, city: nextTo || nextFrom || 'Austin' },
            { id: 'C2', name: 'SUV', vendor: 'Roadwise', price: 68, city: nextTo || nextFrom || 'Austin' },
            { id: 'C3', name: 'Luxury', vendor: 'Premier Wheels', price: 122, city: nextTo || nextFrom || 'Austin' },
            { id: 'C4', name: 'Electric', vendor: 'Volt Rent', price: 76, city: nextTo || nextFrom || 'Austin' },
          ]);
        }
      } else {
        setResults([
          { id: '1', name: `${product} starter`, price: 169, detail: `${nextFrom || 'Your city'} → ${nextTo || 'Any destination'} · ${dates} · ${travelers} · ${cabin}` },
          { id: '2', name: `${product} value`, price: 241, detail: bundle ? 'Bundle savings applied' : `${nextFrom || 'Your city'} → ${nextTo || 'Any destination'} · ${dates} · ${travelers} · ${cabin}` },
          { id: '3', name: `${product} premium`, price: 318, detail: `${nextFrom || 'Your city'} → ${nextTo || 'Any destination'} · ${dates} · ${travelers} · ${cabin}` },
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

  function normalizeCity(text) {
    return text.trim().replace(/\s+/g, ' ');
  }

  function parseTripRequest(text) {
    const normalized = text.trim();
    const fromMatch = normalized.match(/\b(?:from|leaving from|departing from|origin(?:ating)? in)\s+([A-Za-z ]+?)(?:\s+to\b|\s+going\b|\s+for\b|,|\.|$)/i);
    const toMatch = normalized.match(/\b(?:to|going to|arriving in)\s+([A-Za-z ]+?)(?:,|\s\d|\sstarting|\swith|\sfor|$)/i);
    const routeMatch = normalized.match(/\b([A-Za-z ]+?)\s+to\s+([A-Za-z ]+?)(?:,|\s\d|\sstarting|\swith|\sfor|$)/i);

    const nextFrom = normalizeCity(fromMatch?.[1] || routeMatch?.[1] || '');
    const nextTo = normalizeCity(toMatch?.[1] || routeMatch?.[2] || '');
    const budgetMatch = normalized.match(/\$[\d,]+(?:\.\d+)?/);
    const budgetWordsMatch = normalized.match(/\bbudget(?:\s+of|\s+is|\s+under|\s+around|\s+about)?\s+\$?([\d,]+(?:\.\d+)?)\b/i);

    if (nextFrom) setFrom(nextFrom);
    if (nextTo) setTo(nextTo);
    if (budgetMatch) {
      const budget = budgetMatch[0];
      setResultsView(true);
      // keep the search summary aligned with the chat request
    } else if (budgetWordsMatch?.[1]) {
      setResultsView(true);
    }

    return {
      from: nextFrom,
      to: nextTo,
      hasTripDetails: Boolean(nextFrom || nextTo || budgetMatch || budgetWordsMatch?.[1]),
    };
  }

  function respond(input) {
    const lower = input.toLowerCase();
    if (lower.includes('car')) return 'I can help with cars. Switch to the Cars tab and I will pull live car inventory from the backend.';
    if (lower.includes('flight')) return 'Tell me the origin and destination cities and I will look for flight options.';
    if (lower.includes('package')) return 'Packages are available. I can combine travel types and keep the search focused on value.';
    return 'Try asking for a flight from one city to another, or switch to cars for rental options.';
  }

  function search() {
    setResultsView(true);
    setFlowStep('browse');
    loadResults();
  }

  function startBestPriceFlow() {
    setConfirmOpen(true);
  }

  function handleConfirm(answer) {
    setConfirmOpen(false);
    setFlowStep(answer === 'yes' ? 'approval' : 'review');
    setResultsView(true);
  }

  function handleApproval(answer) {
    setFlowStep(answer === 'yes' ? 'complete' : 'review');
    setResultsView(true);
  }

  function resetToBrowse() {
    setFlowStep('browse');
    setResultsView(true);
  }

  function submitChat(e) {
    e.preventDefault();
    if (!message.trim()) return;
    addChat(message, 'user');
    const next = message;
    setMessage('');
    const tripDetails = parseTripRequest(next);
    if (tripDetails.hasTripDetails) {
      setResultsView(true);
      loadResults(tripDetails.from || from, tripDetails.to || to);
    }
    window.setTimeout(() => addChat(respond(next)), 200);
  }

  return (
    <div className="shell">
      <header className="topbar">
        <button className="login-chip topbar-login" type="button" aria-label="Logged in as John, Gold">
          <span className="login-avatar">J</span>
          <span className="login-text">
            <span className="login-name">John</span>
            <span className="login-subtitle">Gold</span>
          </span>
        </button>
        <div className="brand">
          <div className="brand-mark">T</div>
          <div>
            <div className="brand-title">Travel Edit</div>
            <div className="brand-subtitle">Find flights, cars, stays, and deals</div>
          </div>
        </div>
        <div className="topbar-actions">
          <button className="ghost-button" onClick={() => setChatOpen(true)}>Open app</button>
          <button className="ghost-button" onClick={() => setChatOpen(true)}>USD</button>
          <button className="ghost-button" onClick={() => setChatOpen(true)}>List your property</button>
          <button className="ghost-button" onClick={() => setChatOpen(true)}>Support</button>
          <button className="ghost-button" onClick={() => setChatOpen(true)}>Trips</button>
        </div>
      </header>

      {!resultsView ? (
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
      ) : null}

      <section className={`search-panel ${resultsView ? 'results-mode' : ''}`}>
        {resultsView ? (
          <div className="sticky-search">
            <nav className="product-tabs">
              {productTabs.map((tab) => (
                <button key={tab} className={`tab ${product === tab ? 'active' : ''}`} onClick={() => setProduct(tab)}>
                  {tab}
                </button>
              ))}
            </nav>
          </div>
        ) : (
          <nav className="product-tabs">
            {productTabs.map((tab) => (
              <button key={tab} className={`tab ${product === tab ? 'active' : ''}`} onClick={() => setProduct(tab)}>
                {tab}
              </button>
            ))}
          </nav>
        )}
          <div className={`booking-card ${resultsView ? 'booking-card-results' : ''}`}>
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
              <div className="field-input">
                <span className="field-icon" aria-hidden="true">⌖</span>
                <input value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
            </label>
            <button className="swap-button" onClick={swap} aria-label="Swap origin and destination">⇄</button>
            <label className="field">
              <span>Going to</span>
              <div className="field-input">
                <span className="field-icon" aria-hidden="true">⌕</span>
                <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Where to?" />
              </div>
            </label>
            <label className="field">
              <span>Dates</span>
              <div className="field-input">
                <span className="field-icon" aria-hidden="true">◫</span>
                <input value={dates} onChange={(e) => setDates(e.target.value)} />
              </div>
            </label>
            <label className="field">
              <span>Travelers</span>
              <div className="field-input">
                <span className="field-icon" aria-hidden="true">◉</span>
                <input value={travelers} onChange={(e) => setTravelers(e.target.value)} />
              </div>
            </label>
            <button className="search-button" onClick={search}>Search</button>
          </div>

          <label className="bundle-row">
            <input type="checkbox" checked={bundle} onChange={(e) => setBundle(e.target.checked)} />
            <span>Add a stay to bundle & save</span>
          </label>

          <div className="results">
            {flowStep === 'review' ? (
              <div className="flow-page flow-page-review">
                <div className="flow-banner">Second page</div>
                <h2>Review the best price request</h2>
                <p>We are sending an email to John so he can review the highlighted fare.</p>
                <div className="flow-actions">
                  <button className="primary-button" type="button" onClick={() => handleConfirm('yes')}>Yes, send it</button>
                  <button className="secondary-button" type="button" onClick={resetToBrowse}>No, go back</button>
                </div>
              </div>
            ) : null}
            {flowStep === 'approval' ? (
              <div className="flow-page flow-page-approval">
                <div className="flow-banner">Third page</div>
                <h2>Approved by John</h2>
                <p>Keep the same theme and confirm the final booking approval below.</p>
                <div className="approval-section">
                  <div className="approval-title">Approved?</div>
                  <div className="flow-actions">
                    <button className="primary-button" type="button" onClick={() => handleApproval('yes')}>Yes</button>
                    <button className="secondary-button" type="button" onClick={() => handleApproval('no')}>No</button>
                  </div>
                </div>
              </div>
            ) : null}
            {flowStep === 'complete' ? (
              <div className="flow-page flow-page-complete">
                <div className="flow-banner">Fourth page</div>
                <h2>Booking complete</h2>
                <p>Your trip has been booked successfully.</p>
                <button className="primary-button" type="button" onClick={resetToBrowse}>Back to results</button>
              </div>
            ) : null}
            {flowStep === 'browse' ? (
            <>
            <div className="results-header">
              <div>
                <h2>Departing flights</h2>
                <p>{loading ? 'Loading live results...' : 'Final prices and fees are confirmed before you pay.'}</p>
              </div>
              <button className="ghost-button sort-button" type="button">Sort by recommended</button>
            </div>
            </>
            ) : null}

            {flowStep === 'browse' ? (
            <>
            <div className="results-layout">
              <aside className="filters">
                <div className="filter-group">
                  <h3>Filter by</h3>
                </div>
                <div className="filter-group">
                  <div className="filter-title">Stops</div>
                  <label><input type="checkbox" /> 1 Stop (83)</label>
                  <label><input type="checkbox" /> 2+ Stops (34)</label>
                </div>
                <div className="filter-group">
                  <div className="filter-title">Airlines</div>
                  {filterCounts.map(([name, count]) => (
                    <label key={name}><input type="checkbox" /> {name} ({count})</label>
                  ))}
                </div>
              </aside>

              <div className="results-main">
                <div className="date-strip">
                  {['Mon, Jul 13', 'Tue, Jul 14', 'Wed, Jul 15', 'Thu, Jul 16', 'Fri, Jul 17', 'Sat, Jul 18', 'Sun, Jul 19'].map((day, index) => (
                    <button key={day} className={`date-pill ${index === 3 ? 'active' : ''}`} type="button">
                      <span>{day}</span>
                      <strong>${1239 + index * 17}</strong>
                    </button>
                  ))}
                </div>

                <div className="result-list">
                  {results.map((item, index) => (
                    <article
                      key={item.id}
                      className={`flight-card ${bundle && index === 2 ? 'bundle-card' : ''} ${index === 0 ? 'best-price-card' : ''}`}
                      onClick={index === 0 ? startBestPriceFlow : undefined}
                      role={index === 0 ? 'button' : undefined}
                      tabIndex={index === 0 ? 0 : undefined}
                      onKeyDown={index === 0 ? (e) => { if (e.key === 'Enter' || e.key === ' ') startBestPriceFlow(); } : undefined}
                    >
                      {bundle && index === 2 ? <div className="bundle-banner">Bundle & Save deal</div> : null}
                      {index === 0 ? <div className="best-price-tag">Best price</div> : null}
                      <div className="flight-meta">
                        <div className={`airline-mark airline-${index % 4}`}>{(item.airline || 'U').slice(0, 1)}</div>
                        <div className="flight-time">
                          <strong>{index === 0 ? '5:00pm' : index === 1 ? '4:31pm' : '12:00pm'}</strong>
                          <span>{index === 0 ? '12:35pm' : index === 1 ? '11:05am' : '7:45am'}</span>
                        </div>
                        <div className="flight-route">{from} - {to || 'Paris (and vicinity)'}</div>
                        <div className="flight-airline">{item.airline || 'United'}</div>
                      </div>
                      <div className="flight-info">
                        <strong>{index === 0 ? '12h 35m · 1 stop' : index === 1 ? '11h 34m · 1 stop' : '12h 45m · 1 stop'}</strong>
                        <span>{index === 0 ? '1h 21m in IAD' : index === 1 ? '45m in DTW' : '1h 46m in IAD'}</span>
                      </div>
                      <div className="flight-price">
                        <strong>${item.price}</strong>
                        <span>Roundtrip per traveler</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
            </>
            ) : null}
          </div>
        </div>
      </section>

      {confirmOpen ? (
        <div className="modal-backdrop" role="presentation" onClick={() => setConfirmOpen(false)}>
          <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}>
            <div className="flow-banner">Confirm</div>
            <h2 id="confirm-title">Send an email to John?</h2>
            <p>We will send the highlighted best price details to John for review.</p>
            <div className="flow-actions">
              <button className="primary-button" type="button" onClick={() => handleConfirm('yes')}>Yes</button>
              <button className="secondary-button" type="button" onClick={() => handleConfirm('no')}>No</button>
            </div>
          </div>
        </div>
      ) : null}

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
