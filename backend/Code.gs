/**
 * Micro Finance Application - Google Apps Script Backend
 * Provides REST-like API endpoints for loan management system
 *
 * Deploy as Web App: Execute as "Me", Access "Anyone"
 */

// ============================================
// CONFIGURATION & CONSTANTS
// ============================================

// API Security Key (Ensure frontend settings match this value)
const API_KEY = "mfa_2024_secure_key_change_in_production";
const VERSION = "1.0.0";

/**
 * DATABASE SPREADSHEET CONFIGURATION
 *
 * To make this spreadsheet accessible to OTHER users/students remote-style,
 * you can hardcode the Spreadsheet URL or ID below.
 *
 * If you leave both empty, the script will bind to the active spreadsheet (container-bound).
 */
const SPREADSHEET_ID = ""; // e.g. "1A2B3C4D5E..."
const SPREADSHEET_URL = ""; // e.g. "https://docs.google.com/spreadsheets/d/1A2B3C4D5E.../edit"

const SHEET_NAMES = {
  CUSTOMERS: "customers",
  LOANS: "loans",
  REPAYMENTS: "repayments",
  SCHEDULES: "schedules",
  ANALYTICS: "analytics_cache",
  SAVINGS: "savings",
  SETTINGS: "settings",
  AUDIT_LOG: "audit_log",
};

/**
 * HELPER: Safely opens the database spreadsheet based on configuration
 */
var cachedSpreadsheetInstance = null;

function getActiveSpreadsheet() {
  if (cachedSpreadsheetInstance) return cachedSpreadsheetInstance;

  if (
    typeof SPREADSHEET_URL !== "undefined" &&
    SPREADSHEET_URL &&
    SPREADSHEET_URL.indexOf("http") === 0
  ) {
    try {
      cachedSpreadsheetInstance = SpreadsheetApp.openByUrl(SPREADSHEET_URL);
      return cachedSpreadsheetInstance;
    } catch (e) {
      Logger.log("Error opening spreadsheet by URL: " + e.message);
    }
  }

  if (
    typeof SPREADSHEET_ID !== "undefined" &&
    SPREADSHEET_ID &&
    SPREADSHEET_ID.trim() !== ""
  ) {
    try {
      cachedSpreadsheetInstance = SpreadsheetApp.openById(SPREADSHEET_ID);
      return cachedSpreadsheetInstance;
    } catch (e) {
      Logger.log("Error opening spreadsheet by ID: " + e.message);
    }
  }

  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) {
      cachedSpreadsheetInstance = active;
      return cachedSpreadsheetInstance;
    }
  } catch (e) {
    Logger.log("Error getting active spreadsheet: " + e.message);
  }

  throw new Error(
    "Could not connect to any Google Spreadsheet. Please configure SPREADSHEET_ID or SPREADSHEET_URL in the Apps Script.",
  );
}

const SHEET_HEADERS = {
  customers: [
    "id",
    "firstName",
    "lastName",
    "email",
    "phone",
    "address",
    "idNumber",
    "income",
    "occupation",
    "registeredDate",
    "status",
    "notes",
  ],
  loans: [
    "id",
    "customerId",
    "customerName",
    "principal",
    "interestRate",
    "term",
    "termType",
    "totalRepayment",
    "weeklyPayment",
    "monthlyPayment",
    "status",
    "applicationDate",
    "approvalDate",
    "disbursementDate",
    "maturityDate",
    "approvedBy",
    "purpose",
    "collateral",
    "notes",
  ],
  repayments: [
    "id",
    "loanId",
    "customerId",
    "customerName",
    "amount",
    "paymentDate",
    "paymentMethod",
    "receivedBy",
    "scheduleId",
    "isLate",
    "daysLate",
    "penalty",
    "notes",
    "receiptNumber",
  ],
  schedules: [
    "id",
    "loanId",
    "customerId",
    "dueDate",
    "expectedAmount",
    "principalPortion",
    "interestPortion",
    "status",
    "paidAmount",
    "paidDate",
    "paymentId",
  ],
  analytics_cache: [
    "customerId",
    "customerName",
    "totalLoans",
    "activeLoans",
    "completedLoans",
    "defaultedLoans",
    "totalBorrowed",
    "totalRepaid",
    "outstandingBalance",
    "repaymentScore",
    "reliabilityIndex",
    "avgDelayDays",
    "riskCategory",
    "recommendation",
    "confidence",
    "lastUpdated",
  ],
  savings: [
    "id",
    "customerId",
    "customerName",
    "accountType",
    "targetAmount",
    "currentBalance",
    "monthlyContribution",
    "startDate",
    "maturityDate",
    "status",
    "notes",
    "updatedDate",
  ],
  settings: ["key", "value", "description", "updatedDate"],
  audit_log: [
    "id",
    "action",
    "entity",
    "entityId",
    "userId",
    "userName",
    "details",
    "timestamp",
  ],
};

// ============================================
// HTTP HANDLERS
// ============================================

function doGet(e) {
  return handleRequest(e, "GET");
}

function doPost(e) {
  return handleRequest(e, "POST");
}

