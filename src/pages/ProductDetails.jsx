
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link, useParams } from "react-router-dom";

import { addToCart } from "../app/features/cartSlice";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useProducts } from "./hooks/UseProducts";
import { formatPrice } from "../utils/formatPrice";

function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const {
    data: products = [],
    isLoading,
    isError,
  } = useProducts();

  const product = products.find(
    (item) => String(item.id) === id
  );

  if (isLoading) {
    return (
      <div>
        <Navbar />
        <main className="flex min-h-[55vh] items-center justify-center px-[9%] py-12">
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
        <main className="min-h-[55vh] px-[9%] py-[12vh] text-center">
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

      <main className="min-h-[58vh] px-[5%] pb-[65px] pt-[27px] sm:px-[6%] sm:pt-[42px] lg:px-[9%] lg:pb-24">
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

            <button
              type="button"
              onClick={() => dispatch(addToCart(product))}
              className="inline-flex min-h-12 w-full items-center justify-center gap-[25px] rounded-sm bg-green px-5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2f352b]"
            >
              Add to bag
              <ArrowRight size={17} />
            </button>

            <div className="mt-[25px] grid gap-3 border-t border-line pt-[19px]">
              <p className="m-0 flex items-center gap-[10px] text-[10px] text-[#6a6e64]">
                <Check size={16} className="text-[#78806f}" />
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
