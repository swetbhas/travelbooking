const state = {
  product: 'Flights',
  trip: 'Roundtrip',
  from: 'Austin, TX (AUS)',
  to: '',
  dates: '',
  travelers: '1 traveler',
  cabin: 'Economy',
  bundle: false,
  chatOpen: false,
  results: [],
  chat: ['Welcome. Try the tabs, swap origin and destination, then ask me anything in chat.'],
};

const productTabs = document.querySelectorAll('[data-product]');
const tripModes = document.querySelectorAll('[data-trip]');
const resultCards = document.getElementById('result-cards');
const resultsSubtitle = document.getElementById('results-subtitle');
const chatPanel = document.getElementById('chat-panel');
const chatLog = document.getElementById('chat-log');

function renderResults() {
  const route = `${state.from || 'Your city'} → ${state.to || 'Any destination'} · ${formatDate(state.dates)} · ${state.travelers} · ${state.cabin}`;
  const type = state.product;
  const titleMap = {
    Stays: ['Boutique stay', 'Oceanfront resort', 'Downtown suite'],
    Flights: ['Northstar Air', 'Blue Horizon', 'Sunline'],
    Cars: ['Compact', 'SUV', 'Luxury'],
    Packages: ['Flight + stay', 'Flight + car', 'Weekend getaway'],
    'Things to do': ['City tour', 'Museum pass', 'Adventure day'],
    Cruises: ['Caribbean escape', 'Alaska sail', 'Mediterranean cruise'],
  };
  const names = titleMap[type] || titleMap.Flights;
  const isCars = type === 'Cars';
  const isFlights = type === 'Flights';

  const base = isCars ? 44 : isFlights ? 248 : 169;
  const labels = names.map((name, index) => {
    const price = base + index * (isCars ? 24 : 43);
    const detail = isCars ? `${state.to || state.from || 'Austin'}` : route;
    const extra = isCars ? 'Free cancellation available' : 'Flexible options available';
    return `
      <article class="result-card">
        <span class="tag">${type.toUpperCase()}</span>
        <h3>${name}</h3>
        <div class="price">$${price}</div>
        <p>${detail}</p>
        <p>${extra}</p>
      </article>
    `;
  }).join('');

  resultCards.innerHTML = labels;
  resultsSubtitle.textContent = state.bundle ? 'Bundle savings applied where available.' : 'Interactive results update based on your search.';
}

function formatDate(value) {
  if (!value) return 'Pick your dates';
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function renderChat() {
  chatLog.innerHTML = state.chat
    .map((text, index) => `<div class="message ${index % 2 ? 'user' : 'assistant'}"><div class="bubble">${text}</div></div>`)
    .join('');
  chatLog.scrollTop = chatLog.scrollHeight;
}

function openChat(message) {
  state.chatOpen = true;
  chatPanel.classList.add('open');
  chatPanel.setAttribute('aria-hidden', 'false');
  if (message) state.chat.push(message);
  renderChat();
}

function closeChat() {
  state.chatOpen = false;
  chatPanel.classList.remove('open');
  chatPanel.setAttribute('aria-hidden', 'true');
}

function updateTripButtons() {
  tripModes.forEach((btn) => btn.classList.toggle('active', btn.dataset.trip === state.trip));
}

function updateProductButtons() {
  productTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.product === state.product));
}

productTabs.forEach((button) => {
  button.addEventListener('click', () => {
    state.product = button.dataset.product;
    updateProductButtons();
    renderResults();
  });
});

tripModes.forEach((button) => {
  button.addEventListener('click', () => {
    state.trip = button.dataset.trip;
    updateTripButtons();
    renderResults();
  });
});

document.getElementById('from').addEventListener('change', (e) => {
  state.from = e.target.value;
});
document.getElementById('to').addEventListener('change', (e) => {
  state.to = e.target.value;
});
document.getElementById('dates').addEventListener('change', (e) => {
  state.dates = e.target.value;
});
document.getElementById('travelers').addEventListener('change', (e) => {
  state.travelers = e.target.value;
});
document.getElementById('cabin').addEventListener('change', (e) => {
  state.cabin = e.target.value;
  renderResults();
});
document.getElementById('bundle').addEventListener('change', (e) => {
  state.bundle = e.target.checked;
  renderResults();
});

document.getElementById('swap').addEventListener('click', () => {
  const next = state.from;
  state.from = state.to;
  state.to = next;
  document.getElementById('from').value = state.from;
  document.getElementById('to').value = state.to;
  renderResults();
});

document.getElementById('search').addEventListener('click', () => {
  state.chat.push(`Searching ${state.product} for ${state.from || 'your origin'} to ${state.to || 'your destination'}.`);
  renderChat();
  renderResults();
  openChat();
});

document.getElementById('open-chat').addEventListener('click', () => openChat('How can I help with your trip today?'));
document.getElementById('chat-launcher').addEventListener('click', () => openChat('Hi, I’m your travel assistant. Ask me about flights, cars, stays, or packages.'));
document.getElementById('chat-close').addEventListener('click', closeChat);
document.getElementById('start-booking').addEventListener('click', () => {
  state.product = 'Flights';
  updateProductButtons();
  renderResults();
});
document.getElementById('browse-flights').addEventListener('click', () => document.querySelector('[data-product="Flights"]').click());
document.getElementById('explore-cars').addEventListener('click', () => document.querySelector('[data-product="Cars"]').click());

document.getElementById('chat-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  state.chat.push(text);
  input.value = '';
  const lower = text.toLowerCase();
  const reply = lower.includes('car')
    ? 'I can help with cars. Switch to the Cars tab for rental-style results.'
    : lower.includes('flight')
      ? 'Tell me the origin and destination cities and I’ll shape the flight search.'
      : lower.includes('package')
        ? 'Packages are available. I can combine travel types and keep the search focused on value.'
        : 'Try asking for a flight from one city to another, or switch to cars for rental options.';
  state.chat.push(reply);
  renderChat();
});

updateProductButtons();
updateTripButtons();
renderResults();
renderChat();

document.getElementById('dates').value = '2026-07-16';
state.dates = '2026-07-16';
renderResults();
