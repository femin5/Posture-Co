import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  Package,
  Users,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

import RevenueHistogram from "../components/RevenueHistogram";
import OrderStatusPie from "../components/OrderStatusPie";
import useAdminDashboard from "../hooks/useAdminDashboard";
import {
  getDashboardStats,
  getStatus,
} from "../utils/adminDashboardUtils";

const CHART_COLORS = {
  blue: "#4E79A7",
  green: "#59A14F",
  teal: "#76B7B2",
  grey: "#BAB0AC",
};

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function StatusBadge({ status }) {
  const value = String(status || "Placed");
  const normalized = getStatus(status);

  const styles = {
    placed: "bg-[#EAF0F6] text-[#4E79A7]",
    pending: "bg-[#FCF0E2] text-[#B96B16]",
    confirmed: "bg-[#E8F4F3] text-[#438F89]",
    processing: "bg-[#FCF0E2] text-[#B96B16]",
    shipped: "bg-[#F4EAF2] text-[#96628A]",
    delivered: "bg-[#EAF3E8] text-[#477E3E]",
    cancelled: "bg-[#FBEAEA] text-[#C34345]",
    "return requested": "bg-[#FCF0E2] text-[#B96B16]",
    returned: "bg-[#F4EAF2] text-[#96628A]",
    refunded: "bg-[#EFEEED] text-[#79706E]",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {value}
    </span>
  );
}

