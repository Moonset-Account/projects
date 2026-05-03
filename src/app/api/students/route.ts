import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const students = await prisma.student.findMany({
      include: {
        artworks: true,
        enrollments: {
          include: {
            course: true,
          },
        },
        _count: {
          select: {
            artworks: true,
            enrollments: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ students });
  } catch (error) {
    console.error("Failed to fetch students:", error);
    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, age, gender, parentName, parentPhone, avatarUrl } = body;

    const student = await prisma.student.create({
      data: {
        name,
        age,
        gender,
        parentName,
        parentPhone,
        avatarUrl,
      },
    });

    return NextResponse.json({ student });
  } catch (error) {
    console.error("Failed to create student:", error);
    return NextResponse.json(
      { error: "Failed to create student" },
      { status: 500 }
    );
  }
}
