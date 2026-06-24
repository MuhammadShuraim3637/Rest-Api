import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ALLOWED_ROLES = ["admin", "user", "moderator"];

// ─── GET /api/users ──────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const role = searchParams.get("role");

    const users = await prisma.user.findMany({
      where: {
        ...(role && { role }),
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      total: users.length,
      data: users,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 }
    );
  }
}

// ─── POST /api/users ─────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Required fields
    if (!body.name || !body.email) {
      return NextResponse.json(
        {
          success: false,
          error: "name and email are required",
        },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid email format",
        },
        { status: 400 }
      );
    }

    // Role validation
    const role = body.role ?? "user";

    if (!ALLOWED_ROLES.includes(role)) {
      return NextResponse.json(
        {
          success: false,
          error: `role must be one of: ${ALLOWED_ROLES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Duplicate email check
    const existingUser =
      await prisma.user.findUnique({
        where: {
          email: body.email,
        },
      });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A user with this email already exists",
        },
        { status: 409 }
      );
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        role,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully",
        data: user,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 }
    );
  }
}