# Micro Finance Pro

A production-ready micro finance loan management system with Google Sheets integration, comprehensive analytics, and a modern responsive dashboard.

## Features

- **Loan Management**: Create, approve, reject, and track loans with weekly or monthly repayment schedules
- **Customer Analytics**: Repayment scoring, reliability index, risk categorization, and seasonal behavior analysis
- **Dashboard**: Real-time metrics including PAR 30/60/90, collection efficiency, overdue summaries, and alerts
- **Google Sheets Backend**: Full CRUD operations via Google Apps Script with no server required
- **Demo Mode**: Works out of the box with sample data - no setup needed
- **Reports & Export**: CSV/JSON export for all data types
- **Payment Receipts**: Auto-generated printable receipts
- **Dark Mode**: Full dark theme support
- **Responsive**: Works on mobile, tablet, and desktop

## Quick Start

### Option 1: Open Directly (No Install)

```bash
# Just open the HTML file in your browser
start frontend/index.html
```

### Option 2: Using VS Code Live Server

1. Open the project in VS Code
2. Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension
3. Right-click `frontend/index.html` and select "Open with Live Server"

### Option 3: Using npm

```bash
npm install
npm start
```

Then open http://localhost:3000

### Option 4: Using Python

```bash
cd frontend
python -m http.server 3000
```

Then open http://localhost:3000

## Project Structure

```
micro-finance-app/
├── backend/
│   └── Code.gs              # Google Apps Script backend
├── frontend/
│   ├── index.html           # Main application
│   └── app.js               # Frontend JavaScript
├── docs/
│   └── SETUP.md             # Detailed setup & API documentation
├── package.json
├── .gitignore
└── README.md
```

## Google Sheets Integration

### Deploy Backend

1. Create a new Google Sheet
2. Go to **Extensions > Apps Script**
3. Paste the contents of `backend/Code.gs`
4. **Deploy > New deployment > Web app**
5. Set "Execute as: Me" and "Who has access: Anyone"
6. Copy the Web App URL

### Connect Frontend

1. Open the application
2. Go to **Settings** (gear icon)
3. Paste your Web App URL
4. Click **Save Configuration**

See [SETUP.md](docs/SETUP.md) for detailed instructions.

## Sample Data

The app includes demo mode with:
- 10 customers (3 excellent payers, 5 average, 2 risky)
- 15 loans (7 active, 3 completed, 2 defaulted, 2 pending)
- 56 payment transactions spanning 6 months

## Tech Stack

- **Frontend**: Vanilla JS, Tailwind CSS, Chart.js, Font Awesome
- **Backend**: Google Apps Script
- **Database**: Google Sheets
- **Charts**: Chart.js
- **Styling**: Tailwind CSS (CDN)

## API Documentation

Full API documentation is available in [docs/SETUP.md](docs/SETUP.md).

### Key Endpoints

| Action | Description |
|--------|-------------|
| `get_dashboard_data` | Complete dashboard metrics |
| `get_customers` | List all customers |
| `create_loan` | New loan application |
| `create_repayment` | Record a payment |
| `get_customer_performance` | Detailed analytics |
| `get_alerts` | Active alerts |

## License

MIT
