
type DashboardHeaderProps = {
  onAddHabit: () => void;
};

export default function DashboardHeader({
  onAddHabit,
}: DashboardHeaderProps) {
  return (
    <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      {/* Welcome section */}
      <div>
        <p className="text-sm font-medium tracking-wide text-[#829078]">
          YOUR PERSONAL SPACE
        </p>

        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#34452f] sm:text-4xl">
          Good day! <span>🌱</span>
        </h2>

        <p className="mt-2 text-sm text-[#92998b] sm:text-base">
          Every small step helps your garden grow.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onAddHabit}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#557c50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#426640] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#91ad7b] focus:ring-offset-2"
        >
          <span className="text-lg leading-none">+</span>
          Add Habit
        </button>

        <div className="flex items-center gap-2 rounded-xl border border-[#e7ebdf] bg-white px-4 py-3 shadow-sm">
          <span className="text-lg">🌿</span>
          <div>
            <p className="text-xs text-[#92998b]">
              Your journey
            </p>
            <p className="text-sm font-semibold text-[#526b4d]">
              Level 1 · Beginner
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
