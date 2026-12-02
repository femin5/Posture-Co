import { useEffect } from "react";
import { ArrowRight, Check, X } from "lucide-react";

function CheckoutModal({
  isOpen,
  onClose,
  onConfirm,
  itemCount = 0,
  total = "₹0",
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4 py-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        className="relative w-full max-w-md border border-[#e8e6df] bg-white p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout confirmation"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center text-[#77796f] transition hover:bg-[#f3f2ed] hover:text-[#292b25]"
        >
          <X size={20} />
        </button>

        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#f3f2ed] text-[#292b25]">
          <Check size={23} strokeWidth={1.5} />
        </div>

        <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#77796f]">
          One last step
        </p>

        <h2
          id="checkout-modal-title"
          className="mb-3 text-2xl font-medium tracking-tight text-[#292b25]"
        >
          Ready to check out?
        </h2>

        <p className="mb-7 text-sm leading-6 text-[#77796f]">
          Review your shopping bag before continuing to the checkout page.
        </p>

        <div className="mb-7 space-y-4 border-y border-[#e8e6df] py-5">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-[#77796f]">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
            <span className="font-medium text-[#292b25]">
              {total}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-[#77796f]">
              Order total
            </span>
            <span className="text-lg font-semibold text-[#292b25]">
              {total}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onConfirm}
          className="flex w-full items-center justify-center gap-3 bg-[#292b25] px-5 py-4 text-sm text-white transition hover:bg-[#44463e]"
        >
          Proceed to checkout
          <ArrowRight size={16} />
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full border border-[#e8e6df] px-5 py-3 text-sm text-[#292b25] transition hover:bg-[#f7f6f2]"
        >
          Continue shopping
        </button>
      </div>
    </div>
  );
}

export default CheckoutModal;