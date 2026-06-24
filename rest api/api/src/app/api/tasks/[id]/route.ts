// ============================================================
// src/app/api/tasks/[id]/route.ts
//
// GET    /api/tasks/:id
// PATCH  /api/tasks/:id
// DELETE /api/tasks/:id
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES = ["todo", "in-progress", "done"];
const VALID_PRIORITIES = ["low", "medium", "high"];

// ─── GET /api/tasks/:id ──────────────────────────────────────
export async function GET(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const task = await prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      return NextResponse.json(
        {
          success: false,
          error: "Task not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: task,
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

// ─── PATCH /api/tasks/:id ────────────────────────────────────
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const body = await request.json();

    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return NextResponse.json(
        {
          success: false,
          error: "Task not found",
        },
        { status: 404 }
      );
    }

    // Validate status
    if (
      body.status &&
      !VALID_STATUSES.includes(body.status)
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
      body.priority &&
      !VALID_PRIORITIES.includes(body.priority)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `priority must be one of: ${VALID_PRIORITIES.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Update task
    const updatedTask = await prisma.task.update({
      where: { id },

      data: {
        ...(body.title !== undefined && {
          title: body.title,
        }),

        ...(body.description !== undefined && {
          description: body.description,
        }),

        ...(body.status !== undefined && {
          status: body.status,
        }),

        ...(body.priority !== undefined && {
          priority: body.priority,
        }),

        ...(body.assignedTo !== undefined && {
          assignedTo: body.assignedTo,
        }),

        ...(body.dueDate !== undefined && {
          dueDate: body.dueDate,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Task updated successfully",
      data: updatedTask,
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

// ─── DELETE /api/tasks/:id ───────────────────────────────────
export async function DELETE(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return NextResponse.json(
        {
          success: false,
          error: "Task not found",
        },
        { status: 404 }
      );
    }

    await prisma.task.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Task deleted successfully",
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