import { useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Eye, Search, X } from "lucide-react";

import apiClient from "../../services/apiClient";
import { dateLabel, money, StatusBadge } from "../utils/adminUtils";
import { useAdminConfirm } from "../hooks/useAdminConfirm";
import Pagination from "../components/Pagination";
import { usePagination } from "../hooks/usePagination";

const statuses = [
  "Placed",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Return Requested",
  "Returned",
  "Refunded",
];

function normalizeOrderStatus(status) {
  return String(status || "Placed")
    .trim()
    .toLowerCase()
    .replaceAll("_", " ")
    .replaceAll("-", " ");
}

function hasOrderShipped(order) {
  const status = normalizeOrderStatus(order.status);

  return (
    Boolean(order.shippedAt) ||
    [
      "shipped",
      "delivered",
      "return requested",
      "returned",
      "refunded",
    ].includes(status)
  );
}

function canTransitionOrderStatus(order, nextStatus) {
  const currentStatus = normalizeOrderStatus(order.status);
  const next = normalizeOrderStatus(nextStatus);

  if (currentStatus === next) return true;

  if (hasOrderShipped(order)) {
    const allowedAfterShipping = {
      shipped: ["delivered"],
      delivered: ["return requested"],
      "return requested": ["returned"],
      returned: ["refunded"],
      refunded: [],
    };

    return (
      allowedAfterShipping[currentStatus] || []
    ).includes(next);
  }

  const allowedTransitions = {
    placed: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
  };

  return (
    allowedTransitions[currentStatus] || []
  ).includes(next);
}

