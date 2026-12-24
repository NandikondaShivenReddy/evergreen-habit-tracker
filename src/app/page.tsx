
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

import Sidebar from "@/components/Sidebar";
import DashboardHeader from "@/components/DashboardHeader";
import StatsCard from "@/components/StatsCard";
import HabitList from "@/components/HabitList";
import type { Habit } from "@/components/HabitList";
import GardenView from "@/components/GardenView";

type DashboardData = {
  habits: {
    id: string;
    name: string;
    category: string;
    xpReward: number;
    done: boolean;
  }[];
  totalXP: number;
  level: number;
  xpProgress: number;
  xpForNextLevel: number;
  streak: number;
};

export default function Home() {
  const { status } = useSession();
  const router = useRouter();

  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitsLoading, setHabitsLoading] = useState(true);

  const [showAddHabit, setShowAddHabit] = useState(false);
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitCategory, setNewHabitCategory] = useState("Learning");
  const [newHabitDescription, setNewHabitDescription] = useState("");

  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [editHabitName, setEditHabitName] = useState("");
  const [editHabitCategory, setEditHabitCategory] = useState("Learning");

  const [savingHabit, setSavingHabit] = useState(false);
  const [formError, setFormError] = useState("");
  const [pageError, setPageError] = useState("");

  const [totalXP, setTotalXP] = useState(0);
  const [level, setLevel] = useState(1);
  const [xpProgress, setXpProgress] = useState(0);
  const [xpForNextLevel, setXpForNextLevel] = useState(100);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  function updateDashboard(data: DashboardData) {
    setHabits(
      data.habits.map((habit) => ({
        id: habit.id,
        name: habit.name,
        category: habit.category,
        xp: habit.xpReward,
        done: habit.done,
      }))
    );

    setTotalXP(data.totalXP);
    setLevel(data.level);
    setXpProgress(data.xpProgress);
    setXpForNextLevel(data.xpForNextLevel);
    setStreak(data.streak);
  }

  async function refreshDashboard() {
    const response = await fetch("/api/habits");

    if (!response.ok) {
      throw new Error("Failed to refresh dashboard information.");
    }

    const data: DashboardData = await response.json();
    updateDashboard(data);
  }

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;

    async function fetchHabits() {
      try {
        const response = await fetch("/api/habits");

        if (!response.ok) {
          throw new Error("Failed to fetch habits.");
        }

        const data: DashboardData = await response.json();

        if (!cancelled) {
          updateDashboard(data);
          setPageError("");
        }
      } catch (error) {
        if (!cancelled) {
          setPageError(
            error instanceof Error
              ? error.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setHabitsLoading(false);
        }
      }
    }

    fetchHabits();

    return () => {
      cancelled = true;
    };
  }, [status]);

  async function handleAddHabit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSavingHabit(true);
    setFormError("");

    try {
      const response = await fetch("/api/habits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newHabitName,
          category: newHabitCategory,
          description: newHabitDescription,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create habit.");
      }

      setHabits((current) => [
        {
          id: data.id,
          name: data.name,
          category: data.category,
          xp: data.xpReward,
          done: false,
        },
        ...current,
      ]);

      setNewHabitName("");
      setNewHabitCategory("Learning");
      setNewHabitDescription("");
      setShowAddHabit(false);

      await refreshDashboard();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSavingHabit(false);
    }
  }

  function handleEditClick(habit: Habit) {
    setShowAddHabit(false);
    setEditingHabit(habit);
    setEditHabitName(habit.name);
    setEditHabitCategory(habit.category);
    setFormError("");
  }

  async function handleEditHabit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingHabit) return;

    setSavingHabit(true);
    setFormError("");

    try {
      const response = await fetch(`/api/habits/${editingHabit.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: editHabitName,
          category: editHabitCategory,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update habit.");
      }

      setHabits((current) =>
        current.map((habit) =>
          habit.id === editingHabit.id
            ? {
                ...habit,
                name: editHabitName.trim(),
                category: editHabitCategory,
              }
            : habit
        )
      );

      setEditingHabit(null);
      await refreshDashboard();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setSavingHabit(false);
    }
  }

  async function handleDeleteHabit(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this habit? This will also remove its completion history."
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/habits/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete habit.");
      }

      if (editingHabit?.id === id) {
        setEditingHabit(null);
      }

      await refreshDashboard();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    }
  }

  async function toggleHabit(id: string) {
    const habit = habits.find((h) => h.id === id);

    if (!habit) return;

    const method = habit.done ? "DELETE" : "POST";

    try {
      const response = await fetch(`/api/habits/${id}/complete`, {
        method,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update habit.");
      }

      await refreshDashboard();
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    }
  }

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8f3]">
        <div className="text-center">
          <div className="mb-3 text-4xl">🌱</div>
          <p className="font-medium text-[#315b40]">
            Loading your garden...
          </p>
        </div>
      </div>
    );
  }

  const completed = habits.filter((habit) => habit.done).length;

  const progress = habits.length
    ? Math.round((completed / habits.length) * 100)
    : 0;

  return (
    <main className="min-h-screen bg-[#f7f8f3] text-[#263b2e] md:flex">
      <Sidebar />

      <section className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
        <div className="mx-auto w-full max-w-[1500px]">

          <DashboardHeader
            onAddHabit={() => {
              setEditingHabit(null);
              setFormError("");
              setShowAddHabit(true);
            }}
          />

          {pageError && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {pageError}
            </div>
          )}

          {/* Add Habit Form */}
          {showAddHabit && (
            <div className="mb-8 rounded-2xl border border-[#e7ebdf] bg-white p-5 shadow-sm sm:p-7">
              <h3 className="mb-5 text-lg font-semibold sm:text-xl">
                Create a new habit 🌱
              </h3>

              <form onSubmit={handleAddHabit} className="space-y-4">
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  placeholder="Habit name"
                  className="w-full rounded-xl border border-[#dfe5d9] bg-[#fcfdfb] p-3 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />

                <select
                  value={newHabitCategory}
                  onChange={(e) => setNewHabitCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#dfe5d9] bg-[#fcfdfb] p-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                >
                  <option>Learning</option>
                  <option>Career</option>
                  <option>Health</option>
                  <option>Personal</option>
                  <option>Fitness</option>
                  <option>Other</option>
                </select>

                <textarea
                  value={newHabitDescription}
                  onChange={(e) => setNewHabitDescription(e.target.value)}
                  placeholder="Description (optional)"
                  maxLength={500}
                  rows={3}
                  className="w-full rounded-xl border border-[#dfe5d9] bg-[#fcfdfb] p-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />

                {formError && (
                  <p className="text-sm text-red-600">{formError}</p>
                )}

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={savingHabit}
                    className="rounded-xl bg-[#315b40] px-6 py-3 font-medium text-white transition hover:bg-[#244a32] disabled:opacity-60"
                  >
                    {savingHabit ? "Saving..." : "Save Habit"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAddHabit(false);
                      setFormError("");
                    }}
                    className="rounded-xl border border-[#dfe5d9] px-6 py-3 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Edit Habit Form */}
          {editingHabit && (
            <div className="mb-8 rounded-2xl border border-[#e7ebdf] bg-white p-5 shadow-sm sm:p-7">
              <h3 className="mb-5 text-lg font-semibold sm:text-xl">
                Edit Habit ✏️
              </h3>

              <form onSubmit={handleEditHabit} className="space-y-4">
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={editHabitName}
                  onChange={(e) => setEditHabitName(e.target.value)}
                  placeholder="Habit name"
                  className="w-full rounded-xl border border-[#dfe5d9] bg-[#fcfdfb] p-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />

                <select
                  value={editHabitCategory}
                  onChange={(e) => setEditHabitCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#dfe5d9] bg-[#fcfdfb] p-3 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                >
                  <option>Learning</option>
                  <option>Career</option>
                  <option>Health</option>
                  <option>Personal</option>
                  <option>Fitness</option>
                  <option>Other</option>
                </select>

                {formError && (
                  <p className="text-sm text-red-600">{formError}</p>
                )}

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="submit"
                    disabled={savingHabit}
                    className="rounded-xl bg-[#315b40] px-6 py-3 font-medium text-white transition hover:bg-[#244a32] disabled:opacity-60"
                  >
                    {savingHabit ? "Updating..." : "Update Habit"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingHabit(null);
                      setFormError("");
                    }}
                    className="rounded-xl border border-[#dfe5d9] px-6 py-3 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Dashboard Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatsCard
              title="Daily progress"
              value={`${progress}%`}
              description={`${completed} of ${habits.length} habits completed`}
            />

            <StatsCard
              title="Garden Level"
              value={`Level ${level}`}
              description="Keep growing your garden"
            />

            <StatsCard
              title="Garden XP"
              value={`${totalXP} XP`}
              description={`${xpProgress} / ${xpForNextLevel} XP towards next level`}
            />

            <StatsCard
              title="Current Streak"
              value={`${streak} days 🔥`}
              description="Consecutive days of completing habits"
            />
          </div>

          {/* Habits and Garden */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <div className="min-w-0 rounded-2xl">
              {habitsLoading ? (
                <div className="rounded-2xl border border-[#e7ebdf] bg-white p-8 text-center">
                  <p className="text-sm text-gray-500">
                    Loading your habits...
                  </p>
                </div>
              ) : (
                <HabitList
                  habits={habits}
                  onToggle={toggleHabit}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteHabit}
                />
              )}
            </div>

            <div className="min-w-0">
              <GardenView xp={totalXP} />
            </div>
          </div>

          {/* Daily encouragement */}
          {!habitsLoading && habits.length > 0 && (
            <div className="mt-8 rounded-2xl border border-[#e1eadc] bg-[#edf4e9] p-5 sm:p-6">
              <p className="font-semibold text-[#315b40]">
                {completed === habits.length
                  ? "Wonderful work! Your garden is growing beautifully. 🌿"
                  : "Every small step helps your garden grow. 🌱"}
              </p>

              <p className="mt-1 text-sm text-[#637967]">
                {completed} out of {habits.length} habits completed today.
                Keep making progress at your own pace.
              </p>
            </div>
          )}

          {!habitsLoading && habits.length === 0 && (
            <div className="mt-6 rounded-2xl border border-dashed border-[#cbd8c5] bg-white p-8 text-center">
              <div className="mb-3 text-4xl">🌱</div>
              <h3 className="text-lg font-semibold text-[#315b40]">
                Your garden is ready to grow
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Create your first habit and start building your garden.
              </p>
              <button
                onClick={() => setShowAddHabit(true)}
                className="mt-5 rounded-xl bg-[#315b40] px-6 py-3 font-medium text-white transition hover:bg-[#244a32]"
              >
                Add your first habit
              </button>
            </div>
          )}

        </div>
      </section>
    </main>
  );
}
