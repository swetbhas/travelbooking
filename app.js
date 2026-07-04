const { flightOptions, tripScenarios, userProfiles } = window.mockTravelData;

const defaultTrip = tripScenarios[0];
const activeUser = userProfiles[0];

const state = {
  product: 'Flights',
  trip: 'Roundtrip',
  from: defaultTrip.origin,
  to: defaultTrip.destination,
  departDate: defaultTrip.departDate,
  returnDate: defaultTrip.returnDate,
  travelers: defaultTrip.travelers,
  budget: defaultTrip.budget,
  cabin: defaultTrip.cabin,
  timing: defaultTrip.timing,
  stops: defaultTrip.stops,
  baggage: defaultTrip.baggage,
  bundle: false,
  chatOpen: false,
  selectedDeparting: flightOptions.find((option) => option.id === 'out-1'),
  selectedReturning: flightOptions.find((option) => option.id === 'ret-1'),
  chat: [
    'Welcome. I loaded John / Gold with the Austin to Paris request from the project brief.',
  ],
};

const routes = {
  search: { hash: '#/search', label: 'Search' },
  results: { hash: '#/results', label: 'Results' },
  review: { hash: '#/review', label: 'Review' },
  payment: { hash: '#/payment', label: 'Payment' },
  confirmation: { hash: '#/confirmation', label: 'Confirmation' },
};

const productTabs = document.querySelectorAll('[data-product]');
const tripModes = document.querySelectorAll('[data-trip]');
const resultCards = document.getElementById('result-cards');
const returnResultCards = document.getElementById('return-result-cards');
const resultsTitle = document.getElementById('results-title');
const resultsSubtitle = document.getElementById('results-subtitle');
const dateStrip = document.getElementById('date-strip');
const returnDateStrip = document.getElementById('return-date-strip');
const returnHeader = document.getElementById('return-header');
const resultsSection = document.getElementById('results-section');
const resultsPage = document.getElementById('results-page');
const reviewPage = document.getElementById('review-page');
const bookingPage = document.getElementById('booking-page');
const completionPage = document.getElementById('completion-page');
const chatPanel = document.getElementById('chat-panel');
const chatLog = document.getElementById('chat-log');
const reviewTitle = document.getElementById('review-title');
const reviewCopy = document.getElementById('review-copy');
const reviewPassenger = document.getElementById('review-passenger');
const reviewRoute = document.getElementById('review-route');
const reviewFlight = document.getElementById('review-flight');
const reviewDeparture = document.getElementById('review-departure');
const reviewReturn = document.getElementById('review-return');
const reviewTotal = document.getElementById('review-total');
const bookingTitle = document.getElementById('booking-title');
const bookingCopy = document.getElementById('booking-copy');
const flowPrimary = document.getElementById('flow-primary');
const flowSecondary = document.getElementById('flow-secondary');
const confirmModal = document.getElementById('confirm-modal');
const confirmYes = document.getElementById('confirm-yes');
const confirmNo = document.getElementById('confirm-no');
const flightSummary = document.getElementById('flight-summary');
const fromField = document.getElementById('from');
const toField = document.getElementById('to');
const departDateField = document.getElementById('depart-date');
const returnDateField = document.getElementById('return-date');
const travelersField = document.getElementById('travelers');
const budgetField = document.getElementById('budget');
const cabinField = document.getElementById('cabin');
const bookingTotal = document.getElementById('booking-total');
const bookingFlight = document.getElementById('booking-flight');
const bookingFees = document.getElementById('booking-fees');
const bookingGrandTotal = document.getElementById('booking-grand-total');
const bookingYes = document.getElementById('booking-yes');
const bookingNo = document.getElementById('booking-no');
const bookingSubmit = document.getElementById('booking-submit');
const completionBack = document.getElementById('completion-back');
const completionPassenger = document.getElementById('completion-passenger');
const completionRoute = document.getElementById('completion-route');
const completionFlight = document.getElementById('completion-flight');
const completionDeparture = document.getElementById('completion-departure');
const completionReturn = document.getElementById('completion-return');
const completionTotal = document.getElementById('completion-total');

const timingField = document.getElementById('timing');
const stopsField = document.getElementById('stops');
const baggageField = document.getElementById('baggage');

