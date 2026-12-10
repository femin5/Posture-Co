
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useLocation } from "react-router-dom";
import { clearCart } from "../app/features/cartSlice";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { checkoutSchema } from "../schemas/checkoutSchema";
import apiClient from "../services/apiClient";
import useForm from "../hooks/useForm";
import { formatPrice } from "../utils/formatPrice";

function Checkout() {
  const cart = useSelector((state) => state.cart);
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const location = useLocation();

  const buyNowProduct = location.state?.buyNowProduct;
  const isBuyNow = Boolean(buyNowProduct);

  const checkoutItems = isBuyNow ? [buyNowProduct] : cart;

  const [orderPlaced, setOrderPlaced] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [addressMessage, setAddressMessage] = useState("");

  const subtotal = checkoutItems.reduce(
    (total, product) =>
      total + Number(product.price) * Number(product.quantity),
    0
  );

  const delivery = subtotal >= 10000 ? 0 : 499;
  const total = subtotal + delivery;

  const nameParts = (user?.fullName || "").trim().split(/\s+/);
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ");

  async function submitOrder(formData) {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError("");
    setAddressMessage("");

    let createdOrder = null;
    const updatedProducts = [];

    try {
    
      const quantitiesByProduct = new Map();

      for (const item of checkoutItems) {
        const id = String(item.id);
        const quantity = Number(item.quantity);

        if (!Number.isInteger(quantity) || quantity < 1) {
          throw new Error(`Invalid quantity for ${item.name}.`);
        }

        quantitiesByProduct.set(
          id,
          (quantitiesByProduct.get(id) || 0) + quantity
        );
      }

      const stockChecks = [];

      for (const [id, quantity] of quantitiesByProduct) {
        const response = await apiClient.get(`/products/${id}`);
        const product = response.data;
        const stock = Number(product.stock);

        if (!Number.isFinite(stock) || stock < 0) {
          throw new Error(
            `Stock information is invalid for ${product.name}.`
          );
        }

        if (stock < quantity) {
          throw new Error(
            `Only ${stock} unit(s) of ${product.name} are available.`
          );
        }

        stockChecks.push({
          id,
          name: product.name,
          stock,
          quantity,
        });
      }

      const orderData = {
        userId: user?.id ?? null,

        customer: {
          email: formData.email.trim(),
          fullName:
            `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim(),
          address: formData.address.trim(),
          city: formData.city.trim(),
          postalCode: formData.postalCode.trim(),
        },

        items: checkoutItems.map((product) => ({
          productId: product.id,
          name: product.name,
          image: product.image,
          price: Number(product.price),
          quantity: Number(product.quantity),
        })),

        subtotal,
        delivery,
        total,
        status: "Placed",
        createdAt: new Date().toISOString(),
      };

      const orderResponse = await apiClient.post("/orders", orderData);
      createdOrder = orderResponse.data;

      for (const product of stockChecks) {
        await apiClient.patch(`/products/${product.id}`, {
          stock: product.stock - product.quantity,
        });

        updatedProducts.push(product);
      }

      setOrderPlaced(createdOrder);

      if (!isBuyNow) {
        dispatch(clearCart());
      }
    } catch (err) {
      console.error("Checkout failed:", err);

   
      if (updatedProducts.length > 0) {
        for (const product of [...updatedProducts].reverse()) {
          try {
            await apiClient.patch(`/products/${product.id}`, {
              stock: product.stock,
            });
          } catch (rollbackError) {
            console.error(
              `Could not restore stock for ${product.name}:`,
              rollbackError
            );
          }
        }
      }

      if (createdOrder?.id) {
        try {
          await apiClient.delete(`/orders/${createdOrder.id}`);
        } catch (rollbackError) {
          console.error("Could not remove incomplete order:", rollbackError);
        }
      }

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to complete checkout. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  
  const { form, errors, handleChange, handleSubmit } = useForm(
  {
    email: user?.email || "",
    firstName,
    lastName,
    address: "",
    city: "",
    postalCode: "",
  },
  submitOrder,
  checkoutSchema
);

  function useSavedAddress() {
  if (!user?.address) {
    setAddressMessage("No saved delivery address was found.");
    return;
  }


  handleChange({
    target: {
      name: "address",
      value: user.address,
    },
  });

  handleChange({
    target: {
      name: "city",
      value: user.city || "",
    },
  });

  handleChange({
    target: {
      name: "postalCode",
      value: String(user.postalCode || ""),
    },
  });

  setAddressMessage("Your saved delivery address has been filled in.");
  setError("");
}

  if (checkoutItems.length === 0 && !orderPlaced) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div>
      <Navbar />

      <main className="min-h-[58vh] px-[5%] pb-[65px] pt-[92px] min-[651px]:pt-[113px] sm:px-[6%] sm:pb-24 sm:pt-[113px] lg:px-[9%]">
        {orderPlaced ? (
          <section className="flex min-h-[60vh] flex-col items-center justify-center text-center">
            <CheckCircle2
              size={48}
              strokeWidth={1.3}
              className="mb-[23px] text-[#65705b]"
            />

            <p className="m-0 text-[10px] font-semibold uppercase leading-[1.6] tracking-[0.18em] text-[#74776c]">
              Thank you
            </p>

            <h1 className="mt-[10px] font-display text-[clamp(42px,5vw,60px)] font-medium leading-[1.08] tracking-[-0.045em]">
              Your order is all set.
            </h1>

            <p className="mb-2 mt-[15px] max-w-[420px] text-xs leading-[1.8] text-[#777a71]">
              Your order has been saved successfully.
            </p>

            <p className="text-xs text-[#777a71]">
              Order ID: #{orderPlaced.id}
            </p>

            <p className="mb-[25px] mt-2 text-sm font-medium text-ink">
              Total: {formatPrice(orderPlaced.total)}
            </p>

            <Link
              to="/orders"
              className="mx-auto inline-flex min-h-12 items-center justify-center border border-[#deddd5] px-5 text-[11px] font-semibold text-[#55594f] transition-colors hover:bg-[#f5f4ef]"
            >
              View Order History
            </Link>

            <Link
              to="/products"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-[25px] rounded-sm bg-black px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b]"
            >
              Back to shopping <ArrowRight size={17} />
            </Link>
          </section>
        ) : (
          <>
            <Link
              to={isBuyNow ? `/products/${buyNowProduct.id}` : "/cart"}
              className="inline-flex items-center gap-[9px] text-[10px] text-[#73766d] transition-colors hover:text-ink"
            >
              <ArrowLeft size={16} />
              {isBuyNow ? "Back to the product" : "Back to your bag"}
            </Link>

            <div className="mb-6 mt-[25px] sm:mb-[34px] sm:mt-[29px]">
              <p className="m-0 text-[10px] font-semibold uppercase leading-[1.6] tracking-[0.18em] text-[#74776c]">
                Almost there
              </p>

              <h1 className="mt-[7px] font-display text-[46px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[clamp(42px,5vw,59px)]">
                Delivery details
              </h1>
            </div>

            <div className="grid grid-cols-1 items-start gap-[25px] md:grid-cols-[minmax(0,1fr)_340px] md:gap-[9%]">
              <form
                  className="grid gap-4"
                  onSubmit={handleSubmit}
                  noValidate
              >
                <h2 className="mb-0 mt-[7px] font-display text-[23px] font-medium tracking-[-0.035em]">
                  Contact information
                </h2>

                <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                  Email address
                  <input
                    className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
        
                  />
                  {errors.email && (
                    <span className="text-xs text-red-600" role="alert">
                      {errors.email}
                    </span>
                  )}
                </label>

                <h2 className="mb-0 mt-[7px] font-display text-[23px] font-medium tracking-[-0.035em]">
                  Shipping address
                </h2>

                {user?.address ? (
                  <div className="border border-[#deddd5] bg-[#f8f7f3] p-4">
                    <div className="flex items-start gap-3">
                      <MapPin
                        size={19}
                        className="mt-0.5 shrink-0 text-[#65705b]"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#3e423a]">
                          Your saved delivery address
                        </p>

                        <p className="mt-2 text-xs leading-5 text-[#666a60]">
                          {user.address}
                        </p>

                        <p className="text-xs leading-5 text-[#666a60]">
                          {[user.city, user.postalCode]
                            .filter(Boolean)
                            .join(", ")}
                        </p>

                        <button
                          type="button"
                          onClick={useSavedAddress}
                          className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 bg-[#020202] px-4 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b]"
                        >
                          <CheckCircle2 size={15} />
                          Use this address
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="border border-[#deddd5] p-3 text-xs leading-5 text-[#73766d]">
                    You have no saved address. Enter your delivery details
                    below, or add an address from your Account page for future
                    checkouts.
                  </p>
                )}

                {addressMessage && (
                  <p
                    role="status"
                    className="text-xs leading-5 text-[#121211]"
                  >
                    {addressMessage}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-[14px]">
                  <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                    First name
                    <input
                      className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]"
                      type="text"
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      autoComplete="given-name"
                      
                    />
                    {errors.firstName && (
                      <span className="text-xs text-red-600" role="alert">
                        {errors.firstName}
                      </span>
                    )}
                  </label>

                  <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                    Last name
                    <input
                      className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]"
                      type="text"
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      autoComplete="family-name"
                      
                    />
                    {errors.lastName && (
                      <span className="text-xs text-red-600" role="alert">
                        {errors.lastName}
                      </span>
                    )}
                  </label>
                </div>

                <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                  Street address
                  <input
                    className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]"
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    autoComplete="street-address"
                    placeholder="House number, street, area"
                  
                  />
                  {errors.address && (
                    <span className="text-xs text-red-600" role="alert">
                      {errors.address}
                    </span>
                  )}
                </label>

                <div className="grid grid-cols-2 gap-[14px]">
                  <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                    City
                    <input
                      className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]"
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      autoComplete="address-level2"
                    
                    />
                    {errors.city && (
                      <span className="text-xs text-red-600" role="alert">
                        {errors.city}
                      </span>
                    )}
                  </label>

                  <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                    PIN code
                    <input
                      className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]"
                      type="text"
                      name="postalCode"
                      value={form.postalCode}
                      onChange={handleChange}
                      autoComplete="postal-code"
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      title="Enter a valid 6-digit PIN code"
                    
                    />
                    {errors.postalCode && (
                      <span className="text-xs text-red-600" role="alert">
                        {errors.postalCode}
                      </span>
                    )}
                  </label>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-[7px] inline-flex min-h-12 w-full items-center justify-center gap-[25px] rounded-sm bg-black px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Processing order..." : "Place Your Order"}
                  {!isSubmitting && <ArrowRight size={17} />}
                </button>
              </form>

              <aside className="grid gap-0 border border-line p-5 sm:p-[23px]">
                <h2 className="mb-5 mt-0 font-display text-[23px] font-medium tracking-[-0.035em]">
                  {isBuyNow ? "Your selection" : "In your bag"}
                </h2>

                {checkoutItems.map((product) => (
                  <div
                    className="mb-[15px] grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-[10px]"
                    key={product.id}
                  >
                    <img
                      className="h-12 w-full bg-cream object-cover"
                      src={product.image}
                      alt={product.name}
                    />

                    <span className="text-[10px] text-[#51554c]">
                      {product.name}{" "}
                      <small className="text-[#85877f]">
                        × {product.quantity}
                      </small>
                    </span>

                    <strong className="text-[10px] font-medium">
                      {formatPrice(
                        Number(product.price) * Number(product.quantity)
                      )}
                    </strong>
                  </div>
                ))}

                <div className="my-[14px] flex justify-between gap-[10px] text-[10px] text-[#73766d]">
                  <span>Subtotal</span>
                  <strong className="text-right text-[10px] font-medium text-[#3e423a]">
                    {formatPrice(subtotal)}
                  </strong>
                </div>

                <div className="my-[14px] flex justify-between gap-[10px] text-[10px] text-[#73766d]">
                  <span>Delivery</span>
                  <strong className="text-right text-[10px] font-medium text-[#3e423a]">
                    {delivery === 0 ? "Complimentary" : formatPrice(delivery)}
                  </strong>
                </div>

                <div className="mt-5 flex justify-between gap-[10px] border-t border-line pt-[17px] text-xs text-ink">
                  <span>Total</span>
                  <strong className="text-right text-[13px] font-medium text-[#3e423a]">
                    {formatPrice(total)}
                  </strong>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Checkout;
