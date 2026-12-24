
type StatsCardProps = {
  title: string;
  value: string;
  description: string;
};

export default function StatsCard({
  title,
  value,
  description,
}: StatsCardProps) {
  return (
    <div className="group rounded-2xl border border-[#e7ebdf] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[#cbd8bd] hover:shadow-md">
      <p className="text-sm font-medium text-[#78816f]">
        {title}
      </p>

      <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#34452f]">
        {value}
      </h3>

      <p className="mt-2 text-xs leading-relaxed text-[#9a9f91]">
        {description}
      </p>

      <div className="mt-4 h-1 w-10 rounded-full bg-[#dce8d2] transition-all duration-200 group-hover:w-16 group-hover:bg-[#91ad7b]" />
    </div>
  );
}