function handleRequest(e, method) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    autoInit();

    const params = parseRequest(e, method);
    const action = params.action;

    if (!action) {
      return jsonResponse({
        success: false,
        error: "Action parameter required",
      });
    }

    const result = routeAction(action, params);
    return jsonResponse(result);
  } catch (err) {
    return jsonResponse({ success: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function autoInit() {
  const ss = getActiveSpreadsheet();
  Object.keys(SHEET_NAMES).forEach(function (key) {
    const sheetName = SHEET_NAMES[key];
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet
        .getRange(1, 1, 1, SHEET_HEADERS[sheetName].length)
        .setValues([SHEET_HEADERS[sheetName]]);
      sheet
        .getRange(1, 1, 1, SHEET_HEADERS[sheetName].length)
        .setFontWeight("bold")
        .setBackground("#1e40af")
        .setFontColor("white");
      sheet.setFrozenRows(1);
    }
  });
  initDefaultSettings();
}

function parseRequest(e, method) {
  const params = { method };

  if (method === "GET") {
    const p = e.parameter;
    params.action = p.action;
    params.entity = p.entity;
    params.id = p.id;
    params.customerId = p.customerId;
    params.loanId = p.loanId;
    params.apiKey = p.apiKey;
    params.filters = {};
    if (p.status) params.filters.status = p.status;
    if (p.fromDate) params.filters.fromDate = p.fromDate;
    if (p.toDate) params.filters.toDate = p.toDate;
  } else {
    try {
      const body = JSON.parse(e.postData.contents);
      Object.assign(params, body);
    } catch (err) {
      const p = e.parameter;
      params.action = p.action;
      params.entity = p.entity;
      params.id = p.id;
    }
  }

  return params;
}

function routeAction(action, params) {
  const routes = {
    init: initDatabase,
    get_customers: () => getAllRecords(SHEET_NAMES.CUSTOMERS),
    get_customer: () => getRecord(SHEET_NAMES.CUSTOMERS, params.id),
    create_customer: () => createRecord(SHEET_NAMES.CUSTOMERS, params.data),
    update_customer: () =>
      updateRecord(SHEET_NAMES.CUSTOMERS, params.id, params.data),
    delete_customer: () => deleteRecord(SHEET_NAMES.CUSTOMERS, params.id),
    get_loans: () => getAllRecords(SHEET_NAMES.LOANS, params.filters),
    get_loan: () => getRecord(SHEET_NAMES.LOANS, params.id),
    create_loan: () => createLoan(params.data),
    update_loan: () => updateRecord(SHEET_NAMES.LOANS, params.id, params.data),
    approve_loan: () => approveLoan(params.id, params.approvedBy),
    reject_loan: () => rejectLoan(params.id, params.rejectedBy, params.reason),
    disburse_loan: () => disburseLoan(params.id, params.disbursedBy),
    get_repayments: () => getAllRecords(SHEET_NAMES.REPAYMENTS, params.filters),
    create_repayment: () => createRepayment(params.data),
    get_schedules: () => getAllRecords(SHEET_NAMES.SCHEDULES, params.filters),
    get_schedules_by_loan: () => getSchedulesByLoan(params.loanId),
    get_analytics: () => getAllRecords(SHEET_NAMES.ANALYTICS),
    calculate_analytics: () => calculateAllAnalytics(),
    calculate_customer_analytics: () =>
      calculateCustomerAnalytics(params.customerId),
    get_performance: getPerformanceData,
    get_savings: () => getAllRecords(SHEET_NAMES.SAVINGS),
    create_saving: () => createRecord(SHEET_NAMES.SAVINGS, params.data),
    update_saving: () =>
      updateRecord(SHEET_NAMES.SAVINGS, params.id, params.data),
    delete_saving: () => deleteRecord(SHEET_NAMES.SAVINGS, params.id),
    get_settings: () => getAllRecords(SHEET_NAMES.SETTINGS),
    update_setting: () => updateSetting(params.key, params.value),
    get_dashboard_data: getDashboardData,
    get_audit_log: () => getAllRecords(SHEET_NAMES.AUDIT_LOG),
    import_customers: () => bulkImportCustomers(params.data),
    generate_schedule: () =>
      generateRepaymentSchedule(
        params.loanId,
        params.principal,
        params.interestRate,
        params.term,
        params.termType,
      ),
    get_customer_performance: () => getCustomerPerformance(params.customerId),
    get_overdue_loans: getOverdueLoans,
    get_alerts: getAlerts,
    loadSampleData: loadSampleData,
  };

  if (!routes[action]) {
    return { success: false, error: "Unknown action: " + action };
  }

  return routes[action]();
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

// ============================================
// DATABASE INITIALIZATION
// ============================================

function initDatabase() {
  const ss = getActiveSpreadsheet();
  const created = [];

  Object.keys(SHEET_NAMES).forEach(function (key) {
    const sheetName = SHEET_NAMES[key];
    let sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet
        .getRange(1, 1, 1, SHEET_HEADERS[sheetName].length)
        .setValues([SHEET_HEADERS[sheetName]]);
      sheet
        .getRange(1, 1, 1, SHEET_HEADERS[sheetName].length)
        .setFontWeight("bold")
        .setBackground("#1e40af")
        .setFontColor("white");
      sheet.setFrozenRows(1);
      created.push(sheetName);
    }
  });

  initDefaultSettings();

  return {
    success: true,
    message: "Database initialized",
    created: created,
    version: VERSION,
  };
}

function initDefaultSettings() {
  const settings = [
    {
      key: "default_interest_rate",
      value: "15",
      description: "Default annual interest rate (%)",
    },
    {
      key: "max_loan_amount",
      value: "50000",
      description: "Maximum loan amount",
    },
    {
      key: "min_loan_amount",
      value: "500",
      description: "Minimum loan amount",
    },
    {
      key: "max_term_weeks",
      value: "52",
      description: "Maximum loan term in weeks",
    },
    {
      key: "max_term_months",
      value: "24",
      description: "Maximum loan term in months",
    },
    {
      key: "grace_period_days",
      value: "3",
      description: "Grace period before marking late (days)",
    },
    {
      key: "late_penalty_percent",
      value: "2",
      description: "Late payment penalty (%)",
    },
    {
      key: "early_repayment_penalty",
      value: "1",
      description: "Early repayment penalty (%)",
    },
    {
      key: "max_active_loans",
      value: "3",
      description: "Maximum active loans per customer",
    },
    {
      key: "credit_limit_multiplier",
      value: "3",
      description: "Credit limit = income x multiplier",
    },
    {
      key: "api_key",
      value: API_KEY,
      description: "API key for authentication",
    },
    { key: "currency", value: "KES", description: "Default currency" },
    {
      key: "auto_calculate_analytics",
      value: "true",
      description: "Auto-recalculate analytics on payment",
    },
  ];

  const sheet = getActiveSpreadsheet().getSheetByName(SHEET_NAMES.SETTINGS);
  if (!sheet) return;

  const existing = sheet.getDataRange().getValues();
  const existingKeys = existing.slice(1).map(function (r) {
    return r[0];
  });

  settings.forEach(function (s) {
    if (existingKeys.indexOf(s.key) === -1) {
      sheet.appendRow([
        s.key,
        s.value,
        s.description,
        new Date().toISOString(),
      ]);
    }
  });
}

// ============================================
// CRUD OPERATIONS
// ============================================

function generateId() {
  return (
    "MF" +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).substr(2, 5).toUpperCase()
  );
}

function generateReceiptNumber() {
  return (
    "RCP-" +
    new Date().getFullYear() +
    "-" +
    String(Math.floor(Math.random() * 99999)).padStart(5, "0")
  );
}

function getSheet(sheetName) {
  const ss = getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error(
      "Sheet not found: " + sheetName + ". Run init action first.",
    );
  }
  return sheet;
}

function getAllRecords(sheetName, filters) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();

  if (data.length <= 1) {
    return { success: true, data: [], count: 0 };
  }

  const headers = data[0];
  let records = [];

  for (var i = 1; i < data.length; i++) {
    var record = {};
    for (var j = 0; j < headers.length; j++) {
      record[headers[j]] = data[i][j];
    }
    records.push(record);
  }

  if (filters) {
    records = records.filter(function (r) {
      for (var key in filters) {
        if (r[key] !== filters[key]) return false;
      }
      return true;
    });
  }

  return { success: true, data: records, count: records.length };
}

function getRecord(sheetName, id) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  var idCol = headers.indexOf("id");

  if (idCol === -1) {
    return { success: false, error: "No id column in " + sheetName };
  }

  for (var i = 1; i < data.length; i++) {
    if (data[i][idCol] === id) {
      var record = {};
      for (var j = 0; j < headers.length; j++) {
        record[headers[j]] = data[i][j];
      }
      return { success: true, data: record };
    }
  }

  return { success: false, error: "Record not found" };
}

function createRecord(sheetName, data) {
  const sheet = getSheet(sheetName);
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];

  if (!data.id) data.id = generateId();
  if (!data.createdDate) data.createdDate = new Date().toISOString();

  var row = [];
  for (var i = 0; i < headers.length; i++) {
    row.push(data[headers[i]] || "");
  }

  sheet.appendRow(row);
  logAudit("CREATE", sheetName, data.id, "system", "Record created");

  return { success: true, data: data, id: data.id };
}

function updateRecord(sheetName, id, data) {
  const sheet = getSheet(sheetName);
  const sheetData = sheet.getDataRange().getValues();
  const headers = sheetData[0];
  var idCol = headers.indexOf("id");

  if (idCol === -1) {
    return { success: false, error: "No id column" };
  }

  for (var i = 1; i < sheetData.length; i++) {
    if (sheetData[i][idCol] === id) {
      for (var key in data) {
        var col = headers.indexOf(key);
        if (col !== -1) {
          sheet.getRange(i + 1, col + 1).setValue(data[key]);
        }
      }
      logAudit("UPDATE", sheetName, id, "system", "Record updated");
      return { success: true, data: data };
    }
  }

  return { success: false, error: "Record not found" };
}

function deleteRecord(sheetName, id) {
  const sheet = getSheet(sheetName);
  const sheetData = sheet.getDataRange().getValues();
  const headers = sheetData[0];
  var idCol = headers.indexOf("id");

  for (var i = 1; i < sheetData.length; i++) {
    if (sheetData[i][idCol] === id) {
      sheet.deleteRow(i + 1);
      logAudit("DELETE", sheetName, id, "system", "Record deleted");
      return { success: true, message: "Record deleted" };
    }
  }

  return { success: false, error: "Record not found" };
}

// ============================================
// LOAN MANAGEMENT
// ============================================

function createLoan(data) {
  if (!data.customerId || !data.principal || !data.term || !data.termType) {
    return { success: false, error: "Missing required fields" };
  }

  var settings = getSettingsMap();
  var interestRate =
    data.interestRate || parseFloat(settings.default_interest_rate) || 15;
  var principal = parseFloat(data.principal);
  var term = parseInt(data.term);
  var termType = data.termType;

  var totalInterest =
    principal *
    (interestRate / 100) *
    (termType === "weekly" ? term / 52 : term / 12);
  var totalRepayment = principal + totalInterest;
  var periodicPayment = totalRepayment / term;

  data.id = generateId();
  data.interestRate = interestRate;
  data.totalRepayment = Math.round(totalRepayment * 100) / 100;
  data.status = "Pending";
  data.applicationDate = new Date().toISOString();

  if (termType === "weekly") {
    data.weeklyPayment = Math.round(periodicPayment * 100) / 100;
    data.monthlyPayment = 0;
  } else {
    data.weeklyPayment = 0;
    data.monthlyPayment = Math.round(periodicPayment * 100) / 100;
  }

  var customerResult = getRecord(SHEET_NAMES.CUSTOMERS, data.customerId);
  if (customerResult.success) {
    data.customerName =
      customerResult.data.firstName + " " + customerResult.data.lastName;
  }

  var result = createRecord(SHEET_NAMES.LOANS, data);

  if (result.success) {
    generateRepaymentScheduleInternal(
      data.id,
      data.customerId,
      principal,
      interestRate,
      term,
      termType,
      totalRepayment,
    );
  }

  return result;
}

