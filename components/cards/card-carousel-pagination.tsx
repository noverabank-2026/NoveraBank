type CardCarouselPaginationProps = Readonly<{
  total: number;
  activeIndex: number;
  onSelect?: (index: number) => void;
}>;

export default function CardCarouselPagination({
  total,
  activeIndex,
  onSelect,
}: CardCarouselPaginationProps) {
  if (total <= 1) {
    return null;
  }

  return (
    <div
      className="mt-4 flex items-center justify-center gap-2"
      aria-label="Card carousel pagination"
    >
      {Array.from({ length: total }).map(
        (_, index) => (
          <button
            key={index}
            type="button"
            onClick={() =>
              onSelect?.(index)
            }
            aria-label={`Show card ${index + 1}`}
            aria-current={
              index === activeIndex
                ? "true"
                : undefined
            }
            className={[
              "h-2 rounded-full transition-all",
              index === activeIndex
                ? "w-7 bg-violet-500"
                : "w-2 bg-white/30",
            ].join(" ")}
          />
        ),
      )}
    </div>
  );
}
