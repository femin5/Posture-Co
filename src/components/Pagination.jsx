import { ChevronLeft, ChevronRight } from "lucide-react";

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mb-12 mt-8 flex justify-center">
      <div className="inline-flex h-11 items-stretch border border-[#d5d5d5] bg-white">

  
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className="flex w-11 items-center justify-center border-r border-[#d5d5d5] text-black transition-colors hover:bg-[#f7f7f7] disabled:cursor-not-allowed disabled:text-[#cccccc] sm:w-14"
        >
          <ChevronLeft size={17} strokeWidth={1.7} />
        </button>

        
        {Array.from({ length: totalPages }, (_, index) => {
          const page = index + 1;
          const isActive = currentPage === page;

          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-label={`Page ${page}`}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex w-11 items-center justify-center text-sm transition-colors hover:bg-[#f7f7f7] sm:w-14 ${
                isActive
                  ? "font-medium text-black"
                  : "text-[#555555]"
              }`}
            >
              {page}

              {isActive && (
                <span className="absolute bottom-0 left-1/2 h-[2px] w-6 -translate-x-1/2 bg-black" />
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className="flex w-11 items-center justify-center border-l border-[#d5d5d5] text-black transition-colors hover:bg-[#f7f7f7] disabled:cursor-not-allowed disabled:text-[#cccccc] sm:w-14"
        >
          <ChevronRight size={17} strokeWidth={1.7} />
        </button>

      </div>
    </div>
  );
}

export default Pagination;