function approveLoan(loanId, approvedBy) {
  var loanResult = getRecord(SHEET_NAMES.LOANS, loanId);
  if (!loanResult.success) return loanResult;

  var loan = loanResult.data;
  if (loan.status !== "Pending") {
    return { success: false, error: "Loan is not pending" };
  }

  var now = new Date();
  var maturityDate = new Date(now);
  var term = parseInt(loan.term);

  if (loan.termType === "weekly") {
    maturityDate.setDate(maturityDate.getDate() + term * 7);
  } else {
    maturityDate.setMonth(maturityDate.getMonth() + term);
  }

  updateRecord(SHEET_NAMES.LOANS, loanId, {
    status: "Active",
    approvalDate: now.toISOString(),
    disbursementDate: now.toISOString(),
    maturityDate: maturityDate.toISOString(),
    approvedBy: approvedBy || "admin",
  });

  // Re-align and shift existing schedule dueDates to start relative to the actual approval/disbursement date
  try {
    var schedulesSheet = getSheet(SHEET_NAMES.SCHEDULES);
    var schedulesData = schedulesSheet.getDataRange().getValues();
    var schedulesHeaders = schedulesData[0];
    var sLoanIdCol = schedulesHeaders.indexOf("loanId");
    var sDueDateCol = schedulesHeaders.indexOf("dueDate");

    if (sLoanIdCol !== -1 && sDueDateCol !== -1) {
      var sIndex = 0;
      for (var i = 1; i < schedulesData.length; i++) {
        if (schedulesData[i][sLoanIdCol] === loanId) {
          var sDueDate = new Date(now);
          if (loan.termType === "weekly") {
            sDueDate.setDate(sDueDate.getDate() + (sIndex + 1) * 7);
          } else {
            sDueDate.setMonth(sDueDate.getMonth() + (sIndex + 1));
          }
          schedulesSheet
            .getRange(i + 1, sDueDateCol + 1)
            .setValue(sDueDate.toISOString());
          sIndex++;
        }
      }
    }
  } catch (schedErr) {
    Logger.log(
      "Error updating schedule due dates on approval: " + schedErr.message,
    );
  }

  logAudit("APPROVE", "loans", loanId, approvedBy || "admin", "Loan approved");

  return { success: true, message: "Loan approved", loanId: loanId };
}

function rejectLoan(loanId, rejectedBy, reason) {
  updateRecord(SHEET_NAMES.LOANS, loanId, {
    status: "Rejected",
    approvalDate: new Date().toISOString(),
    approvedBy: rejectedBy || "admin",
    notes: reason || "Rejected",
  });

  logAudit(
    "REJECT",
    "loans",
    loanId,
    rejectedBy || "admin",
    "Loan rejected: " + (reason || ""),
  );

  return { success: true, message: "Loan rejected" };
}

function disburseLoan(loanId, disbursedBy) {
  var loanResult = getRecord(SHEET_NAMES.LOANS, loanId);
  if (!loanResult.success) return loanResult;

  updateRecord(SHEET_NAMES.LOANS, loanId, {
    disbursementDate: new Date().toISOString(),
    approvedBy: disbursedBy || "admin",
  });

  logAudit(
    "DISBURSE",
    "loans",
    loanId,
    disbursedBy || "admin",
    "Loan disbursed",
  );

  return { success: true, message: "Loan disbursed" };
}

function generateRepaymentSchedule(
  loanId,
  principal,
  interestRate,
  term,
  termType,
) {
  return generateRepaymentScheduleInternal(
    loanId,
    null,
    principal,
    interestRate,
    term,
    termType,
  );
}

function generateRepaymentScheduleInternal(
  loanId,
  customerId,
  principal,
  interestRate,
  term,
  termType,
  totalRepayment,
) {
  var sheet = getSheet(SHEET_NAMES.SCHEDULES);
  var headers = SHEET_HEADERS.schedules;

  var p = parseFloat(principal);
  var ir = parseFloat(interestRate);
  var t = parseInt(term);
  var tt = termType;
  var total =
    totalRepayment || p + p * (ir / 100) * (tt === "weekly" ? t / 52 : t / 12);
  var periodicPayment = total / t;
  var principalPortion = p / t;
  var interestPortion = (total - p) / t;

  var now = new Date();
  var schedules = [];

  for (var i = 0; i < t; i++) {
    var dueDate = new Date(now);
    if (tt === "weekly") {
      dueDate.setDate(dueDate.getDate() + (i + 1) * 7);
    } else {
      dueDate.setMonth(dueDate.getMonth() + (i + 1));
    }

    var scheduleId = generateId();
    var schedule = {
      id: scheduleId,
      loanId: loanId,
      customerId: customerId || "",
      dueDate: dueDate.toISOString(),
      expectedAmount: Math.round(periodicPayment * 100) / 100,
      principalPortion: Math.round(principalPortion * 100) / 100,
      interestPortion: Math.round(interestPortion * 100) / 100,
      status: "Pending",
      paidAmount: 0,
      paidDate: "",
      paymentId: "",
    };

    var row = [];
    for (var j = 0; j < headers.length; j++) {
      row.push(schedule[headers[j]] || "");
    }
    sheet.appendRow(row);
    schedules.push(schedule);
  }

  return {
    success: true,
    count: schedules.length,
    schedules: schedules,
    totalRepayment: Math.round(total * 100) / 100,
    periodicPayment: Math.round(periodicPayment * 100) / 100,
  };
}

function getSchedulesByLoan(loanId) {
  var allResult = getAllRecords(SHEET_NAMES.SCHEDULES);
  var schedules = allResult.data.filter(function (s) {
    return s.loanId === loanId;
  });
  return { success: true, data: schedules, count: schedules.length };
}

// ============================================
// REPAYMENT PROCESSING
// ============================================

function createRepayment(data) {
  if (!data.loanId || !data.amount) {
    return { success: false, error: "Missing loanId or amount" };
  }

  var loanResult = getRecord(SHEET_NAMES.LOANS, data.loanId);
  if (!loanResult.success) return loanResult;

  var loan = loanResult.data;
  if (loan.status !== "Active") {
    return { success: false, error: "Loan is not active" };
  }

  var amount = parseFloat(data.amount);
  var paymentDate = data.paymentDate ? new Date(data.paymentDate) : new Date();
  var settings = getSettingsMap();

  var schedulesResult = getSchedulesByLoan(data.loanId);
  var pendingSchedules = schedulesResult.data
    .filter(function (s) {
      return s.status === "Pending" || s.status === "Partial";
    })
    .sort(function (a, b) {
      return new Date(a.dueDate) - new Date(b.dueDate);
    });

  var remaining = amount;
  var isLate = false;
  var daysLate = 0;
  var penalty = 0;
  var appliedScheduleId = "";

  for (var i = 0; i < pendingSchedules.length && remaining > 0; i++) {
    var schedule = pendingSchedules[i];
    var expected =
      parseFloat(schedule.expectedAmount) -
      parseFloat(schedule.paidAmount || 0);
    var dueDate = new Date(schedule.dueDate);
    var diffDays = Math.floor((paymentDate - dueDate) / (1000 * 60 * 60 * 24));

    if (diffDays > (parseInt(settings.grace_period_days) || 3)) {
      isLate = true;
      daysLate = Math.max(daysLate, diffDays);
      penalty +=
        (expected * (parseFloat(settings.late_penalty_percent) || 2)) / 100;
    }

    var applyAmount = Math.min(remaining, expected);
    remaining -= applyAmount;

    var newPaidAmount = parseFloat(schedule.paidAmount || 0) + applyAmount;
    var scheduleStatus = newPaidAmount >= expected ? "Paid" : "Partial";

    updateRecord(SHEET_NAMES.SCHEDULES, schedule.id, {
      paidAmount: Math.round(newPaidAmount * 100) / 100,
      status: scheduleStatus,
      paidDate: paymentDate.toISOString(),
    });

    appliedScheduleId = schedule.id;
  }

  var receiptNumber = generateReceiptNumber();

  var repaymentData = {
    id: generateId(),
    loanId: data.loanId,
    customerId: loan.customerId,
    customerName: loan.customerName,
    amount: amount,
    paymentDate: paymentDate.toISOString(),
    paymentMethod: data.paymentMethod || "Cash",
    receivedBy: data.receivedBy || "admin",
    scheduleId: appliedScheduleId,
    isLate: isLate,
    daysLate: daysLate,
    penalty: Math.round(penalty * 100) / 100,
    notes: data.notes || "",
    receiptNumber: receiptNumber,
  };

  var result = createRecord(SHEET_NAMES.REPAYMENTS, repaymentData);

  checkLoanCompletion(data.loanId);

  var settingsMap = getSettingsMap();
  if (settingsMap.auto_calculate_analytics === "true") {
    calculateCustomerAnalytics(loan.customerId);
  }

  result.receiptNumber = receiptNumber;
  return result;
}

