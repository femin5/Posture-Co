import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import { clearCart } from "../app/features/cartSlice";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { formatPrice } from "../utils/formatPrice";

function Checkout() {
  const cart = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const subtotal = cart.reduce(
    (total, product) => total + product.price * product.quantity,
    0,
  );
  const delivery = subtotal >= 10000 ? 0 : 499;

  if (cart.length === 0 && !orderPlaced) {
    return <Navigate to="/cart" replace />;
  }

  function submitOrder(event) {
    event.preventDefault();
    dispatch(clearCart());
    setOrderPlaced(true);
  }

  return (
    <div>
      <Navbar />
      <main className="min-h-[58vh] px-[5%] pb-[65px] pt-[25px] sm:px-[6%] sm:pb-24 sm:pt-[35px] lg:px-[9%]">
        {orderPlaced ? (
          <section className="flex min-h-[60vh] flex-col items-center justify-center text-center">
            <CheckCircle2 size={48} strokeWidth={1.3} className="mb-[23px] text-[#65705b]" />
            <p className="m-0 text-[10px] font-semibold uppercase leading-[1.6] tracking-[0.18em] text-[#74776c]">Thank you</p>
            <h1 className="mt-[10px] font-display text-[clamp(42px,5vw,60px)] font-medium leading-[1.08] tracking-[-0.045em]">Your order is all set.</h1>
            <p className="mb-[25px] mt-[15px] max-w-[420px] text-xs leading-[1.8] text-[#777a71]">
              This was a demo checkout. No payment was taken and no order was
              sent to a store.
            </p>
            <Link to="/products" className="inline-flex min-h-12 items-center justify-center gap-[25px] rounded-sm bg-green px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b]">
              Back to shopping <ArrowRight size={17} />
            </Link>
          </section>
        ) : (
          <>
            <Link to="/cart" className="inline-flex items-center gap-[9px] text-[10px] text-[#73766d] transition-colors hover:text-ink">
              <ArrowLeft size={16} /> Back to your bag
            </Link>
            <div className="mb-6 mt-[25px] sm:mb-[34px] sm:mt-[29px]">
              <p className="m-0 text-[10px] font-semibold uppercase leading-[1.6] tracking-[0.18em] text-[#74776c]">Almost there</p>
              <h1 className="mt-[7px] font-display text-[46px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[clamp(42px,5vw,59px)]">Delivery details</h1>
              <p className="mb-0 mt-[9px] text-[11px] text-[#7b7e75]">Demo checkout — no payment is processed.</p>
            </div>
            <div className="grid grid-cols-1 items-start gap-[25px] md:grid-cols-[minmax(0,1fr)_340px] md:gap-[9%]">
              <form className="grid gap-4" onSubmit={submitOrder}>
                <h2 className="mb-0 mt-[7px] font-display text-[23px] font-medium tracking-[-0.035em]">Contact information</h2>
                <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                  Email address
                  <input className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]" type="email" name="email" autoComplete="email" required />
                </label>
                <h2 className="mb-0 mt-[7px] font-display text-[23px] font-medium tracking-[-0.035em]">Shipping address</h2>
                <div className="grid grid-cols-2 gap-[14px]">
                  <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                    First name
                    <input className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]" type="text" name="firstName" autoComplete="given-name" required />
                  </label>
                  <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                    Last name
                    <input className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]" type="text" name="lastName" autoComplete="family-name" required />
                  </label>
                </div>
                <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                  Street address
                  <input className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]" type="text" name="address" autoComplete="street-address" required />
                </label>
                <div className="grid grid-cols-2 gap-[14px]">
                  <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                    City
                    <input className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]" type="text" name="city" autoComplete="address-level2" required />
                  </label>
                  <label className="grid gap-[7px] text-[10px] text-[#666a60]">
                    PIN code
                    <input className="h-[43px] w-full border border-[#deddd5] bg-transparent px-3 text-xs text-ink outline-none focus:border-[#737b69]" type="text" name="postalCode" autoComplete="postal-code" inputMode="numeric" required />
                  </label>
                </div>
                <button type="submit" className="mt-[7px] inline-flex min-h-12 w-full items-center justify-center gap-[25px] rounded-sm bg-green px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b]">
                  Place demo order <ArrowRight size={17} />
                </button>
              </form>
              <aside className="grid gap-0 border border-line p-5 sm:p-[23px]">
                <h2 className="mb-5 mt-0 font-display text-[23px] font-medium tracking-[-0.035em]">In your bag</h2>
                {cart.map((product) => (
                  <div className="mb-[15px] grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-[10px]" key={product.id}>
                    <img className="h-12 w-full bg-cream object-cover" src={product.image} alt="" />
                    <span className="text-[10px] text-[#51554c]">{product.name} <small className="text-[#85877f]">× {product.quantity}</small></span>
                    <strong className="text-[10px] font-medium">{formatPrice(product.price * product.quantity)}</strong>
                  </div>
                ))}
                <div className="my-[14px] flex justify-between gap-[10px] text-[10px] text-[#73766d]"><span>Subtotal</span><strong className="text-right text-[10px] font-medium text-[#3e423a]">{formatPrice(subtotal)}</strong></div>
                <div className="my-[14px] flex justify-between gap-[10px] text-[10px] text-[#73766d]"><span>Delivery</span><strong className="text-right text-[10px] font-medium text-[#3e423a]">{delivery === 0 ? "Complimentary" : formatPrice(delivery)}</strong></div>
                <div className="mt-5 flex justify-between gap-[10px] border-t border-line pt-[17px] text-xs text-ink">
                  <span>Total</span><strong className="text-right text-[13px] font-medium text-[#3e423a]">{formatPrice(subtotal + delivery)}</strong>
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