function currentRoute() {
  const key = Object.keys(routes).find((route) => routes[route].hash === window.location.hash);
  return key || 'search';
}

function navigate(route) {
  if (window.location.hash === routes[route].hash) {
    renderRoute();
    return;
  }
  window.location.hash = routes[route].hash;
}

function syncForm() {
  fromField.value = state.from;
  toField.value = state.to;
  departDateField.value = state.departDate;
  returnDateField.value = state.returnDate;
  travelersField.value = state.travelers;
  budgetField.value = state.budget;
  cabinField.value = state.cabin;
  if (timingField) timingField.value = state.timing;
  if (stopsField) stopsField.value = state.stops;
  if (baggageField) baggageField.value = state.baggage;
}

function formatDate(value) {
  if (!value) return 'Pick dates';
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function formatMoney(value) {
  return `$${Number(value).toLocaleString('en-US')}`;
}

function tripRouteLabel(separator = 'to') {
  return `${state.from || 'Origin'} ${separator} ${state.to || 'Destination'}`;
}

function tripSummary() {
  return `${tripRouteLabel('→')} · ${formatDate(state.departDate)} - ${formatDate(state.returnDate)} · ${state.travelers} · ${state.cabin} · ${state.timing} · ${state.stops} · ${state.baggage}`;
}

function selectedTotal() {
  return (state.selectedDeparting?.price || 0) + (state.selectedReturning?.price || 0);
}

function grandTotal() {
  return selectedTotal() + 3070.83;
}

function renderDateStrip(target, startDate, selectedIndex) {
  const start = new Date(`${startDate || defaultTrip.departDate}T00:00:00`);
  target.innerHTML = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index - selectedIndex);
    const label = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(date);
    const price = 1180 + index * 37 + (index === selectedIndex ? 0 : 42);
    return `
      <button class="date-pill ${index === selectedIndex ? 'active' : ''}" type="button">
        <span>${label}</span>
        <strong>${formatMoney(price)}</strong>
      </button>
    `;
  }).join('');
}

