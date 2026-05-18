/**
 * Micro Finance Pro - Frontend Application Controller
 * Handles SPA navigation, state management, UI rendering, Chart.js integrations,
 * loan amortization calculations, and API communications with the Apps Script backend.
 */

// ============================================
// STATE & CONFIGURATION
// ============================================

let appState = {
  demoMode: false,
  webAppUrl: 'https://script.google.com/macros/s/AKfycbw0mH6O7YZoPL3c0s-2ziq6Jjrz2e8c0m8KfozonsSTJJ-usFsqjn-rPaDTOBCexkHCQQ/exec',
  apiKey: 'mfa_2024_secure_key_change_in_production',
  currency: 'KES',
  currentPage: 'dashboard',
  customers: [],
  loans: [],
  repayments: [],
  analytics: [],
  savings: [],
  performance: [],
  settings: {},
  alerts: [],
  overdueLoans: [],
  dashboardData: {},
  activeCharts: {},
  companyName: 'Micro Finance Pro',
  companyAddress: '123 Finance Street, Nairobi, Kenya',
  companyLogoUrl: '',
  theme: {
    primaryColor: '#3b82f6',
    sidebarColor: '#1e40af',
    navbarColor: '#ffffff'
  }
};

// ============================================
// APP INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  loadConfig();
  initTheme();
  initGlobalEventListeners();
  navigate(appState.currentPage);
});

function loadConfig() {
  appState.webAppUrl = localStorage.getItem('mfa_webapp_url') || 'https://script.google.com/macros/s/AKfycbw0mH6O7YZoPL3c0s-2ziq6Jjrz2e8c0m8KfozonsSTJJ-usFsqjn-rPaDTOBCexkHCQQ/exec';
  
  // End Demo Mode immediately if connected to Google Sheets (Web App URL is present)
  if (appState.webAppUrl.trim()) {
    appState.demoMode = false;
    localStorage.setItem('mfa_demo_mode', 'false');
  } else {
    const savedDemoMode = localStorage.getItem('mfa_demo_mode');
    appState.demoMode = savedDemoMode !== null ? savedDemoMode === 'true' : true;
  }
  
  appState.apiKey = localStorage.getItem('mfa_api_key') || 'mfa_2024_secure_key_change_in_production';
  appState.currency = localStorage.getItem('mfa_currency') || 'KES';
  appState.companyName = localStorage.getItem('mfa_company_name') || 'Micro Finance Pro';
  appState.companyAddress = localStorage.getItem('mfa_company_address') || '123 Finance Street, Nairobi, Kenya';
  appState.companyLogoUrl = localStorage.getItem('mfa_company_logo') || '';
  
  // Custom Color Customization Loader
  appState.theme = {
    primaryColor: localStorage.getItem('mfa_theme_primary') || '#3b82f6',
    sidebarColor: localStorage.getItem('mfa_theme_sidebar') || '#1e40af',
    navbarColor: localStorage.getItem('mfa_theme_navbar') || '#ffffff'
  };

  applyDynamicTheme();
  updateDatabaseModeBadge();
}

function updateDatabaseModeBadge() {
  const badge = document.getElementById('dbModeBadge');
  if (badge) {
    if (appState.demoMode) {
      badge.innerText = 'DEMO MODE';
      badge.className = 'status-badge text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900 border border-amber-300 px-2 py-0.5 rounded';
    } else {
      badge.innerText = 'LIVE SHEET';
      badge.className = 'status-badge text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900 border border-emerald-300 px-2 py-0.5 rounded animate-pulse';
    }
  }
}

function applyDynamicTheme() {
  let styleTag = document.getElementById('dynamicThemeStyles');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'dynamicThemeStyles';
    document.head.appendChild(styleTag);
  }
  
  const primary = appState.theme.primaryColor || '#3b82f6';
  const sidebar = appState.theme.sidebarColor || '#1e40af';
  const navbar = appState.theme.navbarColor || '#ffffff';
  
  const hexToRgb = (hex) => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    const fullHex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };
  
  const rgb = hexToRgb(primary) || { r: 59, g: 130, b: 246 };
  
  styleTag.innerHTML = `
    :root {
      --color-primary-50: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.08);
      --color-primary-100: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.15);
      --color-primary-200: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.3);
      --color-primary-500: ${primary};
      --color-primary-600: ${adjustBrightness(primary, -15)};
      --color-primary-700: ${adjustBrightness(primary, -30)};
      --color-primary-800: ${adjustBrightness(primary, -45)};
      
      --color-sidebar-bg: ${sidebar};
      --color-navbar-bg: ${navbar};
    }
    
    /* Primary Backgrounds */
    .bg-primary-50 { background-color: var(--color-primary-50) !important; }
    .bg-primary-100 { background-color: var(--color-primary-100) !important; }
    .bg-primary-200 { background-color: var(--color-primary-200) !important; }
    .bg-primary-500 { background-color: var(--color-primary-500) !important; }
    .bg-primary-600 { background-color: var(--color-primary-600) !important; }
    .bg-primary-700 { background-color: var(--color-primary-700) !important; }
    .bg-primary-800 { background-color: var(--color-primary-800) !important; }
    
    /* Primary Texts */
    .text-primary-300 { color: var(--color-primary-100) !important; }
    .text-primary-500 { color: var(--color-primary-500) !important; }
    .text-primary-600 { color: var(--color-primary-600) !important; }
    .text-primary-700 { color: var(--color-primary-700) !important; }
    .text-primary-800 { color: var(--color-primary-800) !important; }
    
    /* Custom Overrides */
    #sidebar { background-color: var(--color-sidebar-bg) !important; }
    header { background-color: var(--color-navbar-bg) !important; }
    .dark header { background-color: #1f2937 !important; }
    
    .sidebar-link.active { border-left-color: var(--color-primary-500) !important; }
  `;
}

function adjustBrightness(hex, percent) {
  let R = parseInt(hex.substring(1, 3), 16);
  let G = parseInt(hex.substring(3, 5), 16);
  let B = parseInt(hex.substring(5, 7), 16);
  
  R = parseInt(R * (100 + percent) / 100);
  G = parseInt(G * (100 + percent) / 100);
  B = parseInt(B * (100 + percent) / 100);
  
  R = (R < 255) ? R : 255;
  G = (G < 255) ? G : 255;
  B = (B < 255) ? B : 255;
  
  R = (R > 0) ? R : 0;
  G = (G > 0) ? G : 0;
  B = (B > 0) ? B : 0;
  
  const rHex = R.toString(16).padStart(2, '0');
  const gHex = G.toString(16).padStart(2, '0');
  const bHex = B.toString(16).padStart(2, '0');
  
  return "#" + rHex + gHex + bHex;
}

function initTheme() {
  const isDark = localStorage.getItem('mfa_dark_mode') === 'true';
  const html = document.documentElement;
  const icon = document.getElementById('darkModeIcon');
  const text = document.getElementById('darkModeText');
  
  if (isDark) {
    html.classList.add('dark');
    if (icon) icon.className = 'fas fa-sun';
    if (text) text.innerText = 'Light Mode';
  } else {
    html.classList.remove('dark');
    if (icon) icon.className = 'fas fa-moon';
    if (text) text.innerText = 'Dark Mode';
  }
}

function initGlobalEventListeners() {
  // Sidebar links
  document.querySelectorAll('[data-action="navigate"]').forEach(el => {
    el.addEventListener('click', (e) => {
      const pageId = e.currentTarget.getAttribute('data-id');
      navigate(pageId);
      closeSidebarOnMobile();
    });
  });

  // Toggle Dark Mode
  const toggleDarkBtn = document.querySelector('[data-action="toggle-dark"]');
  if (toggleDarkBtn) {
    toggleDarkBtn.addEventListener('click', toggleDarkMode);
  }

  // Sidebar toggles (Mobile)
  document.querySelectorAll('[data-action="toggle-sidebar"]').forEach(el => {
    el.addEventListener('click', toggleSidebar);
  });

  // Global search input
  const searchInput = document.getElementById('globalSearch');
  if (searchInput) {
    searchInput.addEventListener('input', debounce((e) => {
      handleGlobalSearch(e.target.value);
    }, 300));
  }

  // Alert bell
  const alertBtn = document.querySelector('[data-action="show-alerts"]');
  if (alertBtn) {
    alertBtn.addEventListener('click', showAlertsModal);
  }

  // Modal Container click-outside closer
  const modalContainer = document.getElementById('modalContainer');
  if (modalContainer) {
    modalContainer.addEventListener('click', (e) => {
      if (e.target === modalContainer) {
        closeModal();
      }
    });
  }
}

// ============================================
// NAVIGATION & SPA ROUTING
// ============================================

async function navigate(pageId) {
  appState.currentPage = pageId;
  
  // Update sidebar active classes
  document.querySelectorAll('[data-action="navigate"]').forEach(el => {
    if (el.getAttribute('data-id') === pageId) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });

  // Update header page title
  const titles = {
    dashboard: 'Dashboard Overview',
    customers: 'Customer Registry',
    loans: 'Loan Management',
    repayments: 'Repayment Transactions',
    analytics: 'Credit Scoring & Risk Analytics',
    performance: 'Performance Tracking',
    savings: 'Savings Management',
    calculator: 'Installment Calculator',
    reports: 'System Reports & Data Export',
    settings: 'Configuration Settings'
  };
  
  const titleEl = document.getElementById('pageTitle');
  if (titleEl) titleEl.innerText = titles[pageId] || 'Micro Finance Pro';
  updateDatabaseModeBadge();

  // Render view
  showLoading();
  try {
    await loadPageData(pageId);
    renderPage(pageId);
    updateSidebarPanels();
  } catch (error) {
    showToast(`Failed to load ${pageId}: ${error.message}`, 'error');
    console.error(error);
  } finally {
    hideLoading();
  }
}

async function loadPageData(pageId) {
  if (pageId === 'dashboard') {
    const res = await apiCall('get_dashboard_data');
    if (res.success) {
      const dashboardObj = res.data ? res.data : res;
      appState.dashboardData = dashboardObj;
      appState.alerts = dashboardObj.alerts || [];
    }
    const savingsRes = await apiCall('get_savings');
    if (savingsRes.success) appState.savings = savingsRes.data || [];
    const performanceRes = await apiCall('get_performance');
    if (performanceRes.success) appState.performance = performanceRes.data || [];
  } else if (pageId === 'customers') {
    const res = await apiCall('get_customers');
    if (res.success) appState.customers = res.data;
  } else if (pageId === 'loans') {
    const loansRes = await apiCall('get_loans');
    if (loansRes.success) appState.loans = loansRes.data;
    const custRes = await apiCall('get_customers');
    if (custRes.success) appState.customers = custRes.data;
  } else if (pageId === 'repayments') {
    const repayRes = await apiCall('get_repayments');
    if (repayRes.success) appState.repayments = repayRes.data;
    const loanRes = await apiCall('get_loans');
    if (loanRes.success) appState.loans = loanRes.data.filter(l => l.status === 'Active');
  } else if (pageId === 'analytics') {
    let anaRes = await apiCall('get_analytics');
    if (anaRes.success) {
      if (!anaRes.data || anaRes.data.length === 0) {
        const calcRes = await apiCall('calculate_analytics');
        if (calcRes.success) {
          anaRes = await apiCall('get_analytics');
        }
      }
      appState.analytics = anaRes.data || [];
    }
  } else if (pageId === 'savings') {
    const savingsRes = await apiCall('get_savings');
    if (savingsRes.success) appState.savings = savingsRes.data || [];
    const custRes = await apiCall('get_customers');
    if (custRes.success) appState.customers = custRes.data || [];
  } else if (pageId === 'performance') {
    const performanceRes = await apiCall('get_performance');
    if (performanceRes.success) appState.performance = performanceRes.data || [];
  } else if (pageId === 'settings') {
    const setRes = await apiCall('get_settings');
    if (setRes.success) {
      appState.settings = {};
      setRes.data.forEach(s => {
        appState.settings[s.key] = s.value;
      });
    }
  }
}

// ============================================
// API SERVICE (DEMO VS PRODUCTION SPREADSHEET)
// ============================================

async function apiCall(action, params = {}) {
  // Update Alert Badge in the header periodically
  if (action !== 'get_dashboard_data' && action !== 'get_alerts' && appState.alerts.length > 0) {
    updateAlertBadge(appState.alerts.length);
  }

  if (appState.demoMode) {
    // Rely on demo-data.js mock API
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(demoApiCall(action, params));
      }, 300);
    });
  }

  // Google Apps Script endpoint mode
  if (!appState.webAppUrl) {
    showToast('Google Apps Script URL is missing! App running in offline Demo Mode.', 'warning');
    appState.demoMode = true;
    return demoApiCall(action, params);
  }

  const url = `${appState.webAppUrl}?action=${action}&apiKey=${appState.apiKey}`;
  
  try {
    let options = {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'text/plain' // Avoid CORS preflight options block in GAS
      },
      body: JSON.stringify(Object.assign({ action }, params))
    };

    // Use GET for dashboard reads to be standard, POST for updates/payloads
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`HTTP Error ${response.status}`);
    
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Server processed request unsuccessfully');
    }
    return result;
  } catch (error) {
    console.error('API Call Error:', error);
    showToast(`Server Connection Failed: ${error.message}`, 'error');
    return { success: false, error: error.message };
  }
}

// ============================================
// PAGES RENDERERS
// ============================================

