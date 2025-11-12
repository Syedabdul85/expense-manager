# 💰 Expense & Budget Manager

A comprehensive expense and budget management system built with **HTML, CSS, JavaScript (Frontend)** and **Node.js + SQLite (Backend)**.

## Features

✅ **Dashboard** - Real-time summary of income, expenses, and balance
✅ **Expense Tracking** - Add, edit, delete expenses with categories and payment methods
✅ **Income Management** - Track income from multiple sources
✅ **Budget Planning** - Create and monitor budgets by category
✅ **Analytics** - Visual charts showing expense breakdown and monthly trends
✅ **Filtering** - Filter expenses by category
✅ **Responsive Design** - Dark theme UI with modern styling
✅ **SQLite Database** - Persistent data storage

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Charts**: Chart.js

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Steps

1. **Clone/Create the project**
   ```bash
   mkdir expense-manager
   cd expense-manager
   ```

2. **Initialize npm and install dependencies**
   ```bash
   npm init -y
   npm install express sqlite3 cors
   npm install --save-dev nodemon
   ```

3. **Create project structure**
   ```
   expense-manager/
   ├── server.js
   ├── package.json
   ├── public/
   │   ├── index.html
   │   ├── style.css
   │   └── script.js
   └── data/
       └── expense_manager.db (created automatically)
   ```

4. **Copy all provided files to respective folders**

5. **Start the server**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Access the application**
   Open your browser and go to: `http://localhost:3000`

## API Endpoints

### Expenses
- `GET /api/expenses` - Get all expenses
- `GET /api/expenses?category=Food` - Filter by category
- `POST /api/expenses` - Add new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Income
- `GET /api/income` - Get all income records
- `POST /api/income` - Add new income
- `DELETE /api/income/:id` - Delete income

### Budgets
- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget

### Analytics
- `GET /api/analytics/summary` - Get summary (total income, expenses, balance)
- `GET /api/analytics/expenses-by-category` - Get expense breakdown
- `GET /api/analytics/monthly-summary` - Get monthly trends

## Usage

1. **Dashboard** - View your financial overview
2. **Add Expense** - Record spending with category, amount, date, and payment method
3. **Add Income** - Track income from various sources
4. **Create Budget** - Set spending limits by category
5. **Analytics** - View charts and trends

## File Structure

```
expense-manager/
├── server.js                 # Express backend
├── package.json             # Dependencies
├── public/
│   ├── index.html          # Main HTML
│   ├── style.css           # Styling (Dark theme)
│   └── script.js           # Frontend logic
└── data/
    └── expense_manager.db  # SQLite database
```

## Keyboard Shortcuts

- Navigate tabs using the tab buttons
- Press Tab to move between form fields
- Press Enter to submit forms

## Database Schema

### Budgets Table
```sql
CREATE TABLE budgets (
  id INTEGER PRIMARY KEY,
  category TEXT UNIQUE,
  limit_amount REAL,
  created_at DATETIME,
  updated_at DATETIME
);
```

### Expenses Table
```sql
CREATE TABLE expenses (
  id INTEGER PRIMARY KEY,
  category TEXT,
  amount REAL,
  description TEXT,
  date DATE,
  payment_method TEXT,
  created_at DATETIME
);
```

### Income Table
```sql
CREATE TABLE income (
  id INTEGER PRIMARY KEY,
  source TEXT,
  amount REAL,
  description TEXT,
  date DATE,
  created_at DATETIME
);
```

## Screenshots

- **Dashboard**: Summary cards, recent expenses, budget status
- **Expenses**: Add/edit/delete expenses with filters
- **Income**: Track multiple income sources
- **Budgets**: Visual progress bars for budget tracking
- **Analytics**: Pie chart (expenses by category) & bar chart (monthly trends)

## Future Enhancements

- Export data to CSV/PDF
- Monthly reports
- Recurring expenses
- Multi-user support with authentication
- Mobile app
- Cloud sync

## Troubleshooting

### Port already in use
```bash
# Change port in server.js:
const PORT = process.env.PORT || 3001;
```

### Database errors
Delete `data/expense_manager.db` to reset the database

### CORS errors
Make sure API_URL in script.js matches your server URL

## License
MIT

## Author
**Syedabdul85** - 2025

## Support
For issues, create a GitHub issue or contact the author.