function renderFlightCards(target, options, selectedId) {
  const bestPrice = Math.min(...options.map((option) => option.price));
  target.innerHTML = options.map((option) => {
    const isBest = option.price === bestPrice;
    const isSelected = option.id === selectedId;
    return `
      <article class="result-card ${isBest ? 'best-price best-price-card' : ''} ${isSelected ? 'selected-flight' : ''}" data-flight-id="${option.id}">
        ${isBest ? `<div class="best-price-pill">${option.status}</div>` : ''}
        <div class="flight-row">
          <div class="flight-brand">${option.logo}</div>
          <div class="flight-times">
            <div class="flight-time-line">
              <strong>${option.depart}</strong>
              <span>${option.arrive}</span>
            </div>
            <div class="flight-detail">${tripSummary()}</div>
            <div class="flight-subdetail">${option.airline} · ${option.flightNumber}</div>
          </div>
          <div class="flight-duration">
            <strong>${option.duration} · ${option.stops}</strong>
            <span>${option.stopDetail} · ${option.baggage}</span>
          </div>
          <div class="flight-price-wrap">
            <button class="price price-select ${isBest ? 'best' : ''}" type="button">${formatMoney(option.price)}</button>
            <div class="price-note">${isSelected ? 'Selected' : 'Roundtrip component'}</div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderResults() {
  if (state.product !== 'Flights') {
    const productOptions = {
      Stays: ['Left Bank boutique stay', 'Opera district suite', 'Seine-view hotel'],
      Cars: ['Compact automatic', 'Premium SUV', 'Executive sedan'],
      Packages: ['Flight + five-night stay', 'Flight + car bundle', 'Paris essentials package'],
      'Things to do': ['Museum pass', 'Private city tour', 'Dinner cruise'],
      Cruises: ['Mediterranean preview', 'River cruise add-on', 'Atlantic sampler'],
    };
    const names = productOptions[state.product] || productOptions.Packages;
    resultsTitle.textContent = `${state.product} options`;
    resultsSubtitle.textContent = `${tripRouteLabel('to')} · ${formatDate(state.departDate)} - ${formatDate(state.returnDate)} · ${state.budget || 'Flexible budget'}`;
    dateStrip.hidden = true;
    returnHeader.hidden = true;
    returnDateStrip.hidden = true;
    returnResultCards.hidden = true;
    resultCards.innerHTML = names.map((name, index) => `
      <article class="result-card">
        <span class="tag">${state.product}</span>
        <h3>${name}</h3>
        <div class="price">${formatMoney(220 + index * 85)}</div>
        <p>${tripSummary()}</p>
        <p>Mock ${state.product.toLowerCase()} result for comparison during planning.</p>
      </article>
    `).join('');
    return;
  }

  resultsTitle.textContent = 'Departing flights';
  dateStrip.hidden = false;
  returnHeader.hidden = false;
  returnDateStrip.hidden = false;
  returnResultCards.hidden = false;
  const departing = flightOptions.filter((option) => option.direction === 'departing');
  const returning = flightOptions.filter((option) => option.direction === 'returning');
  renderDateStrip(dateStrip, state.departDate, 3);
  renderDateStrip(returnDateStrip, state.returnDate, 3);
  renderFlightCards(resultCards, departing, state.selectedDeparting?.id);
  renderFlightCards(returnResultCards, returning, state.selectedReturning?.id);
  resultsSubtitle.textContent = `${tripSummary()}${state.budget ? ` · Budget ${state.budget}` : ''}`;
}

function renderReview() {
  reviewTitle.textContent = 'Review the recommended itinerary';
  reviewCopy.textContent = `Send ${activeUser.shortName} the selected Austin to Paris fare for approval before payment.`;
  reviewPassenger.textContent = activeUser.shortName;
  reviewRoute.textContent = tripRouteLabel('to');
  reviewFlight.textContent = `${state.selectedDeparting.airline} ${state.selectedDeparting.flightNumber} / ${state.selectedReturning.airline} ${state.selectedReturning.flightNumber}`;
  reviewDeparture.textContent = `${formatDate(state.departDate)} · ${state.selectedDeparting.depart}`;
  reviewReturn.textContent = `${formatDate(state.returnDate)} · ${state.selectedReturning.depart}`;
  reviewTotal.textContent = formatMoney(selectedTotal());
  flightSummary.hidden = false;
}

function renderPayment() {
  bookingTitle.textContent = `Confirm ${activeUser.shortName}'s booking`;
  bookingCopy.textContent = 'Approval is recorded for the prototype. Add payment details to complete the booking.';
  bookingTotal.textContent = formatMoney(selectedTotal());
  bookingFlight.textContent = `${state.selectedDeparting.airline} ${state.selectedDeparting.flightNumber}`;
  bookingFees.textContent = '$3,070.83';
  bookingGrandTotal.textContent = formatMoney(grandTotal());
}

function renderConfirmation() {
  completionPassenger.textContent = activeUser.shortName;
  completionRoute.textContent = tripRouteLabel('to');
  completionFlight.textContent = `${state.selectedDeparting.airline} ${state.selectedDeparting.flightNumber} / ${state.selectedReturning.airline} ${state.selectedReturning.flightNumber}`;
  completionDeparture.textContent = `${formatDate(state.departDate)} · ${state.selectedDeparting.depart}`;
  completionReturn.textContent = `${formatDate(state.returnDate)} · ${state.selectedReturning.depart}`;
  completionTotal.textContent = formatMoney(grandTotal());
}

function renderRoute() {
  const route = currentRoute();
  const inJourney = route !== 'search';
  document.body.classList.toggle('results-mode', inJourney);
  resultsSection.hidden = !inJourney;
  resultsPage.hidden = route !== 'results';
  reviewPage.hidden = route !== 'review';
  bookingPage.hidden = route !== 'payment';
  completionPage.hidden = route !== 'confirmation';
  document.querySelector('.results-sidebar').hidden = route !== 'results';

  renderResults();
  if (route === 'review') renderReview();
  if (route === 'payment') renderPayment();
  if (route === 'confirmation') renderConfirmation();

  if (inJourney) {
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function renderChat() {
  chatLog.innerHTML = state.chat
    .map((text, index) => `<div class="message ${index % 2 ? 'user' : 'assistant'}"><div class="bubble">${text}</div></div>`)
    .join('');
  chatLog.scrollTop = chatLog.scrollHeight;
}

function openChat(message) {
  state.chatOpen = true;
  chatPanel.hidden = false;
  chatPanel.classList.add('open');
  chatPanel.setAttribute('aria-hidden', 'false');
  if (message) state.chat.push(message);
  renderChat();
}

function closeChat() {
  state.chatOpen = false;
  chatPanel.classList.remove('open');
  chatPanel.hidden = true;
  chatPanel.setAttribute('aria-hidden', 'true');
}

function updateTripButtons() {
  tripModes.forEach((btn) => btn.classList.toggle('active', btn.dataset.trip === state.trip));
}

function updateProductButtons() {
  productTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.product === state.product));
}

function normalizeCityName(city) {
  return city.trim().replace(/\s+/g, ' ');
}

function formatBudget(amount) {
  const normalized = amount.replace(/[^0-9.]/g, '');
  if (!normalized) return '';
  const parsed = Number(normalized);
  if (Number.isNaN(parsed)) return '';
  return formatMoney(parsed);
}

function parseNaturalDate(input) {
  const match = input.match(/([A-Za-z]+)\s+(\d{1,2})/);
  if (!match) return '';
  const monthMap = {
    January: '01',
    February: '02',
    March: '03',
    April: '04',
    May: '05',
    June: '06',
    July: '07',
    August: '08',
    September: '09',
    October: '10',
    November: '11',
    December: '12',
  };
  const month = monthMap[match[1]] || '';
  const day = String(match[2]).padStart(2, '0');
  return month ? `2026-${month}-${day}` : '';
}

function selectMatchingOption(field, city) {
  const option = Array.from(field.options).find((item) =>
    item.textContent.toLowerCase().includes(city.toLowerCase()) ||
    item.value.toLowerCase().includes(city.toLowerCase()),
  );
  return option?.value || '';
}

function applyTripRequest(text) {
  const normalized = text.trim();
  const originMatch = normalized.match(/\b([A-Za-z ]+?)\s+to\s+([A-Za-z ]+?)(?:,|\s\d|\sstarting|\swith|\sfor|$)/i);
  const fromMatch = normalized.match(/\b(?:from|leaving from|departing from)\s+([A-Za-z ]+?)(?:\s+to\b|,|\.|$)/i);
  const toMatch = normalized.match(/\bto\s+([A-Za-z ]+?)(?:,|\s\d|\sstarting|\swith|\sfor|$)/i);
  const fromCity = normalizeCityName(fromMatch?.[1] || originMatch?.[1] || '');
  const toCity = normalizeCityName(toMatch?.[1] || originMatch?.[2] || '');
  const travelersMatch = normalized.match(/(\d+)\s*adults?/i);
  const budgetMatch = normalized.match(/\$[\d,]+(?:\.\d+)?/);
  const dateRangeMatch = normalized.match(/starting\s+([A-Za-z]+\s+\d{1,2})\s+to\s+([A-Za-z]+\s+\d{1,2})/i);
  const stopsMatch = normalized.match(/\b(\d+)\s*stops?\b/i);
  const baggageMatch = normalized.match(/\b(\d+)\s*(?:checked\s*)?(?:bags?|baggage)\b/i);

  if (fromCity) state.from = selectMatchingOption(fromField, fromCity) || `${fromCity}, USA`;
  if (toCity) state.to = selectMatchingOption(toField, toCity) || `${toCity}, Intl`;

  if (dateRangeMatch) {
    state.departDate = parseNaturalDate(dateRangeMatch[1]) || state.departDate;
    state.returnDate = parseNaturalDate(dateRangeMatch[2]) || state.returnDate;
  }

  if (travelersMatch) state.travelers = `${travelersMatch[1]} ${travelersMatch[1] === '1' ? 'traveler' : 'travelers'}`;
  if (budgetMatch) state.budget = formatBudget(budgetMatch[0]);
  if (/evening/i.test(normalized)) state.timing = 'Evening';
  if (/nonstop|direct/i.test(normalized)) state.stops = 'Nonstop';
  if (stopsMatch) state.stops = `${stopsMatch[1]} ${stopsMatch[1] === '1' ? 'stop' : 'stops'}`;
  if (baggageMatch) state.baggage = `${baggageMatch[1]} checked ${baggageMatch[1] === '1' ? 'bag' : 'bags'}`;
  if (/one\s*(?:checked\s*)?(?:bag|baggage)/i.test(normalized)) state.baggage = '1 checked bag';

  syncForm();
  state.chat.push(`Updated search: ${tripSummary()}${state.budget ? ` within ${state.budget}` : ''}.`);
  navigate('results');
}

productTabs.forEach((button) => {
  button.addEventListener('click', () => {
    state.product = button.dataset.product;
    updateProductButtons();
    renderRoute();
  });
});

tripModes.forEach((button) => {
  button.addEventListener('click', () => {
    state.trip = button.dataset.trip;
    updateTripButtons();
  });
});

fromField.addEventListener('change', (event) => { state.from = event.target.value; });
toField.addEventListener('change', (event) => { state.to = event.target.value; });
departDateField.addEventListener('change', (event) => { state.departDate = event.target.value; });
returnDateField.addEventListener('change', (event) => { state.returnDate = event.target.value; });
travelersField.addEventListener('change', (event) => { state.travelers = event.target.value; });
budgetField.addEventListener('input', (event) => { state.budget = event.target.value; });
cabinField.addEventListener('change', (event) => { state.cabin = event.target.value; });
if (timingField) timingField.addEventListener('change', (event) => { state.timing = event.target.value; });
if (stopsField) stopsField.addEventListener('change', (event) => { state.stops = event.target.value; });
if (baggageField) baggageField.addEventListener('change', (event) => { state.baggage = event.target.value; });

document.getElementById('bundle').addEventListener('change', (event) => {
  state.bundle = event.target.checked;
  renderRoute();
});

document.getElementById('swap').addEventListener('click', () => {
  const next = state.from;
  state.from = state.to;
  state.to = next;
  syncForm();
});

document.getElementById('search').addEventListener('click', () => {
  state.chat.push(`Searching ${state.product} for ${tripRouteLabel('to')}.`);
  renderChat();
  navigate('results');
});

document.getElementById('open-chat').addEventListener('click', () => openChat('How can I help with this trip?'));
document.getElementById('chat-launcher').addEventListener('click', () => openChat('Try: Austin to Paris, 5 nights, starting July 30 to August 4, 1 adults, starting in the evening, budget $2,000, 1 baggage, 1 stop.'));
document.getElementById('chat-close').addEventListener('click', closeChat);
document.getElementById('start-booking').addEventListener('click', () => navigate('search'));
document.getElementById('browse-flights').addEventListener('click', () => navigate('results'));
document.getElementById('explore-cars').addEventListener('click', () => {
  state.product = 'Cars';
  updateProductButtons();
  navigate('results');
});

document.getElementById('chat-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  state.chat.push(text);
  input.value = '';
  if (/(to|from|budget|nights|adults|evening|starting|baggage|stop)/i.test(text)) {
    applyTripRequest(text);
  } else {
    state.chat.push('I can update origin, destination, dates, travelers, budget, timing, stops, and baggage from a short trip request.');
  }
  renderChat();
});

resultCards.addEventListener('click', (event) => {
  const card = event.target.closest('[data-flight-id]');
  if (!card) return;
  state.selectedDeparting = flightOptions.find((option) => option.id === card.dataset.flightId) || state.selectedDeparting;
  confirmModal.hidden = false;
  renderResults();
});

returnResultCards.addEventListener('click', (event) => {
  const card = event.target.closest('[data-flight-id]');
  if (!card) return;
  state.selectedReturning = flightOptions.find((option) => option.id === card.dataset.flightId) || state.selectedReturning;
  confirmModal.hidden = false;
  renderResults();
});

confirmYes.addEventListener('click', () => {
  confirmModal.hidden = true;
  navigate('review');
});

confirmNo.addEventListener('click', () => {
  confirmModal.hidden = true;
  navigate('results');
});

confirmModal.addEventListener('click', (event) => {
  if (event.target === confirmModal) confirmModal.hidden = true;
});

flowPrimary.addEventListener('click', () => navigate('payment'));
flowSecondary.addEventListener('click', () => navigate('results'));
bookingYes.addEventListener('click', () => renderPayment());
bookingNo.addEventListener('click', () => navigate('review'));
bookingSubmit.addEventListener('click', () => navigate('confirmation'));
completionBack.addEventListener('click', () => navigate('search'));
window.addEventListener('hashchange', renderRoute);

syncForm();
updateProductButtons();
updateTripButtons();
renderChat();
chatPanel.hidden = true;
if (!window.location.hash) window.location.hash = routes.search.hash;
renderRoute();
