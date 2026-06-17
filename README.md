# 🌍 Wanderlust

A full-stack Airbnb-style property listing application built with Node.js, Express, MongoDB, and Passport.js.

## ✨ Features
- **User Authentication** — Sign up, login, logout with session management
- **CRUD Listings** — Create, view, edit, and delete property listings
- **Authorization** — Only listing owners can edit/delete their listings
- **Reviews** — Logged-in users can post reviews with 1–5 star ratings
- **Review Ownership** — Only review authors can delete their own reviews
- **Search** — Search listings by title, location, or country
- **Category Filter** — Filter by Beach, Mountain, City, Forest, etc.
- **Flash Messages** — Success/error feedback on every action
- **Smart Redirect** — After login, redirects you back to what you were trying to do
- **Validation** — Joi server-side + Bootstrap client-side validation

## 🚀 Getting Started

```bash
npm install
npm start        # or: npm run dev (with nodemon)
```

Server runs on: http://localhost:8080

## 📁 Project Structure
```
├── app.js              # Entry point
├── middleware.js       # Auth & ownership guards
├── schema.js           # Joi validation schemas
├── models/
│   ├── listing.js      # Listing model
│   ├── review.js       # Review model
│   └── user.js         # User model
├── routes/
│   ├── listing.js      # Listing CRUD routes
│   ├── review.js       # Review routes
│   └── user.js         # Auth routes
├── views/
│   ├── layouts/        # EJS layout
│   ├── includes/       # Navbar & footer
│   ├── listings/       # Listing pages
│   └── users/          # Auth pages
├── public/
│   ├── css/style.css
│   └── js/script.js
└── utils/
    ├── wrapAsync.js    # Async error wrapper
    └── ExpressError.js # Custom error class
```

## 🔑 What was improved
- Fixed typo: `middelware.js` → `middleware.js`
- Added **listing ownership** — only owners can edit/delete
- Added **review authorship** — only authors can delete reviews
- Added **auto-login after signup**
- Added **redirect back after login**
- Added **search functionality**
- Added **category filter** with icons
- Added **flash messages** on all actions
- Improved **error pages** with status codes
- Added **404 handler**
- Improved **UI/UX** throughout
- Fixed **review form** to require login
- Stars displayed correctly in reviews
- Image handled properly as an object `{url, filename}`
- Listing/review models strengthened with `required` fields