function checkLoanCompletion(loanId) {
  var schedulesResult = getSchedulesByLoan(loanId);
  var allPaid = schedulesResult.data.every(function (s) {
    return s.status === "Paid";
  });

  if (allPaid && schedulesResult.data.length > 0) {
    updateRecord(SHEET_NAMES.LOANS, loanId, { status: "Completed" });
    logAudit("COMPLETE", "loans", loanId, "system", "Loan completed");
  }
}

// ============================================
// ANALYTICS & PERFORMANCE
// ============================================

function calculateAllAnalytics() {
  var customersResult = getAllRecords(SHEET_NAMES.CUSTOMERS);
  var results = [];
  var sheet = getSheet(SHEET_NAMES.ANALYTICS);
  var headers = SHEET_HEADERS[SHEET_NAMES.ANALYTICS];

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }

  for (var i = 0; i < customersResult.data.length; i++) {
    var customer = customersResult.data[i];
    var analytics = calculateCustomerAnalyticsInternal(
      customer.id,
      customer.firstName + " " + customer.lastName,
    );
    results.push(analytics);
  }

  // Clear existing analytics rows and write the updated results.
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, headers.length).clearContent();
  }

  if (results.length > 0) {
    var rows = results.map(function (analytics) {
      return headers.map(function (key) {
        return analytics[key] != null ? analytics[key] : "";
      });
    });
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }

  return { success: true, count: results.length, data: results };
}

function calculateCustomerAnalytics(customerId) {
  var customerResult = getRecord(SHEET_NAMES.CUSTOMERS, customerId);
  if (!customerResult.success) {
    return { success: false, error: "Customer not found" };
  }

  var customer = customerResult.data;
  var analytics = calculateCustomerAnalyticsInternal(
    customerId,
    customer.firstName + " " + customer.lastName,
  );

  var sheet = getSheet(SHEET_NAMES.ANALYTICS);
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var idCol = headers.indexOf("customerId");

  var found = false;
  for (var i = 1; i < data.length; i++) {
    if (data[i][idCol] === customerId) {
      var row = [];
      for (var j = 0; j < headers.length; j++) {
        row.push(analytics[headers[j]] || "");
      }
      sheet.getRange(i + 1, 1, 1, row.length).setValues([row]);
      found = true;
      break;
    }
  }

  if (!found) {
    var newRow = [];
    for (var k = 0; k < headers.length; k++) {
      newRow.push(analytics[headers[k]] || "");
    }
    sheet.appendRow(newRow);
  }

  return { success: true, data: analytics };
}

function calculateCustomerAnalyticsInternal(customerId, customerName) {
  var loansResult = getAllRecords(SHEET_NAMES.LOANS);
  var repaymentsResult = getAllRecords(SHEET_NAMES.REPAYMENTS);
  var schedulesResult = getAllRecords(SHEET_NAMES.SCHEDULES);

  var customerLoans = loansResult.data.filter(function (l) {
    return l.customerId === customerId;
  });
  var customerRepayments = repaymentsResult.data.filter(function (r) {
    return r.customerId === customerId;
  });
  var customerSchedules = schedulesResult.data.filter(function (s) {
    return s.customerId === customerId;
  });

  var totalLoans = customerLoans.length;
  var activeLoans = customerLoans.filter(function (l) {
    return l.status === "Active";
  }).length;
  var completedLoans = customerLoans.filter(function (l) {
    return l.status === "Completed";
  }).length;
  var defaultedLoans = customerLoans.filter(function (l) {
    return l.status === "Defaulted";
  }).length;

  var totalBorrowed = 0;
  var totalRepaid = 0;
  customerLoans.forEach(function (l) {
    totalBorrowed += parseFloat(l.principal) || 0;
  });
  customerRepayments.forEach(function (r) {
    totalRepaid += parseFloat(r.amount) || 0;
  });

  var outstandingBalance = totalBorrowed - totalRepaid;
  if (outstandingBalance < 0) outstandingBalance = 0;

  var repaymentScore = calculateRepaymentScore(
    customerSchedules,
    customerRepayments,
  );
  var reliabilityIndex = calculateReliabilityIndex(
    customerSchedules,
    customerRepayments,
  );
  var avgDelayDays = calculateAvgDelayDays(
    customerSchedules,
    customerRepayments,
  );

  var riskCategory = determineRiskCategory(
    repaymentScore,
    reliabilityIndex,
    avgDelayDays,
    defaultedLoans,
    totalLoans,
  );
  var recommendation = determineRecommendation(repaymentScore, riskCategory);

  return {
    customerId: customerId,
    customerName: customerName,
    totalLoans: totalLoans,
    activeLoans: activeLoans,
    completedLoans: completedLoans,
    defaultedLoans: defaultedLoans,
    totalBorrowed: Math.round(totalBorrowed * 100) / 100,
    totalRepaid: Math.round(totalRepaid * 100) / 100,
    outstandingBalance: Math.round(outstandingBalance * 100) / 100,
    repaymentScore: repaymentScore,
    reliabilityIndex: reliabilityIndex,
    avgDelayDays: avgDelayDays,
    riskCategory: riskCategory,
    recommendation: recommendation.action,
    confidence: recommendation.confidence,
    lastUpdated: new Date().toISOString(),
  };
}

function calculateRepaymentScore(schedules, repayments) {
  if (schedules.length === 0) return 50;

  var onTime = 0;
  var total = 0;
  var settings = getSettingsMap();
  var gracePeriod = parseInt(settings.grace_period_days) || 3;

  schedules.forEach(function (s) {
    if (s.status === "Paid") {
      total++;
      var dueDate = new Date(s.dueDate);
      var paidDate = new Date(s.paidDate);
      var diff = Math.floor((paidDate - dueDate) / (1000 * 60 * 60 * 24));
      if (diff <= gracePeriod) {
        onTime++;
      }
    } else if (s.status === "Pending") {
      var dueDate2 = new Date(s.dueDate);
      var now = new Date();
      if (now > dueDate2) {
        total++;
      }
    }
  });

  if (total === 0) return 50;
  return Math.round((onTime / total) * 100);
}

function calculateReliabilityIndex(schedules, repayments) {
  if (schedules.length === 0) return 0;

  var paid = schedules.filter(function (s) {
    return s.status === "Paid";
  }).length;
  var total = schedules.filter(function (s) {
    return s.status === "Paid" || s.status === "Partial";
  }).length;

  if (total === 0) return 0;
  return Math.round((paid / total) * 100) / 100;
}

function calculateAvgDelayDays(schedules, repayments) {
  var delays = [];
  var settings = getSettingsMap();
  var gracePeriod = parseInt(settings.grace_period_days) || 3;

  schedules.forEach(function (s) {
    if (s.status === "Paid" && s.paidDate) {
      var dueDate = new Date(s.dueDate);
      var paidDate = new Date(s.paidDate);
      var diff = Math.floor((paidDate - dueDate) / (1000 * 60 * 60 * 24));
      if (diff > gracePeriod) {
        delays.push(diff);
      }
    }
  });

  if (delays.length === 0) return 0;

  var sum = 0;
  delays.forEach(function (d) {
    sum += d;
  });
  return Math.round(sum / delays.length);
}

function determineRiskCategory(score, reliability, avgDelay, defaulted, total) {
  if (total === 0) return "Unknown";

  var defaultRate = defaulted / total;

  if (score >= 85 && reliability >= 0.9 && defaultRate === 0) return "Low";
  if (score >= 65 && reliability >= 0.7 && defaultRate < 0.1) return "Medium";
  if (score >= 40 || reliability >= 0.5 || defaultRate < 0.25) return "High";
  return "Critical";
}

function determineRecommendation(score, riskCategory) {
  if (riskCategory === "Low") {
    return { action: "Approve", confidence: Math.min(98, score + 10) };
  } else if (riskCategory === "Medium") {
    return { action: "Review", confidence: Math.round(score * 0.8) };
  } else if (riskCategory === "High") {
    return { action: "Review", confidence: Math.round(score * 0.6) };
  }
  return { action: "Reject", confidence: Math.min(95, 100 - score) };
}

