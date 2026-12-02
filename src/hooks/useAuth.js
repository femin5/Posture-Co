
import { useDispatch, useSelector } from "react-redux";
import { logout as logoutAction } from "../app/features/authSlice";
import { clearCart } from "../app/features/cartSlice";
import { clearWishlist } from "../app/features/wishlistSlice";

function useAuth() {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  const logout = () => {
    dispatch(clearCart());
    dispatch(clearWishlist());
    dispatch(logoutAction());
  };

  return {
    user,
    isAuthenticated,
    logout,
  };
}

export default useAuth;
