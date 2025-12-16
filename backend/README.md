## Multi-Tenant Expense POC – Backend

This backend is a small proof-of-concept (POC) demonstrating **multi-tenant** behaviour for an expense-tracking application.  
Multiple independent workspaces/organizations (called **tenants**) share:

- **Same codebase**
- **Same backend logic**
- **Same database**

but their data is **isolated per tenant**.

---

## High-Level Multi-Tenant Concept

- **Tenant**: Represents a workspace or organization (similar to a Slack workspace).
- **User**: A person with a single account that can belong to **multiple tenants**.
- **Membership**: A join model that connects users to tenants and defines their role.
- **Expense**: Always belongs to exactly **one tenant**.

The **active tenant** for a request is carried inside the **JWT token** (`tenantId`) and is then applied automatically in queries so each request is scoped to a single tenant.

---

## Data Model & Relationships

- **User (`models/user_model.js`)**
  - Fields: `userName`, `email`, `password`
  - Users are **independent of tenants** – a user can join multiple tenants.

- **Tenant (`models/tenant_model.js`)**
  - Fields: `tenantName`, `createdBy`
  - Represents a **workspace/group**.
  - `createdBy` references the `User` who created the tenant.

- **Membership (`models/membership_model.js`)**
  - Fields: `userId`, `tenantId`, `role`
  - Connects a `User` to a `Tenant`.
  - Enables a **many-to-many** relation: one user ↔ multiple tenants. (this means that a single can be a part of the multiple expense tracking group).
  - Stores roles (e.g., `"admin"`, `"member"`).

- **Expense (`models/expense_model.js`)**
  - Fields: `title`, `amount`, `category`, `tenantId`, `createdBy`
  - **Every expense belongs to exactly one tenant** via `tenantId`.
  - `createdBy` references the `User` who created that expense.

This structure is the core of the multi-tenant design:

- Tenants partition data (`tenantId` on expenses).
- Memberships control which users may access which tenants.

---

## How Tenant Context Flows Through the App

### 1. Authentication & Selecting a Tenant

File: `controllers/auth_contoller.js`

- **Register (`POST /api/auth/register`)**
  - Creates a new `User`.

- **Login (`POST /api/auth/login`)**
  - Accepts `email`, `password`, and optionally a `tenantId`.
  - Verifies credentials.
  - If `tenantId` is provided:
    - Checks `Membership` to ensure the user is part of that tenant.
    - If not a member, rejects with 403.
  - Issues a **JWT** with:
    - `userId`
    - `tenantId` (may be `undefined` if user didn’t choose one yet)

This is similar to Slack: a single user can be in many workspaces, but when logging in they **choose one active workspace/tenant**.

---

### 2. Middleware – Extracting Tenant from JWT

File: `middleware/auth_middleware.js`

- **`protect` middleware**:
  - Reads JWT from the `Authorization` header.
  - Verifies it and sets `req.user = { userId, tenantId }`.
  - If invalid or missing, returns 401.

Because `tenantId` is stored in the token:

- **Every request passing through `protect` is automatically tenant-scoped.**
- Controllers do not need to re-parse or re-identify the tenant beyond `req.user.tenantId`.

---

### 3. Tenant Creation & Membership

File: `controllers/tenant_controller.js`  
Route: `POST /api/tenants/create` (protected)

- Uses `req.user.userId` from the JWT.
- Creates a new `Tenant`:
  - `tenantName` from body.
  - `createdBy` set to the current user.
- Immediately creates a `Membership` record:
  - `userId` = creator.
  - `tenantId` = new tenant’s `_id`.
  - `role` = `"admin"`.

Effect:

- The user who creates a tenant automatically becomes **admin** of that workspace.
- This is how a user starts a new isolated workspace while sharing DB/code with others.

---

### 4. Tenant-Scoped Expenses

File: `controllers/expense_controller.js`  
Routes (all protected):

- `POST /api/expenses/addexpense`
  - Creates an `Expense` with:
    - Request body (`title`, `amount`, `category`, …).
    - `tenantId: req.user.tenantId`.
    - `createdBy: req.user.userId`.

- `GET /api/expenses/getexpense`
  - Fetches `Expense` records where:
    - `tenantId: req.user.tenantId`.

Key point: **same endpoint, same DB, different tenant context ⇒ different data.**

- Two different users in different tenants calling `GET /api/expenses/getexpense`:
  - Use the same URL and controller.
  - But see **only their tenant’s expenses** thanks to `tenantId` filtering.

This is where **tenant isolation** is enforced at the query level.

---

## Multi-Tenant Pattern Summary

The project uses a **“single database, tenant-aware schema”** pattern:

- All tenants share:
  - One running app.
  - One MongoDB database.
- Tenant isolation is achieved by:
  - Including `tenantId` in important documents (like `Expense`).
  - Propagating `tenantId` inside **JWTs**.
  - Applying `tenantId` filters for all tenant-specific queries.
  - Ensuring the user is **member** of a tenant before issuing a token for that tenant.

This pattern is simple, efficient, and works well for SaaS-style apps where full physical DB isolation is not required.

---

## API Overview (Relevant to Multi-Tenancy)

- **Auth**
  - `POST /api/auth/register` – Create a user.
  - `POST /api/auth/login` – Login and (optionally) select tenant. Returns JWT containing `userId` and `tenantId`.

- **Tenants**
  - `POST /api/tenants/create` – Create a new tenant (workspace).  
    Requires a valid JWT (user must be authenticated).

- **Expenses**
  - `POST /api/expenses/addexpense` – Create a new expense within the **active tenant**.
  - `GET /api/expenses/getexpense` – List expenses for the **active tenant**.

All tenant-related routes use the `protect` middleware, which ensures:

- Only authenticated users can access them.
- Every request carries the tenant context (`tenantId`).

---

## Running the Backend Locally

1. **Install dependencies**

```bash
npm install
```

2. **Set environment variables**

Create a `.env` file in the backend root with at least:

```bash
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

3. **Start the server**

```bash
npm start
```

The server will start on `http://localhost:${PORT}`.

---

## Example Multi-Tenant Flow

1. User **registers** via `POST /api/auth/register`.
2. User **logs in** (without `tenantId` initially) to obtain a token.
3. User calls `POST /api/tenants/create` to create a workspace.
4. Later, when the user wants to switch workspace, they:
   - Login again with a different `tenantId` they are a member of.
   - Receive a JWT scoped to that tenant.
5. All expense operations now automatically apply the selected tenant context.

This demonstrates a simple but realistic multi-tenant architecture for expense tracking.


