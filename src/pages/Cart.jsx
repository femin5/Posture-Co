import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  removeFromCart,
  updateQuantity,
} from "../app/features/cartSlice";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { formatPrice } from "../utils/formatPrice";

const FREE_DELIVERY_THRESHOLD = 10000;
const DELIVERY_FEE = 499;

function Cart() {
  const cart = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const subtotal = cart.reduce(
    (total, product) => total + product.price * product.quantity,
    0,
  );
  const itemCount = cart.reduce((total, product) => total + product.quantity, 0);
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0
    ? 0
    : DELIVERY_FEE;

  return (
    <div>
      <Navbar />
      <main className="min-h-[58vh] px-[5%] pb-[65px] pt-[27px] sm:px-[6%] sm:pt-[42px] lg:px-[9%] lg:pb-24">
        <div className="flex flex-col items-start gap-[15px] border-b border-line pb-[25px] sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="m-0 text-[10px] font-semibold uppercase leading-[1.6] tracking-[0.18em] text-[#74776c]">Your considered choices</p>
            <h1 className="mt-2 font-display text-[46px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[clamp(42px,5vw,59px)]">Your bag<span className="font-sans text-sm font-normal tracking-normal text-[#898c82]"> ({itemCount})</span></h1>
          </div>
          <Link to="/products" className="inline-flex items-center gap-[9px] text-[10px] text-[#73766d] transition-colors hover:text-ink">
            <ArrowLeft size={16} /> Continue shopping
          </Link>
        </div>
        {cart.length === 0 ? (
          <div className="flex min-h-[390px] flex-col items-center justify-center px-5 py-[45px] text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#deded5] text-[#6d7565]"><ShoppingBag size={25} strokeWidth={1.4} /></div>
            <h2 className="mb-0 mt-5 font-display text-[29px] font-medium leading-[1.2] tracking-[-0.035em]">Your bag is taking a breather.</h2>
            <p className="mb-[22px] mt-[9px] text-[11px] text-[#7a7d74]">Find something that makes your workday feel a little better.</p>
            <Link to="/products" className="inline-flex min-h-12 items-center justify-center gap-[25px] rounded-sm bg-green px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b]">
              Explore the collection <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-[25px] pt-5 md:grid-cols-[minmax(0,1fr)_290px] md:gap-[4%] md:pt-7 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-[8%]">
            <div>
              {cart.map((product) => (
                <article className="grid grid-cols-[88px_minmax(0,1fr)_auto] gap-3 border-b border-line py-[18px] first:pt-0 sm:grid-cols-[125px_minmax(0,1fr)_auto] sm:gap-5" key={product.id}>
                  <Link to={`/products/${product.id}`} className="block h-[100px] overflow-hidden bg-cream sm:h-[126px]">
                    <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-col items-start">
                    <span className="m-0 text-[8px] font-semibold uppercase leading-[1.6] tracking-[0.18em] text-[#74776c]">{product.category}</span>
                    <Link to={`/products/${product.id}`} className="mt-[7px] font-display text-base sm:text-[19px]">
                      {product.name}
                    </Link>
                    <span className="mt-2 text-[11px] text-[#73766d]">{formatPrice(product.price)}</span>
                    <div className="mt-auto flex h-[30px] items-center gap-3 border border-[#e1dfd7] px-[7px]" aria-label={`Quantity for ${product.name}`}>
                      <button
                        type="button"
                        className="flex h-[26px] w-5 cursor-pointer items-center justify-center border-0 bg-transparent text-[#6a6d64]"
                        aria-label={`Decrease ${product.name} quantity`}
                        onClick={() => dispatch(updateQuantity({ id: product.id, quantity: product.quantity - 1 }))}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="min-w-3 text-center text-[10px]">{product.quantity}</span>
                      <button
                        type="button"
                        className="flex h-[26px] w-5 cursor-pointer items-center justify-center border-0 bg-transparent text-[#6a6d64]"
                        aria-label={`Increase ${product.name} quantity`}
                        onClick={() => dispatch(updateQuantity({ id: product.id, quantity: product.quantity + 1 }))}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between py-[3px]">
                    <strong className="text-[10px] font-medium sm:text-[11px]">{formatPrice(product.price * product.quantity)}</strong>
                    <button
                      type="button"
                      className="inline-flex cursor-pointer items-center gap-[6px] border-0 bg-transparent text-[0px] text-[#8c8e86] hover:text-[#8f5149] sm:text-[9px]"
                      onClick={() => dispatch(removeFromCart(product.id))}
                      aria-label={`Remove ${product.name} from bag`}
                    >
                      <Trash2 size={16} className="h-[17px] w-[17px] sm:h-4 sm:w-4" /> Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <aside className="border border-line p-5 sm:p-[23px]">
              <h2 className="mb-5 mt-0 font-display text-[23px] font-medium tracking-[-0.035em]">Order summary</h2>
              <div className="my-[14px] flex justify-between gap-[10px] text-[10px] text-[#73766d]"><span>Subtotal</span><strong className="text-right text-[10px] font-medium text-[#3e423a]">{formatPrice(subtotal)}</strong></div>
              <div className="my-[14px] flex justify-between gap-[10px] text-[10px] text-[#73766d]">
                <span>Delivery</span>
                <strong className="text-right text-[10px] font-medium text-[#3e423a]">
                  {delivery === 0 ? "Complimentary" : formatPrice(delivery)}
                </strong>
              </div>
              {subtotal < FREE_DELIVERY_THRESHOLD && subtotal > 0 && (
                <p className="text-[9px] leading-[1.6] text-[#83867c]">
                  Add {formatPrice(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery.
                </p>
              )}
              <div className="mt-5 flex justify-between gap-[10px] border-t border-line pt-[17px] text-xs text-ink">
                <span>Total</span><strong className="text-right text-[13px] font-medium text-[#3e423a]">{formatPrice(subtotal + delivery)}</strong>
              </div>
              <Link to="/checkout" className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-[25px] rounded-sm bg-green px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b]">
                Continue to checkout <ArrowRight size={17} />
              </Link>
              <p className="mb-0 mt-[13px] text-center text-[9px] leading-[1.6] text-[#83867c]">Taxes included. Payment is not collected in this demo.</p>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default Cart;