function getCustomerPerformance(customerId) {
  var analyticsResult = calculateCustomerAnalytics(customerId);
  if (!analyticsResult.success) return analyticsResult;

  var repaymentsResult = getAllRecords(SHEET_NAMES.REPAYMENTS);
  var schedulesResult = getAllRecords(SHEET_NAMES.SCHEDULES);

  var customerRepayments = repaymentsResult.data.filter(function (r) {
    return r.customerId === customerId;
  });
  var customerSchedules = schedulesResult.data.filter(function (s) {
    return s.customerId === customerId;
  });

  var paymentTimeline = customerSchedules
    .map(function (s) {
      return {
        dueDate: s.dueDate,
        expectedAmount: s.expectedAmount,
        paidAmount: s.paidAmount,
        status: s.status,
        paidDate: s.paidDate,
        daysLate: s.paidDate
          ? Math.floor(
              (new Date(s.paidDate) - new Date(s.dueDate)) /
                (1000 * 60 * 60 * 24),
            )
          : 0,
      };
    })
    .sort(function (a, b) {
      return new Date(a.dueDate) - new Date(b.dueDate);
    });

  var seasonalPattern = analyzeSeasonalPattern(customerRepayments);

  return {
    success: true,
    analytics: analyticsResult.data,
    paymentTimeline: paymentTimeline,
    seasonalPattern: seasonalPattern,
    totalPayments: customerRepayments.length,
  };
}

function analyzeSeasonalPattern(repayments) {
  var months = {};
  for (var i = 0; i < 12; i++) {
    months[i] = { count: 0, total: 0, onTime: 0 };
  }

  repayments.forEach(function (r) {
    var date = new Date(r.paymentDate);
    var month = date.getMonth();
    months[month].count++;
    months[month].total += parseFloat(r.amount) || 0;
    if (!r.isLate) months[month].onTime++;
  });

  return months;
}

function getPerformanceData() {
  var customersResult = getAllRecords(SHEET_NAMES.CUSTOMERS);
  var loansResult = getAllRecords(SHEET_NAMES.LOANS);
  var repaymentsResult = getAllRecords(SHEET_NAMES.REPAYMENTS);
  var savingsResult = getAllRecords(SHEET_NAMES.SAVINGS);

  var customers = customersResult.data || [];
  var loans = loansResult.data || [];
  var repayments = repaymentsResult.data || [];
  var savings = savingsResult.data || [];

  var rows = customers.map(function (customer) {
    var customerName = customer.firstName + " " + customer.lastName;
    var customerLoans = loans.filter(function (loan) {
      return (
        loan.customerId === customer.id &&
        loan.status !== "Pending" &&
        loan.status !== "Rejected"
      );
    });
    var customerRepayments = repayments.filter(function (payment) {
      return payment.customerId === customer.id;
    });
    var customerSavings = savings.filter(function (saving) {
      return saving.customerId === customer.id && saving.status !== "Closed";
    });

    var totalBorrowed = 0;
    var totalDue = 0;
    customerLoans.forEach(function (loan) {
      totalBorrowed += parseFloat(loan.principal) || 0;
      totalDue +=
        parseFloat(loan.totalRepayment) || parseFloat(loan.principal) || 0;
    });

    var totalRepaid = 0;
    var onTimeCount = 0;
    customerRepayments.forEach(function (payment) {
      totalRepaid += parseFloat(payment.amount) || 0;
      if (
        payment.isLate === false ||
        payment.isLate === "false" ||
        payment.isLate === "" ||
        parseFloat(payment.daysLate || 0) <= 0
      ) {
        onTimeCount++;
      }
    });

    var savingsBalance = 0;
    var savingsTarget = 0;
    customerSavings.forEach(function (saving) {
      savingsBalance += parseFloat(saving.currentBalance) || 0;
      savingsTarget += parseFloat(saving.targetAmount) || 0;
    });

    var repaymentRate =
      totalDue > 0
        ? Math.min(100, Math.round((totalRepaid / totalDue) * 100))
        : 0;
    var onTimeRate =
      customerRepayments.length > 0
        ? Math.round((onTimeCount / customerRepayments.length) * 100)
        : 0;
    var savingsProgress =
      savingsTarget > 0
        ? Math.min(100, Math.round((savingsBalance / savingsTarget) * 100))
        : 0;
    var outstandingBalance = Math.max(totalDue - totalRepaid, 0);
    var savingsCoverage =
      outstandingBalance > 0
        ? Math.min(100, Math.round((savingsBalance / outstandingBalance) * 100))
        : savingsBalance > 0
          ? 100
          : 0;
    var score = Math.round(
      repaymentRate * 0.45 +
        onTimeRate * 0.25 +
        savingsProgress * 0.2 +
        savingsCoverage * 0.1,
    );

    var status = "Risk";
    if (score >= 80) status = "Excellent";
    else if (score >= 65) status = "Good";
    else if (score >= 45) status = "Watch";

    return {
      customerId: customer.id,
      customerName: customerName,
      savingsBalance: Math.round(savingsBalance * 100) / 100,
      savingsTarget: Math.round(savingsTarget * 100) / 100,
      savingsProgress: savingsProgress,
      totalLoans: customerLoans.length,
      totalBorrowed: Math.round(totalBorrowed * 100) / 100,
      totalRepaid: Math.round(totalRepaid * 100) / 100,
      outstandingBalance: Math.round(outstandingBalance * 100) / 100,
      repaymentRate: repaymentRate,
      onTimeRate: onTimeRate,
      performanceScore: score,
      status: status,
    };
  });

  rows.sort(function (a, b) {
    return b.performanceScore - a.performanceScore;
  });

  return { success: true, data: rows, count: rows.length };
}

// ============================================
// DASHBOARD DATA
// ============================================

function getDashboardData() {
  var loansResult = getAllRecords(SHEET_NAMES.LOANS);
  var repaymentsResult = getAllRecords(SHEET_NAMES.REPAYMENTS);
  var customersResult = getAllRecords(SHEET_NAMES.CUSTOMERS);
  var schedulesResult = getAllRecords(SHEET_NAMES.SCHEDULES);

  var loans = loansResult.data;
  var repayments = repaymentsResult.data;
  var customers = customersResult.data;
  var schedules = schedulesResult.data;

  var activeLoans = loans.filter(function (l) {
    return l.status === "Active";
  });
  var completedLoans = loans.filter(function (l) {
    return l.status === "Completed";
  });
  var defaultedLoans = loans.filter(function (l) {
    return l.status === "Defaulted";
  });
  var pendingLoans = loans.filter(function (l) {
    return l.status === "Pending";
  });

  var totalDisbursed = 0;
  loans.forEach(function (l) {
    totalDisbursed += parseFloat(l.principal) || 0;
  });

  var totalInterest = 0;
  loans.forEach(function (l) {
    var total = parseFloat(l.totalRepayment) || 0;
    var principal = parseFloat(l.principal) || 0;
    totalInterest += total - principal;
  });

  var totalRepaid = 0;
  repayments.forEach(function (r) {
    totalRepaid += parseFloat(r.amount) || 0;
  });

  var repaymentRate =
    totalDisbursed > 0 ? Math.round((totalRepaid / totalDisbursed) * 100) : 0;
  var defaultRate =
    loans.length > 0
      ? Math.round((defaultedLoans.length / loans.length) * 100)
      : 0;

  var avgLoanSize =
    loans.length > 0 ? Math.round(totalDisbursed / loans.length) : 0;

  var par30 = calculatePAR(schedules, 30);
  var par60 = calculatePAR(schedules, 60);
  var par90 = calculatePAR(schedules, 90);

  var overdueSummary = getOverdueSummary(schedules);

  var collectionEfficiency = getCollectionEfficiency(schedules, repayments);

  var topPerformers = getTopPerformers(customers, loans, repayments, 5);
  var topRisks = getTopRisks(customers, loans, repayments, 5);

  return {
    success: true,
    overview: {
      totalActiveLoans: activeLoans.length,
      totalDisbursed: Math.round(totalDisbursed * 100) / 100,
      totalInterestEarned: Math.round(totalInterest * 100) / 100,
      totalRepaid: Math.round(totalRepaid * 100) / 100,
      repaymentRate: repaymentRate,
      defaultRate: defaultRate,
      activeCustomers: customers.length,
      avgLoanSize: avgLoanSize,
      pendingLoans: pendingLoans.length,
      completedLoans: completedLoans.length,
      defaultedLoans: defaultedLoans.length,
    },
    analytics: {
      par30: par30,
      par60: par60,
      par90: par90,
      writeOffRatio:
        loans.length > 0
          ? Math.round((defaultedLoans.length / loans.length) * 10000) / 100
          : 0,
      loanLossProvision: Math.round(totalDisbursed * 0.05 * 100) / 100,
      customerRetentionRate:
        customers.length > 0
          ? Math.round(
              (customers.filter(function (c) {
                return loans.some(function (l) {
                  return l.customerId === c.id && l.status === "Completed";
                });
              }).length /
                customers.length) *
                100,
            )
          : 0,
    },
    overdueSummary: overdueSummary,
    collectionEfficiency: collectionEfficiency,
    topPerformers: topPerformers,
    topRisks: topRisks,
    alerts: getAlertsInternal(loans, schedules, customers),
  };
}

