import { ChevronLeft, ChevronRight } from "lucide-react";


function getPageNumbers(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (end < totalPages - 1) pages.push("...");

  pages.push(totalPages);
  return pages;
}

export default function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) {
  if (totalItems === 0 || totalPages <= 1) return null;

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

        {getPageNumbers(page, totalPages).map((item, index) =>
          item === "..." ? (
            <span
              key={`gap-${index}`}
              className="px-1 text-xs text-[#a2a89e]"
            >
              …
            </span>
          ) : (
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
          )
        )}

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
