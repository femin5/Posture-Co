import {
  X,
  Package,
  ShoppingBag,
  CheckCircle2,
  Circle,
  Truck,
  PackageCheck,
  RotateCcw,
  Wallet,
  XCircle,
} from "lucide-react";

const deliverySteps = [
  { status: "PLACED", label: "Order Placed", icon: ShoppingBag },
  { status: "CONFIRMED", label: "Confirmed", icon: CheckCircle2 },
  { status: "PROCESSING", label: "Processing", icon: Package },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "DELIVERED", label: "Delivered", icon: PackageCheck },
];

const returnSteps = [
  {
    status: "RETURN REQUESTED",
    label: "Return Requested",
    icon: RotateCcw,
  },
  {
    status: "RETURNED",
    label: "Product Returned",
    icon: PackageCheck,
  },
  { status: "REFUNDED", label: "Refunded", icon: Wallet },
];

function normalizeStatus(status) {
  return String(status || "PLACED")
    .trim()
    .toUpperCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ");
}

function OrderTrackingModal({ order, onClose }) {
  if (!order) return null;

  const status = normalizeStatus(order.status);
  const isCancelled = status === "CANCELLED";

  const isReturnFlow = returnSteps.some(
    (step) => step.status === status
  );

  const steps = isReturnFlow ? returnSteps : deliverySteps;

  const currentIndex = steps.findIndex(
    (step) => step.status === status
  );

  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  // Fill the progress line up to the center of the current step.
  const progressPercentage =
    steps.length > 1
      ? (activeIndex / (steps.length - 1)) * 100
      : 0;

  // The line starts and ends at the center of the first and last icons.
  const trackInset = 100 / (steps.length * 2);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40 px-4 py-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tracking-modal-title"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto border border-[#e4e2db] bg-white p-5 shadow-xl sm:p-8"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
              {isReturnFlow ? "Product return" : "Shipment details"}
            </p>

            <h2
              id="tracking-modal-title"
              className="mt-2 text-xl font-medium tracking-tight text-ink"
            >
              {isReturnFlow ? "Return Tracking" : "Track Your Order"}
            </h2>

            <p className="mt-2 text-xs text-[#74776c]">
              Order #{order.id}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tracking modal"
            className="rounded-full p-2 text-[#74776c] transition-colors hover:bg-[#f5f4ef]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Current status */}
        <div className="mt-6 flex items-center justify-between gap-3 border border-[#e4e2db] bg-[#fafaf8] p-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#74776c]">
              Current status
            </p>

            <p className="mt-1 text-sm font-semibold text-[#292c25]">
              {order.status || "PLACED"}
            </p>
          </div>

          {isCancelled && (
            <XCircle size={22} className="text-red-600" />
          )}
        </div>

        {/* Cancelled order */}
        {isCancelled ? (
          <div className="mt-5 border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-700">
              Order Cancelled
            </p>

            <p className="mt-1 text-xs leading-5 text-red-600">
              This order has been cancelled and will not proceed
              through delivery.
            </p>
          </div>
        ) : (
          <>
            {/* Delivery or return progress */}
            <div className="mt-8">
              <h3 className="mb-6 text-xs font-semibold uppercase tracking-wider text-[#74776c]">
                {isReturnFlow
                  ? "Return progress"
                  : "Delivery progress"}
              </h3>

              <div className="relative w-full">
                {/* Background progress line */}
                <div
                  className="absolute top-[13px] h-[3px] bg-[#e4e2db]"
                  style={{
                    left: `${trackInset}%`,
                    right: `${trackInset}%`,
                  }}
                />

                {/* Green progress line: ends at the current icon's center */}
                <div
                  className="absolute top-[13px] h-[3px] bg-[#596b4c] transition-all duration-500"
                  style={{
                    left: `${trackInset}%`,
                    width: `${
                      ((100 - trackInset * 2) *
                        progressPercentage) /
                      100
                    }%`,
                  }}
                />

                {/* Progress steps */}
                <div className="relative flex w-full items-start">
                  {steps.map((step, index) => {
                    const completed = index < activeIndex;
                    const current = index === activeIndex;
                    const reached = index <= activeIndex;
                    const StepIcon = step.icon;

                    return (
                      <div
                        key={step.status}
                        className="flex min-w-0 flex-1 flex-col items-center"
                      >
                        {/* Step icon */}
                        <div
                          className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                            reached
                              ? "border-[#596b4c] bg-[#596b4c] text-white"
                              : "border-[#d5d4cc] bg-white text-[#85877f]"
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2 size={15} />
                          ) : current ? (
                            <StepIcon size={15} />
                          ) : (
                            <Circle size={13} />
                          )}
                        </div>

                        {/* Step label */}
                        <p
                          className={`mt-3 w-full px-0.5 text-center text-[9px] leading-4 sm:px-1 sm:text-xs ${
                            current
                              ? "font-semibold text-[#292c25]"
                              : completed
                                ? "text-[#596b4c]"
                                : "text-[#85877f]"
                          }`}
                        >
                          {step.label}
                        </p>

                        {/* Current status label */}
                        {current && (
                          <span className="mt-1 text-[8px] font-semibold uppercase tracking-wide text-[#596b4c] sm:text-[9px]">
                            Current
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Items in this order */}
            <div className="mt-8 border-t border-[#eeeeec] pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#74776c]">
                Order items
              </h3>

              <div className="mt-4 space-y-4">
                {(order.items || []).map((item, index) => (
                  <div
                    key={`${order.id}-${item.productId}-${index}`}
                    className="flex items-center gap-3"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name || "Product"}
                        className="h-14 w-14 shrink-0 border border-[#eeeeec] bg-[#fafaf8] object-contain p-1.5"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-[#eeeeec]">
                        <Package
                          size={20}
                          className="text-[#85877f]"
                        />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#292c25]">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-[#74776c]">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-medium text-[#292c25]">
                      ₹
                      {(
                        Number(item.price || 0) *
                        Number(item.quantity || 0)
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#eeeeec] pt-5">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#74776c]">
              Total amount
            </p>

            <p className="mt-1 text-lg font-medium text-[#292c25]">
              ₹{Number(order.total || 0).toLocaleString("en-IN")}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-10 bg-[#292c25] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#44483e]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default OrderTrackingModal;