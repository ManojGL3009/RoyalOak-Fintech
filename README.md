# RoyalOak Fintech

A simple web app for exploring **Mutual Funds, SIPs, and Insurance**, taking a **Risk Assessment Quiz**, tracking a personal **Investment Portfolio**, reading **Investment Blogs**, submitting **KYC**, and viewing **Notifications**.

---

## Features

- **Sign Up & Login** — Create an account (*Advisory* or *Full Service*) and sign in securely.
- **Dashboard** — View total invested amount, current value, profit/loss, pie chart breakdown, and a full table of your holdings (with a Remove button).
- **Risk Quiz** — 5-question quiz that sets your profile (*Conservative*, *Moderate*, or *Aggressive*).
- **Investments** — Browse **Mutual Funds**, **SIPs**, **Recommended Funds** (matched to your quiz result), and **Insurance** plans, and invest directly into your portfolio.
- **Blog** — Browse articles with cover images and tags, filter by tag, read full posts, and leave comments.
- **KYC Verification** — Submit PAN and Aadhaar details/images, track status (*Pending / Verified / Rejected*), and re-submit if rejected.
- **Notifications** — Bell counter in the navbar and a dedicated page to mark alerts as read.
- **Admin Panel** — Manage users, approve/reject KYC documents, add/update funds & NAVs, manage SIPs/insurance, and publish blog posts.

> **Note:** Sample fund NAVs, returns, and insurance plans are **demo data** for testing/learning. Profit/Loss updates when an admin updates a fund's NAV.

---

## Project Structure

```text
royaloak-fintech/
├── backend/
│   ├── requirements.txt      # Python dependencies
│   └── core/                 # Django backend project
│       ├── .env.example      # Sample environment variables
│       ├── manage.py
│       ├── core/             # Settings & main URLs
│       ├── users/            # Accounts, KYC, Risk Quiz
│       ├── investments/      # Mutual Funds, SIPs, Insurance & sample data command
│       ├── portfolio/        # User portfolios, holdings & P/L calculation
│       ├── blog/             # Blog posts, tags & comments
│       └── notifications/    # In-app notifications
├── frontend/                 # React frontend app
│   ├── .env.example          # Sample frontend API URL
│   ├── public/
│   └── src/
│       ├── api/              # Axios setup with token refresh
│       ├── components/       # Shared Navbar
│       ├── context/          # Auth state
│       └── pages/            # Login, Register, Dashboard, Investments, Quiz, Blog, KYC, Notifications
├── .gitignore
└── README.md
```

---

## Requirements

- **Python** 3.11+
- **Node.js** 18+ and npm
- **PostgreSQL** running locally

---

## How to Run Locally (Step by Step)

### 1. Set Up PostgreSQL Database
Create an empty PostgreSQL database (default name used in `.env.example`):

```sql
CREATE DATABASE royaloak_db;
```

### 2. Set Up the Backend (Django)

Open a terminal inside `backend/`:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

*(On macOS/Linux use `source venv/bin/activate` instead.)*

Copy the example environment file and fill in your real values:

```powershell
cd core
Copy-Item .env.example .env
```

Edit `backend/core/.env` and set your `SECRET_KEY`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`.

Run database setup, add sample investment data, and create an admin account:

```powershell
python manage.py migrate
python manage.py seed_investments
python manage.py createsuperuser
```

Start the backend server:

```powershell
python manage.py runserver
```

- Backend API runs at: `http://127.0.0.1:8000/api/`
- Admin panel runs at: `http://127.0.0.1:8000/admin/`

### 3. Set Up the Frontend (React)

Open a **second terminal** inside `frontend/`:

```powershell
cd frontend
npm install
npm start
```

*(Optional: copy `.env.example` to `.env` if your backend runs on a different URL.)*

- App opens at: `http://localhost:3000`

---

## Quick Usage Guide

1. **Users:** Open `http://localhost:3000`, register a new account, log in, take the **Risk Quiz**, browse **Investments**, click **Invest Now / Start SIP / Add Policy**, and track everything on your **Dashboard**.
2. **Admin:** Open `http://127.0.0.1:8000/admin/` and sign in with your superuser account to:
   - Edit a mutual fund's **NAV** (changes every user's current value and profit/loss automatically)
   - Review **KYC documents** and use the **Approve / Reject** actions
   - Create and publish **Blog** posts
3. **Sample Data:** `python manage.py seed_investments` adds 10 mutual funds, 10 linked SIPs, and 4 insurance plans. It is safe to run multiple times without creating duplicates.

---

## Pushing to GitHub Safely

`.gitignore` already ignores `.env`, `venv/`, `node_modules/`, `build/`, and uploaded `media/` files (so passwords and KYC uploads are not committed).

```powershell
git init
git add .
git status   # Confirm .env, venv/, node_modules/, and media/ are NOT listed
git commit -m "Initial commit: RoyalOak Fintech"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## Notes & Future Improvements

- **KYC Verification:** Currently checks PAN/Aadhaar format and uses manual admin approval. For real production use, integrate an authorized KYC provider (e.g., DigiLocker, Setu, Cashfree, IDfy, or Karza) and store documents in private encrypted cloud storage.
- **NAV & Market Data:** NAVs are currently updated manually in Admin. For live production use, pull daily NAV updates automatically (e.g., from AMFI).
- **Payments & Trading:** This app tracks investments locally and does not process real money or execute live stock/mutual-fund orders.
