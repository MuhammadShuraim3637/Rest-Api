# 🚀 PATCH 10: API Mastery — Next.js 14 REST API

> A production-style REST API built with **Next.js 14 App Router**,
> covering every HTTP verb: `GET` · `POST` · `PUT` · `PATCH` · `DELETE`.

---

## 📁 Folder Structure

```
nextjs-api-mastery/
│
├── src/
│   ├── app/
│   │   ├── api/                          ← All API routes live here
│   │   │   ├── users/
│   │   │   │   ├── route.ts              ← GET /api/users   POST /api/users
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts          ← GET/PUT/DELETE /api/users/:id
│   │   │   │
│   │   │   ├── posts/
│   │   │   │   ├── route.ts              ← GET /api/posts   POST /api/posts
│   │   │   │   └── [id]/
│   │   │   │       └── route.ts          ← GET/PUT/DELETE /api/posts/:id
│   │   │   │
│   │   │   └── tasks/
│   │   │       ├── route.ts              ← GET /api/tasks   POST /api/tasks
│   │   │       └── [id]/
│   │   │           └── route.ts          ← GET/PATCH/DELETE /api/tasks/:id
│   │   │
│   │   ├── layout.tsx                    ← Root layout
│   │   ├── page.tsx                      ← Visual API Explorer (homepage)
│   │   └── globals.css
│   │
│   ├── lib/
│   │   ├── db.ts                         ← In-memory database (seed + CRUD)
│   │   └── api-helpers.ts                ← Response factories + validators
│   │
│   └── types/
│       └── index.ts                      ← TypeScript interfaces
│
├── package.json
├── next.config.js
├── tsconfig.json
└── README.md
```

---

## ⚙️ Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
open http://localhost:3000
```

---

## 🧠 Core Concept: What Is an API Route in Next.js 14?

In Next.js 14 (App Router), **API routes are just files** named `route.ts`
inside the `app/` directory.

### The Rule:
```
src/app/api/users/route.ts  →  handles /api/users
src/app/api/users/[id]/route.ts  →  handles /api/users/anything
```

Each file **exports named functions** that match the HTTP method:

```typescript
// src/app/api/users/route.ts
export async function GET(request: NextRequest) { ... }
export async function POST(request: NextRequest) { ... }
```

Next.js automatically routes `GET /api/users` to the `GET` function.

---

## 🟢 GET — Read Data

**Purpose:** Retrieve data from the server. Never changes data.

### GET all resources
```http
GET /api/users
GET /api/posts
GET /api/tasks
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [ { "id": "u1", "name": "Alice", ... } ],
  "meta": { "total": 3 }
}
```

### GET with query parameters (filtering)
```http
GET /api/users?role=admin
GET /api/posts?published=true
GET /api/posts?authorId=u1
GET /api/tasks?status=todo
GET /api/tasks?priority=high&status=in-progress
```

### GET single resource
```http
GET /api/users/u1
GET /api/posts/p1
GET /api/tasks/t1
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": { "id": "u1", "name": "Alice Johnson", "email": "alice@example.com", "role": "admin" }
}
```

**Response if not found (404):**
```json
{
  "success": false,
  "error": "User not found"
}
```

### How it works in code:

```typescript
// src/app/api/users/route.ts
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);  // parse ?role=admin
  const role = searchParams.get("role");

  let users = UsersDB.getAll();
  if (role) users = users.filter(u => u.role === role);

  return NextResponse.json({ success: true, data: users });
}
```

---

## 🔵 POST — Create Data

**Purpose:** Create a new resource. Always sends data in the **request body**.

```http
POST /api/users
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "role": "user"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "abc12345",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user",
    "createdAt": "2024-03-01T12:00:00Z",
    "updatedAt": "2024-03-01T12:00:00Z"
  },
  "message": "User created successfully"
}
```

**Validation errors (400 Bad Request):**
```json
{ "success": false, "error": "\"email\" is required" }
{ "success": false, "error": "Invalid email format" }
{ "success": false, "error": "A user with this email already exists" }
```

### How it works in code:

```typescript
export async function POST(request: NextRequest) {
  const body = await request.json();         // parse request body

  const error = validateRequired(body, ["name", "email"]);
  if (error) return badRequest(error);       // 400 if missing fields

  if (!isValidEmail(body.email)) return badRequest("Invalid email format");

  if (UsersDB.exists(body.email)) return conflict("Email already taken"); // 409

  const user = UsersDB.create({ name: body.name, email: body.email, role: body.role ?? "user" });

  return created(user, "User created successfully"); // 201
}
```

### POST — Tasks example
```http
POST /api/tasks
{
  "title": "Fix login bug",
  "description": "Users can't log in with Google",
  "priority": "high",
  "status": "todo",
  "assignedTo": "u1",
  "dueDate": "2024-12-31"
}
```

### POST — Posts example
```http
POST /api/posts
{
  "title": "My First Post",
  "content": "Hello world!",
  "authorId": "u1",
  "published": false,
  "tags": ["intro", "nextjs"]
}
```

---

## 🟡 PUT — Full Update (Replace)

**Purpose:** Replace an entire resource with new data.
Send **all fields** — missing fields may be cleared.

```http
PUT /api/users/u1
Content-Type: application/json

