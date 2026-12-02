
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useProducts } from "../hooks/useProduct";
import useCart from "../hooks/useCart";
import { formatPrice } from "../utils/formatPrice";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [quantity, setQuantity] = useState(1);

  const {
    data: products = [],
    isLoading,
    isError,
  } = useProducts();

  const product = products.find(
    (item) => String(item.id) === id
  );

  const stock = Number(product?.stock);

  const isOutOfStock =
    !Number.isInteger(stock) || stock <= 0;

  const isInvalidQuantity =
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > stock;

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increaseQuantity = () => {
    setQuantity((prev) =>
      Math.min(stock, prev + 1)
    );
  };

  const handleAddToCart = () => {
    if (!product || isOutOfStock || isInvalidQuantity) {
      return;
    }

    addItem({
      ...product,
      quantity,
    });
  };

  const handleBuyNow = () => {
    if (!product || isOutOfStock || isInvalidQuantity) {
      return;
    }

    navigate("/checkout", {
      state: {
        buyNowProduct: {
          ...product,
          quantity,
        },
      },
    });
  };

  if (isLoading) {
    return (
      <div>
        <Navbar />
        <main className="flex min-h-[55vh] items-center justify-center px-[9%] pb-12 pt-[79px] min-[651px]:pt-[90px]">
          <p className="text-sm text-[#73766d]">
            Loading product...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div>
        <Navbar />
        <main className="min-h-[55vh] px-[9%] pb-[12vh] pt-[calc(12vh+67px)] text-center min-[651px]:pt-[calc(12vh+78px)]">
          <p className="m-0 text-[10px] font-semibold uppercase leading-[1.6] tracking-[0.18em] text-[#74776c]">
            Not quite the right fit
          </p>

          <h1 className="mb-7 mt-5 font-display text-[clamp(38px,5vw,58px)] font-medium leading-[1.08] tracking-[-0.045em]">
            {isError
              ? "We couldn’t load this piece."
              : "We couldn’t find that piece."}
          </h1>

          <Link
            to="/products"
            className="inline-flex min-h-12 items-center justify-center gap-[25px] rounded-sm bg-green px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b]"
          >
            Back to the collection
            <ArrowRight size={17} />
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <Navbar />

      <main className="min-h-[58vh] px-[5%] pb-[65px] pt-[94px] min-[651px]:pt-[120px] sm:px-[6%] lg:px-[9%] lg:pb-24">
        <Link
          to="/products"
          className="inline-flex items-center gap-[9px] text-[10px] text-[#73766d] transition-colors hover:text-ink"
        >
          <ArrowLeft size={16} />
          Back to the collection
        </Link>

        <div className="mt-5 grid grid-cols-1 items-center gap-[27px] md:mt-8 md:grid-cols-[1.05fr_0.8fr] md:gap-[6%] lg:gap-[10%]">
          <div className="h-[min(105vw,460px)] min-h-[280px] overflow-hidden bg-cream md:h-[min(60vw,590px)] md:min-h-[350px]">
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="max-w-none md:max-w-[430px]">
            <p className="m-0 text-[10px] font-semibold uppercase leading-[1.6] tracking-[0.18em] text-[#74776c]">
              {product.category}
            </p>

            <h1 className="mt-3 font-display text-[46px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[clamp(42px,5vw,61px)]">
              {product.name}
            </h1>

            <p className="mb-0 mt-[18px] text-[15px]">
              {formatPrice(product.price)}
            </p>

            <p className="mb-[27px] mt-5 text-xs leading-[1.9] text-[#6e7168]">
              {product.description}
            </p>

            <p
              className={`mb-4 text-xs ${
                isOutOfStock
                  ? "text-red-600"
                  : stock <= 5
                    ? "text-orange-600"
                    : "text-[#6e7168]"
              }`}
            >
              {isOutOfStock
                ? "Currently out of stock"
                : stock <= 5
                  ? `Only ${stock} left in stock`
                  : `${stock} available`}
            </p>

            
            <div className="mb-5">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6e7168]">
                Quantity
              </p>

              <div className="inline-flex h-11 items-center border border-line">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1 || isOutOfStock}
                  aria-label="Decrease quantity"
                  className="flex h-full w-11 items-center justify-center text-lg transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>

                <span
                  className="min-w-10 text-center text-xs"
                  aria-live="polite"
                >
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={
                    isOutOfStock || quantity >= stock
                  }
                  aria-label="Increase quantity"
                  className="flex h-full w-11 items-center justify-center text-lg transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            
            <div className="grid gap-3">
              <button
                type="button"
                disabled={
                  isOutOfStock || isInvalidQuantity
                }
                onClick={handleAddToCart}
                className="inline-flex min-h-12 w-full items-center justify-center gap-[25px] rounded-sm bg-green border-green px-5 text-[11px] font-semibold text-black"
              >
                Add to bag
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                disabled={
                  isOutOfStock || isInvalidQuantity
                }
                onClick={handleBuyNow}
                className="inline-flex min-h-12 w-full items-center justify-center gap-[25px] rounded-sm border border-green px-5 text-[11px] font-semibold text-green transition-colors hover:bg-green hover:text-black"
              >
                Buy now
                <ArrowRight size={17} />
              </button>
            </div>

            <div className="mt-[25px] grid gap-3 border-t border-line pt-[19px]">
              <p className="m-0 flex items-center gap-[10px] text-[10px] text-[#6a6e64]">
                <Check size={16} className="text-[#78806f]" />
                Carefully selected, made to last
              </p>

              <p className="m-0 flex items-center gap-[10px] text-[10px] text-[#6a6e64]">
                <Check size={16} className="text-[#78806f]" />
                Free delivery on orders over ₹10,000
              </p>

              <p className="m-0 flex items-center gap-[10px] text-[10px] text-[#6a6e64]">
                <Check size={16} className="text-[#78806f]" />
                Easy 14-day returns
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ProductDetails;