export default function AdminDashboard() {
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useAdminDashboard();

  const products = data?.products ?? [];
  const users = data?.users ?? [];
  const orders = data?.orders ?? [];

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="text-sm text-[#6B7280]">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-6">
        <p className="text-sm font-semibold text-red-700">
          Could not load dashboard data.
        </p>

        <p className="mt-2 text-xs text-[#6B7280]">
          Check that JSON Server is running on port 3000.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-[#4E79A7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3F6388]"
        >
          Try again
        </button>
      </div>
    );
  }

  const {
    validOrders,
    cancelledOrders,
    revenueOrders,
    revenue,
    pending,
    lowStock,
    outOfStock,
    availableStock,
    blockedUsers,
    recent,
  } = getDashboardStats(products, users, orders);

  // Count all orders except cancelled ones.
  // Returned and refunded orders still count as sales.
  const totalSales = validOrders.filter(
    (order) => getStatus(order.status) !== "cancelled"
  ).length;

  const stats = [
    {
      label: "Total revenue",
      value: formatMoney(revenue),
      note: "Excludes cancelled, returned and refunded orders",
      icon: CircleDollarSign,
      tone: "bg-[#EAF0F6] text-[#4E79A7]",
    },
    {
      label: "Total sales",
      value: totalSales,
      note: "Orders excluding cancellations",
      icon: TrendingUp,
      tone: "bg-[#EAF3E8] text-[#59A14F]",
    },
    {
      label: "Total orders",
      value: validOrders.length,
      note: `${pending} pending orders`,
      icon: ClipboardList,
      tone: "bg-[#E8F4F3] text-[#438F89]",
    },
    {
      label: "Customers",
      value: users.length,
      note: `${blockedUsers} blocked accounts`,
      icon: Users,
      tone: "bg-[#FCF0E2] text-[#B96B16]",
    },
    {
      label: "Products",
      value: products.length,
      note: `${lowStock + outOfStock} low/out of stock`,
      icon: Package,
      tone: "bg-[#F4EAF2] text-[#96628A]",
    },
  ];

  return (
    <div className="mx-auto max-w-[1450px] text-[#222820]">
      {/* Page heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6B7280]">
            Overview
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-[#6B7280]">
            Here’s what’s happening with your store.
          </p>
        </div>

        <Link
          to="/admin/orders"
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-[#4E79A7] px-4 text-xs font-semibold text-white transition hover:bg-[#3F6388] sm:self-auto"
        >
          View orders <ArrowRight size={15} />
        </Link>
      </div>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, note, icon: Icon, tone }) => (
          <article
            key={label}
            className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6"
          >
            <div className="flex items-start justify-between">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}
              >
                <Icon size={20} />
              </span>

              <ArrowUpRight
                size={16}
                className="text-[#BAB0AC]"
              />
            </div>

            <p className="mt-5 text-xs text-[#6B7280]">
              {label}
            </p>

            <p className="mt-2 break-words text-2xl font-semibold tracking-[-0.04em]">
              {value}
            </p>

            <p className="mt-2 text-[10px] text-[#79706E]">
              {note}
            </p>
          </article>
        ))}
      </section>

      {/* Revenue chart and inventory */}
      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
        <article className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold">
                Sales & revenue
              </h2>

              <p className="mt-1 text-xs text-[#6B7280]">
                Monthly revenue over the last six months
              </p>
            </div>

            <span className="rounded-lg bg-[#EAF0F6] p-2 text-[#4E79A7]">
              <CircleDollarSign size={18} />
            </span>
          </div>

          <RevenueHistogram orders={validOrders} />
        </article>

        <article className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold">
                Inventory overview
              </h2>

              <p className="mt-1 text-xs text-[#6B7280]">
                Current product stock levels
              </p>
            </div>

            <Boxes size={19} className="text-[#4E79A7]" />
          </div>

          <div className="mt-6 divide-y divide-[#E5E7EB]">
            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-xs font-medium">Low stock</p>

                <p className="mt-1 text-[10px] text-[#6B7280]">
                  Between 1 and 5 units remaining
                </p>
              </div>

              <span className="text-2xl font-semibold">
                {lowStock}
              </span>
            </div>

            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-xs font-medium">Out of stock</p>

                <p className="mt-1 text-[10px] text-[#6B7280]">
                  Products requiring restocking
                </p>
              </div>

              <span className="text-2xl font-semibold">
                {outOfStock}
              </span>
            </div>

            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-xs font-medium">Pending orders</p>

                <p className="mt-1 text-[10px] text-[#6B7280]">
                  Waiting for confirmation
                </p>
              </div>

              <span className="text-2xl font-semibold">
                {pending}
              </span>
            </div>
          </div>

          <Link
            to="/admin/inventory"
            className="mt-3 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs font-semibold text-[#4E79A7] hover:text-[#3F6388]"
          >
            Manage inventory <ArrowRight size={15} />
          </Link>
        </article>
      </section>

      {/* Order status and store overview */}
      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <article className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold">
                Order status distribution
              </h2>

              <p className="mt-1 text-xs text-[#6B7280]">
                Breakdown of orders by their current status
              </p>
            </div>

            <ClipboardList
              size={19}
              className="text-[#4E79A7]"
            />
          </div>

          <OrderStatusPie orders={validOrders} />
        </article>

        <article className="rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold">
                Store at a glance
              </h2>

              <p className="mt-1 text-xs text-[#6B7280]">
                A quick look at your store operations
              </p>
            </div>

            <Boxes size={19} className="text-[#4E79A7]" />
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-[#6B7280]">
                  Available stock
                </span>

                <span className="font-semibold">
                  {availableStock} products
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${
                      products.length > 0
                        ? (availableStock / products.length) * 100
                        : 0
                    }%`,
                    backgroundColor: CHART_COLORS.green,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-[#6B7280]">
                  Customer accounts
                </span>

                <span className="font-semibold">
                  {users.length}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(users.length * 10, 100)}%`,
                    backgroundColor: CHART_COLORS.teal,
                  }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#FBEAEA] p-4">
              <p className="text-xs text-[#C34345]">
                Cancelled orders
              </p>

              <p className="mt-1 text-2xl font-semibold text-[#C34345]">
                {cancelledOrders.length}
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* Recent orders */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#E5E7EB] px-5 py-5 sm:px-7">
          <div>
            <h2 className="text-base font-semibold">
              Recent orders
            </h2>

            <p className="mt-1 text-xs text-[#6B7280]">
              Latest customer purchases
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="text-xs font-semibold text-[#4E79A7] hover:text-[#3F6388]"
          >
            View all
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead className="bg-[#F9FAFB] text-[10px] uppercase tracking-wider text-[#6B7280]">
              <tr>
                <th className="px-6 py-3 font-medium">Order</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">
                  Total
                </th>
              </tr>
            </thead>

            <tbody>
              {recent.map((order, index) => (
                <tr
                  key={order.id ?? index}
                  className="border-t border-[#E5E7EB] text-xs"
                >
                  <td className="px-6 py-4 font-semibold">
                    #{order.id ?? "—"}
                  </td>

                  <td className="px-6 py-4">
                    {order.customer?.fullName ||
                      order.customer?.email ||
                      order.fullName ||
                      order.email ||
                      "Guest"}
                  </td>

                  <td className="px-6 py-4 text-[#6B7280]">
                    {formatDate(order.createdAt)}
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={order.status} />
                  </td>

                  <td className="px-6 py-4 text-right font-semibold">
                    {formatMoney(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {recent.length === 0 && (
            <p className="p-8 text-center text-sm text-[#6B7280]">
              No orders yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}