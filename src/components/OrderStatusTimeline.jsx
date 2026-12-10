
const steps = [
  "Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
];

function OrderStatusTimeline({ status }) {
  const normalizedStatus = String(status || "Placed")
    .trim()
    .toLowerCase()
    .replaceAll("_", " ");

  const currentIndex = steps.findIndex(
    (step) => step.toLowerCase() === normalizedStatus
  );

  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="w-full py-5">
      <div className="flex items-start">
        {steps.map((step, index) => {
          const completed = index <= activeIndex;

          return (
            <div
              key={step}
              className="flex flex-1 flex-col items-center"
            >
              <div className="flex w-full items-center">
                {index > 0 && (
                  <div
                    className={`h-[3px] flex-1 ${
                      index <= activeIndex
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
                      index < activeIndex
                        ? "bg-[#596b4c]"
                        : "bg-[#e4e2db]"
                    }`}
                  />
                )}
              </div>

              <p
                className={`mt-3 text-center text-[10px] sm:text-xs ${
                  index === activeIndex
                    ? "font-semibold text-[#292c25]"
                    : "text-[#74776c]"
                }`}
              >
                {step}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default OrderStatusTimeline;
