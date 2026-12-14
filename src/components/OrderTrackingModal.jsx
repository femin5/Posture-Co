
import { useEffect } from "react";
import {
  X,
  Package,
  ShoppingBag,
  CheckCircle2,
  Truck,
  PackageCheck,
  XCircle,
} from "lucide-react";

const steps = [
  {
    status: "PLACED",
    label: "Placed",
    description: "Your order has been placed successfully.",
    icon: ShoppingBag,
  },
  {
    status: "CONFIRMED",
    label: "Confirmed",
    description: "Your order has been confirmed.",
    icon: CheckCircle2,
  },
  {
    status: "PROCESSING",
    label: "Processing",
    description: "Your order is being prepared.",
    icon: Package,
  },
  {
    status: "SHIPPED",
    label: "Shipped",
    description: "Your order is on its way.",
    icon: Truck,
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    description: "Your order has been delivered successfully.",
    icon: PackageCheck,
  },
];

function normalizeStatus(status) {
  return String(status || "PLACED")
    .trim()
    .toUpperCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ");
}

function formatDate(date) {
  if (!date) return null;

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return null;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function OrderTrackingModal({ order, onClose }) {
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  if (!order) return null;

  const currentStatus = normalizeStatus(order.status);
  const isCancelled = currentStatus === "CANCELLED";

  const currentIndex = steps.findIndex(
    (step) => step.status === currentStatus
  );

  const isUnknownStatus =
    currentIndex === -1 && !isCancelled;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 px-4 py-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tracking-title"
        className="relative w-full max-w-lg border border-[#e4e2db] bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-[#eeeeec] px-5 py-5 sm:px-7">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
              Posture&Co
            </p>

            <h2
              id="tracking-title"
              className="mt-2 text-xl font-medium tracking-tight text-[#292c25] sm:text-2xl"
            >
              Track your order
            </h2>

            <p className="mt-2 text-xs text-[#74776c]">
              Order ID: #{order.id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tracking modal"
            className="rounded-full p-2 text-[#74776c] transition-colors hover:bg-[#f5f4ef] hover:text-[#292c25]"
          >
            <X size={19} />
          </button>
        </div>

        <div className="px-5 pt-6 sm:px-7">
          <div className="flex items-center gap-4 border border-[#e4e2db] bg-[#fafaf8] p-4">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center ${
                isCancelled
                  ? "bg-red-50 text-red-600"
                  : "bg-[#eeefe8] text-[#454a3e]"
              }`}
            >
              {isCancelled ? (
                <XCircle size={24} strokeWidth={1.5} />
              ) : (
                <PackageCheck size={24} strokeWidth={1.5} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.15em] text-[#74776c]">
                Current status
              </p>

              <h3
                className={`mt-1 text-sm font-semibold ${
                  isCancelled
                    ? "text-red-700"
                    : "text-[#292c25]"
                }`}
              >
                {currentStatus}
              </h3>

              <p className="mt-1 text-xs leading-5 text-[#74776c]">
                {isCancelled
                  ? "This order has been cancelled."
                  : isUnknownStatus
                    ? "Tracking progress is currently unavailable."
                    : steps[currentIndex].description}
              </p>
            </div>
          </div>
        </div>

        {isCancelled ? (
          <div className="px-5 py-7 sm:px-7">
            <div className="border border-red-200 bg-red-50 p-5 text-center">
              <XCircle
                size={30}
                strokeWidth={1.4}
                className="mx-auto text-red-600"
              />

              <h3 className="mt-3 text-sm font-semibold text-red-800">
                Order Cancelled
              </h3>

              <p className="mt-2 text-xs leading-5 text-red-700">
                Delivery tracking has ended because this order was
                cancelled.
              </p>
            </div>
          </div>
        ) : isUnknownStatus ? (
          <div className="px-5 py-8 sm:px-7">
            <p className="text-sm leading-6 text-[#74776c]">
              The saved order status does not match a delivery step.
              Please check the status in your admin panel.
            </p>
          </div>
        ) : (
          <>
            <div className="px-5 py-7 sm:px-7">
              <div className="mt-4 flex items-start">
                {steps.map((step, index) => {
                  const completed = index <= currentIndex;
                  const isCurrent = index === currentIndex;

                  return (
                    <div
                      key={step.status}
                      className="flex flex-1 flex-col items-center"
                    >
                      <div className="flex w-full items-center">
                        {index > 0 && (
                          <div
                            className={`h-[3px] flex-1 ${
                              index <= currentIndex
                                ? "bg-[#596b4c]"
                                : "bg-[#e4e2db]"
                            }`}
                          />
                        )}

                        <div
                          className={`h-3.5 w-3.5 shrink-0 rounded-full border-2 ${
                            completed
                              ? "border-[#596b4c] bg-[#596b4c]"
                              : "border-[#c9c9c1] bg-white"
                          }`}
                        />

                        {index < steps.length - 1 && (
                          <div
                            className={`h-[3px] flex-1 ${
                              index < currentIndex
                                ? "bg-[#596b4c]"
                                : "bg-[#e4e2db]"
                            }`}
                          />
                        )}
                      </div>

                      <p
                        className={`mt-3 text-center text-[9px] sm:text-xs ${
                          isCurrent
                            ? "font-semibold text-[#292c25]"
                            : completed
                              ? "text-[#596b4c]"
                              : "text-[#74776c]"
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 flex gap-3 border border-[#e4e2db] p-4">
                {(() => {
                  const CurrentIcon = steps[currentIndex].icon;

                  return (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#eeefe8] text-[#454a3e]">
                      <CurrentIcon size={19} strokeWidth={1.5} />
                    </div>
                  );
                })()}

                <div>
                  <p className="text-sm font-semibold text-[#292c25]">
                    {steps[currentIndex].label}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#74776c]">
                    {steps[currentIndex].description}
                  </p>

                  {currentIndex === 0 &&
                    formatDate(order.createdAt) && (
                      <p className="mt-2 text-[10px] text-[#85877f]">
                        Ordered on {formatDate(order.createdAt)}
                      </p>
                    )}
                </div>
              </div>
            </div>

            <div className="border-t border-[#eeeeec] bg-[#fafaf8] px-5 py-5 sm:px-7">
              <h3 className="text-xs font-semibold text-[#292c25]">
                Order summary
              </h3>

              <div className="mt-4 space-y-3">
                {(order.items || []).map((item, index) => (
                  <div
                    key={`${item.productId}-${index}`}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#292c25]">
                        {item.name}
                      </p>

                      <p className="mt-1 text-[10px] text-[#74776c]">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-xs font-medium text-[#292c25]">
                      ₹
                      {(
                        Number(item.price || 0) *
                        Number(item.quantity || 0)
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#e4e2db] pt-4">
                <span className="text-xs text-[#74776c]">
                  Total amount
                </span>

                <span className="text-base font-semibold text-[#292c25]">
                  ₹
                  {Number(order.total || 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </>
        )}

        <div className="border-t border-[#eeeeec] px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="h-11 w-full bg-[#292c25] text-xs font-semibold text-white transition-colors hover:bg-[#44483e]"
          >
            Close tracking
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderTrackingModal;
