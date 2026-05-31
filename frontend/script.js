const API_URL = 'http://localhost:5000/api';
let currentToken = null;
let currentResults = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  const savedToken = localStorage.getItem('authToken');
  if (savedToken) {
    currentToken = savedToken;
    showMainContainer();
  } else {
    showAuthContainer();
  }

  // Auth form listeners
  document.getElementById('loginFormElement').addEventListener('submit', handleLogin);
  document.getElementById('registerFormElement').addEventListener('submit', handleRegister);
  document.getElementById('scraperForm').addEventListener('submit', handleSearch);
});

// Toggle between login and register forms
function toggleForms() {
  document.getElementById('loginForm').classList.toggle('hidden');
  document.getElementById('registerForm').classList.toggle('hidden');
  clearAuthError();
}

// Handle login
async function handleLogin(e) {
  e.preventDefault();
  clearAuthError();

  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;

  if (!username || !password) {
    showAuthError('Username and password are required');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showAuthError(data.message || 'Login failed');
      return;
    }

    currentToken = data.token;
    localStorage.setItem('authToken', data.token);
    showMainContainer();
  } catch (error) {
    showAuthError(`Network error: ${error.message}`);
  }
}

// Handle register
async function handleRegister(e) {
  e.preventDefault();
  clearAuthError();

  const username = document.getElementById('regUsername').value;
  const password = document.getElementById('regPassword').value;

  if (!username || !password) {
    showAuthError('Username and password are required');
    return;
  }

  if (password.length < 6) {
    showAuthError('Password must be at least 6 characters');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (!response.ok) {
      showAuthError(data.message || 'Registration failed');
      return;
    }

    currentToken = data.token;
    localStorage.setItem('authToken', data.token);
    showMainContainer();
  } catch (error) {
    showAuthError(`Network error: ${error.message}`);
  }
}

// Handle search
async function handleSearch(e) {
  e.preventDefault();
  clearError();

  const formulaName = document.getElementById('formulaName').value.trim();

  if (!formulaName) {
    showError('Please enter a formula name');
    return;
  }

  await searchFormula(formulaName);
}

// Search formula
async function searchFormula(formulaName) {
  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('error').classList.add('hidden');
  document.getElementById('results').classList.add('hidden');
  document.getElementById('noResults').classList.add('hidden');

  try {
    const response = await fetch(`${API_URL}/scrape`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`
      },
      body: JSON.stringify({ formulaName })
    });

    const result = await response.json();

    document.getElementById('loading').classList.add('hidden');

    if (!response.ok) {
      if (response.status === 401) {
        logout();
        return;
      }
      showError(result.message || 'An error occurred');
      return;
    }

    if (result.data && result.data.length > 0) {
      currentResults = result.data;
      displayResults(result.data);
    } else {
      document.getElementById('noResults').classList.remove('hidden');
    }
  } catch (error) {
    document.getElementById('loading').classList.add('hidden');
    showError(`Network error: ${error.message}`);
  }
}

// Display results in table
function displayResults(data) {
  const tableBody = document.getElementById('tableBody');
  const resultCount = document.getElementById('resultCount');

  tableBody.innerHTML = '';
  resultCount.textContent = `${data.length} result${data.length !== 1 ? 's' : ''}`;

  data.forEach((item) => {
    const row = document.createElement('tr');
    const description = item.description
      ? item.description.substring(0, 50) + (item.description.length > 50 ? '...' : '')
      : 'N/A';

    row.innerHTML = `
      <td><strong>${escapeHtml(item.name)}</strong></td>
      <td>${escapeHtml(item.manufacturer)}</td>
      <td>${escapeHtml(item.price)}</td>
      <td>${escapeHtml(item.quantity)}</td>
      <td>${escapeHtml(description)}</td>
      <td><a href="${item.url}" target="_blank" rel="noopener noreferrer">View</a></td>
    `;
    tableBody.appendChild(row);
  });

  document.getElementById('results').classList.remove('hidden');
}

// Export to CSV
function exportToCSV() {
  if (currentResults.length === 0) {
    alert('No results to export');
    return;
  }

  const headers = ['Product Name', 'Manufacturer', 'Price', 'Quantity', 'Description', 'URL'];
  const rows = currentResults.map(item => [
    item.name,
    item.manufacturer,
    item.price,
    item.quantity,
    item.description,
    item.url
  ]);

  let csv = headers.join(',') + '\n';
  rows.forEach(row => {
    csv += row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',') + '\n';
  });

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `formula-results-${new Date().getTime()}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

// Reset form
function resetForm() {
  document.getElementById('scraperForm').reset();
  document.getElementById('results').classList.add('hidden');
  document.getElementById('noResults').classList.add('hidden');
  document.getElementById('error').classList.add('hidden');
  document.getElementById('formulaName').focus();
  currentResults = [];
}

// Logout
function logout() {
  currentToken = null;
  localStorage.removeItem('authToken');
  resetForm();
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('regUsername').value = '';
  document.getElementById('regPassword').value = '';
  document.getElementById('loginForm').classList.remove('hidden');
  document.getElementById('registerForm').classList.add('hidden');
  clearAuthError();
  showAuthContainer();
}

// Show main container
function showMainContainer() {
  document.getElementById('authContainer').classList.add('hidden');
  document.getElementById('mainContainer').classList.remove('hidden');
}

// Show auth container
function showAuthContainer() {
  document.getElementById('mainContainer').classList.add('hidden');
  document.getElementById('authContainer').classList.remove('hidden');
}

// Show error
function showError(message) {
  const errorDiv = document.getElementById('error');
  errorDiv.textContent = message;
  errorDiv.classList.remove('hidden');
}

function clearError() {
  document.getElementById('error').classList.add('hidden');
}

function showAuthError(message) {
  const errorDiv = document.getElementById('authError');
  errorDiv.textContent = message;
  errorDiv.classList.remove('hidden');
}

function clearAuthError() {
  document.getElementById('authError').classList.add('hidden');
}

// Escape HTML
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}
