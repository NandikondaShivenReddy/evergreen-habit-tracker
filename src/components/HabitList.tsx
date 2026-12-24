
"use client";

export type Habit = {
  id: string;
  name: string;
  category: string;
  xp: number;
  done: boolean;
};

type HabitListProps = {
  habits: Habit[];
  onToggle: (id: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
};

export default function HabitList({
  habits,
  onToggle,
  onEdit,
  onDelete,
}: HabitListProps) {
  const completed = habits.filter(
    (habit) => habit.done
  ).length;

  const progress = habits.length
    ? Math.round((completed / habits.length) * 100)
    : 0;

  return (
    <div className="rounded-2xl border border-[#e7ebdf] bg-white p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-[#34452f]">
            Today's Habits
          </h3>
          <p className="mt-1 text-sm text-[#92998b]">
            Small steps create a greener tomorrow.
          </p>
        </div>

        <span className="rounded-full bg-[#edf4e8] px-3 py-1.5 text-sm font-semibold text-[#648b68]">
          {completed}/{habits.length}
        </span>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs text-[#92998b]">
          <span>Daily progress</span>
          <span>{progress}%</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[#edf1e9]">
          <div
            className="h-full rounded-full bg-[#648b68] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Empty state */}
      {habits.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#dce5d5] bg-[#fafcf8] px-4 py-10 text-center">
          <p className="text-3xl">🌱</p>
          <p className="mt-3 font-medium text-[#52634b]">
            Your garden is waiting!
          </p>
          <p className="mt-1 text-sm text-[#92998b]">
            Add your first habit to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((habit) => (
            <div
              key={habit.id}
              className={`flex flex-col gap-3 rounded-xl border p-4 transition-all duration-200 sm:flex-row sm:items-center sm:justify-between ${
                habit.done
                  ? "border-[#e0eadb] bg-[#f8fbf6]"
                  : "border-[#edf0e9] bg-white hover:border-[#cbd8bd] hover:bg-[#fcfdfb]"
              }`}
            >
              {/* Habit details */}
              <button
                type="button"
                onClick={() => onToggle(habit.id)}
                aria-pressed={habit.done}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm transition-colors ${
                    habit.done
                      ? "border-[#648b68] bg-[#648b68] text-white"
                      : "border-[#cbd4c4] bg-white text-transparent"
                  }`}
                >
                  ✓
                </span>

                <div className="min-w-0">
                  <p
                    className={`break-words text-sm font-semibold ${
                      habit.done
                        ? "text-[#92998b] line-through"
                        : "text-[#34452f]"
                    }`}
                  >
                    {habit.name}
                  </p>

                  <p className="mt-1 text-xs text-[#92998b]">
                    {habit.category}
                  </p>
                </div>
              </button>

              {/* Actions */}
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <span className="rounded-full bg-[#edf4e8] px-2.5 py-1 text-xs font-semibold text-[#648b68]">
                  +{habit.xp} XP
                </span>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEdit(habit)}
                    aria-label={`Edit ${habit.name}`}
                    className="text-xs font-medium text-[#64866a] transition-colors hover:text-[#34452f] hover:underline"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(habit.id)}
                    aria-label={`Delete ${habit.name}`}
                    className="text-xs font-medium text-[#c46b63] transition-colors hover:text-red-700 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
