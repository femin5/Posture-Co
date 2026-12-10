import { RotateCcw, X } from "lucide-react";

function ReturnModal({
  order,
  onClose,
  onConfirm,
  isLoading = false,
  error = "",
}) {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-5 py-6"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isLoading
        ) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="return-modal-title"
        className="relative w-full max-w-md border border-[#e4e2db] bg-white p-6 shadow-xl sm:p-8"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          aria-label="Close return modal"
          className="absolute right-4 top-4 rounded-full p-2 text-[#74776c] transition-colors hover:bg-[#f5f4ef] disabled:opacity-50"
        >
          <X size={18} />
        </button>

        {/* Icon */}
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f4ef] text-[#292c25]">
          <RotateCcw size={23} strokeWidth={1.5} />
        </div>

        {/* Heading */}
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
          Product return
        </p>

        <h2
          id="return-modal-title"
          className="mt-2 text-xl font-medium tracking-tight text-ink"
        >
          Request a return?
        </h2>

        {/* Description */}
        <p className="mt-3 text-sm leading-6 text-[#74776c]">
          Are you sure you want to request a return for
          order{" "}
          <span className="font-semibold text-ink">
            #{order.id}
          </span>
          ?
        </p>

        <p className="mt-3 text-xs leading-5 text-[#74776c]">
          Your request will be submitted to our team for
          review. The return is not approved automatically.
        </p>

        {/* Error message */}
        {error && (
          <p
            role="alert"
            className="mt-4 border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
          >
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="h-11 border border-[#e4e2db] px-3 text-xs font-semibold text-[#55594f] transition-colors hover:bg-[#f8f7f3] disabled:opacity-50"
          >
            Keep product
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="h-11 bg-[#292c25] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#44483e] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Submitting..." : "Confirm return"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReturnModal;