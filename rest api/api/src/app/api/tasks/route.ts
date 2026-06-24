// ============================================================
// src/app/api/tasks/route.ts
//
// GET  /api/tasks         → list tasks
// POST /api/tasks         → create a task
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = ["todo", "in-progress", "done"];
const VALID_PRIORITIES = ["low", "medium", "high"];

// ─── GET /api/tasks ──────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const priority = searchParams.get("priority");

    // Validate status
    if (
      status &&
      !VALID_STATUSES.includes(status)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `status must be one of: ${VALID_STATUSES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Validate priority
    if (
      priority &&
      !VALID_PRIORITIES.includes(priority)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `priority must be one of: ${VALID_PRIORITIES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Fetch tasks
    const tasks = await prisma.task.findMany({
      where: {
        ...(status && { status }),

        ...(priority && { priority }),
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      total: tasks.length,
      data: tasks,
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

// ─── POST /api/tasks ─────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Required fields validation
    if (!body.title || !body.description) {
      return NextResponse.json(
        {
          success: false,
          error: "title and description are required",
        },
        { status: 400 }
      );
    }

    // Default values
    const status = body.status ?? "todo";
    const priority = body.priority ?? "medium";

    // Validate status
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          error: `status must be one of: ${VALID_STATUSES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Validate priority
    if (!VALID_PRIORITIES.includes(priority)) {
      return NextResponse.json(
        {
          success: false,
          error: `priority must be one of: ${VALID_PRIORITIES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Create task
    const task = await prisma.task.create({
      data: {
        title: body.title,
        description: body.description,
        status,
        priority,
        assignedTo: body.assignedTo ?? null,
        dueDate: body.dueDate ?? null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Task created successfully",
        data: task,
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