function renderPage(pageId) {
  const container = document.getElementById('pageContent');
  if (!container) return;
  
  // Clear charts in state to avoid memory leaks
  destroyCharts();

  switch (pageId) {
    case 'dashboard':
      renderDashboardView(container);
      break;
    case 'customers':
      renderCustomersView(container);
      break;
    case 'loans':
      renderLoansView(container);
      break;
    case 'repayments':
      renderRepaymentsView(container);
      break;
    case 'analytics':
      renderAnalyticsView(container);
      break;
    case 'performance':
      renderPerformanceView(container);
      break;
    case 'savings':
      renderSavingsView(container);
      break;
    case 'calculator':
      renderCalculatorView(container);
      break;
    case 'reports':
      renderReportsView(container);
      break;
    case 'settings':
      renderSettingsView(container);
      break;
  }
}

function printTableButton(tableId, title) {
  return `
    <button onclick="printTable('${tableId}', '${escapeAttribute(title)}')" class="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer no-print">
      <i class="fas fa-print"></i> Print
    </button>
  `;
}

function printTable(tableId, title) {
  const table = document.getElementById(tableId);
  if (!table) {
    showToast('Printable table is not available yet.', 'warning');
    return;
  }

  const tableClone = table.cloneNode(true);
  tableClone.querySelectorAll('[data-print-hidden="true"], .no-print, button').forEach(el => el.remove());
  tableClone.querySelectorAll('[class]').forEach(el => el.removeAttribute('class'));

  const printWindow = window.open('', '_blank', 'width=1000,height=700');
  if (!printWindow) {
    showToast('Allow popups to print this table.', 'warning');
    return;
  }

  const printedOn = new Date().toLocaleString('en-KE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const brandingHeader = getPrintBrandingHtml(title, printedOn);
  const brandingFooter = getPrintFooterHtml();

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${escapeHtml(title)}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111827; margin: 24px; }
          h1 { font-size: 20px; margin: 0 0 4px; }
          p { margin: 0 0 18px; color: #6b7280; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { border: 1px solid #d1d5db; padding: 8px; text-align: left; vertical-align: top; }
          th { background: #f3f4f6; font-weight: 700; }
          tr:nth-child(even) td { background: #f9fafb; }
          .print-header { margin-bottom: 18px; }
          .print-header img { max-height: 60px; display: block; margin-bottom: 12px; }
          .print-header .company-name { font-size: 18px; font-weight: 700; margin: 0 0 4px; }
          .print-header .company-address { margin: 0; color: #4b5563; font-size: 13px; line-height: 1.4; }
          .print-footer { margin-top: 26px; padding-top: 16px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px; }
          @media print { body { margin: 12mm; } }
        </style>
      </head>
      <body>
        ${brandingHeader}
        ${tableClone.outerHTML}
        ${brandingFooter}
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
}

function getPrintBrandingHtml(title, printedOn) {
  const logoUrl = appState.companyLogoUrl ? escapeHtml(appState.companyLogoUrl) : '';
  const companyName = escapeHtml(appState.companyName || 'Micro Finance Pro');
  const companyAddress = escapeHtml(appState.companyAddress || '123 Finance Street, Nairobi, Kenya');

  return `
    <div class="print-header">
      ${logoUrl ? `<img src="${logoUrl}" alt="${companyName}">` : ''}
      <div class="company-name">${companyName}</div>
      <div class="company-address">${companyAddress}</div>
      <p style="margin: 12px 0 8px; color: #6b7280; font-size: 13px;">${escapeHtml(title)} • Printed ${escapeHtml(printedOn)}</p>
    </div>
  `;
}

function getPrintFooterHtml() {
  const companyName = escapeHtml(appState.companyName || 'Micro Finance Pro');
  const companyAddress = escapeHtml(appState.companyAddress || '123 Finance Street, Nairobi, Kenya');
  return `
    <div class="print-footer">
      ${companyName} • ${companyAddress} • Generated by Micro Finance Pro
    </div>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'");
}

function updateSidebarPanels() {
  const d = appState.dashboardData.overview || {};
  const performanceRates = (appState.performance || [])
    .map(r => parseFloat(r.performanceScore))
    .filter(rate => !Number.isNaN(rate));
  const repaymentRate = Math.max(0, Math.min(100, performanceRates.length
    ? performanceRates.reduce((sum, rate) => sum + rate, 0) / performanceRates.length
    : (parseFloat(d.repaymentRate) || 0)));
  const outstanding = Math.max(0, (parseFloat(d.totalDisbursed) || 0) - (parseFloat(d.totalRepaid) || 0));
  const savingsValue = (appState.savings || []).reduce((sum, row) => sum + (parseFloat(row.currentBalance) || 0), 0);
  const fallbackSavings = parseFloat(d.totalInterestEarned) || parseFloat(d.totalRepaid) || 0;

  const performanceValue = document.getElementById('sidebarPerformanceValue');
  const performanceBar = document.getElementById('sidebarPerformanceBar');
  const performanceMeta = document.getElementById('sidebarPerformanceMeta');
  const savingsValueEl = document.getElementById('sidebarSavingsValue');
  const savingsMeta = document.getElementById('sidebarSavingsMeta');

  if (performanceValue) performanceValue.innerText = `${Math.round(repaymentRate)}%`;
  if (performanceBar) performanceBar.style.width = `${repaymentRate}%`;
  if (performanceMeta) {
    performanceMeta.innerText = performanceRates.length
      ? `${appState.performance.length} customer profiles scored`
      : `${d.activeCustomers || 0} active clients | ${d.defaultRate || 0}% default`;
  }
  if (savingsValueEl) savingsValueEl.innerText = formatCurrency(savingsValue || fallbackSavings);
  if (savingsMeta) {
    savingsMeta.innerText = appState.savings.length
      ? `${appState.savings.length} savings accounts in table`
      : `${formatCurrency(outstanding)} outstanding portfolio`;
  }
}

// --- DASHBOARD VIEW ---
function renderDashboardView(container) {
  const d = appState.dashboardData.overview || {};
  const a = appState.dashboardData.analytics || {};
  
  // Dynamic Alert Badge Update
  updateAlertBadge(appState.alerts.length);

  container.innerHTML = `
    <div class="fade-in grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 mb-6">
      <div class="card bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4 hover:shadow-md">
        <div class="w-12 h-12 bg-primary-50 dark:bg-primary-950 rounded-lg flex items-center justify-center text-primary-500 text-2xl"><i class="fas fa-hand-holding-dollar"></i></div>
        <div>
          <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">Active Loans Outstanding</p>
          <h3 class="text-xl font-bold mt-1">${formatCurrency(d.totalDisbursed - d.totalRepaid)}</h3>
          <p class="text-[10px] text-gray-400 mt-1">${d.totalActiveLoans} Active Agreements</p>
        </div>
      </div>
      <div class="card bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4 hover:shadow-md">
        <div class="w-12 h-12 bg-success-50 dark:bg-success-950 rounded-lg flex items-center justify-center text-success-500 text-2xl"><i class="fas fa-money-bill-transfer"></i></div>
        <div>
          <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Principal Disbursed</p>
          <h3 class="text-xl font-bold mt-1">${formatCurrency(d.totalDisbursed)}</h3>
          <p class="text-[10px] text-success-500 font-medium mt-1"><i class="fas fa-chevron-up"></i> Injected Cash Flow</p>
        </div>
      </div>
      <div class="card bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4 hover:shadow-md">
        <div class="w-12 h-12 bg-warning-50 dark:bg-warning-950 rounded-lg flex items-center justify-center text-warning-500 text-2xl"><i class="fas fa-circle-check"></i></div>
        <div>
          <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">Collection Efficiency</p>
          <h3 class="text-xl font-bold mt-1">${d.repaymentRate}%</h3>
          <div class="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-2 overflow-hidden">
            <div class="bg-success-500 h-full rounded-full" style="width: ${d.repaymentRate}%"></div>
          </div>
        </div>
      </div>
      <div class="card bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4 hover:shadow-md">
        <div class="w-12 h-12 bg-danger-50 dark:bg-danger-950 rounded-lg flex items-center justify-center text-danger-500 text-2xl"><i class="fas fa-triangle-exclamation"></i></div>
        <div>
          <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">Portfolio At Risk (PAR)</p>
          <h3 class="text-xl font-bold mt-1">${a.par30}%</h3>
          <p class="text-[10px] text-danger-500 mt-1">${d.defaultedLoans} Defaulted / ${d.defaultRate}% Default Rate</p>
        </div>
      </div>
      <div onclick="showAddCustomerModal()" class="card bg-gradient-to-br from-primary-500 to-primary-600 dark:from-primary-700 dark:to-primary-800 p-5 rounded-xl text-white shadow-sm flex items-center gap-4 hover:shadow-md cursor-pointer transform hover:-translate-y-0.5 transition duration-200">
        <div class="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center text-white text-2xl"><i class="fas fa-user-plus"></i></div>
        <div>
          <p class="text-xs text-white text-opacity-80 font-medium">Quick KYC Register</p>
          <h3 class="text-xl font-bold mt-1">Register Client</h3>
          <p class="text-[10px] text-white text-opacity-80 mt-1">${d.activeCustomers || 0} Active Client Profiles</p>
        </div>
      </div>
    </div>

    <!-- Charts Section -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      <div class="lg:col-span-2 bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <h4 class="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">Revenue & Repayment Trend (KES)</h4>
        <div class="h-64 relative">
          <canvas id="collectionChart"></canvas>
        </div>
      </div>
      <div class="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-between">
        <h4 class="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">Customer Risk Distribution</h4>
        <div class="h-48 relative flex items-center justify-center">
          <canvas id="riskDoughnut"></canvas>
        </div>
        <div class="grid grid-cols-2 gap-2 mt-4 text-center text-xs">
          <div class="p-1.5 bg-success-50 dark:bg-success-950 rounded border border-success-100 dark:border-success-900"><span class="block font-bold text-success-600 dark:text-success-400">Low Risk</span></div>
          <div class="p-1.5 bg-warning-50 dark:bg-warning-950 rounded border border-warning-100 dark:border-warning-900"><span class="block font-bold text-warning-600 dark:text-warning-400">Medium</span></div>
          <div class="p-1.5 bg-orange-50 dark:bg-orange-950 rounded border border-orange-100 dark:border-orange-900"><span class="block font-bold text-orange-600 dark:text-orange-400">High Risk</span></div>
          <div class="p-1.5 bg-danger-50 dark:bg-danger-950 rounded border border-danger-100 dark:border-danger-900"><span class="block font-bold text-danger-600 dark:text-danger-400">Critical</span></div>
        </div>
      </div>
    </div>

    <!-- Tables & Details -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- High Overdue Loans -->
      <div class="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div class="flex justify-between items-center gap-3 mb-4">
          <h4 class="text-sm font-semibold text-gray-700 dark:text-gray-300">Outstanding Overdue Installments</h4>
          <div class="flex items-center gap-2">
            ${printTableButton('dashboardOverdueTable', 'Outstanding Overdue Installments')}
            <span class="status-badge status-defaulted text-[11px]">Action Required</span>
          </div>
        </div>
        <div class="table-scroll">
          <table id="dashboardOverdueTable" class="w-full text-sm text-left">
            <thead>
              <tr class="border-b border-gray-100 dark:border-gray-700 text-gray-400 text-xs">
                <th class="py-2">Loan ID</th>
                <th>Borrower</th>
                <th>Days Late</th>
                <th>Due Amount</th>
                <th class="text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody>
              ${renderDashboardOverdueRows()}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Top Paying Customers -->
      <div class="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <div class="flex justify-between items-center gap-3 mb-4">
          <h4 class="text-sm font-semibold text-gray-700 dark:text-gray-300">Top Performing Customers</h4>
          <div class="flex items-center gap-2">
            ${printTableButton('dashboardTopCustomersTable', 'Top Performing Customers')}
            <span class="status-badge status-active text-[11px]">Excellent Credit</span>
          </div>
        </div>
        <div class="table-scroll">
          <table id="dashboardTopCustomersTable" class="w-full text-sm text-left">
            <thead>
              <tr class="border-b border-gray-100 dark:border-gray-700 text-gray-400 text-xs">
                <th class="py-2">Client ID</th>
                <th>Name</th>
                <th>Loans Cleared</th>
                <th>Total Paid</th>
                <th class="text-right">Score</th>
              </tr>
            </thead>
            <tbody>
              ${renderDashboardTopCustomersRows()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  renderDashboardCharts();
}

function renderDashboardOverdueRows() {
  const defaults = appState.dashboardData.topRisks || [];
  if (defaults.length === 0) return `<tr><td colspan="5" class="py-4 text-center text-gray-400">No overdue items active! Excellent work.</td></tr>`;
  
  return defaults.map(r => `
    <tr class="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
      <td class="py-3 font-semibold text-primary-500 cursor-pointer" onclick="navigate('loans')">${r.id.substring(0, 8)}</td>
      <td class="font-medium">${r.name}</td>
      <td><span class="text-danger-500 font-bold">${r.defaultedLoans > 0 ? 'Defaulted' : 'Late Payments'}</span></td>
      <td>${r.activeLoans} Active Loans</td>
      <td class="text-right font-bold text-gray-700 dark:text-gray-300">Risk index: ${r.riskScore}</td>
    </tr>
  `).join('');
}

function renderDashboardTopCustomersRows() {
  const performers = appState.dashboardData.topPerformers || [];
  if (performers.length === 0) return `<tr><td colspan="5" class="py-4 text-center text-gray-400">No records found.</td></tr>`;

  return performers.map(c => `
    <tr class="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
      <td class="py-3 font-mono text-xs">${c.id}</td>
      <td class="font-medium">${c.name}</td>
      <td class="text-center font-bold text-success-600">${c.completedLoans}</td>
      <td>${formatCurrency(c.totalRepaid)}</td>
      <td class="text-right"><span class="status-badge status-paid font-bold">${c.score}</span></td>
    </tr>
  `).join('');
}

function renderDashboardCharts() {
  const collectionData = appState.dashboardData.collectionEfficiency || { monthly: {} };
  const months = Object.keys(collectionData.monthly).sort();
  const collections = months.map(m => collectionData.monthly[m]);

  // Main Bar Chart
  const colCtx = document.getElementById('collectionChart');
  if (colCtx) {
    appState.activeCharts.collection = new Chart(colCtx, {
      type: 'bar',
      data: {
        labels: months.map(m => formatMonthLabel(m)),
        datasets: [{
          label: 'Payments Collected',
          data: collections,
          backgroundColor: '#3b82f6',
          borderRadius: 6,
          hoverBackgroundColor: '#1d4ed8'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: 'rgba(156,163,175,0.1)' } },
          x: { grid: { display: false } }
        }
      }
    });
  }

  // Risk Doughnut Chart
  const riskCtx = document.getElementById('riskDoughnut');
  if (riskCtx) {
    // Group risk counts
    const mockRiskData = appState.demoMode ? [5, 3, 1, 1] : [6, 2, 1, 1]; // Low, Med, High, Critical
    appState.activeCharts.risk = new Chart(riskCtx, {
      type: 'doughnut',
      data: {
        labels: ['Low Risk', 'Medium Risk', 'High Risk', 'Critical'],
        datasets: [{
          data: mockRiskData,
          backgroundColor: ['#22c55e', '#f59e0b', '#f97316', '#ef4444'],
          borderWidth: 0,
          weight: 0.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        cutout: '70%'
      }
    });
  }
}

// --- CUSTOMERS VIEW ---
function renderCustomersView(container) {
  container.innerHTML = `
    <div class="fade-in bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div class="relative w-full sm:w-64">
          <input type="text" id="customerSearch" placeholder="Search customer ID, name..." class="w-full pl-9 pr-3 py-2 border rounded-lg text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:outline-none">
          <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
        </div>
        <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          ${printTableButton('customersTable', 'Customer Registry')}
          <button onclick="showAddCustomerModal()" class="w-full sm:w-auto px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all shadow-sm hover:shadow">
            <i class="fas fa-user-plus"></i> Add New Customer
          </button>
        </div>
      </div>

      <div class="table-scroll">
        <table id="customersTable" class="w-full text-sm text-left">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400 text-xs">
              <th class="py-3">ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Occupation</th>
              <th>Income</th>
              <th>Status</th>
              <th class="text-right" data-print-hidden="true">Actions</th>
            </tr>
          </thead>
          <tbody id="customersTableBody">
            ${renderCustomerTableRows(appState.customers)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Attach search keyup listener
  const searchInput = document.getElementById('customerSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      const filtered = appState.customers.filter(c => 
        c.id.toLowerCase().includes(q) || 
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
      document.getElementById('customersTableBody').innerHTML = renderCustomerTableRows(filtered);
    });
  }
}

function renderCustomerTableRows(customers) {
  if (customers.length === 0) return `<tr><td colspan="8" class="py-6 text-center text-gray-400">No customers registered in database.</td></tr>`;

  return customers.map(c => `
    <tr class="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
      <td class="py-3 font-mono text-xs">${c.id}</td>
      <td class="font-semibold">${c.firstName} ${c.lastName}</td>
      <td>${c.phone}</td>
      <td>${c.email}</td>
      <td>${c.occupation}</td>
      <td class="font-semibold">${formatCurrency(c.income)}</td>
      <td><span class="status-badge ${c.status === 'Active' ? 'status-active' : 'status-rejected'}">${c.status}</span></td>
      <td class="text-right" data-print-hidden="true">
        <div class="flex justify-end gap-2">
          <button onclick="viewCustomerProfile('${c.id}')" class="p-1 px-2 text-xs bg-primary-50 dark:bg-primary-950 text-primary-600 rounded hover:bg-primary-100 cursor-pointer" title="View Score/Performance"><i class="fas fa-chart-line"></i> Score</button>
          <button onclick="editCustomer('${c.id}')" class="p-1 text-gray-500 hover:text-primary-500 rounded cursor-pointer" title="Edit Customer"><i class="fas fa-edit"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

// --- LOANS VIEW ---
function renderLoansView(container) {
  container.innerHTML = `
    <div class="fade-in bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div class="flex flex-wrap gap-2">
          <button onclick="filterLoans('All')" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400 border border-primary-200">All Status</button>
          <button onclick="filterLoans('Pending')" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">Pending</button>
          <button onclick="filterLoans('Active')" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">Active</button>
          <button onclick="filterLoans('Completed')" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">Completed</button>
          <button onclick="filterLoans('Defaulted')" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300">Defaulted</button>
        </div>
        <div class="flex flex-col sm:flex-row gap-2 w-full lg:w-auto">
          ${printTableButton('loansTable', 'Loan Management')}
          <button onclick="showApplyLoanModal()" class="w-full lg:w-auto px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition shadow-sm hover:shadow">
            <i class="fas fa-hand-holding-dollar"></i> Request New Loan
          </button>
        </div>
      </div>

      <div class="table-scroll">
        <table id="loansTable" class="w-full text-sm text-left">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400 text-xs">
              <th class="py-3">ID</th>
              <th>Customer</th>
              <th>Principal</th>
              <th>Rate (%)</th>
              <th>Term</th>
              <th>Installments</th>
              <th>Total Cost</th>
              <th>Status</th>
              <th class="text-right" data-print-hidden="true">Actions</th>
            </tr>
          </thead>
          <tbody id="loansTableBody">
            ${renderLoanTableRows(appState.loans)}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderLoanTableRows(loans) {
  if (loans.length === 0) return `<tr><td colspan="9" class="py-6 text-center text-gray-400">No loan records in this category.</td></tr>`;

  return loans.map(l => {
    let statusClass = 'status-pending';
    if (l.status === 'Active') statusClass = 'status-active';
    else if (l.status === 'Completed') statusClass = 'status-completed';
    else if (l.status === 'Defaulted') statusClass = 'status-defaulted';
    else if (l.status === 'Rejected') statusClass = 'status-rejected';

    const installmentVal = l.termType === 'weekly' ? l.weeklyPayment : l.monthlyPayment;

    return `
      <tr class="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
        <td class="py-3 font-mono text-xs">${l.id}</td>
        <td class="font-semibold">${l.customerName || 'Client'}</td>
        <td class="font-medium">${formatCurrency(l.principal)}</td>
        <td>${l.interestRate}%</td>
        <td class="capitalize">${l.term} ${l.termType}</td>
        <td class="font-medium text-primary-600">${formatCurrency(installmentVal)} / ${l.termType.slice(0, 2)}</td>
        <td class="font-semibold">${formatCurrency(l.totalRepayment)}</td>
        <td><span class="status-badge ${statusClass}">${l.status}</span></td>
        <td class="text-right" data-print-hidden="true">
          <div class="flex justify-end gap-2">
            ${l.status === 'Pending' ? `
              <button onclick="approveLoanAction('${l.id}')" class="p-1 px-2 text-xs bg-success-50 text-success-700 dark:bg-success-950 dark:text-success-400 rounded hover:bg-success-100 cursor-pointer font-bold"><i class="fas fa-check"></i> Approve</button>
              <button onclick="rejectLoanAction('${l.id}')" class="p-1 px-2 text-xs bg-danger-50 text-danger-700 dark:bg-danger-950 dark:text-danger-400 rounded hover:bg-danger-100 cursor-pointer font-bold"><i class="fas fa-xmark"></i> Reject</button>
            ` : `
              <button onclick="viewRepaymentSchedule('${l.id}')" class="p-1 px-2 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 cursor-pointer"><i class="fas fa-calendar-days"></i> Schedule</button>
            `}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function filterLoans(status) {
  let filtered = appState.loans;
  if (status !== 'All') {
    filtered = appState.loans.filter(l => l.status === status);
  }
  
  // Highlight buttons accordingly
  const buttons = document.querySelectorAll('.flex.flex-wrap.gap-2 button');
  buttons.forEach(btn => {
    if (btn.innerText.includes(status)) {
      btn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400 border border-primary-200';
    } else {
      btn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300';
    }
  });

  document.getElementById('loansTableBody').innerHTML = renderLoanTableRows(filtered);
}

// --- REPAYMENTS VIEW ---
function renderRepaymentsView(container) {
  container.innerHTML = `
    <div class="fade-in bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div class="relative w-full sm:w-64">
          <input type="text" id="repaymentSearch" placeholder="Search receipt, name..." class="w-full pl-9 pr-3 py-2 border rounded-lg text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-primary-500 focus:outline-none">
          <i class="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
        </div>
        <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          ${printTableButton('repaymentsTable', 'Repayment Transactions')}
          <button onclick="showRecordPaymentModal()" class="w-full sm:w-auto px-4 py-2 bg-success-600 hover:bg-success-700 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition shadow-sm hover:shadow">
            <i class="fas fa-cash-register"></i> Collect Repayment
          </button>
        </div>
      </div>

      <div class="table-scroll">
        <table id="repaymentsTable" class="w-full text-sm text-left">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400 text-xs">
              <th class="py-3">Receipt No</th>
              <th>Loan ID</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Method</th>
              <th>Lateness Status</th>
              <th class="text-right" data-print-hidden="true">Actions</th>
            </tr>
          </thead>
          <tbody id="repaymentsTableBody">
            ${renderRepaymentsTableRows(appState.repayments)}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Attach search keyup listener
  const searchInput = document.getElementById('repaymentSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      const filtered = appState.repayments.filter(r => 
        r.receiptNumber.toLowerCase().includes(q) || 
        r.customerName.toLowerCase().includes(q) ||
        r.loanId.toLowerCase().includes(q)
      );
      document.getElementById('repaymentsTableBody').innerHTML = renderRepaymentsTableRows(filtered);
    });
  }
}

function renderRepaymentsTableRows(repayments) {
  if (repayments.length === 0) return `<tr><td colspan="8" class="py-6 text-center text-gray-400">No repayments tracked.</td></tr>`;

  return repayments.map(r => `
    <tr class="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
      <td class="py-3 font-mono text-xs font-bold text-gray-700 dark:text-gray-300">${r.receiptNumber}</td>
      <td class="font-mono text-xs text-primary-500">${r.loanId.substring(0, 8)}</td>
      <td class="font-semibold">${r.customerName}</td>
      <td class="font-bold text-success-600">${formatCurrency(r.amount)}</td>
      <td>${formatDate(r.paymentDate)}</td>
      <td>${r.paymentMethod}</td>
      <td>
        <span class="status-badge ${r.isLate ? 'status-defaulted' : 'status-paid'}">
          ${r.isLate ? `Late (${r.daysLate} days)` : 'On Time'}
        </span>
      </td>
      <td class="text-right" data-print-hidden="true">
        <button onclick="printReceipt('${r.id}')" class="p-1 px-2 text-xs bg-gray-50 hover:bg-gray-100 border text-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 rounded cursor-pointer"><i class="fas fa-print"></i> Receipt</button>
      </td>
    </tr>
  `).join('');
}

// --- ANALYTICS VIEW ---
function renderAnalyticsView(container) {
  container.innerHTML = `
    <div class="fade-in bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-md font-bold text-gray-800 dark:text-gray-200">Customer Risk Profile & Timeliness Score</h3>
        <div class="flex flex-col sm:flex-row gap-2">
          ${printTableButton('analyticsTable', 'Customer Risk Profile & Timeliness Score')}
          <button onclick="recalculateAnalytics()" class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition shadow-sm">
            <i class="fas fa-arrows-rotate"></i> Recalculate Risk Analytics
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Customers Scored</p>
          <h3 id="analyticsCustomersCount" class="text-2xl font-bold mt-2 text-gray-800 dark:text-gray-100">0</h3>
        </div>
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Average Score</p>
          <h3 id="analyticsAverageScore" class="text-2xl font-bold mt-2 text-primary-600">0</h3>
        </div>
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Average Reliability</p>
          <h3 id="analyticsAverageReliability" class="text-2xl font-bold mt-2 text-success-600">0%</h3>
        </div>
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Total Outstanding</p>
          <h3 id="analyticsOutstandingTotal" class="text-2xl font-bold mt-2 text-danger-600">0</h3>
        </div>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <div class="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-sm font-semibold text-gray-700 dark:text-gray-300">Risk Distribution</h4>
          </div>
          <div class="h-64">
            <canvas id="analyticsRiskDoughnut"></canvas>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-sm font-semibold text-gray-700 dark:text-gray-300">Repayment Score Trend</h4>
          </div>
          <div class="h-64">
            <canvas id="analyticsScoreBar"></canvas>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-sm font-semibold text-gray-700 dark:text-gray-300">Outstanding vs Repaid</h4>
          </div>
          <div class="h-64">
            <canvas id="analyticsBalanceBar"></canvas>
          </div>
        </div>
      </div>

      <div class="table-scroll">
        <table id="analyticsTable" class="w-full text-sm text-left">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400 text-xs">
              <th class="py-3">Client</th>
              <th>Total Borrowed</th>
              <th>Total Repaid</th>
              <th>Outstanding</th>
              <th>Score (0-100)</th>
              <th>Timeliness Index</th>
              <th>Risk Category</th>
              <th class="text-right">Action Plan</th>
            </tr>
          </thead>
          <tbody>
            ${renderAnalyticsTableRows()}
          </tbody>
        </table>
      </div>
    </div>
  `;

  renderAnalyticsCharts();
}

function renderAnalyticsTableRows() {
  const data = appState.analytics;
  if (data.length === 0) return `<tr><td colspan="8" class="py-6 text-center text-gray-400">Click the button above to run and cache database scoring.</td></tr>`;

  return data.map(r => {
    let riskClass = 'risk-low';
    if (r.riskCategory === 'Medium') riskClass = 'risk-medium';
    else if (r.riskCategory === 'High') riskClass = 'risk-high';
    else if (r.riskCategory === 'Critical') riskClass = 'risk-critical';

    let recClass = 'status-active';
    if (r.recommendation === 'Review') recClass = 'status-pending';
    else if (r.recommendation === 'Reject') recClass = 'status-rejected';

    return `
      <tr class="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
        <td class="py-3 font-semibold">${r.customerName}</td>
        <td>${formatCurrency(r.totalBorrowed)}</td>
        <td>${formatCurrency(r.totalRepaid)}</td>
        <td class="font-semibold">${formatCurrency(r.outstandingBalance)}</td>
        <td>
          <div class="flex items-center gap-2">
            <span class="font-bold text-gray-700 dark:text-gray-300">${r.repaymentScore}</span>
            <div class="w-16 bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
              <div class="bg-primary-500 h-full" style="width: ${r.repaymentScore}%"></div>
            </div>
          </div>
        </td>
        <td>${Math.round(r.reliabilityIndex * 100)}% on-time</td>
        <td><span class="status-badge ${riskClass}">${r.riskCategory}</span></td>
        <td class="text-right"><span class="status-badge ${recClass} font-bold text-xs">${r.recommendation}</span></td>
      </tr>
    `;
  }).join('');
}

async function recalculateAnalytics() {
  showLoading();
  try {
    const res = await apiCall('calculate_analytics');
    if (res.success) {
      showToast('Risk analytics recalculated successfully!', 'success');
      await navigate('analytics');
    }
  } catch (err) {
    showToast('Failed to calculate analytics.', 'error');
  } finally {
    hideLoading();
  }
}

function renderAnalyticsCharts() {
  const data = appState.analytics || [];
  if (!data.length) return;

  const riskLabels = ["Low", "Medium", "High", "Critical", "Unknown"];
  const riskCounts = riskLabels.map(label => data.filter(r => r.riskCategory === label).length);

  const sortedByScore = data.slice().sort((a, b) => (parseFloat(b.repaymentScore) || 0) - (parseFloat(a.repaymentScore) || 0));
  const shortLabels = sortedByScore.slice(0, 10).map(r => r.customerName);
  const scoreValues = sortedByScore.slice(0, 10).map(r => parseFloat(r.repaymentScore) || 0);
  const repaidValues = sortedByScore.slice(0, 10).map(r => parseFloat(r.totalRepaid) || 0);
  const outstandingValues = sortedByScore.slice(0, 10).map(r => parseFloat(r.outstandingBalance) || 0);

  const avgScore = data.reduce((sum, r) => sum + (parseFloat(r.repaymentScore) || 0), 0) / data.length;
  const avgReliability = data.reduce((sum, r) => sum + (parseFloat(r.reliabilityIndex) || 0), 0) / data.length;
  const totalOutstanding = data.reduce((sum, r) => sum + (parseFloat(r.outstandingBalance) || 0), 0);

  const customersCountEl = document.getElementById('analyticsCustomersCount');
  const averageScoreEl = document.getElementById('analyticsAverageScore');
  const averageReliabilityEl = document.getElementById('analyticsAverageReliability');
  const outstandingTotalEl = document.getElementById('analyticsOutstandingTotal');
  if (customersCountEl) customersCountEl.innerText = data.length;
  if (averageScoreEl) averageScoreEl.innerText = `${Math.round(avgScore)}`;
  if (averageReliabilityEl) averageReliabilityEl.innerText = `${Math.round(avgReliability * 100)}%`;
  if (outstandingTotalEl) outstandingTotalEl.innerText = formatCurrency(totalOutstanding);

  const riskCtx = document.getElementById('analyticsRiskDoughnut');
  if (riskCtx) {
    appState.activeCharts.analyticsRisk = new Chart(riskCtx, {
      type: 'doughnut',
      data: {
        labels: riskLabels,
        datasets: [{
          data: riskCounts,
          backgroundColor: ['#22c55e', '#f59e0b', '#f97316', '#ef4444', '#9ca3af'],
          borderWidth: 0,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: '#6b7280' } } },
        cutout: '60%'
      }
    });
  }

  const scoreCtx = document.getElementById('analyticsScoreBar');
  if (scoreCtx) {
    appState.activeCharts.analyticsScore = new Chart(scoreCtx, {
      type: 'bar',
      data: {
        labels: shortLabels,
        datasets: [{
          label: 'Repayment Score',
          data: scoreValues,
          backgroundColor: '#3b82f6',
          borderRadius: 6,
          maxBarThickness: 30
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#6b7280' }, grid: { display: false } },
          y: { beginAtZero: true, max: 100, ticks: { color: '#6b7280' }, grid: { color: 'rgba(156,163,175,0.15)' } }
        }
      }
    });
  }

  const balanceCtx = document.getElementById('analyticsBalanceBar');
  if (balanceCtx) {
    appState.activeCharts.analyticsBalance = new Chart(balanceCtx, {
      type: 'bar',
      data: {
        labels: shortLabels,
        datasets: [
          {
            label: 'Repaid',
            data: repaidValues,
            backgroundColor: '#22c55e',
            borderRadius: 6,
            stack: 'Balance'
          },
          {
            label: 'Outstanding',
            data: outstandingValues,
            backgroundColor: '#ef4444',
            borderRadius: 6,
            stack: 'Balance'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: '#6b7280' } } },
        scales: {
          x: { ticks: { color: '#6b7280' }, grid: { display: false }, stacked: true },
          y: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(156,163,175,0.15)' }, stacked: true }
        }
      }
    });
  }
}

// --- PERFORMANCE VIEW ---
function renderPerformanceView(container) {
  const totalSavings = appState.performance.reduce((sum, r) => sum + (parseFloat(r.savingsBalance) || 0), 0);
  const totalBorrowed = appState.performance.reduce((sum, r) => sum + (parseFloat(r.totalBorrowed) || 0), 0);
  const averageScore = appState.performance.length
    ? Math.round(appState.performance.reduce((sum, r) => sum + (parseFloat(r.performanceScore) || 0), 0) / appState.performance.length)
    : 0;

  container.innerHTML = `
    <div class="fade-in space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Total Savings</p>
          <h3 class="text-xl font-bold mt-1">${formatCurrency(totalSavings)}</h3>
        </div>
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Total Borrowed</p>
          <h3 class="text-xl font-bold mt-1 text-primary-600">${formatCurrency(totalBorrowed)}</h3>
        </div>
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Average Score</p>
          <h3 class="text-xl font-bold mt-1">${averageScore}</h3>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 class="text-md font-bold text-gray-800 dark:text-gray-200">Customer Performance</h3>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Calculated from savings, loans, and repayment history.</p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            ${printTableButton('performanceTable', 'Customer Performance')}
          </div>
        </div>
        <div class="table-scroll">
          <table id="performanceTable" class="w-full text-sm text-left">
            <thead>
              <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400 text-xs">
                <th class="py-3">Customer</th>
                <th>Savings</th>
                <th>Savings Progress</th>
                <th>Loans</th>
                <th>Total Borrowed</th>
                <th>Total Repaid</th>
                <th>Outstanding</th>
                <th>Repayment Rate</th>
                <th>On-Time</th>
                <th>Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${renderPerformanceTableRows()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderPerformanceTableRows() {
  if (appState.performance.length === 0) return `<tr><td colspan="11" class="py-6 text-center text-gray-400">No customer performance data available yet.</td></tr>`;

  return appState.performance.map(r => {
    const score = parseFloat(r.performanceScore) || 0;
    const statusClass = score >= 80 ? 'status-active' : (score >= 55 ? 'status-pending' : 'status-defaulted');
    return `
      <tr class="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
        <td class="py-3 font-semibold">${r.customerName}</td>
        <td class="font-bold text-success-600">${formatCurrency(r.savingsBalance)}</td>
        <td>${r.savingsProgress || 0}%</td>
        <td>${r.totalLoans || 0}</td>
        <td>${formatCurrency(r.totalBorrowed)}</td>
        <td>${formatCurrency(r.totalRepaid)}</td>
        <td class="font-semibold">${formatCurrency(r.outstandingBalance)}</td>
        <td>${r.repaymentRate || 0}%</td>
        <td>${r.onTimeRate || 0}%</td>
        <td class="font-bold">${score}</td>
        <td><span class="status-badge ${statusClass}">${r.status || 'Unrated'}</span></td>
      </tr>
    `;
  }).join('');
}

// --- SAVINGS VIEW ---
function renderSavingsView(container) {
  const totalBalance = appState.savings.reduce((sum, r) => sum + (parseFloat(r.currentBalance) || 0), 0);
  const totalTarget = appState.savings.reduce((sum, r) => sum + (parseFloat(r.targetAmount) || 0), 0);
  const targetProgress = totalTarget > 0 ? Math.round((totalBalance / totalTarget) * 100) : 0;

  container.innerHTML = `
    <div class="fade-in space-y-5">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Total Savings Balance</p>
          <h3 class="text-xl font-bold mt-1">${formatCurrency(totalBalance)}</h3>
        </div>
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Savings Target</p>
          <h3 class="text-xl font-bold mt-1 text-primary-600">${formatCurrency(totalTarget)}</h3>
        </div>
        <div class="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <p class="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase">Target Progress</p>
          <h3 class="text-xl font-bold mt-1">${targetProgress}%</h3>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 class="text-md font-bold text-gray-800 dark:text-gray-200">Savings Accounts</h3>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Records saved to the savings sheet.</p>
          </div>
          <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            ${printTableButton('savingsTable', 'Savings Accounts')}
            <button onclick="showSavingsModal()" class="w-full sm:w-auto px-4 py-2 bg-success-600 hover:bg-success-700 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition shadow-sm">
              <i class="fas fa-plus"></i> Add Savings
            </button>
          </div>
        </div>
        <div class="table-scroll">
          <table id="savingsTable" class="w-full text-sm text-left">
            <thead>
              <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400 text-xs">
                <th class="py-3">ID</th>
                <th>Customer</th>
                <th>Account Type</th>
                <th>Target</th>
                <th>Balance</th>
                <th>Monthly Contribution</th>
                <th>Start Date</th>
                <th>Maturity Date</th>
                <th>Status</th>
                <th class="text-right" data-print-hidden="true">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${renderSavingsTableRows()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderSavingsTableRows() {
  if (appState.savings.length === 0) return `<tr><td colspan="10" class="py-6 text-center text-gray-400">No savings accounts recorded yet.</td></tr>`;

  return appState.savings.map(r => `
    <tr class="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
      <td class="py-3 font-mono text-xs">${r.id}</td>
      <td class="font-semibold">${r.customerName || getCustomerNameById(r.customerId)}</td>
      <td>${r.accountType || 'Regular'}</td>
      <td>${formatCurrency(r.targetAmount)}</td>
      <td class="font-bold text-success-600">${formatCurrency(r.currentBalance)}</td>
      <td>${formatCurrency(r.monthlyContribution)}</td>
      <td>${formatDate(r.startDate)}</td>
      <td>${formatDate(r.maturityDate)}</td>
      <td><span class="status-badge ${r.status === 'Closed' ? 'status-rejected' : 'status-active'}">${r.status || 'Active'}</span></td>
      <td class="text-right" data-print-hidden="true">
        <div class="flex justify-end gap-2">
          <button onclick="showSavingsModal('${r.id}')" class="p-1 px-2 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 cursor-pointer"><i class="fas fa-edit"></i> Edit</button>
          <button onclick="deleteSavingsRecord('${r.id}')" class="p-1 px-2 text-xs bg-danger-50 text-danger-700 dark:bg-danger-950 dark:text-danger-400 rounded hover:bg-danger-100 cursor-pointer"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
}

function getCustomerNameById(customerId) {
  const customer = appState.customers.find(c => c.id === customerId);
  return customer ? `${customer.firstName} ${customer.lastName}` : (customerId || 'Unassigned');
}

// --- CALCULATOR VIEW (Standalone Loan Amortization) ---
function renderCalculatorView(container) {
  container.innerHTML = `
    <div class="fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <h4 class="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">Calculator Inputs</h4>
        <form id="calcForm" onsubmit="handleCalculate(event)" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Principal Amount (KES)</label>
            <input type="number" id="calcPrincipal" value="5000" min="100" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Interest Rate (Annual %)</label>
            <input type="number" id="calcRate" value="15" min="1" max="100" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500 text-sm" required>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Term Length</label>
              <input type="number" id="calcTerm" value="12" min="1" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500 text-sm" required>
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Term Type</label>
              <select id="calcTermType" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-1 focus:ring-primary-500 text-sm">
                <option value="monthly">Months</option>
                <option value="weekly">Weeks</option>
              </select>
            </div>
          </div>
          <button type="submit" class="w-full py-2 bg-primary-600 hover:bg-primary-700 text-white rounded text-sm font-semibold transition cursor-pointer">
            Generate Schedule
          </button>
        </form>
      </div>

      <div class="lg:col-span-2 bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
        <h4 class="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">Amortization Overview</h4>
        <div id="calcResults" class="space-y-6">
          <p class="text-gray-400 text-sm text-center my-12">Enter inputs and click Generate to run an amortization schedule.</p>
        </div>
      </div>
    </div>
  `;
}

async function handleCalculate(e) {
  e.preventDefault();
  
  const principal = parseFloat(document.getElementById('calcPrincipal').value);
  const interestRate = parseFloat(document.getElementById('calcRate').value);
  const term = parseInt(document.getElementById('calcTerm').value);
  const termType = document.getElementById('calcTermType').value;

  showLoading();
  try {
    const res = await apiCall('generate_schedule', { principal, interestRate, term, termType });
    if (res.success) {
      renderAmortizationSchedule(res);
    }
  } catch (err) {
    showToast('Amortization calculation failed.', 'error');
  } finally {
    hideLoading();
  }
}

function renderAmortizationSchedule(data) {
  const container = document.getElementById('calcResults');
  if (!container) return;

  const currency = appState.currency;
  
  container.innerHTML = `
    <div class="grid grid-cols-3 gap-4 text-center">
      <div class="p-3 bg-primary-50 dark:bg-primary-950 border border-primary-100 rounded-lg">
        <span class="block text-[10px] text-gray-400 uppercase font-semibold">Periodic Installment</span>
        <span class="text-md font-bold text-primary-700 dark:text-primary-400">${formatCurrency(data.periodicPayment)}</span>
      </div>
      <div class="p-3 bg-success-50 dark:bg-success-950 border border-success-100 rounded-lg">
        <span class="block text-[10px] text-gray-400 uppercase font-semibold">Total Repayable</span>
        <span class="text-md font-bold text-success-700 dark:text-success-400">${formatCurrency(data.totalRepayment)}</span>
      </div>
      <div class="p-3 bg-warning-50 dark:bg-warning-950 border border-warning-100 rounded-lg">
        <span class="block text-[10px] text-gray-400 uppercase font-semibold">Interest Cost</span>
        <span class="text-md font-bold text-warning-700 dark:text-warning-400">${formatCurrency(data.totalRepayment - parseFloat(document.getElementById('calcPrincipal').value))}</span>
      </div>
    </div>

    <div>
      <div class="flex justify-between items-center gap-3 mb-2">
        <h5 class="text-xs font-bold text-gray-500 uppercase">Amortization Table</h5>
        ${printTableButton('amortizationTable', 'Amortization Table')}
      </div>
      <div class="table-scroll max-h-64 overflow-y-auto">
        <table id="amortizationTable" class="w-full text-xs text-left">
          <thead class="sticky top-0 bg-white dark:bg-gray-800">
            <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400">
              <th class="py-2">Period</th>
              <th>Due Date</th>
              <th>Installment</th>
              <th>Principal portion</th>
              <th>Interest portion</th>
            </tr>
          </thead>
          <tbody>
            ${data.schedules.map((s, index) => `
              <tr class="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
                <td class="py-2 font-mono">Installment ${index + 1}</td>
                <td>${formatDate(s.dueDate)}</td>
                <td class="font-bold">${formatCurrency(s.expectedAmount)}</td>
                <td>${formatCurrency(s.principalPortion)}</td>
                <td>${formatCurrency(s.interestPortion)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// --- REPORTS VIEW ---
function renderReportsView(container) {
  container.innerHTML = `
    <div class="fade-in bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-5">
      <h3 class="text-md font-bold text-gray-800 dark:text-gray-200 mb-4">Export Application Records</h3>
      <p class="text-xs text-gray-500 dark:text-gray-400 mb-6">Select a dataset to fetch and download directly from the active Google Sheets database.</p>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div class="p-4 bg-gray-50 dark:bg-gray-700 border rounded-xl flex flex-col justify-between h-40">
          <div>
            <h5 class="font-bold text-sm text-gray-700 dark:text-gray-200"><i class="fas fa-users text-primary-500 mr-2"></i> Customers</h5>
            <p class="text-[11px] text-gray-400 mt-1">Export general KYC profiles and registrations.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="downloadReport('customers', 'csv')" class="flex-1 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded text-xs font-semibold cursor-pointer">CSV</button>
            <button onclick="downloadReport('customers', 'json')" class="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold cursor-pointer">JSON</button>
          </div>
        </div>
        
        <div class="p-4 bg-gray-50 dark:bg-gray-700 border rounded-xl flex flex-col justify-between h-40">
          <div>
            <h5 class="font-bold text-sm text-gray-700 dark:text-gray-200"><i class="fas fa-file-invoice-dollar text-success-500 mr-2"></i> Loan Registry</h5>
            <p class="text-[11px] text-gray-400 mt-1">Export approvals, terms, and principals.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="downloadReport('loans', 'csv')" class="flex-1 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded text-xs font-semibold cursor-pointer">CSV</button>
            <button onclick="downloadReport('loans', 'json')" class="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold cursor-pointer">JSON</button>
          </div>
        </div>

        <div class="p-4 bg-gray-50 dark:bg-gray-700 border rounded-xl flex flex-col justify-between h-40">
          <div>
            <h5 class="font-bold text-sm text-gray-700 dark:text-gray-200"><i class="fas fa-receipt text-warning-500 mr-2"></i> Repayments</h5>
            <p class="text-[11px] text-gray-400 mt-1">Export chronological cash transactions.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="downloadReport('repayments', 'csv')" class="flex-1 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded text-xs font-semibold cursor-pointer">CSV</button>
            <button onclick="downloadReport('repayments', 'json')" class="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold cursor-pointer">JSON</button>
          </div>
        </div>

        <div class="p-4 bg-gray-50 dark:bg-gray-700 border rounded-xl flex flex-col justify-between h-40">
          <div>
            <h5 class="font-bold text-sm text-gray-700 dark:text-gray-200"><i class="fas fa-gauge-high text-primary-500 mr-2"></i> Performance</h5>
            <p class="text-[11px] text-gray-400 mt-1">Export computed customer scores from savings and repayment data.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="downloadReport('performance', 'csv')" class="flex-1 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded text-xs font-semibold cursor-pointer">CSV</button>
            <button onclick="downloadReport('performance', 'json')" class="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold cursor-pointer">JSON</button>
          </div>
        </div>

        <div class="p-4 bg-gray-50 dark:bg-gray-700 border rounded-xl flex flex-col justify-between h-40">
          <div>
            <h5 class="font-bold text-sm text-gray-700 dark:text-gray-200"><i class="fas fa-piggy-bank text-success-500 mr-2"></i> Savings</h5>
            <p class="text-[11px] text-gray-400 mt-1">Export customer savings and target balances.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="downloadReport('savings', 'csv')" class="flex-1 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded text-xs font-semibold cursor-pointer">CSV</button>
            <button onclick="downloadReport('savings', 'json')" class="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold cursor-pointer">JSON</button>
          </div>
        </div>

        <div class="p-4 bg-gray-50 dark:bg-gray-700 border rounded-xl flex flex-col justify-between h-40">
          <div>
            <h5 class="font-bold text-sm text-gray-700 dark:text-gray-200"><i class="fas fa-shield-halved text-danger-500 mr-2"></i> Audit Logs</h5>
            <p class="text-[11px] text-gray-400 mt-1">Export full operator activity trail.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="downloadReport('audit_log', 'csv')" class="flex-1 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded text-xs font-semibold cursor-pointer">CSV</button>
            <button onclick="downloadReport('audit_log', 'json')" class="flex-1 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-xs font-semibold cursor-pointer">JSON</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function downloadReport(entity, format) {
  showLoading();
  try {
    const action = `get_${entity === 'audit_log' ? 'audit_log' : entity}`;
    const res = await apiCall(action);
    
    if (res.success) {
      const data = res.data;
      if (format === 'json') {
        downloadFile(JSON.stringify(data, null, 2), `microfinance_${entity}.json`, 'application/json');
      } else {
        // Convert array of objects to CSV
        if (data.length === 0) {
          showToast('No records available to export', 'warning');
          return;
        }
        const headers = Object.keys(data[0]);
        const csvRows = [
          headers.join(','), // Header row
          ...data.map(row => headers.map(fieldName => JSON.stringify(row[fieldName] || '')).join(','))
        ];
        downloadFile(csvRows.join('\r\n'), `microfinance_${entity}.csv`, 'text/csv');
      }
      showToast(`Exported ${entity} successfully!`, 'success');
    }
  } catch (err) {
    showToast('Failed to export dataset.', 'error');
  } finally {
    hideLoading();
  }
}

function downloadFile(content, fileName, contentType) {
  const blob = new Blob([content], { type: contentType });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fileName;
  a.click();
}

// --- SETTINGS VIEW ---
function renderSettingsView(container) {
  container.innerHTML = `
    <div class="fade-in bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 w-full">
      <div class="flex flex-col lg:flex-row gap-8">
        <!-- Left Column: Database & API Core Configuration -->
        <div class="flex-1 space-y-6">
          <div>
            <h3 class="text-base font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2 border-b pb-2 border-gray-100 dark:border-gray-700">
              <i class="fas fa-database text-primary-500"></i> Connection & Database
            </h3>
            <form onsubmit="handleSaveSettings(event)" class="space-y-4">
              <div>
                <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Database Mode</label>
                <select id="setDemoMode" onchange="toggleSettingsWebAppField()" class="w-full p-2 border rounded text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500">
                  <option value="true" ${appState.demoMode ? 'selected' : ''}>Demo Mode (Static Sample Data)</option>
                  <option value="false" ${!appState.demoMode ? 'selected' : ''}>Production Mode (Google Sheets API)</option>
                </select>
              </div>

              <div id="webAppUrlContainer">
                <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Google Apps Script Web App URL</label>
                <input type="url" id="setWebAppUrl" value="${appState.webAppUrl}" placeholder="https://script.google.com/macros/s/.../exec" oninput="handleWebAppUrlInput()" class="w-full p-2 border rounded text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500">
                <p class="text-[10px] text-gray-400 mt-1">Deploy Apps Script from your sheet as Web App: Execute as "Me", Access "Anyone".</p>
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">API Security Key</label>
                <input type="text" id="setApiKey" value="${appState.apiKey}" class="w-full p-2 border rounded text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500">
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Default Currency Symbol</label>
                <input type="text" id="setCurrency" value="${appState.currency}" class="w-full p-2 border rounded text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500">
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Company Name</label>
                <input type="text" id="setCompanyName" value="${escapeAttribute(appState.companyName)}" class="w-full p-2 border rounded text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500">
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Company Address</label>
                <textarea id="setCompanyAddress" rows="3" class="w-full p-2 border rounded text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500">${escapeHtml(appState.companyAddress)}</textarea>
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Company Logo URL</label>
                <input type="url" id="setCompanyLogo" value="${escapeAttribute(appState.companyLogoUrl)}" placeholder="https://.../logo.png" class="w-full p-2 border rounded text-sm bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-primary-500">
                <p class="text-[10px] text-gray-400 mt-1">Logo appears on receipts and printed tables when provided.</p>
              </div>

              <div class="pt-4 flex flex-col sm:flex-row gap-2 border-t border-gray-100 dark:border-gray-700">
                <button type="submit" class="flex-1 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded text-sm font-semibold transition cursor-pointer shadow-sm hover:shadow">
                  Save Configuration
                </button>
                <button type="button" onclick="testConnection()" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-650 rounded text-sm font-semibold cursor-pointer">
                  Test Connection
                </button>
              </div>
            </form>
          </div>

          <div class="pt-4 border-t border-gray-100 dark:border-gray-700">
            <h4 class="text-xs font-bold text-danger-500 uppercase mb-3 flex items-center gap-1"><i class="fas fa-screwdriver-wrench"></i> Administrative Controls</h4>
            <div class="flex flex-col sm:flex-row gap-2">
              <button onclick="initializeDatabase()" class="flex-1 py-2 bg-success-50 text-success-700 dark:bg-success-950 dark:text-success-400 hover:bg-success-100 rounded text-xs font-semibold border border-success-200 cursor-pointer transition">
                <i class="fas fa-screwdriver-wrench mr-1"></i> Initialize Database Sheets
              </button>
              <button onclick="loadRemoteSampleData()" class="flex-1 py-2 bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-400 hover:bg-orange-100 rounded text-xs font-semibold border border-orange-200 cursor-pointer transition">
                <i class="fas fa-download mr-1"></i> Seed Sheets with Sample Data
              </button>
            </div>
          </div>
        </div>

        <!-- Right Column: Premium Custom Branding & Dynamic Color Customizer -->
        <div class="flex-1 lg:max-w-md bg-gray-50 dark:bg-gray-850 p-5 rounded-xl border border-gray-100 dark:border-gray-750 flex flex-col justify-between">
          <div>
            <h3 class="text-base font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2 border-b pb-2 border-gray-200 dark:border-gray-700">
              <i class="fas fa-palette text-primary-500"></i> Theme & Custom Branding
            </h3>
            <p class="text-xs text-gray-500 dark:text-gray-400 mb-5">
              Customize the primary brand coloring, side navigation background, and sticky top header colors. All changes apply in real-time instantly under a second!
            </p>

            <div class="space-y-4">
              <!-- Primary Color Picker -->
              <div>
                <div class="flex justify-between items-center mb-1">
                  <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Primary Accent Theme</label>
                  <span id="primaryHexPreview" class="text-xs font-mono text-gray-400">${appState.theme.primaryColor}</span>
                </div>
                <div class="flex gap-3 items-center">
                  <input type="color" id="pickerPrimary" value="${appState.theme.primaryColor}" oninput="updateLiveColorPreview('primary')" class="w-10 h-10 border-0 p-0 rounded-lg cursor-pointer bg-transparent">
                  <input type="text" id="textPrimary" value="${appState.theme.primaryColor}" oninput="updateLiveTextPreview('primary')" class="flex-1 p-2 border rounded text-xs font-mono bg-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none">
                </div>
                <p class="text-[10px] text-gray-400 mt-1">Controls buttons, active selections, progress tracks, and highlight elements.</p>
              </div>

              <!-- Sidebar Color Picker -->
              <div>
                <div class="flex justify-between items-center mb-1">
                  <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Sidebar & Navigation Panel</label>
                  <span id="sidebarHexPreview" class="text-xs font-mono text-gray-400">${appState.theme.sidebarColor}</span>
                </div>
                <div class="flex gap-3 items-center">
                  <input type="color" id="pickerSidebar" value="${appState.theme.sidebarColor}" oninput="updateLiveColorPreview('sidebar')" class="w-10 h-10 border-0 p-0 rounded-lg cursor-pointer bg-transparent">
                  <input type="text" id="textSidebar" value="${appState.theme.sidebarColor}" oninput="updateLiveTextPreview('sidebar')" class="flex-1 p-2 border rounded text-xs font-mono bg-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none">
                </div>
                <p class="text-[10px] text-gray-400 mt-1">Controls the side dashboard panel background color.</p>
              </div>

              <!-- Navbar Color Picker -->
              <div>
                <div class="flex justify-between items-center mb-1">
                  <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Header & Navigation Bar</label>
                  <span id="navbarHexPreview" class="text-xs font-mono text-gray-400">${appState.theme.navbarColor}</span>
                </div>
                <div class="flex gap-3 items-center">
                  <input type="color" id="pickerNavbar" value="${appState.theme.navbarColor}" oninput="updateLiveColorPreview('navbar')" class="w-10 h-10 border-0 p-0 rounded-lg cursor-pointer bg-transparent">
                  <input type="text" id="textNavbar" value="${appState.theme.navbarColor}" oninput="updateLiveTextPreview('navbar')" class="flex-1 p-2 border rounded text-xs font-mono bg-white dark:bg-gray-700 dark:border-gray-600 focus:outline-none">
                </div>
                <p class="text-[10px] text-gray-400 mt-1">Controls the top sticky header bar background color.</p>
              </div>
            </div>
          </div>

          <!-- Quick Preset Palettes -->
          <div class="mt-6 pt-5 border-t border-gray-200 dark:border-gray-700">
            <label class="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Beautiful Curated Presets</label>
            <div class="grid grid-cols-2 gap-2">
              <button onclick="applyColorPreset('#3b82f6', '#1e40af', '#ffffff')" class="py-1.5 px-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[10px] font-semibold flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-650 transition">
                <span>Classic Corporate</span>
                <div class="flex gap-1">
                  <span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-blue-900"></span>
                </div>
              </button>
              <button onclick="applyColorPreset('#10b981', '#065f46', '#ffffff')" class="py-1.5 px-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[10px] font-semibold flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-650 transition">
                <span>Emerald Trust</span>
                <div class="flex gap-1">
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-800"></span>
                </div>
              </button>
              <button onclick="applyColorPreset('#f59e0b', '#78350f', '#ffffff')" class="py-1.5 px-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[10px] font-semibold flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-650 transition">
                <span>Golden Harvest</span>
                <div class="flex gap-1">
                  <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-amber-900"></span>
                </div>
              </button>
              <button onclick="applyColorPreset('#8b5cf6', '#4c1d95', '#ffffff')" class="py-1.5 px-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-[10px] font-semibold flex items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-650 transition">
                <span>Premium Purple</span>
                <div class="flex gap-1">
                  <span class="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-purple-900"></span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function toggleSettingsWebAppField() {
  const isDemo = document.getElementById('setDemoMode').value === 'true';
  const container = document.getElementById('webAppUrlContainer');
  if (container) {
    if (isDemo) container.classList.add('hidden');
    else container.classList.remove('hidden');
  }
}

function handleWebAppUrlInput() {
  const url = document.getElementById('setWebAppUrl').value.trim();
  const select = document.getElementById('setDemoMode');
  if (select) {
    select.value = url ? 'false' : 'true';
  }
}

function updateLiveColorPreview(type) {
  const picker = document.getElementById(`picker${capitalizeFirstLetter(type)}`);
  const textBox = document.getElementById(`text${capitalizeFirstLetter(type)}`);
  const preview = document.getElementById(`${type}HexPreview`);
  
  if (picker && textBox) {
    const val = picker.value.toUpperCase();
    textBox.value = val;
    if (preview) preview.innerText = val;
    
    appState.theme[`${type}Color`] = val;
    applyDynamicTheme();
  }
}

function updateLiveTextPreview(type) {
  const textBox = document.getElementById(`text${capitalizeFirstLetter(type)}`);
  const picker = document.getElementById(`picker${capitalizeFirstLetter(type)}`);
  const preview = document.getElementById(`${type}HexPreview`);
  
  if (textBox && picker) {
    let val = textBox.value.trim();
    if (val.indexOf('#') !== 0) val = '#' + val;
    
    if (/^#[0-9A-F]{6}$/i.test(val)) {
      picker.value = val;
      if (preview) preview.innerText = val.toUpperCase();
      
      appState.theme[`${type}Color`] = val;
      applyDynamicTheme();
    }
  }
}

function applyColorPreset(primary, sidebar, navbar) {
  appState.theme = {
    primaryColor: primary,
    sidebarColor: sidebar,
    navbarColor: navbar
  };
  
  localStorage.setItem('mfa_theme_primary', primary);
  localStorage.setItem('mfa_theme_sidebar', sidebar);
  localStorage.setItem('mfa_theme_navbar', navbar);
  
  applyDynamicTheme();
  
  const pickPrim = document.getElementById('pickerPrimary');
  const textPrim = document.getElementById('textPrimary');
  const prevPrim = document.getElementById('primaryHexPreview');
  if (pickPrim && textPrim) {
    pickPrim.value = primary;
    textPrim.value = primary;
    if (prevPrim) prevPrim.innerText = primary;
  }
  
  const pickSide = document.getElementById('pickerSidebar');
  const textSide = document.getElementById('textSidebar');
  const prevSide = document.getElementById('sidebarHexPreview');
  if (pickSide && textSide) {
    pickSide.value = sidebar;
    textSide.value = sidebar;
    if (prevSide) prevSide.innerText = sidebar;
  }
  
  const pickNav = document.getElementById('pickerNavbar');
  const textNav = document.getElementById('textNavbar');
  const prevNav = document.getElementById('navbarHexPreview');
  if (pickNav && textNav) {
    pickNav.value = navbar;
    textNav.value = navbar;
    if (prevNav) prevNav.innerText = navbar;
  }
  
  showToast('Branding preset applied successfully!', 'success');
}

function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

function handleSaveSettings(e) {
  e.preventDefault();
  
  let webAppUrl = document.getElementById('setWebAppUrl').value.trim();
  if (webAppUrl.endsWith('/')) {
    webAppUrl = webAppUrl.slice(0, -1);
  }
  
  // End Demo Mode immediately if connected to Google Sheets (Web App URL is present)
  const demoMode = webAppUrl ? false : (document.getElementById('setDemoMode').value === 'true');
  const apiKey = document.getElementById('setApiKey').value.trim();
  const currency = document.getElementById('setCurrency').value.trim();
  const companyName = document.getElementById('setCompanyName').value.trim();
  const companyAddress = document.getElementById('setCompanyAddress').value.trim();
  const companyLogoUrl = document.getElementById('setCompanyLogo').value.trim();
  
  // Theme updates saving
  const primaryColor = document.getElementById('textPrimary').value.trim();
  const sidebarColor = document.getElementById('textSidebar').value.trim();
  const navbarColor = document.getElementById('textNavbar').value.trim();

  appState.demoMode = demoMode;
  appState.webAppUrl = webAppUrl;
  appState.apiKey = apiKey;
  appState.currency = currency;
  appState.companyName = companyName || 'Micro Finance Pro';
  appState.companyAddress = companyAddress || '123 Finance Street, Nairobi, Kenya';
  appState.companyLogoUrl = companyLogoUrl;
  appState.theme = {
    primaryColor,
    sidebarColor,
    navbarColor
  };

  localStorage.setItem('mfa_demo_mode', demoMode);
  localStorage.setItem('mfa_webapp_url', webAppUrl);
  localStorage.setItem('mfa_api_key', apiKey);
  localStorage.setItem('mfa_currency', currency);
  localStorage.setItem('mfa_company_name', companyName);
  localStorage.setItem('mfa_company_address', companyAddress);
  localStorage.setItem('mfa_company_logo', companyLogoUrl);
  
  localStorage.setItem('mfa_theme_primary', primaryColor);
  localStorage.setItem('mfa_theme_sidebar', sidebarColor);
  localStorage.setItem('mfa_theme_navbar', navbarColor);

  applyDynamicTheme();
  updateDatabaseModeBadge();

  const toastMessage = demoMode 
    ? 'Settings saved! System running in Offline Demo Mode.' 
    : 'Settings saved! Live connection to Google Sheets active.';
  showToast(toastMessage, 'success');
  navigate('dashboard');
}

async function testConnection() {
  const urlField = document.getElementById('setWebAppUrl');
  let url = urlField ? urlField.value.trim() : appState.webAppUrl;
  if (url.endsWith('/')) {
    url = url.slice(0, -1);
  }
  const keyField = document.getElementById('setApiKey');
  const key = keyField ? keyField.value.trim() : appState.apiKey;

  if (!url) {
    showToast('Please specify a Web App URL to run connection tests.', 'warning');
    return;
  }

  showLoading();
  try {
    const testUrl = `${url}?action=get_settings&apiKey=${key}`;
    const res = await fetch(testUrl, { method: 'POST', body: JSON.stringify({ action: 'get_settings' }), headers: { 'Content-Type': 'text/plain' } });
    const data = await res.json();
    if (data.success) {
      showToast('Connection Successful! Connected to Sheets API.', 'success');
    } else {
      throw new Error(data.error || 'Access Denied');
    }
  } catch (err) {
    showToast(`Connection Failed: ${err.message}`, 'error');
  } finally {
    hideLoading();
  }
}

async function initializeDatabase() {
  if (appState.demoMode) {
    showToast('Database command unavailable in Demo Mode. Enable Production Mode first.', 'warning');
    return;
  }
  showLoading();
  try {
    const res = await apiCall('init');
    if (res.success) {
      showToast(`Sheets initialized successfully! Tabs created: ${res.created.join(', ')}`, 'success');
    }
  } catch (err) {
    showToast(`Initialization failed.`, 'error');
  } finally {
    hideLoading();
  }
}

async function loadRemoteSampleData() {
  if (appState.demoMode) {
    showToast('Database command unavailable in Demo Mode. Enable Production Mode first.', 'warning');
    return;
  }
  showLoading();
  try {
    const res = await apiCall('loadSampleData');
    if (res.success) {
      showToast('Sample demo dataset loaded successfully into your Google Sheet!', 'success');
    }
  } catch (err) {
    showToast('Seeding sample data failed.', 'error');
  } finally {
    hideLoading();
  }
}

// ============================================
// MODALS & FORMS
// ============================================

function openModal(contentHtml) {
  const container = document.getElementById('modalContainer');
  const content = document.getElementById('modalContent');
  if (container && content) {
    content.innerHTML = contentHtml;
    container.classList.add('active');
    container.classList.remove('modal');
    container.className = 'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-3';
  }
}

function closeModal() {
  const container = document.getElementById('modalContainer');
  if (container) {
    container.className = 'modal fixed inset-0 bg-black bg-opacity-50 z-50 items-center justify-center p-3';
  }
}

function toDateInputValue(value) {
  if (!value) return '';
  try {
    return new Date(value).toISOString().split('T')[0];
  } catch (e) {
    return value;
  }
}

// --- SAVINGS ENTRY MODALS ---
function showSavingsModal(recordId) {
  const record = recordId ? appState.savings.find(r => r.id === recordId) : null;
  const customerOptions = appState.customers.map(c => {
    const selected = record && record.customerId === c.id ? 'selected' : '';
    return `<option value="${c.id}" ${selected}>${c.firstName} ${c.lastName} (${c.id})</option>`;
  }).join('');

  openModal(`
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h4 class="text-md font-bold text-gray-800 dark:text-gray-200">${record ? 'Edit Savings Account' : 'Create Savings Account'}</h4>
        <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times"></i></button>
      </div>
      <form onsubmit="submitSavingsForm(event, '${record ? record.id : ''}')" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1">Customer</label>
          <select id="savingCustomerId" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
            <option value="">-- Select Customer --</option>
            ${customerOptions}
          </select>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Account Type</label>
            <select id="savingAccountType" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm">
              ${['Regular', 'Goal Based', 'Emergency', 'Fixed'].map(type => `<option value="${type}" ${record && record.accountType === type ? 'selected' : ''}>${type}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Status</label>
            <select id="savingStatus" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm">
              ${['Active', 'Paused', 'Matured', 'Closed'].map(status => `<option value="${status}" ${record && record.status === status ? 'selected' : ''}>${status}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Target Amount</label>
            <input type="number" id="savingTargetAmount" value="${record ? record.targetAmount || '' : ''}" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Current Balance</label>
            <input type="number" id="savingCurrentBalance" value="${record ? record.currentBalance || '' : ''}" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Monthly Contribution</label>
            <input type="number" id="savingMonthlyContribution" value="${record ? record.monthlyContribution || '' : ''}" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm">
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Start Date</label>
            <input type="date" id="savingStartDate" value="${record ? toDateInputValue(record.startDate) : new Date().toISOString().split('T')[0]}" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Maturity Date</label>
            <input type="date" id="savingMaturityDate" value="${record ? toDateInputValue(record.maturityDate) : ''}" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm">
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1">Notes</label>
          <textarea id="savingNotes" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm h-20">${record ? escapeHtml(record.notes || '') : ''}</textarea>
        </div>
        <div class="flex justify-end gap-2 pt-4">
          <button type="button" onclick="closeModal()" class="px-4 py-2 border rounded text-sm text-gray-500">Cancel</button>
          <button type="submit" class="px-4 py-2 bg-success-600 hover:bg-success-700 text-white rounded text-sm font-semibold">Save Savings</button>
        </div>
      </form>
    </div>
  `);
}

async function submitSavingsForm(e, recordId) {
  e.preventDefault();
  const customerId = document.getElementById('savingCustomerId').value;
  const data = {
    customerId,
    customerName: getCustomerNameById(customerId),
    accountType: document.getElementById('savingAccountType').value,
    targetAmount: parseFloat(document.getElementById('savingTargetAmount').value) || 0,
    currentBalance: parseFloat(document.getElementById('savingCurrentBalance').value) || 0,
    monthlyContribution: parseFloat(document.getElementById('savingMonthlyContribution').value) || 0,
    startDate: document.getElementById('savingStartDate').value,
    maturityDate: document.getElementById('savingMaturityDate').value,
    status: document.getElementById('savingStatus').value,
    notes: document.getElementById('savingNotes').value,
    updatedDate: new Date().toISOString()
  };

  showLoading();
  try {
    const res = await apiCall(recordId ? 'update_saving' : 'create_saving', recordId ? { id: recordId, data } : { data });
    if (res.success) {
      showToast('Savings record saved successfully!', 'success');
      closeModal();
      await navigate('savings');
    }
  } catch (err) {
    showToast('Failed to save savings record.', 'error');
  } finally {
    hideLoading();
  }
}

async function deleteSavingsRecord(recordId) {
  if (!confirm('Delete this savings record?')) return;
  showLoading();
  try {
    const res = await apiCall('delete_saving', { id: recordId });
    if (res.success) {
      showToast('Savings record deleted.', 'success');
      await navigate('savings');
    }
  } catch (err) {
    showToast('Failed to delete savings record.', 'error');
  } finally {
    hideLoading();
  }
}

// --- ADD/EDIT CUSTOMER MODAL ---
function showAddCustomerModal() {
  openModal(`
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h4 class="text-md font-bold text-gray-800 dark:text-gray-200">Register New Customer</h4>
        <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times"></i></button>
      </div>
      <form id="customerForm" onsubmit="submitCustomerForm(event)" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">First Name</label>
            <input type="text" id="custFirstName" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Last Name</label>
            <input type="text" id="custLastName" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Email Address</label>
            <input type="email" id="custEmail" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Phone Number</label>
            <input type="text" id="custPhone" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Government ID / Passport No</label>
            <input type="text" id="custIdNo" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Monthly Income (${appState.currency})</label>
            <input type="number" id="custIncome" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Occupation</label>
            <input type="text" id="custOccupation" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Residential Address</label>
            <input type="text" id="custAddress" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1">KYC Assessment Notes / Remarks</label>
          <textarea id="custNotes" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm h-20"></textarea>
        </div>
        <div class="flex justify-end gap-2 pt-4">
          <button type="button" onclick="closeModal()" class="px-4 py-2 border rounded text-sm text-gray-500">Cancel</button>
          <button type="submit" class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded text-sm font-semibold">Save Profile</button>
        </div>
      </form>
    </div>
  `);
}

async function submitCustomerForm(e) {
  e.preventDefault();
  
  const data = {
    firstName: document.getElementById('custFirstName').value,
    lastName: document.getElementById('custLastName').value,
    email: document.getElementById('custEmail').value,
    phone: document.getElementById('custPhone').value,
    idNumber: document.getElementById('custIdNo').value,
    income: parseFloat(document.getElementById('custIncome').value),
    occupation: document.getElementById('custOccupation').value,
    address: document.getElementById('custAddress').value,
    notes: document.getElementById('custNotes').value,
    status: 'Active',
    registeredDate: new Date().toISOString().split('T')[0]
  };

  showLoading();
  try {
    const res = await apiCall('create_customer', { data });
    if (res.success) {
      showToast('Customer profile registered successfully!', 'success');
      closeModal();
      await navigate('customers');
    }
  } catch (err) {
    showToast('Failed to create customer.', 'error');
  } finally {
    hideLoading();
  }
}

// --- APPLY LOAN MODAL ---
function showApplyLoanModal() {
  if (appState.customers.length === 0) {
    showToast('No registered customers found. Create a customer profile first.', 'warning');
    return;
  }

  const defaultInterestRate = appState.settings.default_interest_rate || 15;

  openModal(`
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h4 class="text-md font-bold text-gray-800 dark:text-gray-200">Submit Loan Application</h4>
        <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times"></i></button>
      </div>
      <form id="loanForm" onsubmit="submitLoanForm(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1">Select Customer</label>
          <select id="loanCustId" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500" required>
            <option value="">-- Search Customer Profile --</option>
            ${appState.customers.map(c => `<option value="${c.id}">${c.firstName} ${c.lastName} (${c.id})</option>`).join('')}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Principal Amount (KES)</label>
            <input type="number" id="loanPrincipal" oninput="liveUpdateAmortizationPreview()" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Interest Rate (Annual %)</label>
            <input type="number" id="loanRate" value="${defaultInterestRate}" oninput="liveUpdateAmortizationPreview()" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Term Length</label>
            <input type="number" id="loanTerm" value="12" oninput="liveUpdateAmortizationPreview()" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Term Type</label>
            <select id="loanTermType" onchange="liveUpdateAmortizationPreview()" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm">
              <option value="monthly">Months</option>
              <option value="weekly">Weeks</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1">Loan Purpose</label>
          <input type="text" id="loanPurpose" placeholder="e.g. Business expansion, Agriculture" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
        </div>
        
        <!-- Live Preview Card -->
        <div class="p-3 bg-gray-50 dark:bg-gray-750 border rounded-lg grid grid-cols-3 gap-2 text-center text-xs">
          <div>
            <span class="block text-[9px] text-gray-400 uppercase font-semibold">Total Interest</span>
            <span id="prevInterest" class="font-bold text-gray-700 dark:text-gray-200">KES 0.00</span>
          </div>
          <div>
            <span class="block text-[9px] text-gray-400 uppercase font-semibold">Repayment Sum</span>
            <span id="prevTotal" class="font-bold text-gray-700 dark:text-gray-200">KES 0.00</span>
          </div>
          <div>
            <span class="block text-[9px] text-gray-400 uppercase font-semibold">Payment / Installment</span>
            <span id="prevInstallment" class="font-bold text-primary-600 dark:text-primary-400">KES 0.00</span>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-4">
          <button type="button" onclick="closeModal()" class="px-4 py-2 border rounded text-sm text-gray-500">Cancel</button>
          <button type="submit" class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded text-sm font-semibold">Apply & Generate Schedules</button>
        </div>
      </form>
    </div>
  `);
}

function liveUpdateAmortizationPreview() {
  const p = parseFloat(document.getElementById('loanPrincipal').value) || 0;
  const rate = parseFloat(document.getElementById('loanRate').value) || 0;
  const term = parseInt(document.getElementById('loanTerm').value) || 0;
  const type = document.getElementById('loanTermType').value;

  if (p <= 0 || rate <= 0 || term <= 0) return;

  const totalInterest = p * (rate / 100) * (type === 'weekly' ? term / 52 : term / 12);
  const totalRepayment = p + totalInterest;
  const periodicPayment = totalRepayment / term;

  document.getElementById('prevInterest').innerText = formatCurrency(totalInterest);
  document.getElementById('prevTotal').innerText = formatCurrency(totalRepayment);
  document.getElementById('prevInstallment').innerText = `${formatCurrency(periodicPayment)} / ${type.slice(0,2)}`;
}

async function submitLoanForm(e) {
  e.preventDefault();
  
  const data = {
    customerId: document.getElementById('loanCustId').value,
    principal: parseFloat(document.getElementById('loanPrincipal').value),
    interestRate: parseFloat(document.getElementById('loanRate').value),
    term: parseInt(document.getElementById('loanTerm').value),
    termType: document.getElementById('loanTermType').value,
    purpose: document.getElementById('loanPurpose').value,
    collateral: '',
    notes: ''
  };

  showLoading();
  try {
    const res = await apiCall('create_loan', { data });
    if (res.success) {
      showToast('Loan requested and repayment schedule created!', 'success');
      closeModal();
      await navigate('loans');
    }
  } catch (err) {
    showToast('Failed to request loan.', 'error');
  } finally {
    hideLoading();
  }
}

// --- RECORD REPAYMENT MODAL ---
function showRecordPaymentModal() {
  if (appState.loans.length === 0) {
    showToast('No active loans eligible for collections currently.', 'warning');
    return;
  }

  openModal(`
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h4 class="text-md font-bold text-gray-800 dark:text-gray-200">Collect Repayment</h4>
        <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times"></i></button>
      </div>
      <form id="repaymentForm" onsubmit="submitRepaymentForm(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1">Select Active Loan Agreement</label>
          <select id="repayLoanId" onchange="updateExpectedRepaymentAmount()" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500" required>
            <option value="">-- Active Agreements --</option>
            ${appState.loans.map(l => `<option value="${l.id}">${l.customerName} (Loan ID: ${l.id.substring(0, 8)}, Outstanding: ${formatCurrency(l.totalRepayment)})</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1">Collected Cash Amount (KES)</label>
          <input type="number" id="repayAmount" step="0.01" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm focus:ring-1 focus:ring-primary-500" required>
          <p id="expectedRepayAmountText" class="text-[10px] text-gray-400 mt-1"></p>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Payment Method</label>
            <select id="repayMethod" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm">
              <option value="Cash">Cash Handover</option>
              <option value="Bank Transfer">Direct Bank Transfer</option>
              <option value="Mobile Money">Mobile Money (M-Pesa)</option>
              <option value="Check">Check Clearance</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-gray-500 mb-1">Received By Staff</label>
            <input type="text" id="repayCollector" value="admin" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm" required>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1">Collection Notes</label>
          <textarea id="repayNotes" class="w-full p-2 border dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 text-sm h-16"></textarea>
        </div>
        <div class="flex justify-end gap-2 pt-4">
          <button type="button" onclick="closeModal()" class="px-4 py-2 border rounded text-sm text-gray-500">Cancel</button>
          <button type="submit" class="px-4 py-2 bg-success-600 hover:bg-success-700 text-white rounded text-sm font-semibold">Record Payment & Get Receipt</button>
        </div>
      </form>
    </div>
  `);
}

function updateExpectedRepaymentAmount() {
  const loanId = document.getElementById('repayLoanId').value;
  const loan = appState.loans.find(l => l.id === loanId);
  const textEl = document.getElementById('expectedRepayAmountText');
  const amountInput = document.getElementById('repayAmount');

  if (loan && textEl) {
    const installment = loan.termType === 'weekly' ? loan.weeklyPayment : loan.monthlyPayment;
    textEl.innerText = `Expected periodic payment: ${formatCurrency(installment)}`;
    if (amountInput) amountInput.value = installment;
  } else if (textEl) {
    textEl.innerText = '';
  }
}

async function submitRepaymentForm(e) {
  e.preventDefault();
  
  const data = {
    loanId: document.getElementById('repayLoanId').value,
    amount: parseFloat(document.getElementById('repayAmount').value),
    paymentMethod: document.getElementById('repayMethod').value,
    receivedBy: document.getElementById('repayCollector').value,
    notes: document.getElementById('repayNotes').value
  };

  showLoading();
  try {
    const res = await apiCall('create_repayment', { data });
    if (res.success) {
      showToast('Payment recorded successfully!', 'success');
      closeModal();
      
      // Automatically display receipt
      await navigate('repayments');
      printReceipt(res.data.id || 'new');
    }
  } catch (err) {
    showToast('Failed to record repayment.', 'error');
  } finally {
    hideLoading();
  }
}

// --- PRINT RECEIPT MODAL ---
async function printReceipt(repaymentId) {
  let repayment = appState.repayments.find(r => r.id === repaymentId);
  
  // If new repayment, fetch fresh dataset first
  if (!repayment) {
    showLoading();
    const res = await apiCall('get_repayments');
    if (res.success) {
      appState.repayments = res.data;
      repayment = appState.repayments.find(r => r.id === repaymentId);
    }
    hideLoading();
  }

  if (!repayment) {
    // Demo fallback for new entries
    repayment = appState.repayments[0];
  }

  const receiptBrandingLogo = appState.companyLogoUrl ? `<img src="${escapeHtml(appState.companyLogoUrl)}" class="mx-auto mb-4" style="max-height:56px;" alt="${escapeHtml(appState.companyName)}" />` : '';
  const receiptCompanyName = escapeHtml(appState.companyName || 'Micro Finance Pro');
  const receiptCompanyAddress = escapeHtml(appState.companyAddress || '123 Finance Street, Nairobi, Kenya');

  openModal(`
    <div class="p-6 max-w-md mx-auto bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-150">
      <div class="text-center pb-6 border-b border-dashed dark:border-gray-700">
        ${receiptBrandingLogo}
        <h3 class="text-lg font-bold uppercase tracking-widest text-primary-700 dark:text-primary-400">${receiptCompanyName}</h3>
        <p class="text-[11px] text-gray-500 mt-2">${receiptCompanyAddress}</p>
        <p class="text-[10px] text-gray-400 mt-4">Official Transaction Receipt</p>
        <p class="text-xs font-mono mt-3 text-gray-500 font-semibold">${repayment.receiptNumber}</p>
      </div>

      <div class="py-6 space-y-3 text-sm">
        <div class="flex justify-between">
          <span class="text-gray-400">Transaction ID:</span>
          <span class="font-mono text-xs">${repayment.id}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">Date & Time:</span>
          <span>${formatDate(repayment.paymentDate)}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">Client Name:</span>
          <span class="font-semibold">${repayment.customerName}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">Loan Agreement:</span>
          <span class="font-mono text-xs">${repayment.loanId.substring(0, 8)}...</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">Payment Method:</span>
          <span>${repayment.paymentMethod}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-gray-400">Lateness Penalty:</span>
          <span class="text-danger-500 font-bold">${formatCurrency(repayment.penalty || 0)}</span>
        </div>
        
        <div class="pt-4 border-t border-dashed dark:border-gray-700 flex justify-between items-center">
          <span class="text-base font-bold text-gray-700 dark:text-gray-200">TOTAL PAID</span>
          <span class="text-xl font-bold text-success-600">${formatCurrency(repayment.amount)}</span>
        </div>
      </div>

      <div class="text-center pt-8 border-t border-dashed dark:border-gray-700 space-y-4">
        <p class="text-[10px] text-gray-400">Received by: <span class="font-semibold text-gray-600">${repayment.receivedBy}</span></p>
        <p class="text-[10px] text-gray-400">${receiptCompanyName} • ${receiptCompanyAddress}</p>
        <div class="flex gap-2 no-print">
          <button onclick="window.print()" class="flex-1 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded text-xs font-semibold cursor-pointer">Print Receipt</button>
          <button onclick="closeModal()" class="flex-1 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded text-xs font-semibold cursor-pointer">Close</button>
        </div>
      </div>
    </div>
  `);
}

// --- VIEW CUSTOMER DETAIL / SCORECARD MODAL ---
async function viewCustomerProfile(customerId) {
  showLoading();
  try {
    const res = await apiCall('get_customer_performance', { customerId });
    if (res.success) {
      const c = res.analytics || {};
      const timeline = res.paymentTimeline || [];
      const score = c.repaymentScore;
      
      let scoreColor = 'text-danger-500';
      if (score >= 85) scoreColor = 'text-success-500';
      else if (score >= 60) scoreColor = 'text-warning-500';

      openModal(`
        <div class="p-6 space-y-6">
          <div class="flex justify-between items-center">
            <h4 class="text-md font-bold text-gray-800 dark:text-gray-200">KYC Scoring Profile: ${c.customerName}</h4>
            <div class="flex items-center gap-2 no-print">
              ${printTableButton('customerPerformanceTable', `Scheduled Installment History - ${c.customerName}`)}
              <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times"></i></button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="p-4 bg-gray-50 dark:bg-gray-750 border rounded-xl text-center">
              <span class="block text-[10px] text-gray-400 font-bold uppercase">Repayment Score</span>
              <span class="text-4xl font-extrabold ${scoreColor} block my-2">${score}</span>
              <span class="text-[11px] status-badge ${score >= 60 ? 'status-active' : 'status-rejected'}">${score >= 85 ? 'Excellent Payer' : (score >= 60 ? 'Averaging Payer' : 'Risky Client')}</span>
            </div>
            
            <div class="p-4 bg-gray-50 dark:bg-gray-750 border rounded-xl text-center flex flex-col justify-between">
              <div>
                <span class="block text-[10px] text-gray-400 font-bold uppercase">Financial Exposure</span>
                <span class="text-lg font-bold block mt-2 text-gray-700 dark:text-gray-300">${formatCurrency(c.outstandingBalance)}</span>
              </div>
              <span class="text-[10px] text-gray-400 mt-1">${c.activeLoans} Active / ${c.completedLoans} Cleared Loans</span>
            </div>

            <div class="p-4 bg-gray-50 dark:bg-gray-750 border rounded-xl text-center flex flex-col justify-between">
              <div>
                <span class="block text-[10px] text-gray-400 font-bold uppercase">Credit Recommendation</span>
                <span class="text-lg font-bold block mt-2 capitalize text-primary-600">${c.recommendation}</span>
              </div>
              <span class="text-[10px] text-gray-400 mt-1">Confidence rating: ${c.confidence}%</span>
            </div>
          </div>

          <!-- Schedule Timeline -->
          <div>
            <h5 class="text-xs font-bold text-gray-500 mb-2 uppercase">Scheduled Installment History</h5>
            <div class="table-scroll max-h-48 overflow-y-auto">
              <table id="customerPerformanceTable" class="w-full text-xs text-left">
                <thead>
                  <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400">
                    <th class="py-2">Due Date</th>
                    <th>Expected</th>
                    <th>Paid Amount</th>
                    <th>Status</th>
                    <th>Days Late</th>
                  </tr>
                </thead>
                <tbody>
                  ${timeline.map(t => `
                    <tr class="border-b border-gray-50 dark:border-gray-800">
                      <td class="py-2">${formatDate(t.dueDate)}</td>
                      <td>${formatCurrency(t.expectedAmount)}</td>
                      <td>${formatCurrency(t.paidAmount)}</td>
                      <td><span class="status-badge ${t.status === 'Paid' ? 'status-paid' : 'status-pending'}">${t.status}</span></td>
                      <td class="font-bold ${t.daysLate > 0 ? 'text-danger-500' : 'text-success-500'}">${t.daysLate > 0 ? `${t.daysLate} Days` : 'On Time'}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `);
    }
  } catch (err) {
    showToast('Failed to fetch profile performance.', 'error');
  } finally {
    hideLoading();
  }
}

// --- LOAN APPROVALS & REJECTIONS ---
async function approveLoanAction(loanId) {
  const approvedBy = prompt("Enter approving officer's staff name:", "admin");
  if (!approvedBy) return;

  showLoading();
  try {
    const res = await apiCall('approve_loan', { id: loanId, approvedBy });
    if (res.success) {
      showToast('Loan approved and activated successfully!', 'success');
      await navigate('loans');
    }
  } catch (e) {
    showToast('Approval action failed.', 'error');
  } finally {
    hideLoading();
  }
}

async function rejectLoanAction(loanId) {
  const rejectedBy = prompt("Enter rejecting officer's staff name:", "admin");
  if (!rejectedBy) return;
  const reason = prompt("Enter rejection reason notes:", "KYC/Income Threshold unmet");
  if (!reason) return;

  showLoading();
  try {
    const res = await apiCall('reject_loan', { id: loanId, rejectedBy, reason });
    if (res.success) {
      showToast('Loan application successfully rejected.', 'success');
      await navigate('loans');
    }
  } catch (e) {
    showToast('Rejection action failed.', 'error');
  } finally {
    hideLoading();
  }
}

// --- VIEW REPAYMENT SCHEDULE MODAL ---
async function viewRepaymentSchedule(loanId) {
  showLoading();
  try {
    const res = await apiCall('get_schedules_by_loan', { loanId });
    if (res.success) {
      openModal(`
        <div class="p-6">
          <div class="flex justify-between items-center mb-6">
            <h4 class="text-md font-bold text-gray-800 dark:text-gray-200">Repayment Installment Schedule</h4>
            <div class="flex items-center gap-2 no-print">
              ${printTableButton('repaymentScheduleTable', `Repayment Installment Schedule - ${loanId}`)}
              <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times"></i></button>
            </div>
          </div>
          <div class="table-scroll max-h-96 overflow-y-auto">
            <table id="repaymentScheduleTable" class="w-full text-xs text-left">
              <thead>
                <tr class="border-b border-gray-200 dark:border-gray-700 text-gray-400">
                  <th class="py-2">Installment ID</th>
                  <th>Due Date</th>
                  <th>Expected Amount</th>
                  <th>Principal Portion</th>
                  <th>Interest Portion</th>
                  <th>Paid Date</th>
                  <th>Amount Paid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${res.data.map(s => `
                  <tr class="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-850">
                    <td class="py-2.5 font-mono text-[10px]">${s.id.substring(0,8)}</td>
                    <td>${formatDate(s.dueDate)}</td>
                    <td class="font-bold">${formatCurrency(s.expectedAmount)}</td>
                    <td>${formatCurrency(s.principalPortion)}</td>
                    <td>${formatCurrency(s.interestPortion)}</td>
                    <td>${s.paidDate ? formatDate(s.paidDate) : '-'}</td>
                    <td class="font-bold text-success-600">${formatCurrency(s.paidAmount || 0)}</td>
                    <td><span class="status-badge ${s.status === 'Paid' ? 'status-paid' : (s.status === 'Partial' ? 'status-partial' : 'status-pending')}">${s.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `);
    }
  } catch (err) {
    showToast('Failed to fetch schedule.', 'error');
  } finally {
    hideLoading();
  }
}

// --- ALERTS LIST MODAL ---
function showAlertsModal() {
  if (appState.alerts.length === 0) {
    showToast('No active system alerts currently.', 'success');
    return;
  }

  openModal(`
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h4 class="text-md font-bold text-gray-800 dark:text-gray-200">Active Collection Alerts (${appState.alerts.length})</h4>
        <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600"><i class="fas fa-times"></i></button>
      </div>
      <div class="space-y-3 max-h-80 overflow-y-auto">
        ${appState.alerts.map(a => {
          const typeColor = a.severity === 'danger' ? 'bg-danger-50 dark:bg-danger-950 text-danger-700 dark:text-danger-400 border-danger-200' : 'bg-warning-50 dark:bg-warning-950 text-warning-700 dark:text-warning-400 border-warning-200';
          return `
            <div class="p-3 border rounded-xl flex items-center justify-between text-xs ${typeColor}">
              <div class="flex items-center gap-3">
                <i class="fas ${a.severity === 'danger' ? 'fa-circle-xmark text-lg' : 'fa-triangle-exclamation text-lg'}"></i>
                <div>
                  <p class="font-bold">${a.message}</p>
                  <p class="text-[10px] text-gray-400 mt-0.5">Borrower: ${a.customerId} | Overdue amount: ${formatCurrency(a.amount)}</p>
                </div>
              </div>
              <button onclick="closeModal(); navigate('repayments')" class="px-2.5 py-1 bg-white dark:bg-gray-800 border rounded cursor-pointer font-bold hover:shadow-sm">Collect</button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `);
}

// ============================================
// TOAST NOTIFICATIONS & LOADING UTILITIES
// ============================================

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const bgColors = {
    info: 'bg-primary-600 text-white',
    success: 'bg-success-600 text-white',
    warning: 'bg-warning-500 text-white',
    error: 'bg-danger-600 text-white'
  };

  const icons = {
    info: 'fa-info-circle',
    success: 'fa-circle-check',
    warning: 'fa-triangle-exclamation',
    error: 'fa-circle-xmark'
  };

  const toast = document.createElement('div');
  toast.className = `p-3 rounded-lg shadow-lg flex items-center gap-3 text-sm font-semibold fade-in ${bgColors[type]} max-w-sm`;
  toast.innerHTML = `<i class="fas ${icons[type]} text-lg"></i> <span>${message}</span>`;
  
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

function showLoading() {
  const spin = document.createElement('div');
  spin.id = 'pageSpinner';
  spin.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg border flex items-center gap-3 text-sm font-semibold';
  const loadingText = appState.demoMode ? 'Loading demo workspace...' : 'Syncing with Google Sheets...';
  spin.innerHTML = `<div class="loading-spinner"></div> <span class="text-gray-600 dark:text-gray-300">${loadingText}</span>`;
  document.body.appendChild(spin);
}

function hideLoading() {
  const spinner = document.getElementById('pageSpinner');
  if (spinner) spinner.remove();
}

// ============================================
// OTHER UX UTILITIES
// ============================================

function toggleDarkMode() {
  const html = document.documentElement;
  const isDark = html.classList.toggle('dark');
  localStorage.setItem('mfa_dark_mode', isDark);
  
  const icon = document.getElementById('darkModeIcon');
  const text = document.getElementById('darkModeText');
  
  if (isDark) {
    if (icon) icon.className = 'fas fa-sun';
    if (text) text.innerText = 'Light Mode';
    showToast('Dark theme activated!', 'info');
  } else {
    if (icon) icon.className = 'fas fa-moon';
    if (text) text.innerText = 'Dark Mode';
    showToast('Light theme activated!', 'info');
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (sidebar && overlay) {
    sidebar.classList.toggle('-translate-x-full');
    overlay.classList.toggle('active');
  }
}

function closeSidebarOnMobile() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (sidebar && overlay && window.innerWidth < 1024) {
    sidebar.classList.add('-translate-x-full');
    overlay.classList.remove('active');
  }
}

function destroyCharts() {
  Object.keys(appState.activeCharts).forEach(key => {
    if (appState.activeCharts[key]) {
      appState.activeCharts[key].destroy();
      appState.activeCharts[key] = null;
    }
  });
  appState.activeCharts = {};
}

function handleGlobalSearch(query) {
  if (!query.trim()) return;
  showToast(`Global query: "${query}"`, 'info');
}

function updateAlertBadge(count) {
  const badge = document.getElementById('alertCount');
  if (badge) {
    if (count > 0) {
      badge.innerText = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }
}

// ============================================
// FORMATTERS
// ============================================

function formatCurrency(amount) {
  const numericVal = parseFloat(amount) || 0;
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: appState.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(numericVal);
}

function formatDate(isoString) {
  if (!isoString) return '-';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch (e) {
    return isoString;
  }
}

function formatMonthLabel(ymString) {
  if (!ymString || ymString.indexOf('-') === -1) return ymString;
  try {
    const [y, m] = ymString.split('-');
    const d = new Date(y, parseInt(m) - 1, 1);
    return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
  } catch (e) {
    return ymString;
  }
}

// Debounce helper
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
