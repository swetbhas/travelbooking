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
  const [budget, setBudget] = useState('');
  const [timing, setTiming] = useState('');
  const [stops, setStops] = useState('');
  const [baggage, setBaggage] = useState('');
  const [bundle, setBundle] = useState(false);
  const [resultsView, setResultsView] = useState(false);
  const [flowStep, setFlowStep] = useState('browse');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [nameOnCard, setNameOnCard] = useState('John Doe');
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

  const searchSummary = useMemo(() => {
    const details = [dates, travelers, cabin, budget, timing, stops, baggage].filter(Boolean).join(' · ');
    return `${from || 'Your city'} → ${to || 'Any destination'} · ${details}`;
  }, [from, to, dates, travelers, cabin, budget, timing, stops, baggage]);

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
    return text
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\b(on|for|with|under|around|about|budget|morning|afternoon|evening|night|nonstop|direct)$/i, '')
      .trim();
  }

  function titleCaseCity(text) {
    return normalizeCity(text).replace(/\b\w/g, (char) => char.toUpperCase());
  }

  function normalizeDateText(text) {
    return text.trim().replace(/\s+/g, ' ').replace(/\b(\d{1,2})(st|nd|rd|th)\b/gi, '$1');
  }

  function parseDates(normalized) {
    const month = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
    const monthDay = `${month}\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s*\\d{4})?`;
    const numeric = '\\d{1,2}[/-]\\d{1,2}(?:[/-]\\d{2,4})?';
    const date = `(?:${monthDay}|${numeric})`;
    const range = normalized.match(new RegExp(`\\b(?:from\\s+|between\\s+|depart(?:ing)?\\s+|leav(?:ing|e)\\s+|on\\s+)?(${date})\\s*(?:-|to|through|until|return(?:ing)?\\s+|back\\s+)\\s*(${date})`, 'i'));
    if (range) return `${normalizeDateText(range[1])} - ${normalizeDateText(range[2])}`;

    const depart = normalized.match(new RegExp(`\\b(?:depart(?:ing)?|leav(?:ing|e)|outbound|on)\\s+(${date})`, 'i'));
    const returning = normalized.match(new RegExp(`\\b(?:return(?:ing)?|back)\\s+(${date})`, 'i'));
    if (depart && returning) return `${normalizeDateText(depart[1])} - ${normalizeDateText(returning[1])}`;
    if (depart) return normalizeDateText(depart[1]);
    return '';
  }

  function parseTravelers(normalized) {
    const travelerMatch = normalized.match(/\b(\d+)\s*(?:adult|adults|traveler|travelers|passenger|passengers|people|person|pax)\b/i);
    if (!travelerMatch) return '';
    const count = Number(travelerMatch[1]);
    return `${count} ${count === 1 ? 'traveler' : 'travelers'}`;
  }

  function parseCabin(normalized) {
    if (/\bfirst(?:\s+class)?\b/i.test(normalized)) return 'First class';
    if (/\bbusiness(?:\s+class)?\b/i.test(normalized)) return 'Business';
    if (/\bpremium\s+economy\b/i.test(normalized)) return 'Premium economy';
    if (/\beconomy\b/i.test(normalized)) return 'Economy';
    return '';
  }

  function parseTiming(normalized) {
    const timingMatch = normalized.match(/\b(early morning|morning|afternoon|evening|late night|night|red[-\s]?eye|anytime)\b/i);
    if (!timingMatch) return '';
    return timingMatch[1].replace(/[-\s]+/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  }

  function parseStops(normalized) {
    if (/\b(nonstop|non-stop|direct)\b/i.test(normalized)) return 'Nonstop';
    const stopMatch = normalized.match(/\b(?:max(?:imum)?\s+|up to\s+|no more than\s+)?(\d+)\s*(?:stop|stops)\b/i);
    if (!stopMatch) return '';
    const count = Number(stopMatch[1]);
    return `${count} ${count === 1 ? 'stop' : 'stops'}`;
  }

  function parseBaggage(normalized) {
    if (/\b(carry[-\s]?on only|carryon only)\b/i.test(normalized)) return 'Carry-on only';
    if (/\b(no bags?|no baggage|without bags?)\b/i.test(normalized)) return 'No bags';
    const checkedMatch = normalized.match(/\b(\d+)\s*(?:checked\s*)?(?:bag|bags|baggage|suitcase|suitcases)\b/i);
    if (checkedMatch) {
      const count = Number(checkedMatch[1]);
      return `${count} checked ${count === 1 ? 'bag' : 'bags'}`;
    }
    if (/\bchecked\s+(?:bag|bags|baggage)\b/i.test(normalized)) return '1 checked bag';
    if (/\bcarry[-\s]?on\b/i.test(normalized)) return 'Carry-on';
    return '';
  }

  function parseTripRequest(text) {
    const normalized = text.trim();
    const monthWords = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
    const cityBoundary = `(?:\\s+(?:${monthWords}|\\d{1,2}[/-]\\d{1,2}|on|for\\s+\\d|with|under|around|about|budget|departing|leaving|returning|morning|afternoon|evening|night|red[-\\s]?eye|nonstop|non-stop|direct|economy|business|first|premium)|,|\\.|$)`;
    const fromMatch = normalized.match(new RegExp(`\\b(?:from|leaving from|departing from|origin(?:ating)? in)\\s+([A-Za-z][A-Za-z .'-]*?)\\s+(?:to|going to|arriving in)\\s+([A-Za-z][A-Za-z .'-]*?)${cityBoundary}`, 'i'));
    const toOnlyMatch = normalized.match(new RegExp(`\\b(?:to|going to|arriving in)\\s+([A-Za-z][A-Za-z .'-]*?)${cityBoundary}`, 'i'));
    const routeMatch = normalized.match(new RegExp(`\\b([A-Za-z][A-Za-z .'-]*?)\\s+to\\s+([A-Za-z][A-Za-z .'-]*?)${cityBoundary}`, 'i'));
    const standaloneRouteMatch = /\b(?:from|leaving from|departing from|going to|arriving in)\b/i.test(normalized) ? null : routeMatch;

    const nextFrom = titleCaseCity(fromMatch?.[1] || standaloneRouteMatch?.[1] || '');
    const nextTo = titleCaseCity(fromMatch?.[2] || toOnlyMatch?.[1] || standaloneRouteMatch?.[2] || '');
    const nextDates = parseDates(normalized);
    const nextTravelers = parseTravelers(normalized);
    const nextCabin = parseCabin(normalized);
    const budgetMatch = normalized.match(/\$[\d,]+(?:\.\d+)?/);
    const budgetWordsMatch = normalized.match(/\b(?:budget(?:\s+of|\s+is)?|under|around|about|max(?:imum)?|up to)\s+\$?([\d,]+(?:\.\d+)?)\b/i);
    const nextBudget = (budgetMatch?.[0] || (budgetWordsMatch?.[1] ? `$${budgetWordsMatch[1]}` : '')).replace(/[,.]$/, '');
    const nextTiming = parseTiming(normalized);
    const nextStops = parseStops(normalized);
    const nextBaggage = parseBaggage(normalized);

    if (nextFrom) setFrom(nextFrom);
    if (nextTo) setTo(nextTo);
    if (nextDates) setDates(nextDates);
    if (nextTravelers) setTravelers(nextTravelers);
    if (nextCabin) setCabin(nextCabin);
    if (nextBudget) setBudget(nextBudget);
    if (nextTiming) setTiming(nextTiming);
    if (nextStops) setStops(nextStops);
    if (nextBaggage) setBaggage(nextBaggage);

    return {
      from: nextFrom,
      to: nextTo,
      dates: nextDates,
      travelers: nextTravelers,
      cabin: nextCabin,
      budget: nextBudget,
      timing: nextTiming,
      stops: nextStops,
      baggage: nextBaggage,
      hasTripDetails: Boolean(nextFrom || nextTo || nextDates || nextTravelers || nextCabin || nextBudget || nextTiming || nextStops || nextBaggage),
    };
  }

  function respond(input) {
    const lower = input.toLowerCase();
    if (lower.includes('car')) return 'I can help with cars. Switch to the Cars tab and I will pull live car inventory from the backend.';
    if (lower.includes('flight')) return 'I updated the search fields I found. Add any missing route, dates, travelers, budget, timing, stops, or baggage details.';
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
    setFlowStep(answer === 'yes' ? 'card' : 'review');
    setResultsView(true);
  }

  function submitCardDetails(e) {
    e.preventDefault();
    setFlowStep('details');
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

          <div className="preference-grid">
            <label className="field">
              <span>Budget</span>
              <div className="field-input">
                <span className="field-icon" aria-hidden="true">$</span>
                <input value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Any budget" />
              </div>
            </label>
            <label className="field">
              <span>Timing</span>
              <div className="field-input">
                <span className="field-icon" aria-hidden="true">◷</span>
                <input value={timing} onChange={(e) => setTiming(e.target.value)} placeholder="Morning, evening..." />
              </div>
            </label>
            <label className="field">
              <span>Stops</span>
              <div className="field-input">
                <span className="field-icon" aria-hidden="true">↦</span>
                <input value={stops} onChange={(e) => setStops(e.target.value)} placeholder="Nonstop, 1 stop..." />
              </div>
            </label>
            <label className="field">
              <span>Baggage</span>
              <div className="field-input">
                <span className="field-icon" aria-hidden="true">▣</span>
                <input value={baggage} onChange={(e) => setBaggage(e.target.value)} placeholder="Carry-on, checked bags..." />
              </div>
            </label>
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
            {flowStep === 'card' ? (
              <form className="flow-page flow-page-card" onSubmit={submitCardDetails}>
                <div className="flow-banner">Card details</div>
                <h2>Name on card</h2>
                <label className="field card-name-field">
                  <span>Name on card</span>
                  <div className="field-input">
                    <span className="field-icon" aria-hidden="true">▣</span>
                    <input value={nameOnCard} onChange={(e) => setNameOnCard(e.target.value)} required />
                  </div>
                </label>
                <div className="flow-actions">
                  <button className="primary-button" type="submit">Submit</button>
                  <button className="secondary-button" type="button" onClick={resetToBrowse}>Cancel</button>
                </div>
              </form>
            ) : null}
            {flowStep === 'details' ? (
              <div className="flow-page flow-page-details">
                <div className="flow-banner">Booking details</div>
                <h2>Booking details</h2>
                <div className="booking-details-grid">
                  <div>
                    <span>Traveler</span>
                    <strong>{nameOnCard}</strong>
                  </div>
                  <div>
                    <span>Route</span>
                    <strong>{from} to {to || 'Paris (and vicinity)'}</strong>
                  </div>
                  <div>
                    <span>Dates</span>
                    <strong>{dates}</strong>
                  </div>
                  <div>
                    <span>Preferences</span>
                    <strong>{[travelers, cabin, budget, timing, stops, baggage].filter(Boolean).join(' · ')}</strong>
                  </div>
                </div>
                <button className="primary-button" type="button" onClick={() => setFlowStep('complete')}>Confirm booking</button>
              </div>
            ) : null}
            {flowStep === 'browse' ? (
            <>
            <div className="results-header">
              <div>
                <h2>Departing flights</h2>
                <p>{loading ? 'Loading live results...' : searchSummary}</p>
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
                  <label><input type="checkbox" checked={stops === 'Nonstop'} onChange={() => setStops(stops === 'Nonstop' ? '' : 'Nonstop')} /> Nonstop</label>
                  <label><input type="checkbox" checked={stops === '1 stop'} onChange={() => setStops(stops === '1 stop' ? '' : '1 stop')} /> 1 Stop (83)</label>
                  <label><input type="checkbox" checked={stops === '2 stops'} onChange={() => setStops(stops === '2 stops' ? '' : '2 stops')} /> 2+ Stops (34)</label>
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
                        <strong>{index === 0 ? `12h 35m · ${stops || '1 stop'}` : index === 1 ? `11h 34m · ${stops || '1 stop'}` : `12h 45m · ${stops || '1 stop'}`}</strong>
                        <span>{baggage || (index === 0 ? '1h 21m in IAD' : index === 1 ? '45m in DTW' : '1h 46m in IAD')}</span>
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
            <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Try: Flight from Dallas to Miami Aug 12 to Aug 19 for 2 travelers under $900, nonstop, carry-on" />
            <button type="submit">Send</button>
          </form>
        </aside>
      ) : null}
    </div>
  );
}

export default App;
