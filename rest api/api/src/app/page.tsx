// ============================================================
// src/app/page.tsx
// Visual API explorer — shows all routes at a glance
// ============================================================

import Link from "next/link";

const routes = [
  {
    resource: "Users",
    color: "#60a5fa",
    endpoints: [
      { method: "GET",    path: "/api/users",       desc: "List all users (filter: ?role=)" },
      { method: "POST",   path: "/api/users",       desc: "Create a new user" },
      { method: "GET",    path: "/api/users/:id",   desc: "Get one user by ID" },
      { method: "PUT",    path: "/api/users/:id",   desc: "Fully update a user" },
      { method: "DELETE", path: "/api/users/:id",   desc: "Delete a user" },
    ],
  },
  {
    resource: "Posts",
    color: "#a78bfa",
    endpoints: [
      { method: "GET",    path: "/api/posts",       desc: "List posts (filter: ?published= ?authorId=)" },
      { method: "POST",   path: "/api/posts",       desc: "Create a new post" },
      { method: "GET",    path: "/api/posts/:id",   desc: "Get one post by ID" },
      { method: "PUT",    path: "/api/posts/:id",   desc: "Update a post" },
      { method: "DELETE", path: "/api/posts/:id",   desc: "Delete a post" },
    ],
  },
  {
    resource: "Tasks",
    color: "#34d399",
    endpoints: [
      { method: "GET",    path: "/api/tasks",       desc: "List tasks (filter: ?status= ?priority=)" },
      { method: "POST",   path: "/api/tasks",       desc: "Create a new task" },
      { method: "GET",    path: "/api/tasks/:id",   desc: "Get one task by ID" },
      { method: "PATCH",  path: "/api/tasks/:id",   desc: "Partially update a task" },
      { method: "DELETE", path: "/api/tasks/:id",   desc: "Delete a task" },
    ],
  },
];

const METHOD_COLORS: Record<string, string> = {
  GET:    "#10b981",
  POST:   "#3b82f6",
  PUT:    "#f59e0b",
  PATCH:  "#8b5cf6",
  DELETE: "#ef4444",
};

export default function Home() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "48px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ color: "#4ade80", fontSize: 13, letterSpacing: 4, marginBottom: 12, textTransform: "uppercase" }}>
          PATCH 10 — API Mastery
        </div>
        <h1 style={{ fontSize: 42, fontWeight: 800, letterSpacing: -1, lineHeight: 1.1, marginBottom: 16 }}>
          Next.js 14
          <br />
          <span style={{ color: "#60a5fa" }}>REST API Explorer</span>
        </h1>
        <p style={{ color: "#94a3b8", fontSize: 16, maxWidth: 520 }}>
          Full CRUD with GET · POST · PUT · PATCH · DELETE across
          three resources. Explore the endpoints below, then run them in
          your terminal or Postman.
        </p>
      </div>

      {/* Quick-test links */}
      <div style={{ display: "flex", gap: 12, marginBottom: 48, flexWrap: "wrap" }}>
        {["/api/users", "/api/posts", "/api/tasks"].map((url) => (
          <Link
            key={url}
            href={url}
            style={{
              padding: "8px 18px",
              borderRadius: 6,
              border: "1px solid #334155",
              background: "#1e293b",
              color: "#94a3b8",
              fontSize: 13,
              textDecoration: "none",
              fontFamily: "monospace",
              letterSpacing: 0.5,
            }}
          >
            {url} ↗
          </Link>
        ))}
      </div>

      {/* Route cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
        {routes.map((group) => (
          <div
            key={group.resource}
            style={{
              border: "1px solid #1e293b",
              borderRadius: 12,
              overflow: "hidden",
              background: "#0f172a",
            }}
          >
            {/* Card header */}
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #1e293b",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: group.color,
                }}
              />
              <span style={{ fontWeight: 700, fontSize: 15, color: group.color }}>
                {group.resource}
              </span>
            </div>

            {/* Endpoints */}
            <div>
              {group.endpoints.map((ep, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "72px 220px 1fr",
                    alignItems: "center",
                    gap: 16,
                    padding: "14px 24px",
                    borderBottom:
                      i < group.endpoints.length - 1 ? "1px solid #0f1929" : "none",
                  }}
                >
                  {/* Method badge */}
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: 1,
                      padding: "3px 8px",
                      borderRadius: 4,
                      background: METHOD_COLORS[ep.method] + "22",
                      color: METHOD_COLORS[ep.method],
                      border: `1px solid ${METHOD_COLORS[ep.method]}44`,
                      textAlign: "center",
                    }}
                  >
                    {ep.method}
                  </span>

                  {/* Path */}
                  <code style={{ color: "#e2e8f0", fontSize: 13 }}>{ep.path}</code>

                  {/* Description */}
                  <span style={{ color: "#64748b", fontSize: 13 }}>{ep.desc}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer note */}
      <div
        style={{
          marginTop: 48,
          padding: 20,
          background: "#0f172a",
          borderRadius: 8,
          border: "1px solid #1e293b",
          color: "#64748b",
          fontSize: 13,
          lineHeight: 1.7,
        }}
      >
        <strong style={{ color: "#94a3b8" }}>💡 Quick Test (cURL)</strong>
        <br />
        <code>curl http://localhost:3000/api/users</code>
        <br />
        <code>
          {`curl -X POST http://localhost:3000/api/users \\`}
          <br />
          {`  -H "Content-Type: application/json" \\`}
          <br />
          {`  -d '{"name":"Jane","email":"jane@test.com","role":"user"}'`}
        </code>
      </div>
    </main>
  );
}