function calculatePAR(schedules, days) {
  var now = new Date();
  var cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  var overdueAmount = 0;
  var totalOutstanding = 0;

  schedules.forEach(function (s) {
    var dueDate = new Date(s.dueDate);
    if (dueDate < cutoff && s.status !== "Paid") {
      overdueAmount +=
        parseFloat(s.expectedAmount) - parseFloat(s.paidAmount || 0);
    }
    if (s.status !== "Paid") {
      totalOutstanding +=
        parseFloat(s.expectedAmount) - parseFloat(s.paidAmount || 0);
    }
  });

  if (totalOutstanding === 0) return 0;
  return Math.round((overdueAmount / totalOutstanding) * 10000) / 100;
}

function getOverdueSummary(schedules) {
  var now = new Date();
  var summary = { 7: 0, 14: 0, 30: 0, 60: 0, 90: 0 };

  schedules.forEach(function (s) {
    if (s.status === "Paid") return;

    var dueDate = new Date(s.dueDate);
    var diff = Math.floor((now - dueDate) / (1000 * 60 * 60 * 24));

    if (diff >= 90) summary["90"]++;
    else if (diff >= 60) summary["60"]++;
    else if (diff >= 30) summary["30"]++;
    else if (diff >= 14) summary["14"]++;
    else if (diff >= 7) summary["7"]++;
  });

  return summary;
}

function getCollectionEfficiency(schedules, repayments) {
  var weekly = {};
  var monthly = {};

  schedules.forEach(function (s) {
    if (s.status === "Paid") {
      var date = new Date(s.paidDate);
      var weekKey =
        date.getFullYear() +
        "-W" +
        String(getWeekNumber(date)).padStart(2, "0");
      var monthKey =
        date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0");

      weekly[weekKey] = (weekly[weekKey] || 0) + parseFloat(s.paidAmount || 0);
      monthly[monthKey] =
        (monthly[monthKey] || 0) + parseFloat(s.paidAmount || 0);
    }
  });

  return { weekly: weekly, monthly: monthly };
}

