1. Overall architecture
Frontend — React + Vite

Login · Register · OTP · Dashboard

HTTP requests / JSON responses

Backend — Node.js + Express

Routes & Controllers

Receive requests


Services

Business logic


Repositories

Database operations


Middleware

Authentication & validation





PostgreSQL

Users, OTPs, sessions


Email service

Verification and recovery




2. How will the backend be organized?
We'll gradually develop this structure:
backend/
└── src/
    ├── config/
    ├── modules/
    │   └── auth/
    │       ├── auth.routes.js
    │       ├── auth.controller.js
    │       ├── auth.service.js
    │       ├── auth.repository.js
    │       └── auth.validation.js
    ├── middleware/
    ├── app.js
    └── server.js


Understand the responsibilities:
File	Responsibility
auth.routes.js	Defines API endpoints
auth.controller.js	Receives requests and sends responses
auth.service.js	Implements authentication logic
auth.repository.js	Communicates with PostgreSQL
auth.validation.js	Validates incoming data

We won't create all these files now. They'll appear as we implement the corresponding functionality.
3. Example: What happens during registration?
Imagine a user registers with an email and password.
1. React sends the registration details to the Express backend.
2. Express route forwards the request to the controller.
3. The controller passes the data to the authentication service.
4. The service validates the input, hashes the password using Argon2id and coordinates OTP generation.
5. The repository stores the user and securely stored OTP information in PostgreSQL.
6. The email service sends the OTP to the user's email address.
7. The backend returns a response to React.
Later, we'll implement the full flow, including duplicate-email handling, OTP expiry, resend limits and failed email delivery.
4. API design
These are the endpoints we intend to build:
Method	Endpoint	Purpose
POST	/api/v1/auth/register	Register
POST	/api/v1/auth/verify-email	Verify OTP
POST	/api/v1/auth/resend-verification	Resend OTP
POST	/api/v1/auth/login	Login
POST	/api/v1/auth/refresh	Refresh session credentials
POST	/api/v1/auth/logout	Logout
POST	/api/v1/auth/forgot-password	Request reset
POST	/api/v1/auth/reset-password	Reset password
GET	/api/v1/auth/me	Get logged-in user

We'll use a short-lived access token and a rotating refresh token in an HttpOnly cookie. The refresh token will be stored as a hash in the database, not as plaintext. We'll address cookie configuration and CSRF protection during implementation.