
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { prisma } from "../../../../lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Update an existing habit.
export async function PUT(
  request: Request,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const category =
      typeof body.category === "string"
        ? body.category.trim()
        : "";

    if (!name || !category) {
      return NextResponse.json(
        { message: "Habit name and category are required." },
        { status: 400 }
      );
    }

    if (name.length > 100 || category.length > 50) {
      return NextResponse.json(
        { message: "Habit name or category is too long." },
        { status: 400 }
      );
    }

    const result = await prisma.habit.updateMany({
      where: {
        id,
        userId: session.user.id,
      },
      data: {
        name,
        category,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Habit not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Habit updated successfully.",
    });
  } catch (error) {
    console.error("Update habit error:", error);

    return NextResponse.json(
      { message: "Failed to update habit." },
      { status: 500 }
    );
  }
}

// Delete an existing habit.
export async function DELETE(
  request: Request,
  context: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const result = await prisma.habit.deleteMany({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Habit not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Habit deleted successfully.",
    });
  } catch (error) {
    console.error("Delete habit error:", error);

    return NextResponse.json(
      { message: "Failed to delete habit." },
      { status: 500 }
    );
  }
}
