import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get("studentId");
    const courseId = searchParams.get("courseId");
    const isVisibleToParent = searchParams.get("isVisibleToParent");
    const hasComment = searchParams.get("hasComment");

    const where: Record<string, unknown> = {};

    if (studentId) {
      where.studentId = studentId;
    }

    if (courseId) {
      where.courseId = courseId;
    }

    if (isVisibleToParent !== null) {
      where.isVisibleToParent = isVisibleToParent === "true";
    }

    if (hasComment !== null) {
      if (hasComment === "true") {
        where.teacherComment = { not: null };
      } else {
        where.teacherComment = null;
      }
    }

    const artworks = await prisma.artwork.findMany({
      where,
      include: {
        student: true,
        course: true,
        feedbacks: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ artworks });
  } catch (error) {
    console.error("Failed to fetch artworks:", error);
    return NextResponse.json(
      { error: "Failed to fetch artworks" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      title,
      imageUrl,
      description,
      courseTheme,
      tags,
      materials,
      teacherComment,
      isVisibleToParent,
      creativity,
      technique,
      expression,
      colorSense,
      composition,
      attention,
      studentId,
      courseId,
    } = body;

    const artwork = await prisma.artwork.create({
      data: {
        title,
        imageUrl,
        description,
        courseTheme,
        tags: tags || "",
        materials: materials || "",
        teacherComment,
        isVisibleToParent: isVisibleToParent || false,
        creativity: creativity || 0,
        technique: technique || 0,
        expression: expression || 0,
        colorSense: colorSense || 0,
        composition: composition || 0,
        attention: attention || 0,
        studentId,
        courseId,
      },
      include: {
        student: true,
        course: true,
      },
    });

    return NextResponse.json({ artwork });
  } catch (error) {
    console.error("Failed to create artwork:", error);
    return NextResponse.json(
      { error: "Failed to create artwork" },
      { status: 500 }
    );
  }
}
