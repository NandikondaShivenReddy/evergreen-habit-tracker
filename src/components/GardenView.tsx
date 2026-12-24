
type GardenViewProps = {
  xp: number;
};

const gardenStages = [
  {
    name: "Seed",
    image: "/garden/seed.jpg",
    message: "Every great garden starts somewhere.",
  },
  {
    name: "Sprout",
    image: "/garden/sprout.jpg",
    message: "Your first growth is beginning!",
  },
  {
    name: "Young Plant",
    image: "/garden/young-plant.jpg",
    message: "Your consistency is taking root.",
  },
  {
    name: "Growing Plant",
    image: "/garden/growing-plant.jpg",
    message: "Your garden is flourishing!",
  },
  {
    name: "Mature Garden",
    image: "/garden/mature-garden.jpg",
    message: "Look how far your garden has grown!",
  },
];

export default function GardenView({ xp }: GardenViewProps) {
  const safeXP = Math.max(0, xp);

  const stageIndex = Math.min(
    Math.floor(safeXP / 100),
    gardenStages.length - 1
  );

  const currentStage = gardenStages[stageIndex];

  const isFullyGrown = stageIndex === gardenStages.length - 1;

  const progress = isFullyGrown
    ? 100
    : safeXP % 100;

  const nextStageXP = (stageIndex + 1) * 100;

  return (
    <div className="rounded-2xl border border-[#e7ebdf] bg-white p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-[#34452f]">
            Your Garden
          </h3>
          <p className="mt-1 text-sm text-[#92998b]">
            Watch your consistency bloom.
          </p>
        </div>

        <span className="rounded-full bg-[#edf4e8] px-3 py-1.5 text-xs font-semibold text-[#648b68]">
          Level {stageIndex + 1}
        </span>
      </div>

      {/* Garden image */}
      <div className="group relative h-64 overflow-hidden rounded-2xl bg-[#dcebd7] sm:h-80">
        <img
          key={currentStage.image}
          src={currentStage.image}
          alt={`${currentStage.name} growth stage`}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50" />

        <div className="absolute left-4 top-4 rounded-full border border-white/30 bg-white/85 px-4 py-2 text-sm font-semibold text-[#35583a] shadow-sm backdrop-blur-sm">
          {currentStage.name}
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-white/80">
              Your garden's growth
            </p>
            <p className="mt-1 text-2xl font-bold text-white">
              {safeXP} XP
            </p>
          </div>

          <span className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#35583a]">
            {isFullyGrown ? "Fully grown" : `${progress}%`}
          </span>
        </div>
      </div>

      {/* Growth message */}
      <div className="mt-5 rounded-xl bg-[#f6f9f3] p-4">
        <p className="text-sm font-medium text-[#526b4d]">
          {currentStage.message}
        </p>
      </div>

      {/* Progress section */}
      <div className="mt-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-[#52634b]">
            Next growth stage
          </p>

          <p className="text-sm font-semibold text-[#648b68]">
            {isFullyGrown
              ? "Complete"
              : `${progress}/100 XP`}
          </p>
        </div>

        <div
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#edf1e9]"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Garden growth progress"
        >
          <div
            className="h-full rounded-full bg-[#648b68] transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-2 text-xs text-[#92998b]">
          {isFullyGrown
            ? "Your garden has reached its final stage!"
            : `${nextStageXP - safeXP} XP until your next growth stage.`}
        </p>
      </div>

      {/* Growth stages */}
      <div className="mt-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#92998b]">
          Garden journey
        </p>

        <div className="flex items-center gap-2">
          {gardenStages.map((stage, index) => (
            <div
              key={stage.name}
              className={`h-2 flex-1 rounded-full transition-colors ${
                index <= stageIndex
                  ? "bg-[#648b68]"
                  : "bg-[#edf1e9]"
              }`}
              title={stage.name}
            />
          ))}
        </div>

        <div className="mt-2 flex justify-between text-[10px] text-[#92998b]">
          <span>Seed</span>
          <span>Mature Garden</span>
        </div>
      </div>
    </div>
  );
}
