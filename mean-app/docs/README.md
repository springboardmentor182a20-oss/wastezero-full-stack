 # SkillBridge API List Documentation

Base URL: `/api`

---

## 🔹 Authentication & User Management
**Endpoint Group:** `/auth`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | /register         | Register a new user (Volunteer or NGO) |
| POST   | /login            | Login, return JWT token |
| GET    | /profile/:id      | Get user profile by ID |
| PUT    | /profile/:id      | Update user profile |
| DELETE | /profile/:id      | Delete a user (optional) |

---

## 🔹 Opportunity Management (NGO Side)
**Endpoint Group:** `/opportunities`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | /                  | Create a new opportunity (NGO only) |
| GET    | /                  | Get all opportunities (with filters: skill, location, duration) |
| GET    | /:id               | Get a single opportunity by ID |
| PUT    | /:id               | Update opportunity details |
| DELETE | /:id               | Delete an opportunity |

---

## 🔹 Applications (Volunteer Side)
**Endpoint Group:** `/applications`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | /                  | Apply to an opportunity |
| GET    | /volunteer/:id     | Get all applications by a volunteer |
| GET    | /opportunity/:id   | Get all applications for an opportunity |
| PUT    | /:id               | Update application status (accept/reject by NGO) |
| DELETE | /:id               | Withdraw application |

---

## 🔹 Matching System
**Endpoint Group:** `/match`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /volunteer/:id     | Get suggested opportunities for a volunteer |
| GET    | /ngo/:id           | Get suggested volunteers for an NGO |

---

## 🔹 Messaging / Chat
**Endpoint Group:** `/messages`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | /                        | Send a new message |
| GET    | /conversation/:userId/:otherUserId | Get chat history between two users |
| GET    | /inbox/:userId           | Get recent conversations for a user |

---

## 🔹 Notifications
**Endpoint Group:** `/notifications`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /user/:id       | Get notifications for a user |
| PUT    | /:id/mark-read  | Mark notification as read |

---
