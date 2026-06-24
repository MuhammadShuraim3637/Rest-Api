// ============================================================
// src/lib/api-helpers.ts
// Reusable helpers: response factories & validators
// ============================================================

import { NextResponse } from "next/server";
import { ApiSuccess, ApiError } from "@/types";

// ─── Response Factories ───────────────────────────────────────

/** 200 OK */
export function ok<T>(data: T, message?: string, meta?: object) {
  const body: ApiSuccess<T> = { success: true, data, ...(message && { message }), ...(meta && { meta }) };
  return NextResponse.json(body, { status: 200 });
}

/** 201 Created */
export function created<T>(data: T, message = "Resource created successfully") {
  const body: ApiSuccess<T> = { success: true, data, message };
  return NextResponse.json(body, { status: 201 });
}

/** 400 Bad Request */
export function badRequest(error: string, details?: string) {
  const body: ApiError = { success: false, error, ...(details && { details }) };
  return NextResponse.json(body, { status: 400 });
}

/** 404 Not Found */
export function notFound(resource = "Resource") {
  const body: ApiError = { success: false, error: `${resource} not found` };
  return NextResponse.json(body, { status: 404 });
}

/** 409 Conflict */
export function conflict(error: string) {
  const body: ApiError = { success: false, error };
  return NextResponse.json(body, { status: 409 });
}

/** 500 Internal Server Error */
export function serverError(error: unknown) {
  const message = error instanceof Error ? error.message : "Internal server error";
  const body: ApiError = { success: false, error: message };
  return NextResponse.json(body, { status: 500 });
}

/** 204 No Content (for DELETE) */
export function noContent() {
  return new NextResponse(null, { status: 204 });
}

// ─── Validators ───────────────────────────────────────────────

/** Check that required fields exist & are non-empty strings */
export function validateRequired(
  body: Record<string, unknown>,
  fields: string[]
): string | null {
  for (const field of fields) {
    if (!body[field] || (typeof body[field] === "string" && !String(body[field]).trim())) {
      return `"${field}" is required`;
    }
  }
  return null;
}

/** Basic email format check */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}