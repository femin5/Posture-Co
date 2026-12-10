
const STATUS_COLORS = {
  Placed: "#4E79A7",
  Confirmed: "#76B7B2",
  Processing: "#F28E2B",
  Shipped: "#B07AA1",
  Delivered: "#59A14F",
  Cancelled: "#E15759",
};

const CHART_COLORS = {
  grey: "#BAB0AC",
};

const getStatus = (status) =>
  String(status || "Placed").trim().toLowerCase();

export default function OrderStatusPie({ orders = [] }) {
  const statusDefinitions = [
    { label: "Placed", color: STATUS_COLORS.Placed },
    { label: "Confirmed", color: STATUS_COLORS.Confirmed },
    { label: "Processing", color: STATUS_COLORS.Processing },
    { label: "Shipped", color: STATUS_COLORS.Shipped },
    { label: "Delivered", color: STATUS_COLORS.Delivered },
    { label: "Cancelled", color: STATUS_COLORS.Cancelled },
  ];

  const counts = statusDefinitions.map((definition) => {
    const count = orders.filter((order) => {
      const status = getStatus(order.status);

      if (definition.label === "Placed") {
        return status === "placed" || status === "pending";
      }

      return status === definition.label.toLowerCase();
    }).length;

    return { ...definition, count };
  });

  const total = counts.reduce((sum, item) => sum + item.count, 0);

  let accumulatedPercentage = 0;

  const gradient =
    total > 0
      ? counts
          .filter((item) => item.count > 0)
          .map((item) => {
            const start = accumulatedPercentage;
            const percentage = (item.count / total) * 100;
            accumulatedPercentage += percentage;

            return `${item.color} ${start}% ${accumulatedPercentage}%`;
          })
          .join(", ")
      : `${CHART_COLORS.grey} 0% 100%`;

  return (
    <div className="mt-6">
      <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:justify-around">
        <div
          role="img"
          aria-label={`Order status distribution for ${total} orders`}
          className="relative h-44 w-44 shrink-0 rounded-full"
          style={{ background: `conic-gradient(${gradient})` }}
        >
          <div className="absolute inset-0 m-auto flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
            <span className="text-3xl font-semibold tracking-tight text-[#222820]">
              {total}
            </span>
            <span className="mt-1 text-[10px] text-[#6B7280]">
              Total orders
            </span>
          </div>
        </div>

        <div className="w-full space-y-3 sm:max-w-[220px]">
          {counts.map((item) => {
            const percentage =
              total > 0 ? (item.count / total) * 100 : 0;

            return (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate text-xs text-[#626A5E]">
                    {item.label}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-semibold text-[#252B23]">
                    {item.count}
                  </span>
                  <span className="w-10 text-right text-[10px] text-[#6B7280]">
                    {percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })}

          {total === 0 && (
            <p className="text-center text-xs text-[#6B7280]">
              No orders to display yet.
            </p>
          )}
        </div>
      </div>

      <p className="mt-5 text-[10px] text-[#6B7280]">
        Distribution of orders by current status
      </p>
    </div>
  );
}
