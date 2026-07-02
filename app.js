const tabs = document.querySelectorAll('.tab');
const modes = document.querySelectorAll('.mode');
const resultCards = document.getElementById('result-cards');
const chatPanel = document.getElementById('chat-panel');
const chatLog = document.getElementById('chat-log');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const searchButton = document.getElementById('search');
const swapButton = document.getElementById('swap');
const fromInput = document.getElementById('from');
const toInput = document.getElementById('to');
const quickBook = document.getElementById('quick-book');
const chatLauncher = document.getElementById('chat-launcher');
const chatClose = document.getElementById('chat-close');
const openChatButtons = document.querySelectorAll('[data-open-chat]');
const heroTargets = document.querySelectorAll('[data-tab-target]');
const productState = { product: 'flights', trip: 'roundtrip' };

const products = {
  stays: ['Boutique stay', 'Oceanfront resort', 'Downtown suite'],
  flights: ['Nonstop saver', 'Flexible fare', 'Best value roundtrip'],
  cars: ['Compact car', 'SUV upgrade', 'Luxury pickup'],
  packages: ['Flight + stay', 'Flight + car', 'Weekend getaway'],
  things: ['City tour', 'Museum pass', 'Adventure day'],
  cruises: ['Caribbean escape', 'Alaska sail', 'Mediterranean cruise'],
};

function renderResults() {
  const labels = products[productState.product] || products.flights;
  const tripLabel = productState.trip === 'roundtrip' ? 'Roundtrip' : productState.trip === 'oneway' ? 'One-way' : 'Multi-city';
  const route = `${fromInput.value || 'Your city'} → ${toInput.value || 'Any destination'}`;
  resultCards.innerHTML = labels.map((label, index) => `
    <article class="result-card">
      <span class="tag">${productState.product.toUpperCase()}</span>
      <h3>${label}</h3>
      <div class="price">$${productState.product === 'cars' ? 48 + index * 17 : 169 + index * 74}</div>
      <p>${tripLabel} · ${route}</p>
      <p>${productState.product === 'cars' ? 'Free cancellation available' : 'Smart choice for flexible plans'}</p>
    </article>
  `).join('');
}

function addMessage(text, role = 'assistant') {
  const message = document.createElement('div');
  message.className = `message ${role}`;
  message.innerHTML = `<div class="bubble"></div>`;
  message.querySelector('.bubble').textContent = text;
  chatLog.appendChild(message);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function respondToQuery(text) {
  const lower = text.toLowerCase();
  const origin = (lower.match(/from\s+([a-z ,.-]+)/i) || [])[1];
  const destination = (lower.match(/to\s+([a-z ,.-]+)/i) || [])[1];
  if (lower.includes('car')) return 'I can help with cars. Try the Cars tab, then I can suggest compact, SUV, or luxury options.';
  if (lower.includes('package')) return 'Packages are ready. I can bundle flight + stay or flight + car for the best value.';
  if (lower.includes('flight') || lower.includes('fly')) {
    if (origin && destination) {
      return `I found a flight-style search for ${origin.trim()} to ${destination.trim()}. Update the form and hit Search to see matching sample deals.`;
    }
    return 'Tell me your leaving-from and going-to cities, and I’ll shape the flight search for you.';
  }
  if (lower.includes('stay') || lower.includes('hotel')) return 'Stays are available. I can help you compare resort, boutique, and family-friendly options.';
  if (lower.includes('trip')) return 'I can help you plan the whole trip. Share a city pair, dates, and budget, and I’ll narrow it down.';
  return 'I can help with flights, cars, stays, packages, and trip planning. Try: "Find me a flight from Austin to Seattle next month."';
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((item) => item.classList.remove('active'));
    tab.classList.add('active');
    productState.product = tab.dataset.product;
    renderResults();
  });
});

modes.forEach((mode) => {
  mode.addEventListener('click', () => {
    modes.forEach((item) => item.classList.remove('active'));
    mode.classList.add('active');
    productState.trip = mode.dataset.trip;
    renderResults();
  });
});

swapButton.addEventListener('click', () => {
  const tmp = fromInput.value;
  fromInput.value = toInput.value;
  toInput.value = tmp;
  renderResults();
});

searchButton.addEventListener('click', () => {
  renderResults();
  openChat(`Searching ${productState.product} for ${fromInput.value || 'your origin'} to ${toInput.value || 'your destination'}.`);
});

quickBook.addEventListener('click', () => {
  productState.product = 'flights';
  document.querySelector('[data-product="flights"]').click();
  openChat('Let’s book a flight. Share where you are leaving from and where you want to go.');
});

heroTargets.forEach((button) => {
  button.addEventListener('click', () => {
    const target = button.dataset.tabTarget;
    const tab = document.querySelector(`[data-product="${target}"]`);
    if (tab) tab.click();
    document.querySelector('.search-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

function openChat(initialMessage) {
  chatPanel.classList.add('open');
  chatPanel.setAttribute('aria-hidden', 'false');
  if (initialMessage) addMessage(initialMessage, 'assistant');
}

function closeChat() {
  chatPanel.classList.remove('open');
  chatPanel.setAttribute('aria-hidden', 'true');
}

chatLauncher.addEventListener('click', () => openChat('Hi, I’m your travel assistant. Ask me about flights, cars, stays, or packages.'));
chatClose.addEventListener('click', closeChat);
openChatButtons.forEach((button) => button.addEventListener('click', () => openChat('How can I help with your trip today?')));

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  chatInput.value = '';
  window.setTimeout(() => addMessage(respondToQuery(text)), 250);
});

document.getElementById('bundle').addEventListener('change', (event) => {
  addMessage(event.target.checked
    ? 'Bundle mode enabled. I’ll bias suggestions toward flight + stay savings.'
    : 'Bundle mode disabled. I’ll show standalone travel options.', 'assistant');
});

renderResults();
addMessage('Welcome. Try the tabs, swap origin and destination, then ask me anything in chat.', 'assistant');
