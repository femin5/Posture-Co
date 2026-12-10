
const CHART_COLOR = "#4E79A7";

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function RevenueHistogram({ orders }) {
  const now = new Date();

  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - 5 + index,
      1
    );

    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString("en-IN", {
        month: "short",
      }),
      revenue: 0,
    };
  });

  orders.forEach((order) => {
    const status = String(order.status || "Placed")
    .trim()
    .toLowerCase();
    
    if (!["shipped", "delivered"].includes(status)) {
      return;
    }

    if (!order.createdAt) return;

    const orderDate = new Date(order.createdAt);

    if (Number.isNaN(orderDate.getTime())) return;

    const month = months.find(
      (item) =>
        item.key ===
        `${orderDate.getFullYear()}-${orderDate.getMonth()}`
    );

    if (month) {
      month.revenue += Number(order.total) || 0;
    }
  });

  const maximum = Math.max(
    ...months.map((month) => month.revenue),
    1
  );

  return (
    <div className="mt-7">
      <div className="flex h-56 items-end gap-3 border-b border-[#E5E7EB] px-1 sm:gap-5">
        {months.map((month) => {
          const height = (month.revenue / maximum) * 100;
          const barHeight =
            month.revenue > 0 ? Math.max(height, 4) : 2;

          return (
            <div
              key={month.key}
              className="flex h-full flex-1 flex-col items-center justify-end"
            >
              <span className="mb-2 min-h-4 text-center text-[9px] text-[#6B7280] sm:text-[10px]">
                {month.revenue > 0
                  ? formatMoney(month.revenue)
                  : ""}
              </span>

              <div className="flex h-[150px] w-full items-end justify-center">
                <div
                  title={`${month.label}: ${formatMoney(month.revenue)}`}
                  className="w-full max-w-12 rounded-t-md transition-all duration-300 hover:opacity-75"
                  style={{
                    height: `${barHeight}%`,
                    minHeight: "3px",
                    backgroundColor: CHART_COLOR,
                  }}
                />
              </div>

              <span className="py-3 text-[10px] text-[#6B7280]">
                {month.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between text-[10px] text-[#6B7280]">
        <span>Revenue by month</span>
        <span>Last 6 months · INR</span>
      </div>
    </div>
  );
}
