export default function SectionHeader({ tag, title, rightSlot }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-4">
          <span className="w-5 h-10 rounded bg-[#DB4444] inline-block" />
          <span className="text-[#DB4444] font-semibold text-sm sm:text-base">{tag}</span>
        </div>
        <h2 className="font-heading text-2xl sm:text-4xl font-semibold text-black dark:text-white tracking-tight">
          {title}
        </h2>
      </div>
      {rightSlot && <div>{rightSlot}</div>}
    </div>
  );
}