export default function AdminOrders() {
  const queryClient = useQueryClient();

  const {
    confirm,
    dialog: confirmDialog,
  } = useAdminConfirm();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionError, setActionError] = useState("");

  const {
    data: orders = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () =>
      (await apiClient.get("/orders")).data,
  });

  // Update order status and restore inventory when cancelled.
  const updateMutation = useMutation({
    mutationFn: async ({ order, status }) => {
      // Fetch the latest order before updating.
      const orderResponse = await apiClient.get(
        `/orders/${order.id}`
      );

      const latestOrder = orderResponse.data;

      // Validate the requested status transition.
      if (!canTransitionOrderStatus(latestOrder, status)) {
        throw new Error(
          "This status change is not allowed. Please follow the order status workflow."
        );
      }

      const previousStatus = normalizeOrderStatus(
        latestOrder.status
      );

      const nextStatus = normalizeOrderStatus(status);

      const shouldRestoreStock =
        nextStatus === "cancelled" &&
        previousStatus !== "cancelled";

      const restored = [];

      try {
        // Restore product quantities if the order is cancelled.
        if (shouldRestoreStock) {
          const totals = new Map();

          for (const item of latestOrder.items || []) {
            const productId = String(item.productId);
            const quantity = Number(item.quantity || 0);

            totals.set(
              productId,
              (totals.get(productId) || 0) + quantity
            );
          }

          for (const [productId, quantity] of totals.entries()) {
            const response = await apiClient.get(
              `/products/${productId}`
            );

            const product = response.data;
            const oldStock = Number(product.stock) || 0;

            await apiClient.patch(
              `/products/${productId}`,
              {
                stock: oldStock + quantity,
              }
            );

            restored.push({
              id: productId,
              oldStock,
            });
          }
        }

        // Save the selected status to db.json.
        const updateData = {
          status,
          updatedAt: new Date().toISOString(),
        };

        // Preserve the shipping timestamp.
        if (latestOrder.shippedAt) {
          updateData.shippedAt = latestOrder.shippedAt;
        } else if (nextStatus === "shipped") {
          updateData.shippedAt = new Date().toISOString();
        }

        const response = await apiClient.patch(
          `/orders/${latestOrder.id}`,
          updateData
        );

        return response.data;
      } catch (error) {
        // Roll back stock changes if the update fails.
        for (const product of restored.reverse()) {
          try {
            await apiClient.patch(
              `/products/${product.id}`,
              {
                stock: product.oldStock,
              }
            );
          } catch (rollbackError) {
            console.error(
              "Could not roll back inventory",
              rollbackError
            );
          }
        }

        throw error;
      }
    },

    onSuccess: async (updated) => {
      setActionError("");
      setSelectedOrder(updated);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-orders"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-dashboard"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["admin-products"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["products"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["orders"],
        }),
      ]);
    },

    onError: (error) => {
      setActionError(
        error.message || "Unable to update order status."
      );
    },
  });

  // Search and filter orders.
  const filtered = useMemo(
    () =>
      [...orders]
        .filter((order) => {
          const query = search.trim().toLowerCase();

          const matchesSearch =
            !query ||
            `${order.id} ${
              order.customer?.fullName || ""
            } ${order.customer?.email || ""}`
              .toLowerCase()
              .includes(query);

          const matchesStatus =
            statusFilter === "all" ||
            normalizeOrderStatus(order.status) ===
              normalizeOrderStatus(statusFilter);

          return matchesSearch && matchesStatus;
        })
        .sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        ),
    [orders, search, statusFilter]
  );

  const pagination = usePagination(filtered, 10);

  // Confirm sensitive status changes before updating.
  async function requestStatusChange(order, status) {
    setActionError("");

    if (!canTransitionOrderStatus(order, status)) {
      setActionError(
        "Invalid status change. Please follow the order status workflow."
      );
      return;
    }

    if (
      normalizeOrderStatus(order.status) ===
      normalizeOrderStatus(status)
    ) {
      return;
    }

    // Confirm cancellation before restoring stock.
    if (
      normalizeOrderStatus(status) === "cancelled" &&
      normalizeOrderStatus(order.status) !== "cancelled"
    ) {
      const accepted = await confirm(
        `Cancel order #${order.id}? Its quantities will be returned to inventory.`,
        "Cancel this order?"
      );

      if (!accepted) return;
    }

    // Confirm return and refund status changes.
    if (
      ["returned", "refunded"].includes(
        normalizeOrderStatus(status)
      )
    ) {
      const accepted = await confirm(
        `Set order #${order.id} to ${status}? This updates the order record only; no payment provider is connected.`,
        `${status} order?`
      );

      if (!accepted) return;
    }

    updateMutation.mutate({ order, status });
  }

  return (
    <div className="mx-auto max-w-[1450px]">
      {/* Page heading */}
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#778271]">
          Fulfilment
        </p>

        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          Orders
        </h1>

        <p className="mt-2 text-sm text-[#7a8176]">
          Review purchases, inspect ordered products and update fulfilment status.
        </p>
      </div>

      {/* Search and status filter */}
      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_210px]">
        <label className="flex h-11 items-center gap-2 rounded-xl border border-[#e2e6de] bg-white px-3 text-[#81887c]">
          <Search size={17} />

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              pagination.setPage(1);
            }}
            placeholder="Search order ID, customer or email"
            className="w-full bg-transparent text-xs outline-none placeholder:text-[#a2a89e]"
          />
        </label>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            pagination.setPage(1);
          }}
          className="h-11 rounded-xl border border-[#e2e6de] bg-white px-3 text-xs outline-none"
        >
          <option value="all">All order statuses</option>

          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Action error */}
      {actionError && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          {actionError}
        </p>
      )}

      {/* Orders table */}
      <div className="overflow-hidden rounded-2xl border border-[#e7eae4] bg-white">
        {isLoading ? (
          <p className="p-10 text-center text-sm text-[#858c80]">
            Loading orders...
          </p>
        ) : isError ? (
          <p className="p-10 text-center text-sm text-red-600">
            Unable to load orders. Check JSON Server.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-[#fafbf9] text-[10px] uppercase tracking-wider text-[#81887c]">
                <tr>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Items</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">
                    Details
                  </th>
                </tr>
              </thead>

              <tbody>
                {pagination.pageItems.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t border-[#f0f1ed] text-xs"
                  >
                    <td className="px-5 py-4 font-semibold">
                      #{order.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {order.customer?.fullName || "Guest"}
                      </p>

                      <p className="mt-1 text-[10px] text-[#858c80]">
                        {order.customer?.email || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-[#81887c]">
                      {dateLabel(order.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      {(order.items || []).reduce(
                        (sum, item) =>
                          sum + (Number(item.quantity) || 0),
                        0
                      )}{" "}
                      items
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {money(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(order);
                          setActionError("");
                        }}
                        className="inline-flex h-8 items-center gap-2 rounded-lg border border-[#e2e6de] px-3 text-[10px] font-semibold hover:bg-[#f7f8f5]"
                      >
                        <Eye size={14} />
                        View order
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <p className="p-10 text-center text-sm text-[#858c80]">
                No orders match your filters.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setPage}
      />

      {/* Order details modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#182019]/50 p-4"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !updateMutation.isPending
            ) {
              setSelectedOrder(null);
            }
          }}
        >
          <section className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* Modal heading */}
            <div className="flex items-start justify-between border-b border-[#edf0e9] p-5 sm:p-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7a8176]">
                  Order details
                </p>

                <h2 className="mt-2 text-xl font-semibold">
                  Order #{selectedOrder.id}
                </h2>

                <p className="mt-1 text-xs text-[#858c80]">
                  Placed on {dateLabel(selectedOrder.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                disabled={updateMutation.isPending}
                aria-label="Close order details"
                className="rounded-lg p-2 hover:bg-[#f4f5f1] disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Customer and shipping information */}
            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
              <div className="rounded-xl bg-[#f7f8f5] p-4">
                <p className="text-[10px] text-[#858c80]">
                  Customer
                </p>

                <p className="mt-2 text-sm font-semibold">
                  {selectedOrder.customer?.fullName || "Guest"}
                </p>

                <p className="mt-1 break-all text-xs text-[#697365]">
                  {selectedOrder.customer?.email}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7f8f5] p-4">
                <p className="text-[10px] text-[#858c80]">
                  Shipping address
                </p>

                <p className="mt-2 text-xs leading-5">
                  {[
                    selectedOrder.customer?.address,
                    selectedOrder.customer?.city,
                    selectedOrder.customer?.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ") || "No address saved"}
                </p>
              </div>
            </div>

            {/* Ordered products */}
            <div className="px-5 sm:px-7">
              <h3 className="text-sm font-semibold">
                Ordered products
              </h3>

              <div className="mt-3 divide-y divide-[#edf0e9] rounded-xl border border-[#edf0e9]">
                {(selectedOrder.items || []).map((item, index) => (
                  <div
                    key={`${item.productId}-${index}`}
                    className="flex items-center gap-3 p-3"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name || "Product"}
                        className="h-14 w-14 rounded-lg bg-[#f4f5f1] object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#f4f5f1]">
                        <Package size={20} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold">
                        {item.name}
                      </p>

                      <p className="mt-1 text-[10px] text-[#858c80]">
                        Qty {item.quantity} × {money(item.price)}
                      </p>
                    </div>

                    <p className="text-xs font-semibold">
                      {money(
                        Number(item.price) *
                          Number(item.quantity)
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            
            <div className="grid gap-4 p-5 sm:grid-cols-[1fr_220px] sm:p-7">
              <div className="rounded-xl border border-[#e7eae4] p-4">
                <p className="text-[10px] text-[#858c80]">
                  Shipping / fulfilment status
                </p>

                <div className="mt-2">
                  <StatusBadge status={selectedOrder.status} />
                </div>

                <label className="mt-4 grid gap-2 text-xs font-medium">
                  Update status

                  <select
                    value={selectedOrder.status || "Placed"}
                    disabled={updateMutation.isPending}
                    onChange={(event) =>
                      requestStatusChange(
                        selectedOrder,
                        event.target.value
                      )
                    }
                    className="h-11 rounded-lg border border-[#dfe3da] bg-white px-3 text-xs outline-none focus:border-[#788b6d] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {statuses.map((status) => (
                      <option
                        key={status}
                        value={status}
                        disabled={
                          normalizeOrderStatus(status) !==
                            normalizeOrderStatus(
                              selectedOrder.status
                            ) &&
                          !canTransitionOrderStatus(
                            selectedOrder,
                            status
                          )
                        }
                      >
                        {status}
                      </option>
                    ))}
                  </select>
                </label>

                {updateMutation.isPending && (
                  <p className="mt-2 text-[10px] text-[#858c80]">
                    Updating order...
                  </p>
                )}

                {actionError && (
                  <p
                    role="alert"
                    className="mt-3 text-xs text-red-600"
                  >
                    {actionError}
                  </p>
                )}

                <p className="mt-3 text-[10px] leading-4 text-[#8a9085]">
                  Cancelling an order restores its item quantities to
                  inventory. Return/refund statuses update the order
                  record only; no payment gateway is connected.
                </p>
              </div>

              <div className="h-fit rounded-xl bg-[#f7f8f5] p-4">
                <div className="flex justify-between text-xs text-[#697365]">
                  <span>Subtotal</span>
                  <span>{money(selectedOrder.subtotal)}</span>
                </div>

                <div className="mt-3 flex justify-between text-xs text-[#697365]">
                  <span>Delivery</span>
                  <span>{money(selectedOrder.delivery)}</span>
                </div>

                <div className="mt-4 flex justify-between border-t border-[#e3e8df] pt-4 text-sm font-semibold">
                  <span>Total</span>
                  <span>{money(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {confirmDialog}
    </div>
  );
}