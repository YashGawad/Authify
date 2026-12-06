# Authify --- Database Design

## 1. Overview

Authify uses PostgreSQL to store account information and
authentication-related records.

The first version uses four tables:

1.  `users`
2.  `email_verification_otps`
3.  `password_reset_tokens`
4.  `user_sessions`

The design is limited to the authentication features planned for
version 1. Additional tables, such as roles and permissions, can be
introduced when required.

## 2. Database Tables

### 2.1 `users`

Stores the main account information for each user.

  -----------------------------------------------------------------------
  Column                  Suggested PostgreSQL    Purpose
                          type                    
  ----------------------- ----------------------- -----------------------
  `id`                    UUID                    Unique user identifier;
                                                  primary key

  `name`                  VARCHAR(150)            User's name

  `email`                 VARCHAR(255)            Login identifier; must
                                                  be unique

  `password_hash`         TEXT                    Argon2id password hash

  `email_verified_at`     TIMESTAMPTZ, nullable   When the email was
                                                  verified

  `created_at`            TIMESTAMPTZ             Account creation
                                                  timestamp

  `updated_at`            TIMESTAMPTZ             Last account update
                                                  timestamp
  -----------------------------------------------------------------------

Rules: - Email addresses must be unique. - Store the password hash,
never the original password. - `email_verified_at` remains `NULL` until
verification succeeds.

### 2.2 `email_verification_otps`

Stores email-verification OTP records.

  -----------------------------------------------------------------------
  Column                  Suggested PostgreSQL    Purpose
                          type                    
  ----------------------- ----------------------- -----------------------
  `id`                    UUID                    Unique OTP record;
                                                  primary key

  `user_id`               UUID                    References `users.id`

  `otp_hash`              TEXT                    Securely stored OTP
                                                  hash

  `expires_at`            TIMESTAMPTZ             OTP expiration
                                                  timestamp

  `consumed_at`           TIMESTAMPTZ, nullable   Set when the OTP is
                                                  successfully used

  `attempts`              INTEGER                 Number of failed
                                                  verification attempts

  `created_at`            TIMESTAMPTZ             OTP creation timestamp
  -----------------------------------------------------------------------

Rules: - An OTP must expire and be single-use. - Limit failed attempts
and resend frequency. - Because numeric OTPs have a small number of
possible values, use a keyed hash (for example, HMAC with a server-side
secret) rather than relying on an ordinary unsalted hash. - Never log or
store the plaintext OTP.

### 2.3 `password_reset_tokens`

Stores password-reset token records.

  Column         Suggested PostgreSQL type   Purpose
  -------------- --------------------------- ----------------------------------
  `id`           UUID                        Unique reset record; primary key
  `user_id`      UUID                        References `users.id`
  `token_hash`   TEXT                        Hash of the reset token
  `expires_at`   TIMESTAMPTZ                 Token expiration timestamp
  `used_at`      TIMESTAMPTZ, nullable       Set after successful use
  `created_at`   TIMESTAMPTZ                 Token creation timestamp

Rules: - Store only a hash of the reset token. - Tokens must expire and
be single-use. - After a successful password reset, invalidate the
user's existing sessions.

### 2.4 `user_sessions`

Tracks active login sessions, including sessions on multiple devices.

  -----------------------------------------------------------------------
  Column                  Suggested PostgreSQL    Purpose
                          type                    
  ----------------------- ----------------------- -----------------------
  `id`                    UUID                    Unique session
                                                  identifier; primary key

  `user_id`               UUID                    References `users.id`

  `refresh_token_hash`    TEXT                    Hash of the refresh
                                                  token

  `expires_at`            TIMESTAMPTZ             Session expiration
                                                  timestamp

  `revoked_at`            TIMESTAMPTZ, nullable   Set when the session is
                                                  revoked

  `created_at`            TIMESTAMPTZ             Session creation
                                                  timestamp

  `last_used_at`          TIMESTAMPTZ, nullable   Last refresh/use
                                                  timestamp
  -----------------------------------------------------------------------

Rules: - Store a hash, not the original refresh token. - Rotate refresh
tokens when refreshing a session. - Revoke a session on logout. -
Support multiple independent sessions per user.

## 3. Table Relationships

Each authentication-related table has a `user_id` foreign key
referencing `users.id`.

-   One user can have multiple email-verification OTP records over time.
-   One user can have multiple password-reset token records over time.
-   One user can have multiple sessions, such as a laptop and a phone.

``` text
users
  |
  |---< email_verification_otps
  |
  |---< password_reset_tokens
  |
  |---< user_sessions
```

The notation `1-to-many` means one row in `users` can be associated with
many rows in the related table.

## 4. Registration Data Flow

1.  The user submits their name, email and password.
2.  The backend validates the input and checks whether the email is
    already registered.
3.  The backend hashes the password using Argon2id.
4.  The backend creates the user record.
5.  The backend generates an email-verification OTP and stores its
    secure hash and expiration.
6.  The email service sends the OTP to the user.
7.  The user submits the OTP.
8.  The backend checks the OTP hash, expiration and attempt limits.
9.  If valid, the backend marks the OTP as consumed and sets
    `users.email_verified_at`.

The user and initial OTP records should be created within a database
transaction so a database failure does not leave a partially completed
registration.

## 5. Security Considerations

-   Never store plaintext passwords, OTPs, reset tokens or refresh
    tokens.
-   Use Argon2id for password hashing.
-   Use a keyed hash for short numeric OTPs, with the key stored outside
    the database.
-   Apply expiration, single-use rules and attempt limits to OTPs and
    reset tokens.
-   Use parameterized SQL queries.
-   Keep database credentials and cryptographic secrets in environment
    variables; never commit them to Git.
-   Use secure, HttpOnly cookie settings for refresh tokens and
    implement appropriate CSRF protection.
-   Invalidate existing sessions after a password reset.
-   Add appropriate indexes and constraints when implementing the SQL
    migrations.

## 6. Scope and Future Decisions

This is the initial logical database design, not the final SQL schema.

The following details will be decided during implementation:

-   Exact constraints, indexes and deletion behaviour for foreign keys.
-   Whether OTP records are retained for auditing or periodically
    cleaned up.
-   Exact access-token and refresh-token lifetimes.
-   Whether roles and permissions are needed for the first release.
-   Retention and cleanup policies for expired records.

Do not create extra tables until a concrete feature requires them.