{
  "name": "Alice Updated",
  "email": "alice.new@example.com",
  "role": "admin"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": { "id": "u1", "name": "Alice Updated", ... },
  "message": "User updated successfully"
}
```

### PUT vs PATCH — The Key Difference

| Feature | PUT | PATCH |
|---------|-----|-------|
| What it does | Replaces the whole resource | Updates only specified fields |
| Required fields | All (or most) | Only what you want to change |
| Idempotent | ✅ Yes | ✅ Yes |
| Use case | Full form submission | Toggle a single field |

**PUT example (sends everything):**
```json
PUT /api/posts/p1
{
  "title": "New Title",
  "content": "New content",
  "published": true,
  "tags": ["updated"]
}
```

---

## 🟣 PATCH — Partial Update

**Purpose:** Update **only the fields you specify**. Everything else stays the same.
This is perfect for: toggling a status, changing one field, etc.

```http
PATCH /api/tasks/t1
Content-Type: application/json

{
  "status": "done"
}
```

Response returns the full updated task — but only `status` changed. Everything else remains intact.

**Multiple fields:**
```http
PATCH /api/tasks/t2
{
  "status": "done",
  "priority": "low",
  "assignedTo": "u3"
}
```

### How it works in code:

```typescript
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const body = await request.json();

  // Build patch object — ONLY include fields that were sent
  const patch: Partial<Task> = {};
  if (body.title !== undefined) patch.title = body.title;
  if (body.status !== undefined) patch.status = body.status;
  if (body.priority !== undefined) patch.priority = body.priority;
  // ...

  const updated = TasksDB.update(params.id, patch);
  return ok(updated, "Task updated successfully");
}
```

---

## 🔴 DELETE — Remove Data

**Purpose:** Permanently remove a resource.

```http
DELETE /api/users/u1
DELETE /api/posts/p1
DELETE /api/tasks/t1
```

**Response: 204 No Content** (no body — this is standard REST practice for DELETE)

If the resource doesn't exist:
```json
HTTP 404
{ "success": false, "error": "User not found" }
```

### How it works in code:

```typescript
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  const user = UsersDB.getById(params.id);
  if (!user) return notFound("User");    // 404

  UsersDB.delete(params.id);
  return noContent();                    // 204 — no response body
}
```

---

## 📊 HTTP Status Codes Reference

| Code | Name | When Used |
|------|------|-----------|
| `200` | OK | Successful GET, PUT, PATCH |
| `201` | Created | Successful POST |
| `204` | No Content | Successful DELETE |
| `400` | Bad Request | Missing/invalid fields |
| `404` | Not Found | ID doesn't exist |
| `409` | Conflict | Duplicate (email already taken) |
| `500` | Server Error | Unexpected crash |

---

## 🗂️ API Response Format

Every response (except 204) follows this shape:

### Success
```typescript
{
  "success": true,
  "data": T,           // the actual data (object or array)
  "message": string,   // optional human-readable message
  "meta": {            // optional — for lists
    "total": number
  }
}
```

### Error
```typescript
{
  "success": false,
  "error": string,     // what went wrong
  "details": string    // optional extra info
}
```

---

## 🔧 Dynamic Routes — `[id]`

The `[id]` folder in the file system creates a **URL parameter**.

```
src/app/api/users/[id]/route.ts
         ↓ maps to ↓
/api/users/u1
/api/users/abc123
/api/users/anything
```

Access it in your handler via the `params` argument:

```typescript
interface RouteContext {
  params: { id: string };  // matches [id] folder name
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  console.log(params.id);  // "u1" or whatever was in the URL
}
```

---

## 🧪 Test All Endpoints with cURL

```bash
# ── USERS ───────────────────────────────────────────────────────

# GET all users
curl http://localhost:3000/api/users

# GET filtered by role
curl "http://localhost:3000/api/users?role=admin"

# GET single user
curl http://localhost:3000/api/users/u1

# POST create user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@test.com","role":"user"}'

# PUT update user
curl -X PUT http://localhost:3000/api/users/u1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Updated","email":"alice@example.com","role":"admin"}'

# DELETE user
curl -X DELETE http://localhost:3000/api/users/u1


# ── POSTS ───────────────────────────────────────────────────────

# GET all published posts
curl "http://localhost:3000/api/posts?published=true"

# POST create post
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Hello","content":"World","authorId":"u2","tags":["test"]}'


# ── TASKS ───────────────────────────────────────────────────────

# GET tasks by status
curl "http://localhost:3000/api/tasks?status=in-progress"

# PATCH update only status
curl -X PATCH http://localhost:3000/api/tasks/t2 \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'

# DELETE task
curl -X DELETE http://localhost:3000/api/tasks/t3
```

---

## 🔑 Key Concepts Summary

| Concept | Explanation |
|---------|-------------|
| **Route Handler** | `route.ts` file = API endpoint in Next.js App Router |
| **HTTP Methods** | Named exports: `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| **Dynamic Segment** | `[id]` folder → `params.id` in the handler |
| **Query Params** | `new URL(req.url).searchParams.get("key")` |
| **Request Body** | `await request.json()` |
| **Status Codes** | 200/201/204/400/404/409/500 |
| **PUT vs PATCH** | PUT replaces all, PATCH merges only sent fields |
| **204 No Content** | Standard DELETE response — no body sent |
| **Idempotency** | GET/PUT/PATCH/DELETE are idempotent; POST is not |

---

## 🚀 Next Steps (Level Up)

1. **Real Database** — Replace `lib/db.ts` with Prisma + PostgreSQL
2. **Auth** — Add NextAuth.js for JWT-protected routes
3. **Middleware** — Rate limiting, logging, CORS headers
4. **Validation** — Use `zod` for schema-based body validation
5. **Pagination** — Add `?page=1&limit=10` to list endpoints
6. **Testing** — Test routes with Vitest + `node-mocks-http`

```bash
# Example: add Prisma
npm install prisma @prisma/client
npx prisma init

# Example: add Zod validation
npm install zod
```

---

> Built with ❤️ for PATCH 10 — API Mastery