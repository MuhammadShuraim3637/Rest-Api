// ============================================================
// src/app/api/posts/route.ts
//
// GET  /api/posts         → list posts
// POST /api/posts         → create a post
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ─── GET /api/posts ──────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const publishedParam = searchParams.get("published");
    const authorId = searchParams.get("authorId");

    const posts = await prisma.post.findMany({
      where: {
        ...(publishedParam !== null && {
          published: publishedParam === "true",
        }),

        ...(authorId && {
          authorId,
        }),
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      total: posts.length,
      data: posts,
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

// ─── POST /api/posts ─────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Required fields validation
    if (!body.title || !body.content || !body.authorId) {
      return NextResponse.json(
        {
          success: false,
          error: "title, content and authorId are required",
        },
        { status: 400 }
      );
    }

    // Check if author exists
    const author = await prisma.user.findUnique({
      where: {
        id: body.authorId,
      },
    });

    if (!author) {
      return NextResponse.json(
        {
          success: false,
          error: `Author with id "${body.authorId}" does not exist`,
        },
        { status: 400 }
      );
    }

    // Create post
    const post = await prisma.post.create({
      data: {
        title: body.title,
        content: body.content,
        authorId: body.authorId,
        published: body.published ?? false,
        tags: Array.isArray(body.tags)
          ? body.tags
          : [],
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Post created successfully",
        data: post,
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