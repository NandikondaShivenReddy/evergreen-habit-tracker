
import { NextResponse, NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "../../../lib/prisma";

export async function GET(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const userId = token?.sub;

  if (!userId) {
    return NextResponse.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const history = await prisma.habitLog.findMany({
      where: {
        habit: {
          userId: userId,
        },
      },
      include: {
        habit: {
          select: {
            name: true,
            category: true,
          },
        },
      },
      orderBy: {
        date: "desc",
      },
    });

    const formattedHistory = history.map((log) => ({
      id: log.id,
      habitName: log.habit.name,
      category: log.habit.category,
      date: log.date,
      xpEarned: log.xpEarned,
    }));

    const totalCompletions = history.length;

    const totalXPEarned = history.reduce(
      (total, log) => total + log.xpEarned,
      0
    );

    return NextResponse.json({
      history: formattedHistory,
      totalCompletions,
      totalXPEarned,
    });
  } catch (error) {
    console.error("History API error:", error);

    return NextResponse.json(
      { message: "Failed to fetch history" },
      { status: 500 }
    );
  }
}