function getWeekNumber(date) {
  var d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  var dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

function getTopPerformers(customers, loans, repayments, limit) {
  var scores = [];

  customers.forEach(function (c) {
    var customerLoans = loans.filter(function (l) {
      return l.customerId === c.id && l.status === "Completed";
    });
    var customerRepayments = repayments.filter(function (r) {
      return r.customerId === c.id;
    });

    if (customerLoans.length > 0) {
      var totalRepaid = 0;
      customerRepayments.forEach(function (r) {
        totalRepaid += parseFloat(r.amount) || 0;
      });

      scores.push({
        id: c.id,
        name: c.firstName + " " + c.lastName,
        completedLoans: customerLoans.length,
        totalRepaid: Math.round(totalRepaid * 100) / 100,
        score: Math.min(
          100,
          customerLoans.length * 25 + (totalRepaid > 0 ? 20 : 0),
        ),
      });
    }
  });

  scores.sort(function (a, b) {
    return b.score - a.score;
  });
  return scores.slice(0, limit);
}

function getTopRisks(customers, loans, repayments, limit) {
  var risks = [];

  customers.forEach(function (c) {
    var customerLoans = loans.filter(function (l) {
      return l.customerId === c.id;
    });
    var defaulted = customerLoans.filter(function (l) {
      return l.status === "Defaulted";
    }).length;
    var active = customerLoans.filter(function (l) {
      return l.status === "Active";
    }).length;

    if (defaulted > 0 || active > 2) {
      risks.push({
        id: c.id,
        name: c.firstName + " " + c.lastName,
        defaultedLoans: defaulted,
        activeLoans: active,
        riskScore: defaulted * 40 + active * 10,
      });
    }
  });

  risks.sort(function (a, b) {
    return b.riskScore - a.riskScore;
  });
  return risks.slice(0, limit);
}

function getAlerts() {
  var loansResult = getAllRecords(SHEET_NAMES.LOANS);
  var schedulesResult = getAllRecords(SHEET_NAMES.SCHEDULES);
  var customersResult = getAllRecords(SHEET_NAMES.CUSTOMERS);

  return {
    success: true,
    alerts: getAlertsInternal(
      loansResult.data,
      schedulesResult.data,
      customersResult.data,
    ),
  };
}

function getAlertsInternal(loans, schedules, customers) {
  var now = new Date();
  var alerts = [];

  schedules.forEach(function (s) {
    if (s.status === "Paid") return;

    var dueDate = new Date(s.dueDate);
    var diff = Math.floor((dueDate - now) / (1000 * 60 * 60 * 24));

    if (diff === 0) {
      alerts.push({
        type: "due_today",
        severity: "warning",
        message: "Payment due today for loan " + s.loanId,
        loanId: s.loanId,
        customerId: s.customerId,
        amount: s.expectedAmount,
      });
    } else if (diff < 0) {
      var absDiff = Math.abs(diff);
      if (absDiff > 7) {
        alerts.push({
          type: "overdue",
          severity: "danger",
          message:
            "Payment overdue by " + absDiff + " days for loan " + s.loanId,
          loanId: s.loanId,
          customerId: s.customerId,
          daysOverdue: absDiff,
          amount: s.expectedAmount,
        });
      }
    }
  });

  return alerts.slice(0, 20);
}

function getOverdueLoans() {
  var schedulesResult = getAllRecords(SHEET_NAMES.SCHEDULES);
  var loansResult = getAllRecords(SHEET_NAMES.LOANS);
  var now = new Date();

  var overdue = [];

  schedulesResult.data.forEach(function (s) {
    if (s.status === "Paid") return;

    var dueDate = new Date(s.dueDate);
    var diff = Math.floor((now - dueDate) / (1000 * 60 * 60 * 24));

    if (diff > 0) {
      var loan = loansResult.data.find(function (l) {
        return l.id === s.loanId;
      });
      overdue.push({
        scheduleId: s.id,
        loanId: s.loanId,
        customerId: s.customerId,
        customerName: loan ? loan.customerName : "",
        dueDate: s.dueDate,
        expectedAmount: s.expectedAmount,
        paidAmount: s.paidAmount,
        daysOverdue: diff,
      });
    }
  });

  overdue.sort(function (a, b) {
    return b.daysOverdue - a.daysOverdue;
  });

  return { success: true, data: overdue, count: overdue.length };
}

// ============================================
// BULK IMPORT
// ============================================

function bulkImportCustomers(dataArray) {
  if (!Array.isArray(dataArray)) {
    return { success: false, error: "Expected array of customer objects" };
  }

  var imported = 0;
  var errors = [];

  for (var i = 0; i < dataArray.length; i++) {
    try {
      var customer = dataArray[i];
      customer.id = customer.id || generateId();
      customer.registeredDate =
        customer.registeredDate || new Date().toISOString();
      customer.status = customer.status || "Active";

      createRecord(SHEET_NAMES.CUSTOMERS, customer);
      imported++;
    } catch (e) {
      errors.push({ row: i + 1, error: e.message });
    }
  }

  return {
    success: true,
    imported: imported,
    errors: errors,
    total: dataArray.length,
  };
}

// ============================================
// SETTINGS
// ============================================

function getSettingsMap() {
  var result = getAllRecords(SHEET_NAMES.SETTINGS);
  var settings = {};

  result.data.forEach(function (s) {
    settings[s.key] = s.value;
  });

  return settings;
}

function updateSetting(key, value) {
  var sheet = getSheet(SHEET_NAMES.SETTINGS);
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var keyCol = headers.indexOf("key");
  var valCol = headers.indexOf("value");

  for (var i = 1; i < data.length; i++) {
    if (data[i][keyCol] === key) {
      sheet.getRange(i + 1, valCol + 1).setValue(value);
      logAudit(
        "UPDATE_SETTING",
        "settings",
        key,
        "system",
        "Setting updated: " + key + " = " + value,
      );
      return { success: true, key: key, value: value };
    }
  }

  sheet.appendRow([key, value, "", new Date().toISOString()]);
  return { success: true, key: key, value: value, created: true };
}

// ============================================
// AUDIT LOG
// ============================================

function logAudit(action, entity, entityId, userId, details) {
  try {
    var sheet = getSheet(SHEET_NAMES.AUDIT_LOG);
    var id = generateId();
    sheet.appendRow([
      id,
      action,
      entity,
      entityId,
      userId,
      userId,
      details,
      new Date().toISOString(),
    ]);
  } catch (e) {
    Logger.log("Audit log error: " + e.message);
  }
}

// ============================================
// SAMPLE DATA
// ============================================

function loadSampleData() {
  initDatabase();

  var customers = [
    {
      id: "CUST001",
      firstName: "John",
      lastName: "Smith",
      email: "john@email.com",
      phone: "555-0101",
      address: "123 Main St",
      idNumber: "ID001",
      income: 3500,
      occupation: "Teacher",
      registeredDate: "2024-01-15",
      status: "Active",
      notes: "Excellent payer",
    },
    {
      id: "CUST002",
      firstName: "Maria",
      lastName: "Garcia",
      email: "maria@email.com",
      phone: "555-0102",
      address: "456 Oak Ave",
      idNumber: "ID002",
      income: 4200,
      occupation: "Nurse",
      registeredDate: "2024-02-20",
      status: "Active",
      notes: "Reliable customer",
    },
    {
      id: "CUST003",
      firstName: "James",
      lastName: "Wilson",
      email: "james@email.com",
      phone: "555-0103",
      address: "789 Pine Rd",
      idNumber: "ID003",
      income: 2800,
      occupation: "Driver",
      registeredDate: "2024-01-10",
      status: "Active",
      notes: "Sometimes late",
    },
    {
      id: "CUST004",
      firstName: "Sarah",
      lastName: "Johnson",
      email: "sarah@email.com",
      phone: "555-0104",
      address: "321 Elm St",
      idNumber: "ID004",
      income: 5000,
      occupation: "Manager",
      registeredDate: "2024-03-05",
      status: "Active",
      notes: "High income earner",
    },
    {
      id: "CUST005",
      firstName: "Michael",
      lastName: "Brown",
      email: "michael@email.com",
      phone: "555-0105",
      address: "654 Birch Ln",
      idNumber: "ID005",
      income: 2200,
      occupation: "Laborer",
      registeredDate: "2024-02-28",
      status: "Active",
      notes: "Risky - late payments",
    },
    {
      id: "CUST006",
      firstName: "Emily",
      lastName: "Davis",
      email: "emily@email.com",
      phone: "555-0106",
      address: "987 Cedar Dr",
      idNumber: "ID006",
      income: 3800,
      occupation: "Accountant",
      registeredDate: "2024-04-12",
      status: "Active",
      notes: "Consistent payer",
    },
    {
      id: "CUST007",
      firstName: "Robert",
      lastName: "Miller",
      email: "robert@email.com",
      phone: "555-0107",
      address: "147 Maple Ave",
      idNumber: "ID007",
      income: 3100,
      occupation: "Mechanic",
      registeredDate: "2024-03-18",
      status: "Active",
      notes: "",
    },
    {
      id: "CUST008",
      firstName: "Lisa",
      lastName: "Anderson",
      email: "lisa@email.com",
      phone: "555-0108",
      address: "258 Walnut St",
      idNumber: "ID008",
      income: 4500,
      occupation: "Engineer",
      registeredDate: "2024-01-25",
      status: "Active",
      notes: "Excellent credit history",
    },
    {
      id: "CUST009",
      firstName: "David",
      lastName: "Taylor",
      email: "david@email.com",
      phone: "555-0109",
      address: "369 Spruce Ct",
      idNumber: "ID009",
      income: 1800,
      occupation: "Vendor",
      registeredDate: "2024-05-01",
      status: "Active",
      notes: "High risk - unstable income",
    },
    {
      id: "CUST010",
      firstName: "Jennifer",
      lastName: "Thomas",
      email: "jennifer@email.com",
      phone: "555-0110",
      address: "741 Ash Blvd",
      idNumber: "ID010",
      income: 3600,
      occupation: "Clerk",
      registeredDate: "2024-04-20",
      status: "Active",
      notes: "Average payer",
    },
  ];

  customers.forEach(function (c) {
    createRecord(SHEET_NAMES.CUSTOMERS, c);
  });

  var loans = [
    {
      id: "LOAN001",
      customerId: "CUST001",
      principal: 5000,
      interestRate: 15,
      term: 12,
      termType: "monthly",
      status: "Completed",
      applicationDate: "2024-02-01",
      approvalDate: "2024-02-05",
      disbursementDate: "2024-02-05",
      maturityDate: "2025-02-05",
      approvedBy: "admin",
      purpose: "Business expansion",
      customerName: "John Smith",
    },
    {
      id: "LOAN002",
      customerId: "CUST002",
      principal: 8000,
      interestRate: 12,
      term: 24,
      termType: "monthly",
      status: "Active",
      applicationDate: "2024-03-10",
      approvalDate: "2024-03-15",
      disbursementDate: "2024-03-15",
      maturityDate: "2026-03-15",
      approvedBy: "admin",
      purpose: "Home renovation",
      customerName: "Maria Garcia",
    },
    {
      id: "LOAN003",
      customerId: "CUST003",
      principal: 3000,
      interestRate: 18,
      term: 26,
      termType: "weekly",
      status: "Active",
      applicationDate: "2024-04-01",
      approvalDate: "2024-04-05",
      disbursementDate: "2024-04-05",
      maturityDate: "2024-10-03",
      approvedBy: "admin",
      purpose: "Vehicle repair",
      customerName: "James Wilson",
    },
    {
      id: "LOAN004",
      customerId: "CUST004",
      principal: 15000,
      interestRate: 10,
      term: 36,
      termType: "monthly",
      status: "Active",
      applicationDate: "2024-05-01",
      approvalDate: "2024-05-05",
      disbursementDate: "2024-05-05",
      maturityDate: "2027-05-05",
      approvedBy: "admin",
      purpose: "Education",
      customerName: "Sarah Johnson",
    },
    {
      id: "LOAN005",
      customerId: "CUST005",
      principal: 2000,
      interestRate: 20,
      term: 12,
      termType: "weekly",
      status: "Defaulted",
      applicationDate: "2024-01-15",
      approvalDate: "2024-01-20",
      disbursementDate: "2024-01-20",
      maturityDate: "2024-04-15",
      approvedBy: "admin",
      purpose: "Emergency",
      customerName: "Michael Brown",
    },
    {
      id: "LOAN006",
      customerId: "CUST006",
      principal: 6000,
      interestRate: 14,
      term: 18,
      termType: "monthly",
      status: "Active",
      applicationDate: "2024-06-01",
      approvalDate: "2024-06-05",
      disbursementDate: "2024-06-05",
      maturityDate: "2025-12-05",
      approvedBy: "admin",
      purpose: "Medical expenses",
      customerName: "Emily Davis",
    },
    {
      id: "LOAN007",
      customerId: "CUST007",
      principal: 4000,
      interestRate: 16,
      term: 20,
      termType: "weekly",
      status: "Active",
      applicationDate: "2024-07-01",
      approvalDate: "2024-07-05",
      disbursementDate: "2024-07-05",
      maturityDate: "2024-11-21",
      approvedBy: "admin",
      purpose: "Equipment purchase",
      customerName: "Robert Miller",
    },
    {
      id: "LOAN008",
      customerId: "CUST008",
      principal: 10000,
      interestRate: 11,
      term: 24,
      termType: "monthly",
      status: "Completed",
      applicationDate: "2024-01-10",
      approvalDate: "2024-01-15",
      disbursementDate: "2024-01-15",
      maturityDate: "2026-01-15",
      approvedBy: "admin",
      purpose: "Debt consolidation",
      customerName: "Lisa Anderson",
    },
    {
      id: "LOAN009",
      customerId: "CUST009",
      principal: 1500,
      interestRate: 22,
      term: 16,
      termType: "weekly",
      status: "Defaulted",
      applicationDate: "2024-03-01",
      approvalDate: "2024-03-05",
      disbursementDate: "2024-03-05",
      maturityDate: "2024-06-21",
      approvedBy: "admin",
      purpose: "Stock purchase",
      customerName: "David Taylor",
    },
    {
      id: "LOAN010",
      customerId: "CUST010",
      principal: 5500,
      interestRate: 15,
      term: 12,
      termType: "monthly",
      status: "Active",
      applicationDate: "2024-08-01",
      approvalDate: "2024-08-05",
      disbursementDate: "2024-08-05",
      maturityDate: "2025-08-05",
      approvedBy: "admin",
      purpose: "Home improvement",
      customerName: "Jennifer Thomas",
    },
    {
      id: "LOAN011",
      customerId: "CUST001",
      principal: 7000,
      interestRate: 13,
      term: 18,
      termType: "monthly",
      status: "Active",
      applicationDate: "2024-09-01",
      approvalDate: "2024-09-05",
      disbursementDate: "2024-09-05",
      maturityDate: "2026-03-05",
      approvedBy: "admin",
      purpose: "Business expansion",
      customerName: "John Smith",
    },
    {
      id: "LOAN012",
      customerId: "CUST002",
      principal: 3500,
      interestRate: 14,
      term: 12,
      termType: "monthly",
      status: "Completed",
      applicationDate: "2024-02-15",
      approvalDate: "2024-02-20",
      disbursementDate: "2024-02-20",
      maturityDate: "2025-02-20",
      approvedBy: "admin",
      purpose: "Personal",
      customerName: "Maria Garcia",
    },
    {
      id: "LOAN013",
      customerId: "CUST003",
      principal: 2500,
      interestRate: 17,
      term: 13,
      termType: "weekly",
      status: "Pending",
      applicationDate: "2024-11-01",
      customerName: "James Wilson",
    },
    {
      id: "LOAN014",
      customerId: "CUST006",
      principal: 9000,
      interestRate: 12,
      term: 24,
      termType: "monthly",
      status: "Pending",
      applicationDate: "2024-11-10",
      customerName: "Emily Davis",
    },
    {
      id: "LOAN015",
      customerId: "CUST008",
      principal: 12000,
      interestRate: 10,
      term: 36,
      termType: "monthly",
      status: "Active",
      applicationDate: "2024-10-01",
      approvalDate: "2024-10-05",
      disbursementDate: "2024-10-05",
      maturityDate: "2027-10-05",
      approvedBy: "admin",
      purpose: "Investment",
      customerName: "Lisa Anderson",
    },
  ];

  loans.forEach(function (l) {
    var totalRepayment =
      parseFloat(l.principal) +
      ((parseFloat(l.principal) * parseFloat(l.interestRate)) / 100) *
        (l.termType === "weekly"
          ? parseFloat(l.term) / 52
          : parseFloat(l.term) / 12);
    l.totalRepayment = Math.round(totalRepayment * 100) / 100;
    var periodicPayment = totalRepayment / parseFloat(l.term);
    l.weeklyPayment =
      l.termType === "weekly" ? Math.round(periodicPayment * 100) / 100 : 0;
    l.monthlyPayment =
      l.termType === "monthly" ? Math.round(periodicPayment * 100) / 100 : 0;
    createRecord(SHEET_NAMES.LOANS, l);
  });

  var repaymentData = [
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-03-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-04-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-05-05",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-06-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-07-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-08-05",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-09-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-10-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-11-05",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2024-12-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2025-01-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN001",
      amount: 479.17,
      paymentDate: "2025-02-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN002",
      amount: 408.33,
      paymentDate: "2024-04-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN002",
      amount: 408.33,
      paymentDate: "2024-05-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN002",
      amount: 408.33,
      paymentDate: "2024-06-15",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN002",
      amount: 408.33,
      paymentDate: "2024-07-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN002",
      amount: 408.33,
      paymentDate: "2024-08-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN002",
      amount: 408.33,
      paymentDate: "2024-09-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN002",
      amount: 408.33,
      paymentDate: "2024-10-18",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 3,
    },
    {
      loanId: "LOAN002",
      amount: 408.33,
      paymentDate: "2024-11-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN003",
      amount: 140.38,
      paymentDate: "2024-04-12",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN003",
      amount: 140.38,
      paymentDate: "2024-04-22",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 3,
    },
    {
      loanId: "LOAN003",
      amount: 140.38,
      paymentDate: "2024-05-03",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 4,
    },
    {
      loanId: "LOAN003",
      amount: 140.38,
      paymentDate: "2024-05-10",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN003",
      amount: 140.38,
      paymentDate: "2024-05-20",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 3,
    },
    {
      loanId: "LOAN003",
      amount: 140.38,
      paymentDate: "2024-06-01",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 5,
    },
    {
      loanId: "LOAN003",
      amount: 140.38,
      paymentDate: "2024-06-07",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN003",
      amount: 140.38,
      paymentDate: "2024-06-17",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 3,
    },
    {
      loanId: "LOAN004",
      amount: 555.56,
      paymentDate: "2024-06-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN004",
      amount: 555.56,
      paymentDate: "2024-07-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN004",
      amount: 555.56,
      paymentDate: "2024-08-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN004",
      amount: 555.56,
      paymentDate: "2024-09-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN004",
      amount: 555.56,
      paymentDate: "2024-10-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN005",
      amount: 208.33,
      paymentDate: "2024-01-27",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN005",
      amount: 208.33,
      paymentDate: "2024-02-10",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 7,
    },
    {
      loanId: "LOAN005",
      amount: 208.33,
      paymentDate: "2024-02-24",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 14,
    },
    {
      loanId: "LOAN006",
      amount: 397.22,
      paymentDate: "2024-07-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN006",
      amount: 397.22,
      paymentDate: "2024-08-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN006",
      amount: 397.22,
      paymentDate: "2024-09-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN006",
      amount: 397.22,
      paymentDate: "2024-10-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN007",
      amount: 238.46,
      paymentDate: "2024-07-12",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN007",
      amount: 238.46,
      paymentDate: "2024-07-19",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN007",
      amount: 238.46,
      paymentDate: "2024-07-29",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 3,
    },
    {
      loanId: "LOAN007",
      amount: 238.46,
      paymentDate: "2024-08-05",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN008",
      amount: 472.22,
      paymentDate: "2024-02-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN008",
      amount: 472.22,
      paymentDate: "2024-03-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN008",
      amount: 472.22,
      paymentDate: "2024-04-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN008",
      amount: 472.22,
      paymentDate: "2024-05-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN008",
      amount: 472.22,
      paymentDate: "2024-06-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN008",
      amount: 472.22,
      paymentDate: "2024-07-15",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN010",
      amount: 527.08,
      paymentDate: "2024-09-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN010",
      amount: 527.08,
      paymentDate: "2024-10-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN010",
      amount: 527.08,
      paymentDate: "2024-11-08",
      paymentMethod: "Cash",
      receivedBy: "admin",
      isLate: true,
      daysLate: 3,
    },
    {
      loanId: "LOAN011",
      amount: 458.33,
      paymentDate: "2024-10-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN011",
      amount: 458.33,
      paymentDate: "2024-11-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
    {
      loanId: "LOAN015",
      amount: 400.0,
      paymentDate: "2024-11-05",
      paymentMethod: "Bank Transfer",
      receivedBy: "admin",
      isLate: false,
      daysLate: 0,
    },
  ];

  repaymentData.forEach(function (r) {
    var loanResult = getRecord(SHEET_NAMES.LOANS, r.loanId);
    if (loanResult.success) {
      r.customerId = loanResult.data.customerId;
      r.customerName = loanResult.data.customerName;
      r.id = generateId();
      r.receiptNumber = generateReceiptNumber();
      r.notes = r.notes || "";
      r.scheduleId = "";
      createRecord(SHEET_NAMES.REPAYMENTS, r);
    }
  });

  var savingsData = [
    {
      id: "SAV001",
      customerId: "CUST001",
      customerName: "John Smith",
      accountType: "Goal Based",
      targetAmount: 50000,
      currentBalance: 18600,
      monthlyContribution: 3500,
      startDate: "2026-01-10",
      maturityDate: "2026-12-10",
      status: "Active",
      notes: "Business equipment reserve",
      updatedDate: new Date().toISOString(),
    },
    {
      id: "SAV002",
      customerId: "CUST004",
      customerName: "Sarah Johnson",
      accountType: "Emergency",
      targetAmount: 30000,
      currentBalance: 22500,
      monthlyContribution: 2500,
      startDate: "2025-11-05",
      maturityDate: "2026-11-05",
      status: "Active",
      notes: "Emergency savings plan",
      updatedDate: new Date().toISOString(),
    },
  ];

  savingsData.forEach(function (s) {
    createRecord(SHEET_NAMES.SAVINGS, s);
  });

  calculateAllAnalytics();

  return {
    success: true,
    message: "Sample data loaded successfully",
    customers: 10,
    loans: 15,
    repayments: repaymentData.length,
    savings: savingsData.length,
  };
}
