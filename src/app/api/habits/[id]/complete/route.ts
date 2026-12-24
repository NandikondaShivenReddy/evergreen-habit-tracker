
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../../lib/auth";
import { prisma } from "../../../../../lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Get today's date according to Indian Standard Time.
function getTodayIST() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = Number(parts.find(p => p.type === "year")!.value);
  const month = Number(parts.find(p => p.type === "month")!.value);
  const day = Number(parts.find(p => p.type === "day")!.value);

  return new Date(Date.UTC(year, month - 1, day));
}

// Complete a habit.
export async function POST(
  request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const habit = await prisma.habit.findFirst({
      where: {
        id,
        userId: session.user.id,
        isActive: true,
      },
    });

    if (!habit) {
      return NextResponse.json(
        { message: "Habit not found." },
        { status: 404 }
      );
    }

    const today = getTodayIST();

    const result = await prisma.habitLog.createMany({
      data: [
        {
          habitId: habit.id,
          date: today,
          xpEarned: habit.xpReward,
        },
      ],
      skipDuplicates: true,
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Habit already completed today." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      message: "Habit completed successfully!",
      done: true,
      xpEarned: habit.xpReward,
    });
  } catch (error) {
    console.error("Complete habit error:", error);

    return NextResponse.json(
      { message: "Failed to complete habit." },
      { status: 500 }
    );
  }
}

// Undo a habit completion.
export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const habit = await prisma.habit.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!habit) {
      return NextResponse.json(
        { message: "Habit not found." },
        { status: 404 }
      );
    }

    const today = getTodayIST();

    const result = await prisma.habitLog.deleteMany({
      where: {
        habitId: habit.id,
        date: today,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "No completion found for today." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Completion undone successfully.",
      done: false,
    });
  } catch (error) {
    console.error("Undo habit error:", error);

    return NextResponse.json(
      { message: "Failed to undo habit completion." },
      { status: 500 }
    );
  }
}
