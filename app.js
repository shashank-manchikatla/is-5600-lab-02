// app.js

// ===== Helpers (pure functions where possible) =====

/**
 * Render the left-hand user list and wire its click handler.
 */
function generateUserList(users, stocks) {
  const userList = document.querySelector('.user-list');
  if (!userList) return;

  // Clear previous render
  userList.innerHTML = '';

  // Create items
  users.forEach(({ user, id }) => {
    const li = document.createElement('li');
    li.textContent = `${user.lastname}, ${user.firstname}`;
    li.setAttribute('id', String(id));
    userList.appendChild(li);
  });

  // Event delegation for user clicks
  userList.onclick = (event) => handleUserListClick(event, users, stocks);
}

/**
 * When a user is clicked, populate the form and render portfolio.
 */
function handleUserListClick(event, users, stocks) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const userId = target.id;
  if (!userId) return;

  const userObj = users.find(u => String(u.id) === String(userId));
  if (!userObj) return;

  populateForm(userObj);
  renderPortfolio(userObj, stocks);
}

/**
 * Fill the user form inputs from the selected user object.
 */
function populateForm(data) {
  const { user, id } = data;
  const setVal = (sel, val = '') => {
    const el = document.querySelector(sel);
    if (el) el.value = val;
  };

  setVal('#userID', id);
  setVal('#firstname', user.firstname);
  setVal('#lastname', user.lastname);
  setVal('#address', user.address);
  setVal('#city', user.city);
  setVal('#email', user.email);
}

/**
 * Render portfolio rows (symbol, shares, View button) and wire click handler.
 */
function renderPortfolio(user, stocks) {
  const container = document.querySelector('.portfolio-list');
  if (!container) return;

  const { portfolio = [] } = user;

  // Clear previous render
  container.innerHTML = '';

  // Simple grid: Symbol | Shares | [View]
  portfolio.forEach(({ symbol, owned }) => {
    const row = document.createElement('div');
    row.className = 'portfolio-row';

    const symbolEl = document.createElement('p');
    symbolEl.textContent = symbol;

    const sharesEl = document.createElement('p');
    sharesEl.textContent = owned;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'View';
    btn.setAttribute('data-symbol', symbol);

    row.appendChild(symbolEl);
    row.appendChild(sharesEl);
    row.appendChild(btn);
    container.appendChild(row);
  });

  // Event delegation for "View" buttons
  container.onclick = (evt) => {
    const t = evt.target;
    if (t instanceof HTMLElement && t.tagName === 'BUTTON') {
      const symbol = t.getAttribute('data-symbol');
      if (symbol) viewStock(symbol, stocks);
    }
  };
}

/**
 * Display stock info panel for a given symbol.
 */
function viewStock(symbol, stocks) {
  const stockArea = document.querySelector('.stock-form');
  if (!stockArea) return;

  const stock = stocks.find(s => String(s.symbol) === String(symbol));
  if (!stock) return;

  const setText = (sel, text = '') => {
    const el = document.querySelector(sel);
    if (el) el.textContent = text;
  };

  setText('#stockName', stock.name);
  setText('#stockSector', stock.sector);
  setText('#stockIndustry', stock.subIndustry);
  setText('#stockAddress', stock.address);

  const logo = document.querySelector('#logo');
  if (logo && logo instanceof HTMLImageElement) {
    logo.src = `logos/${symbol}.svg`;
    logo.alt = `${symbol} logo`;
  }

  // If the panel is hidden by CSS, ensure it's visible
  stockArea.classList.remove('hidden');
}

/**
 * Update a user object in-place from form values and re-render list.
 */
function saveUser(users, stocks) {
  const id = document.querySelector('#userID')?.value;
  if (!id) return;

  // Find user index once
  const idx = users.findIndex(u => String(u.id) === String(id));
  if (idx === -1) return;

  const getVal = (sel) => document.querySelector(sel)?.value?.trim() ?? '';

  users[idx].user.firstname = getVal('#firstname');
  users[idx].user.lastname  = getVal('#lastname');
  users[idx].user.address   = getVal('#address');
  users[idx].user.city      = getVal('#city');
  users[idx].user.email     = getVal('#email');

  // Re-render user list so name changes reflect in the sidebar
  generateUserList(users, stocks);

  // Keep current selection visible (optional UX)
  populateForm(users[idx]);
  renderPortfolio(users[idx], stocks);
}

/**
 * Delete current user (by form id) and refresh the list and form.
 */
function deleteCurrentUser(users, stocks) {
  const id = document.querySelector('#userID')?.value;
  if (!id) return;

  const idx = users.findIndex(u => String(u.id) === String(id));
  if (idx === -1) return;

  users.splice(idx, 1);
  generateUserList(users, stocks);

  // Clear form and portfolio after deletion
  ['#userID', '#firstname', '#lastname', '#address', '#city', '#email'].forEach(sel => {
    const el = document.querySelector(sel);
    if (el) el.value = '';
  });
  const portfolioContainer = document.querySelector('.portfolio-list');
  if (portfolioContainer) portfolioContainer.innerHTML = '';

  const stockArea = document.querySelector('.stock-form');
  if (stockArea) stockArea.classList.add('hidden');
}

// ===== Main bootstrap =====

document.addEventListener('DOMContentLoaded', () => {
  // stockContent and userContent are injected by <script src="data/...js"> in index.html
  // They are JSON strings. Parse them into arrays of objects.
  const stocksData = JSON.parse(typeof stockContent !== 'undefined' ? stockContent : '[]');
  const userData   = JSON.parse(typeof userContent  !== 'undefined' ? userContent  : '[]');

  // Initial render
  generateUserList(userData, stocksData);

  // Wire Save and Delete
  const saveButton = document.querySelector('#saveButton');
  const deleteButton = document.querySelector('#deleteButton');

  if (saveButton) {
    saveButton.addEventListener('click', (event) => {
      event.preventDefault(); // keep form state
      saveUser(userData, stocksData);
    });
  }

  if (deleteButton) {
    deleteButton.addEventListener('click', (event) => {
      event.preventDefault(); // keep form state
      deleteCurrentUser(userData, stocksData);
    });
  }

  // Hide stock panel until first "View"
  const stockArea = document.querySelector('.stock-form');
  if (stockArea) stockArea.classList.add('hidden');
});
