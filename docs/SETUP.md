# Micro Finance Pro - Setup Instructions

## Quick Start (Demo Mode)

1. Open `frontend/index.html` in any modern browser
2. The application will automatically load in demo mode with sample data
3. No server or Google account required for testing

## Production Deployment with Google Sheets

### Step 1: Create Google Sheet

1. Go to [Google Sheets](https://sheets.google.com) and create a new blank spreadsheet
2. Name it "Micro Finance Database"

### Step 2: Deploy Google Apps Script

1. In your Google Sheet, go to **Extensions > Apps Script**
2. Delete any existing code in the editor
3. Copy the entire contents of `backend/Code.gs` and paste it into the editor
4. Click **Save** (disk icon)

### Step 3: Deploy as Web App

1. Click **Deploy > New deployment**
2. Click the gear icon next to "Select type" and choose **Web app**
3. Configure:
   - **Description**: "Micro Finance API v1"
   - **Execute as**: "Me" (your email)
   - **Who has access**: "Anyone" (or "Anyone with Google account" for more security)
4. Click **Deploy**
5. Authorize the script when prompted (you may need to click "Advanced > Go to [project name] (unsafe)" if you see a warning)
6. **Copy the Web App URL** - it looks like: `https://script.google.com/macros/s/AKfycbx.../exec`

### Step 4: Initialize Database

1. Open the Web App URL in your browser with the init action:
   ```
   https://script.google.com/macros/s/YOUR_ID/exec?action=init&apiKey=mfa_2024_secure_key_change_in_production
   ```
2. You should see a JSON response confirming database initialization
3. Check your Google Sheet - you should now see these tabs:
   - customers
   - loans
   - repayments
   - schedules
   - analytics_cache
   - settings
   - audit_log

### Step 5: Load Sample Data (Optional)

```
https://script.google.com/macros/s/YOUR_ID/exec?action=loadSampleData&apiKey=mfa_2024_secure_key_change_in_production
```

### Step 6: Configure Frontend

1. Open `frontend/index.html` in your browser
2. Go to **Settings** (gear icon in sidebar)
3. Enter your Web App URL in the "Google Apps Script Web App URL" field
4. Enter your API key (default: `mfa_2024_secure_key_change_in_production`)
5. Click **Save Configuration**
6. Click **Test Connection** to verify

### Step 7: Security (Production)

1. In `backend/Code.gs`, change the `API_KEY` constant to a strong random string
2. Redeploy the Apps Script
3. Update the API key in the frontend settings

## Database Schema

### customers
| Column | Type | Description |
|--------|------|-------------|
| id | string | Unique customer ID (auto-generated) |
| firstName | string | Customer first name |
| lastName | string | Customer last name |
| email | string | Email address |
| phone | string | Phone number |
| address | string | Physical address |
| idNumber | string | Government ID number |
| income | number | Monthly income |
| occupation | string | Job/occupation |
| registeredDate | string | ISO date of registration |
| status | string | Active/Inactive |
| notes | string | Additional notes |

### loans
| Column | Type | Description |
|--------|------|-------------|
| id | string | Unique loan ID |
| customerId | string | Reference to customer |
| customerName | string | Customer full name |
| principal | number | Loan principal amount |
| interestRate | number | Annual interest rate (%) |
| term | number | Loan term length |
| termType | string | "weekly" or "monthly" |
| totalRepayment | number | Principal + interest |
| weeklyPayment | number | Weekly payment amount |
| monthlyPayment | number | Monthly payment amount |
| status | string | Pending/Active/Completed/Defaulted/Rejected |
| applicationDate | string | ISO date of application |
| approvalDate | string | ISO date of approval |
| disbursementDate | string | ISO date of disbursement |
| maturityDate | string | ISO date of final payment |
| approvedBy | string | Staff who approved |
| purpose | string | Loan purpose |
| collateral | string | Collateral description |
| notes | string | Additional notes |

### repayments
| Column | Type | Description |
|--------|------|-------------|
| id | string | Unique payment ID |
| loanId | string | Reference to loan |
| customerId | string | Reference to customer |
| customerName | string | Customer name |
| amount | number | Payment amount |
| paymentDate | string | ISO date of payment |
| paymentMethod | string | Cash/Bank Transfer/Mobile Money/Check |
| receivedBy | string | Staff who received payment |
| scheduleId | string | Reference to schedule entry |
| isLate | boolean | Whether payment was late |
| daysLate | number | Days late (0 if on time) |
| penalty | number | Late penalty amount |
| notes | string | Additional notes |
| receiptNumber | string | Unique receipt number |

### schedules
| Column | Type | Description |
|--------|------|-------------|
| id | string | Unique schedule ID |
| loanId | string | Reference to loan |
| customerId | string | Reference to customer |
| dueDate | string | ISO date payment is due |
| expectedAmount | number | Expected payment amount |
| principalPortion | number | Principal portion |
| interestPortion | number | Interest portion |
| status | string | Pending/Partial/Paid |
| paidAmount | number | Amount paid so far |
| paidDate | string | ISO date of payment |
| paymentId | string | Reference to repayment |

### analytics_cache
| Column | Type | Description |
|--------|------|-------------|
| customerId | string | Reference to customer |
| customerName | string | Customer name |
| totalLoans | number | Total loans taken |
| activeLoans | number | Currently active loans |
| completedLoans | number | Successfully completed loans |
| defaultedLoans | number | Defaulted loans |
| totalBorrowed | number | Total amount borrowed |
| totalRepaid | number | Total amount repaid |
| outstandingBalance | number | Current outstanding balance |
| repaymentScore | number | Score 0-100 |
| reliabilityIndex | number | Ratio 0-1 |
| avgDelayDays | number | Average days late |
| riskCategory | string | Low/Medium/High/Critical |
| recommendation | string | Approve/Review/Reject |
| confidence | number | Confidence percentage |
| lastUpdated | string | ISO date of last calculation |

### settings
| Column | Type | Description |
|--------|------|-------------|
| key | string | Setting key |
| value | string | Setting value |
| description | string | Setting description |
| updatedDate | string | ISO date of last update |

### audit_log
| Column | Type | Description |
|--------|------|-------------|
| id | string | Unique log ID |
| action | string | Action performed |
| entity | string | Entity type |
| entityId | string | Entity ID |
| userId | string | User who performed action |
| userName | string | User name |
| details | string | Action details |
| timestamp | string | ISO timestamp |

## API Documentation

### Base URL
```
https://script.google.com/macros/s/YOUR_ID/exec
```

### Authentication
All requests require `apiKey` parameter:
```
?action=ACTION&apiKey=YOUR_API_KEY
```

### Endpoints

#### Database
| Action | Method | Description |
|--------|--------|-------------|
| `init` | GET/POST | Initialize database sheets |
| `loadSampleData` | GET/POST | Load sample demo data |

#### Customers
| Action | Method | Parameters | Description |
|--------|--------|------------|-------------|
| `get_customers` | GET/POST | - | Get all customers |
| `get_customer` | GET/POST | `id` | Get single customer |
| `create_customer` | POST | `data` (object) | Create new customer |
| `update_customer` | POST | `id`, `data` (object) | Update customer |
| `delete_customer` | POST | `id` | Delete customer |
| `import_customers` | POST | `data` (array) | Bulk import customers |

#### Loans
| Action | Method | Parameters | Description |
|--------|--------|------------|-------------|
| `get_loans` | GET/POST | `status` (optional) | Get all loans |
| `get_loan` | GET/POST | `id` | Get single loan |
| `create_loan` | POST | `data` (object) | Create loan application |
| `update_loan` | POST | `id`, `data` (object) | Update loan |
| `approve_loan` | POST | `id`, `approvedBy` | Approve pending loan |
| `reject_loan` | POST | `id`, `rejectedBy`, `reason` | Reject loan |
| `disburse_loan` | POST | `id`, `disbursedBy` | Mark loan as disbursed |
| `get_schedules_by_loan` | GET/POST | `loanId` | Get repayment schedule |
| `generate_schedule` | POST | `loanId`, `principal`, `interestRate`, `term`, `termType` | Generate schedule |

#### Repayments
| Action | Method | Parameters | Description |
|--------|--------|------------|-------------|
| `get_repayments` | GET/POST | `loanId` (optional) | Get all repayments |
| `create_repayment` | POST | `data` (object) | Record a payment |

#### Analytics
| Action | Method | Parameters | Description |
|--------|--------|------------|-------------|
| `get_analytics` | GET/POST | - | Get all customer analytics |
| `calculate_analytics` | POST | - | Recalculate all analytics |
| `calculate_customer_analytics` | POST | `customerId` | Recalculate single customer |
| `get_customer_performance` | POST | `customerId` | Get detailed performance |

#### Dashboard
| Action | Method | Description |
|--------|--------|-------------|
| `get_dashboard_data` | GET/POST | Get complete dashboard data |
| `get_alerts` | GET/POST | Get active alerts |
| `get_overdue_loans` | GET/POST | Get overdue loan list |

#### Settings
| Action | Method | Parameters | Description |
|--------|--------|------------|-------------|
| `get_settings` | GET/POST | - | Get all settings |
| `update_setting` | POST | `key`, `value` | Update a setting |

#### Audit
| Action | Method | Description |
|--------|--------|-------------|
| `get_audit_log` | GET/POST | Get audit trail |

### Example Requests

**Get Dashboard Data:**
```
GET https://script.google.com/macros/s/YOUR_ID/exec?action=get_dashboard_data&apiKey=YOUR_KEY
```

**Create Customer:**
```json
POST https://script.google.com/macros/s/YOUR_ID/exec
{
  "action": "create_customer",
  "data": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "555-0100",
    "income": 3000,
    "occupation": "Teacher"
  }
}
```

**Create Loan:**
```json
POST https://script.google.com/macros/s/YOUR_ID/exec
{
  "action": "create_loan",
  "data": {
    "customerId": "CUST001",
    "principal": 5000,
    "interestRate": 15,
    "term": 12,
    "termType": "monthly",
    "purpose": "Business"
  }
}
```

**Record Payment:**
```json
POST https://script.google.com/macros/s/YOUR_ID/exec
{
  "action": "create_repayment",
  "data": {
    "loanId": "LOAN001",
    "amount": 479.17,
    "paymentMethod": "Cash",
    "receivedBy": "admin"
  }
}
```

### Response Format

All responses follow this structure:
```json
{
  "success": true,
  "data": [...],
  "count": 10,
  "message": "Optional message",
  "error": "Error message if success is false"
}
```

## Troubleshooting

### Common Issues

1. **"Sheet not found" error**: Run the `init` action first to create all sheets
2. **CORS errors**: Ensure "Who has access" is set to "Anyone" in deployment
3. **Authorization errors**: Re-authorize the script by running any function in the Apps Script editor
4. **Rate limiting**: Google Apps Script has quotas (~20,000 reads/day). For high volume, consider caching

### Performance Tips

1. Analytics are cached in `analytics_cache` sheet - recalculate only when needed
2. Use filters when fetching loans/repayments to reduce data transfer
3. For large datasets, implement pagination on the frontend

### Support

For issues or questions, check the application console for error messages and verify:
- Web App URL is correct and deployed
- API key matches between frontend and backend
- Google Sheet is accessible and not in read-only mode
