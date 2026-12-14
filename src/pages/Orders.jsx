
import { useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  ArrowLeft,
  Package,
  ShoppingBag,
  X,
  XCircle,
  LoaderCircle,
} from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import apiClient from "../services/apiClient";
import OrderTracking from "../components/OrderTrackingModal";

function Orders() {
  const user = useSelector((state) => state.auth.user);
  const queryClient = useQueryClient();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [trackingOrderId, setTrackingOrderId] = useState(null);


  const {
    data: orders = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["orders", user?.id, user?.email],

    queryFn: async () => {
      if (!user) return [];

      const response = await apiClient.get("/orders", {
        params: { userId: user.id },
      });

      return response.data
        .filter(
          (order) =>
            String(order.userId) === String(user.id)
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt) -
            new Date(a.createdAt)
        );
    },

    enabled: Boolean(user?.id),
  });


  function canCancelOrder(status) {
    const currentStatus = String(status || "PLACED")
      .trim()
      .toUpperCase();

    return ["PLACED", "PROCESSING"].includes(
      currentStatus
    );
  }

  const cancelOrderMutation = useMutation({
    mutationFn: async (order) => {
      const updatedProducts = [];

      try {
        const orderResponse = await apiClient.get(
          `/orders/${order.id}`
        );

        const latestOrder = orderResponse.data;

        if (
          String(latestOrder.userId) !==
          String(user.id)
        ) {
          throw new Error(
            "You are not authorized to cancel this order."
          );
        }

        if (!canCancelOrder(latestOrder.status)) {
          throw new Error(
            "This order cannot be cancelled because it has already been shipped, delivered, or is no longer eligible for cancellation."
          );
        }

        const items = latestOrder.items || [];

        if (items.length === 0) {
          throw new Error(
            "No products were found in this order."
          );
        }

        const quantitiesByProductId = new Map();

        for (const item of items) {
          const productId = item.productId;
          const quantity = Number(item.quantity);

          if (
            productId === undefined ||
            productId === null ||
            !Number.isInteger(quantity) ||
            quantity <= 0
          ) {
            throw new Error(
              "The order contains invalid product information."
            );
          }

          const key = String(productId);

          quantitiesByProductId.set(
            key,
            (quantitiesByProductId.get(key) || 0) +
              quantity
          );
        }

      
        const productsToRestore = await Promise.all(
          Array.from(
            quantitiesByProductId.entries()
          ).map(async ([productId, quantity]) => {
            const response = await apiClient.get(
              `/products/${productId}`
            );

            const product = response.data;

            if (
              !Number.isInteger(product.stock) ||
              product.stock < 0
            ) {
              throw new Error(
                `Stock information for ${product.name} is invalid.`
              );
            }

            return {
              id: product.id,
              name: product.name,
              quantity,
              previousStock: product.stock,
            };
          })
        );

   
        for (const product of productsToRestore) {
          const newStock =
            product.previousStock + product.quantity;

          await apiClient.patch(
            `/products/${product.id}`,
            {
              stock: newStock,
            }
          );

          updatedProducts.push({
            id: product.id,
            previousStock: product.previousStock,
          });
        }


        const cancellationResponse =
          await apiClient.patch(
            `/orders/${latestOrder.id}`,
            {
              status: "CANCELLED",
            }
          );

        return cancellationResponse.data;
      } catch (error) {
    
        for (
          const product of [...updatedProducts].reverse()
        ) {
          try {
            await apiClient.patch(
              `/products/${product.id}`,
              {
                stock: product.previousStock,
              }
            );
          } catch (rollbackError) {
            console.error(
              `Failed to roll back stock for product ${product.id}:`,
              rollbackError
            );
          }
        }

        throw error;
      }
    },

    onSuccess: async () => {
      setSelectedOrder(null);
      setCancelError("");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [
            "orders",
            user?.id,
            user?.email,
          ],
        }),
        queryClient.invalidateQueries({
          queryKey: ["products"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["product"],
        }),
      ]);
    },

    onError: (error) => {
      setCancelError(
        error.message ||
          "Unable to cancel this order. Please try again."
      );
    },
  });

  function openCancelModal(order) {
    setCancelError("");
    setSelectedOrder(order);
  }

  function closeCancelModal() {
    if (cancelOrderMutation.isPending) return;

    setSelectedOrder(null);
    setCancelError("");
  }

  function confirmCancellation() {
    if (
      !selectedOrder ||
      cancelOrderMutation.isPending
    ) {
      return;
    }

    if (!canCancelOrder(selectedOrder.status)) {
      setCancelError(
        "This order is no longer eligible for cancellation."
      );

      return;
    }

    cancelOrderMutation.mutate(selectedOrder);
  }

  return (
    <div>
      <Navbar />

      <main className="min-h-[65vh] bg-white px-4 pb-8 pt-[123px] sm:px-5 sm:pb-10 sm:pt-[158px]">
        <section className="mx-auto max-w-5xl">
          <Link
            to="/account"
            className="inline-flex items-center gap-2 text-xs text-[#74776c] transition-colors hover:text-black"
          >
            <ArrowLeft size={15} />
            Back to account
          </Link>

          <div className="mt-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
              Your purchases
            </p>

            <h1 className="mt-2 text-2xl font-medium tracking-tight text-ink sm:text-3xl">
              Order History
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted">
              Keep track of your purchases and order details.
            </p>
          </div>

          {isLoading && (
            <p className="py-12 text-center text-sm text-[#74776c]">
              Loading your orders...
            </p>
          )}

          {isError && (
            <div className="mt-6 border border-[#e4e2db] p-6 text-center">
              <p className="text-sm text-red-700">
                Unable to load your orders. Please try again.
              </p>
            </div>
          )}

          {!isLoading &&
            !isError &&
            orders.length === 0 && (
              <div className="mt-6 border border-[#e4e2db] px-6 py-12 text-center">
                <ShoppingBag
                  size={30}
                  strokeWidth={1.3}
                  className="mx-auto text-[#85877f]"
                />

                <h2 className="mt-4 text-lg font-medium text-ink">
                  No orders yet
                </h2>

                <p className="mt-2 text-sm text-[#74776c]">
                  Your purchases will appear here once you
                  place an order.
                </p>

                <Link
                  to="/products"
                  className="mt-5 inline-flex h-11 items-center justify-center bg-[#292c25] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#44483e]"
                >
                  Explore products
                </Link>
              </div>
            )}

          {!isLoading &&
            !isError &&
            orders.length > 0 && (
              <div className="mt-6 space-y-3">
                <p className="text-xs text-[#74776c]">
                  {orders.length}{" "}
                  {orders.length === 1 ? "order" : "orders"}
                </p>

                {orders.map((order) => {
                  const orderCanBeCancelled =
                    canCancelOrder(order.status);

                  const normalizedStatus = String(
                    order.status || "PLACED"
                  )
                    .trim()
                    .toUpperCase();

                  const isCancelled =
                    normalizedStatus === "CANCELLED";

                  return (
                    <article
                      key={order.id}
                      className="border border-[#e4e2db] p-3 sm:p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eeeeec] pb-3">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.15em] text-[#85877f]">
                            Order ID
                          </p>

                          <p className="mt-1 text-sm font-medium text-ink">
                            #{order.id}
                          </p>

                          <p className="mt-1 text-xs text-[#74776c]">
                            {order.createdAt
                              ? new Date(
                                  order.createdAt
                                ).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )
                              : "Date unavailable"}
                          </p>
                        </div>

                        <span
                          className={`border px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider ${
                            isCancelled
                              ? "border-red-200 bg-red-50 text-red-700"
                              : "border-[#e4e2db] text-[#55594f]"
                          }`}
                        >
                          {order.status || "PLACED"}
                        </span>
                      </div>

                      <div className="space-y-2 py-3">
                        {(order.items || []).map(
                          (item, index) => (
                            <div
                              key={`${order.id}-${item.productId}-${index}`}
                              className="flex items-center gap-3"
                            >
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-14 w-14 shrink-0 border border-[#eeeeec] bg-[#f8f8f6] object-contain p-1.5"
                                />
                              ) : (
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-[#eeeeec] bg-[#f8f8f6]">
                                  <Package
                                    size={20}
                                    className="text-[#85877f]"
                                  />
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <h3 className="text-sm font-medium text-ink">
                                  {item.name}
                                </h3>

                                <p className="mt-1 text-xs text-[#74776c]">
                                  Quantity: {item.quantity}
                                </p>
                              </div>

                              <p className="shrink-0 text-sm font-medium text-ink">
                                ₹
                                {(
                                  Number(item.price) *
                                  Number(item.quantity)
                                ).toLocaleString("en-IN")}
                              </p>
                            </div>
                          )
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eeeeec] pt-3">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.15em] text-[#85877f]">
                            Total amount
                          </p>

                          <p className="mt-1 text-xs text-[#74776c]">
                            Including delivery
                          </p>
                        </div>

                        <p className="text-lg font-medium tracking-tight text-ink">
                          ₹
                          {Number(
                            order.total || 0
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-[#eeeeec] pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            setTrackingOrderId(order.id)
                          }
                          className="inline-flex h-9 items-center justify-center gap-2 border border-[#292c25] px-3 text-xs font-semibold text-[#292c25] transition-colors hover:bg-[#292c25] hover:text-white"
                        >
                          <Package size={15} />
                          Track Order
                        </button>

                        {orderCanBeCancelled && (
                          <button
                            type="button"
                            onClick={() =>
                              openCancelModal(order)
                            }
                            className="inline-flex h-9 items-center justify-center gap-2 border border-red-200 px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                          >
                            <XCircle size={15} />
                            Cancel order
                          </button>
                        )}
                      </div>

                      {isCancelled && (
                        <p className="mt-3 border-t border-[#eeeeec] pt-3 text-xs text-red-700">
                          This order has been cancelled.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
        </section>
      </main>

      <Footer />

   
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-5 py-6"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !cancelOrderMutation.isPending
            ) {
              closeCancelModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-order-title"
            className="relative w-full max-w-md border border-[#e4e2db] bg-white p-6 shadow-xl sm:p-8"
          >
            <button
              type="button"
              onClick={closeCancelModal}
              disabled={cancelOrderMutation.isPending}
              aria-label="Close dialog"
              className="absolute right-4 top-4 rounded-full p-2 text-[#74776c] transition-colors hover:bg-[#f5f4ef] disabled:opacity-40"
            >
              <X size={18} />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <XCircle size={23} strokeWidth={1.5} />
            </div>

            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
              Order cancellation
            </p>

            <h2
              id="cancel-order-title"
              className="mt-2 text-xl font-medium tracking-tight text-ink"
            >
              Cancel this order?
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#74776c]">
              Are you sure you want to cancel order{" "}
              <span className="font-semibold text-ink">
                #{selectedOrder.id}
              </span>
              ?
            </p>

            {cancelError && (
              <p
                role="alert"
                className="mt-4 border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
              >
                {cancelError}
              </p>
            )}

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={cancelOrderMutation.isPending}
                className="h-11 border border-[#e4e2db] px-3 text-xs font-semibold text-[#55594f] transition-colors hover:bg-[#f8f7f3] disabled:opacity-50"
              >
                Keep order
              </button>

              <button
                type="button"
                onClick={confirmCancellation}
                disabled={cancelOrderMutation.isPending}
                className="inline-flex h-11 items-center justify-center gap-2 bg-red-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelOrderMutation.isPending ? (
                  <>
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                    Cancelling...
                  </>
                ) : (
                  "Yes, cancel"
                )}
              </button>
            </div>
          </div>
        </div>
      )}


      {trackingOrderId !== null && (
        <OrderTracking
          order={orders.find(
            (item) =>
              String(item.id) === String(trackingOrderId)
          )}
          onClose={() => setTrackingOrderId(null)}
        />
      )}
    </div>
  );
}

export default Orders;
