
import { ArrowLeft, ArrowRight, Check, Star } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useProducts } from "../hooks/useProduct";
import useCart from "../hooks/useCart";
import { useProductReviews } from "../hooks/useProductReviews";
import { formatPrice } from "../utils/formatPrice";
import ProductReviews from "../components/ProductReviews";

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

  const featuredProducts = products
    .filter((item) => String(item.id) !== String(product?.id))
    .slice(0, 4);

  const { reviews = [] } = useProductReviews(product?.id);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
          (total, review) => total + Number(review.rating || 0),
          0
        ) / reviews.length
      : 0;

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

            <div className="mb-0 mt-[18px] flex flex-wrap items-center gap-3">
              <p className="m-0 text-[15px]">
                {formatPrice(product.price)}
              </p>

              {reviews.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={14}
                        className={
                          star <= Math.round(averageRating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }
                      />
                    ))}
                  </div>

                  <span className="text-sm font-medium text-[#292c25]">
                    {averageRating.toFixed(1)}
                  </span>

                  <span className="text-xs text-[#74776c]">
                    ({reviews.length})
                  </span>
                </div>
              )}
            </div>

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
                  disabled={isOutOfStock || quantity >= stock}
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
                disabled={isOutOfStock || isInvalidQuantity}
                onClick={handleAddToCart}
                className="inline-flex min-h-12 w-full items-center justify-center gap-[25px] rounded-sm border-green bg-green px-5 text-[11px] font-semibold text-black"
              >
                Add to bag
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                disabled={isOutOfStock || isInvalidQuantity}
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

        <ProductReviews productId={product.id} />

        {featuredProducts.length > 0 && (
          <section className="mt-20 border-t border-line pt-12 sm:mt-24 sm:pt-16">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
                  Discover more
                </p>

                <h2 className="m-0 font-display text-[32px] font-medium leading-tight tracking-[-0.04em] sm:text-[40px]">
                  Featured products
                </h2>
              </div>

              <Link
                to="/products"
                className="inline-flex shrink-0 items-center gap-2 text-[10px] font-semibold text-[#6e7168] transition-colors hover:text-black"
              >
                View all <ArrowRight size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4">
              {featuredProducts.map((item) => (
                <Link
                  key={item.id}
                  to={`/products/${item.id}`}
                  className="group min-w-0"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-cream">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] uppercase tracking-[0.12em] text-[#74776c]">
                        {item.category}
                      </p>

                      <h3 className="m-0 text-sm font-medium text-ink transition-colors group-hover:text-[#65705b]">
                        {item.name}
                      </h3>
                    </div>

                    <span className="shrink-0 text-xs text-ink">
                      {formatPrice(item.price)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default ProductDetails;
