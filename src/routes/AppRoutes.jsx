
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";


import HomePage from "../pages/HomePage";
import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Wishlist from "../pages/Wishlist";
import Checkout from "../pages/Checkout";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Products from "../pages/Products";
import Account from "../pages/Account";
import Orders from "../pages/Orders";


import ScrollToTop from "../components/ScrollToTop";
import ProtectedRoute from "../components/ProtectedRoute";


import AdminLogin from "../admin/pages/AdminLogin";
import AdminDashboard from "../admin/pages/AdminDashboard";
import AdminProducts from "../admin/pages/AdminProducts";
import AdminOrders from "../admin/pages/AdminOrders";
import AdminCustomers from "../admin/pages/AdminCustomers";
import AdminInventory from "../admin/pages/AdminInventory";
import AdminReviews from "../admin/pages/AdminReviews";

import AdminLayout from "../admin/components/AdminLayout";
import AdminProtectedRoute from "../admin/components/AdminProtectedRoute";

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
      <h1 className="text-6xl font-bold text-gray-900">
        404
      </h1>

      <p className="mt-4 text-xl font-semibold text-gray-800">
        Page Not Found
      </p>

      <p className="mt-2 text-gray-500">
        Sorry, the page you're looking for doesn't exist.
      </p>

      <Link
        to="/"
        className="mt-6 rounded-full bg-black px-6 py-3 text-white transition hover:bg-gray-800"
      >
        Back to Home
      </Link>
    </div>
  );
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        
        <Route path="/" element={<HomePage />} />

        <Route path="/products" element={<Products />} />

        <Route
          path="/products/:id"
          element={<ProductDetails />}
        />

        <Route path="/cart" element={<Cart />} />

        <Route path="/wishlist" element={<Wishlist />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />

          <Route path="/account" element={<Account />} />

          <Route path="/orders" element={<Orders />} />
        </Route>

       
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<AdminDashboard />}
            />

            <Route
              path="products"
              element={<AdminProducts />}
            />

            <Route
              path="orders"
              element={<AdminOrders />}
            />

            <Route
              path="customers"
              element={<AdminCustomers />}
            />

            <Route
              path="inventory"
              element={<AdminInventory />}
            />

            <Route
              path="reviews"
              element={<AdminReviews />}
            />
          </Route>
        </Route>

       
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
