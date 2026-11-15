# 🌍 Wanderlust – Property Rental Platform

Wanderlust is a full-stack Airbnb-style property rental application that allows users to explore property listings, manage their own properties, write reviews, and book stays.

## 🚀 Tech Stack

- **Frontend:** EJS, HTML, CSS, JavaScript, Bootstrap
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** Passport.js, Express Sessions
- **Validation:** Joi
- **Image Storage:** Cloudinary
- **Email Service:** Nodemailer
- **Other Tools:** Git, GitHub

## ✨ Features

### 🔐 Authentication & Authorization
- User registration, login, and logout.
- Session-based authentication using Passport.js.
- Forgot password and password reset through email.
- Secure, time-limited password reset tokens.
- Protected routes and authorization middleware.

### 🏡 Property Listings
- Create, view, edit, and delete property listings.
- Only listing owners can modify or delete their listings.
- Upload and manage multiple property images.
- Search properties by title, location, or country.
- Filter listings by categories.

### ⭐ Reviews
- Logged-in users can add reviews with 1–5 star ratings.
- Only review authors can delete their reviews.
- Server-side validation using Joi.

### 📅 Booking Management
- Guests can request bookings by selecting check-in and check-out dates.
- Automatic booking cost calculation based on the number of nights.
- Prevents overlapping pending or confirmed bookings.
- Hosts can confirm or reject booking requests.
- Guests can view and cancel their bookings.
- Booking status management.

## 🔄 Booking Workflow

1. Guest selects a property and submits booking details.
2. Server validates dates, guest count, and availability.
3. Booking request is created with Pending status.
4. Host can confirm or reject the request.
5. Guest can track or cancel eligible bookings.

## 📁 Project Structure

```text
Wanderlust/
├── controllers/
├── models/
├── routes/
├── views/
│   ├── layouts/
│   ├── includes/
│   ├── listings/
│   └── users/
├── public/
├── utils/
├── middleware.js
├── schema.js
├── app.js
└── package.json
```

## ⚙️ Installation & Setup

1. Clone the repository:

```bash
git clone https://github.com/vaishnavikhairmode/wanderlust.git
```

2. Navigate to the project folder:

```bash
cd wanderlust
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file and configure your environment variables:

```env
MONGO_URL=your_mongodb_connection_string
SESSION_SECRET=your_session_secret
CLOUD_NAME=your_cloudinary_name
CLOUD_KEY=your_cloudinary_api_key
CLOUD_API=your_cloudinary_api_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_app_password
```

5. Start the development server:

```bash
npm run dev
```

Open `http://localhost:8080` in your browser.

## 🔮 Future Improvements

- Online payment integration.
- Booking confirmation email notifications.
- Advanced property filtering.
- Improved booking management dashboard.
