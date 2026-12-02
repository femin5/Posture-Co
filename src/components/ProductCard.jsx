
import { ArrowUpRight, Plus, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import useWishlist from "../hooks/useWishlist";
import useCart from "../hooks/useCart";
import useAuth from "../hooks/useAuth";
import { formatPrice } from "../utils/formatPrice";

function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleItem } = useWishlist();
  const { isAuthenticated } = useAuth();

  const wishlisted =
    isAuthenticated && isWishlisted(product.id);

  const handleAddToCart = () => {
    addItem(product);
  };

  const handleWishlist = () => {
    toggleItem(product);
  };

  return (
    <article className="group min-w-0">
      <div className="relative">
        <Link
          to={`/products/${product.id}`}
          className="block"
          aria-label={`View ${product.name} details`}
        >
          <div className="relative h-[320px] overflow-hidden bg-[#eeece5] sm:h-[380px] lg:h-[420px]">
            <img
              src={product.image}
              alt={product.name}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]"
              loading="lazy"
            />

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-white via-white/90 to-transparent px-4 pb-4 pt-16">
              <h3 className="text-[12px] font-medium leading-5 text-black">
                {product.name}
              </h3>

              <p className="mt-1 line-clamp-2 text-[11px] leading-[1.5] text-black">
                {product.description ||
                  "Thoughtfully designed for everyday comfort."}
              </p>
            </div>

            <span
              className="absolute bottom-3 right-3 hidden h-9 w-9 items-center justify-center rounded-full bg-white opacity-0 transition-opacity group-hover:opacity-100 sm:flex"
              aria-hidden="true"
            >
              <ArrowUpRight size={17} />
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={wishlisted}
          className={`absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition-colors ${
            wishlisted
              ? "text-red-600"
              : "text-[#30332d] hover:text-red-600"
          }`}
        >
          <Heart
            size={18}
            className={wishlisted ? "fill-current" : ""}
          />
        </button>
      </div>

      <div className="px-px pt-3">
        <div className="flex items-center justify-between gap-2 text-[9px] text-[#85877f] sm:text-[10px]">
          <span>{product.category}</span>

          <span className="text-[#2d302a]">
            {formatPrice(product.price)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          className="mt-3 flex w-full items-center justify-between border-t border-line bg-transparent py-3 text-left text-[10px] text-[#60645a] transition-colors hover:text-black"
          aria-label={`Add ${product.name} to cart`}
        >
          <span>Add to bag</span>
          <Plus size={17} />
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
