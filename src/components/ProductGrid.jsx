
import ProductCard from "./ProductCard";

function ProductGrid({ products = [], onAddToCart }) {
  if (products.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-gray-500">
        No products available.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-10 px-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}

export default ProductGrid;
