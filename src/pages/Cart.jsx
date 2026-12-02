import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import useCart from "../hooks/useCart";
import useAuth from "../hooks/useAuth";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import CheckoutModal from "../components/CheckoutModal";
import { formatPrice } from "../utils/formatPrice";

const FREE_DELIVERY_THRESHOLD = 10000;
const DELIVERY_FEE = 499;

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    updateItemQuantity,
    removeItem,
  } = useCart();

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [isCheckoutModalOpen, setIsCheckoutModalOpen] =
    useState(false);

  const visibleCartItems = isAuthenticated ? cartItems : [];
  const visibleCartCount = isAuthenticated ? cartCount : 0;
  const visibleCartTotal = isAuthenticated ? cartTotal : 0;

  const delivery =
    visibleCartTotal >= FREE_DELIVERY_THRESHOLD ||
    visibleCartTotal === 0
      ? 0
      : DELIVERY_FEE;

  const grandTotal = visibleCartTotal + delivery;

  const handleCheckout = () => {
    if (!isAuthenticated || visibleCartItems.length === 0) {
      return;
    }

    setIsCheckoutModalOpen(true);
  };

  const confirmCheckout = () => {
    setIsCheckoutModalOpen(false);
    navigate("/checkout");
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf9f6] px-5 py-10 text-[#292b25] sm:px-8 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-[#6a6d64] transition hover:text-[#292b25]"
          >
            <ArrowLeft size={16} />
            Continue shopping
          </Link>

          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.25em] text-[#77796f]">
                Your selection
              </p>

              <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">
                Shopping bag
              </h1>
            </div>

            <p className="text-sm text-[#77796f]">
              {visibleCartCount}{" "}
              {visibleCartCount === 1 ? "item" : "items"}
            </p>
          </div>

          {visibleCartItems.length === 0 ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center border border-[#e8e6df] bg-white px-6 py-16 text-center">
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#f3f2ed]">
                <ShoppingBag
                  size={28}
                  strokeWidth={1.3}
                  className="text-[#77796f]"
                />
              </div>

              <h2 className="mb-3 text-xl font-medium">
                Your bag is empty
              </h2>

              <p className="mb-7 max-w-sm text-sm leading-6 text-[#77796f]">
                Find the pieces that make your workspace more
                comfortable and productive.
              </p>

              <Link
                to="/"
                className="inline-flex items-center gap-3 bg-[#292b25] px-6 py-3 text-sm text-white transition hover:bg-[#44463e]"
              >
                Explore products
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_360px]">
              <section className="border border-[#e8e6df] bg-white">
                <div className="hidden grid-cols-[1fr_110px_100px] gap-4 border-b border-[#e8e6df] px-6 py-4 text-[10px] uppercase tracking-[0.16em] text-[#77796f] sm:grid">
                  <span>Product</span>
                  <span>Quantity</span>
                  <span className="text-right">Subtotal</span>
                </div>

                {visibleCartItems.map((product) => {
                  const stock = Number(product.stock);

                  const isAtStockLimit =
                    !Number.isInteger(stock) ||
                    stock <= 0 ||
                    product.quantity >= stock;

                  return (
                    <article
                      key={product.id}
                      className="grid grid-cols-1 gap-5 border-b border-[#e8e6df] p-5 last:border-b-0 sm:grid-cols-[1fr_110px_100px] sm:items-center sm:gap-4 sm:px-6 sm:py-6"
                    >
                      <div className="flex min-w-0 gap-4">
                        <Link
                          to={`/products/${product.id}`}
                          className="flex h-24 w-24 shrink-0 items-center justify-center bg-[#f5f4f0] sm:h-28 sm:w-28"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-full w-full object-contain mix-blend-multiply"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col items-start">
                          <Link
                            to={`/products/${product.id}`}
                            className="text-sm font-medium leading-5 transition hover:text-[#77796f]"
                          >
                            {product.name}
                          </Link>

                          {product.category && (
                            <p className="mt-2 text-xs text-[#77796f]">
                              {product.category}
                            </p>
                          )}

                          <p className="mt-2 text-sm text-[#292b25]">
                            {formatPrice(product.price)}
                          </p>

                          <p
                            className={`mt-2 text-[11px] ${
                              isAtStockLimit
                                ? "text-orange-600"
                                : "text-[#77796f]"
                            }`}
                          >
                            {isAtStockLimit
                              ? `Stock limit: ${product.stock} available`
                              : `${product.stock - product.quantity} remaining`}
                          </p>

                          <button
                            type="button"
                            onClick={() => removeItem(product.id)}
                            className="mt-auto flex items-center gap-1.5 pt-4 text-xs text-[#77796f] transition hover:text-red-600"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:block">
                        <span className="text-xs text-[#77796f] sm:hidden">
                          Quantity
                        </span>

                        <div
                          className="flex h-[30px] items-center gap-3 border border-[#e1dfd7] px-[7px]"
                          aria-label={`Quantity for ${product.name}`}
                        >
                          <button
                            type="button"
                            className="flex h-[26px] w-5 items-center justify-center border-0 bg-transparent text-[#6a6d64] transition hover:text-[#292b25]"
                            aria-label={`Decrease ${product.name} quantity`}
                            onClick={() =>
                              updateItemQuantity(
                                product.id,
                                product.quantity - 1
                              )
                            }
                          >
                            <Minus size={14} />
                          </button>

                          <span className="min-w-3 text-center text-[10px]">
                            {product.quantity}
                          </span>

                          <button
                            type="button"
                            disabled={isAtStockLimit}
                            className={`flex h-[26px] w-5 items-center justify-center border-0 bg-transparent transition ${
                              isAtStockLimit
                                ? "cursor-not-allowed text-gray-300"
                                : "cursor-pointer text-[#6a6d64] hover:text-[#292b25]"
                            }`}
                            aria-label={`Increase ${product.name} quantity`}
                            onClick={() => {
                              if (isAtStockLimit) return;

                              updateItemQuantity(
                                product.id,
                                product.quantity + 1
                              );
                            }}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end">
                        <span className="text-xs text-[#77796f] sm:hidden">
                          Subtotal
                        </span>

                        <p className="text-sm font-medium">
                          {formatPrice(
                            product.price * product.quantity
                          )}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </section>

              <aside className="border border-[#e8e6df] bg-white p-6 sm:p-7">
                <h2 className="mb-6 text-lg font-medium">
                  Order summary
                </h2>

                <div className="space-y-4 border-b border-[#e8e6df] pb-5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#77796f]">
                      Subtotal ({visibleCartCount}{" "}
                      {visibleCartCount === 1 ? "item" : "items"})
                    </span>

                    <span className="font-medium">
                      {formatPrice(visibleCartTotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[#77796f]">
                      Delivery
                    </span>

                    <span className="font-medium">
                      {delivery === 0
                        ? "Free"
                        : formatPrice(delivery)}
                    </span>
                  </div>

                  {visibleCartTotal > 0 &&
                    visibleCartTotal < FREE_DELIVERY_THRESHOLD && (
                      <p className="text-xs leading-5 text-[#77796f]">
                        Add{" "}
                        {formatPrice(
                          FREE_DELIVERY_THRESHOLD - visibleCartTotal
                        )}{" "}
                        more to get free delivery.
                      </p>
                    )}
                </div>

                <div className="flex items-center justify-between gap-4 py-5">
                  <span className="text-sm font-medium">
                    Total
                  </span>

                  <span className="text-lg font-semibold">
                    {formatPrice(grandTotal)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={
                    !isAuthenticated ||
                    visibleCartItems.length === 0
                  }
                  className="flex w-full items-center justify-center gap-3 bg-[#292b25] px-5 py-4 text-sm text-white transition hover:bg-[#44463e] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Proceed to checkout
                  <ArrowRight size={16} />
                </button>

                {!isAuthenticated && (
                  <p className="mt-3 text-center text-xs text-[#77796f]">
                    Please sign in to continue to checkout.
                  </p>
                )}

                <p className="mt-4 text-center text-[11px] leading-5 text-[#77796f]">
                  Secure checkout. Thoughtfully designed for your workspace.
                </p>

                <Link
                  to="/"
                  className="mt-6 flex items-center justify-center gap-2 text-xs text-[#77796f] transition hover:text-[#292b25]"
                >
                  <ArrowLeft size={14} />
                  Continue shopping
                </Link>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />

      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        onConfirm={confirmCheckout}
        itemCount={visibleCartCount}
        total={formatPrice(grandTotal)}
      />
    </>
  );
}

export default Cart;