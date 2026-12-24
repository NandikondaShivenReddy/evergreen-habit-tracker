
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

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

// Convert a date into YYYY-MM-DD format.
function getDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const today = getTodayIST();

    const tomorrow = new Date(today);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

    // Fetch active habits and today's completion records.
    const habits = await prisma.habit.findMany({
      where: {
        userId: session.user.id,
        isActive: true,
      },
      include: {
        logs: {
          where: {
            date: {
              gte: today,
              lt: tomorrow,
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Calculate total XP.
    const xpResult = await prisma.habitLog.aggregate({
      where: {
        habit: {
          userId: session.user.id,
        },
      },
      _sum: {
        xpEarned: true,
      },
    });

    const totalXP = xpResult._sum.xpEarned ?? 0;

    const level = Math.floor(totalXP / 100) + 1;
    const xpForNextLevel = level * 100;
    const xpProgress = totalXP % 100;

    // Fetch all completion dates for this user.
    const completionLogs = await prisma.habitLog.findMany({
      where: {
        habit: {
          userId: session.user.id,
        },
      },
      select: {
        date: true,
      },
      orderBy: {
        date: "desc",
      },
    });

    // Remove duplicate dates.
    const completedDates = [
      ...new Set(
        completionLogs.map((log) => getDateKey(log.date))
      ),
    ];

    const todayKey = getDateKey(today);

    const yesterday = new Date(today);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);

    const yesterdayKey = getDateKey(yesterday);

    // Calculate the current streak.
    let streak = 0;

    let currentDate = completedDates.includes(todayKey)
      ? new Date(today)
      : completedDates.includes(yesterdayKey)
      ? new Date(yesterday)
      : null;

    while (currentDate) {
      const dateKey = getDateKey(currentDate);

      if (!completedDates.includes(dateKey)) {
        break;
      }

      streak++;

      currentDate.setUTCDate(currentDate.getUTCDate() - 1);
    }

    // Format habits for the dashboard.
    const formattedHabits = habits.map((habit) => ({
      id: habit.id,
      name: habit.name,
      category: habit.category,
      xpReward: habit.xpReward,
      done: habit.logs.length > 0,
    }));

    return NextResponse.json({
      habits: formattedHabits,
      totalXP,
      level,
      xpProgress,
      xpForNextLevel,
      streak,
    });
  } catch (error) {
    console.error("Fetch habits error:", error);

    if (error && typeof error === "object") {
      const details = error as {
        name?: string;
        message?: string;
        stack?: string;
        type?: string;
        cause?: unknown;
      };

      console.error("Detailed error:", {
        name: details.name,
        message: details.message,
        type: details.type,
        cause: details.cause,
        properties: Object.getOwnPropertyNames(error),
      });
    }

    return NextResponse.json(
      { message: "Failed to fetch habits" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const category =
      typeof body.category === "string"
        ? body.category.trim()
        : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim() || null
        : null;

    if (!name || !category) {
      return NextResponse.json(
        { message: "Habit name and category are required." },
        { status: 400 }
      );
    }

    if (
      name.length > 100 ||
      category.length > 50 ||
      (description && description.length > 500)
    ) {
      return NextResponse.json(
        { message: "One or more habit fields are too long." },
        { status: 400 }
      );
    }

    const habit = await prisma.habit.create({
      data: {
        name,
        category,
        description,
        xpReward: 10,
        userId: session.user.id,
      },
    });

    return NextResponse.json(habit, { status: 201 });
  } catch (error) {
    console.error("Create habit error:", error);

    return NextResponse.json(
      { message: "Failed to create habit." },
      { status: 500 }
    );
  }
}
