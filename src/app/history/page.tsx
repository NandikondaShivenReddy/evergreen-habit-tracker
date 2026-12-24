
"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

type HistoryItem = {
  id: string;
  habitName: string;
  category: string;
  date: string;
  xpEarned: number;
};

function getDateKey(date: string | Date) {
  const value = new Date(date);

  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function HistoryPage() {
  const { status } = useSession();
  const router = useRouter();

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [totalCompletions, setTotalCompletions] = useState(0);
  const [totalXPEarned, setTotalXPEarned] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Initialize calendar after the component mounts.
  const [currentMonth, setCurrentMonth] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    const today = new Date();

    setCurrentMonth(today);
    setSelectedDate(getDateKey(today));
  }, []);

  // Redirect unauthenticated users.
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  // Fetch habit history.
  useEffect(() => {
    if (status !== "authenticated") return;

    async function fetchHistory() {
      try {
        const response = await fetch("/api/history");

        if (!response.ok) {
          throw new Error("Failed to fetch history.");
        }

        const data = await response.json();

        setHistory(data.history);
        setTotalCompletions(data.totalCompletions);
        setTotalXPEarned(data.totalXPEarned);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, [status]);

  // Group history records by date.
  const historyByDate = useMemo(() => {
    const grouped: Record<string, HistoryItem[]> = {};

    history.forEach((item) => {
      const key = getDateKey(item.date);

      if (!grouped[key]) {
        grouped[key] = [];
      }

      grouped[key].push(item);
    });

    return grouped;
  }, [history]);

  // Calendar calculations.
  const year = currentMonth?.getFullYear() ?? 2000;
  const month = currentMonth?.getMonth() ?? 0;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ];

  const selectedHistory = selectedDate
    ? historyByDate[selectedDate] || []
    : [];

  // Navigate between months.
  function changeMonth(amount: number) {
    setCurrentMonth((current) => {
      if (!current) return current;

      return new Date(
        current.getFullYear(),
        current.getMonth() + amount,
        1
      );
    });
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8f3]">
        Loading...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f3] p-6 text-[#263b2e] md:p-10">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/")}
            className="mb-5 text-sm text-green-700 hover:underline"
          >
            ← Back to Dashboard
          </button>

          <h1 className="text-3xl font-bold">
            Habit History 📖
          </h1>

          <p className="mt-2 text-gray-600">
            Track your progress and celebrate your consistency.
          </p>
        </div>

        {loading ? (
          <p className="text-gray-500">Loading history...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : (
          <>
            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div className="rounded-2xl border border-[#e7ebdf] bg-white p-6">
                <p className="text-sm text-gray-500">
                  Total Completions
                </p>

                <h2 className="mt-2 text-3xl font-bold text-green-800">
                  {totalCompletions}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Habits successfully completed
                </p>
              </div>

              <div className="rounded-2xl border border-[#e7ebdf] bg-white p-6">
                <p className="text-sm text-gray-500">
                  Total XP Earned
                </p>

                <h2 className="mt-2 text-3xl font-bold text-green-800">
                  {totalXPEarned} XP
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Experience earned through consistency
                </p>
              </div>

            </div>

            {/* Calendar */}
            <div className="mb-8 rounded-2xl border border-[#e7ebdf] bg-white p-6">

              {currentMonth ? (
                <>
                  <div className="mb-6 flex items-center justify-between">

                    <button
                      onClick={() => changeMonth(-1)}
                      className="rounded-lg border px-4 py-2 hover:bg-gray-50"
                      aria-label="Previous month"
                    >
                      ←
                    </button>

                    <h2 className="text-xl font-semibold">
                      {currentMonth.toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric",
                      })}
                    </h2>

                    <button
                      onClick={() => changeMonth(1)}
                      className="rounded-lg border px-4 py-2 hover:bg-gray-50"
                      aria-label="Next month"
                    >
                      →
                    </button>

                  </div>

                  <div className="grid grid-cols-7 gap-2 text-center">

                    {[
                      "Sun",
                      "Mon",
                      "Tue",
                      "Wed",
                      "Thu",
                      "Fri",
                      "Sat",
                    ].map((day) => (
                      <div
                        key={day}
                        className="py-2 text-xs font-semibold text-gray-500 sm:text-sm"
                      >
                        {day}
                      </div>
                    ))}

                    {calendarDays.map((day, index) => {

                      if (day === null) {
                        return <div key={`empty-${index}`} />;
                      }

                      const dateKey = getDateKey(
                        new Date(year, month, day)
                      );

                      const count =
                        historyByDate[dateKey]?.length || 0;

                      const isSelected =
                        selectedDate === dateKey;

                      const isToday =
                        dateKey === getDateKey(new Date());

                      return (
                        <button
                          key={dateKey}
                          onClick={() => setSelectedDate(dateKey)}
                          className={`relative flex min-h-12 flex-col items-center justify-center rounded-xl border text-sm transition sm:min-h-16 ${
                            isSelected
                              ? "border-green-700 bg-green-700 text-white"
                              : count > 0
                              ? "border-green-200 bg-green-50 text-green-900 hover:bg-green-100"
                              : "border-transparent hover:bg-gray-100"
                          }`}
                        >
                          <span
                            className={
                              isToday && !isSelected
                                ? "font-bold underline"
                                : ""
                            }
                          >
                            {day}
                          </span>

                          {count > 0 && (
                            <span
                              className={`mt-1 text-[10px] ${
                                isSelected
                                  ? "text-green-100"
                                  : "text-green-700"
                              }`}
                            >
                              {count} done
                            </span>
                          )}
                        </button>
                      );
                    })}

                  </div>

                  <div className="mt-5 flex flex-wrap gap-4 text-xs text-gray-500">

                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded bg-green-100" />
                      Completed habits
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded border border-green-700 bg-green-700" />
                      Selected date
                    </div>

                  </div>
                </>
              ) : (
                <p className="py-10 text-center text-gray-500">
                  Preparing calendar...
                </p>
              )}

            </div>

            {/* Selected Date Activities */}
            <div className="rounded-2xl border border-[#e7ebdf] bg-white p-6">

              <h2 className="mb-5 text-xl font-semibold">
                {selectedDate
                  ? `Activity for ${new Date(
                      `${selectedDate}T12:00:00`
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}`
                  : "Selected Date Activity"}
              </h2>

              {!selectedDate ? (
                <p className="py-6 text-center text-gray-500">
                  Preparing activities...
                </p>
              ) : selectedHistory.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-3xl">🌱</p>

                  <p className="mt-3 text-gray-500">
                    No completed habits on this date.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">

                  {selectedHistory.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#edf0e8] bg-[#fafbf8] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="font-semibold">
                          {item.habitName}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {item.category}
                        </p>
                      </div>

                      <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                        +{item.xpEarned} XP
                      </span>
                    </div>
                  ))}

                </div>
              )}

            </div>

            {/* Full History */}
            <div className="mt-8 rounded-2xl border border-[#e7ebdf] bg-white p-6">

              <h2 className="mb-5 text-xl font-semibold">
                All Activity
              </h2>

              {history.length === 0 ? (
                <p className="py-6 text-center text-gray-500">
                  Complete a habit to start building your history.
                </p>
              ) : (
                <div className="space-y-3">

                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#edf0e8] bg-[#fafbf8] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="font-semibold">
                          {item.habitName}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {item.category} · {formatDate(item.date)}
                        </p>
                      </div>

                      <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
                        +{item.xpEarned} XP
                      </span>
                    </div>
                  ))}

                </div>
              )}

            </div>
          </>
        )}

      </div>
    </main>
  );
}
