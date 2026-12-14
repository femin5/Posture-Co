import { ChevronLeft, ChevronRight } from "lucide-react";

function getPageNumbers(page, totalPages) {
  return Array.from( { length: totalPages },(_, i) => i + 1 );
}

export default function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) {
  if (totalItems === 0 ) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  const buttonBase =
    "flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-medium transition";

  return (
    <nav
      aria-label="Pagination"
      className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row"
    >
      <p className="text-xs text-[#7a8176]">
        Showing {from}–{to} of {totalItems}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
          className={`${buttonBase} border-[#e2e6de] bg-white hover:bg-[#f7f8f5] disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <ChevronLeft size={15} />
        </button>

        {getPageNumbers(page, totalPages).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            className={`${buttonBase} ${
              item === page
                ? "border-[#182019] bg-[#182019] text-white"
                : "border-[#e2e6de] bg-white hover:bg-[#f7f8f5]"
            }`}
          >
            {item}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          aria-label="Next page"
          className={`${buttonBase} border-[#e2e6de] bg-white hover:bg-[#f7f8f5] disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </nav>
  );
}
