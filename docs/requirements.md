
# Authify - Software Requirements Document

## 1. Project Overview

Authify is a reusable authentication system designed to provide secure user authentication for future web applications.

The project will use:
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL

## 2. Project Objectives

- Build a secure authentication system.
- Understand professional full-stack development practices.
- Create a reusable authentication module.
- Make the module easy to integrate into future projects.

## 3. Functional Requirements

### 3.1 User Registration
- Users can register using their name, email and password.
- Email addresses must be unique.
- Passwords must be securely hashed.

### 3.2 Email Verification
- Send an OTP to the registered email address.
- OTP must expire after a defined period.
- Users must verify their email before logging in.

### 3.3 User Login
- Users can log in using email and password.
- Only verified users can log in.

### 3.4 User Logout
- Users can securely log out.
- Their active session must be invalidated.

### 3.5 Forgot Password
- Users can request a password reset through email.

### 3.6 Reset Password
- Users can securely create a new password.
- Existing sessions must be invalidated after a password reset.

### 3.7 Protected Routes
- Only authenticated users can access protected pages.

### 3.8 Session Management
- Support secure sessions.
- Handle session expiration, refresh and revocation.

### 3.9 Authorization
- Provide a generic foundation for roles and permissions.
- Do not allow public admin registration.

## 4. Security Requirements

- Use Argon2id for password hashing.
- Store OTPs securely and enforce expiration and single-use rules.
- Implement rate limiting.
- Validate user input on the backend.
- Use parameterized SQL queries.
- Keep secrets and credentials in environment variables.
- Apply secure cookie settings and appropriate CSRF protection.

## 5. Out of Scope for Version 1

- Google or social login.
- Payment processing.
- Ecommerce functionality.
- Complex user profile management.

## 6. Project Deliverables

- Working authentication backend.
- React authentication frontend.
- PostgreSQL database.
- Automated tests.
- Security review.
- Deployment documentation.
- Reusable module integration guide.
