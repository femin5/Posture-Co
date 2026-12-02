
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  toggleWishlist,
  removeFromWishlist,
  clearWishlist,
} from "../app/features/wishlistSlice";

function useWishlist() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAuthenticated = useSelector(
    (state) => state.auth.isAuthenticated
  );

  const wishlistItems = useSelector(
    (state) => state.wishlist.items
  );

  const toggleItem = (product) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    dispatch(toggleWishlist(product));
  };

  const removeItem = (id) => {
    dispatch(removeFromWishlist(id));
  };

  const emptyWishlist = () => {
    dispatch(clearWishlist());
  };

  const isWishlisted = (id) => {
    return wishlistItems.some(
      (item) => item.id === id
    );
  };

  const wishlistCount = wishlistItems.length;
  const isWishlistEmpty = wishlistItems.length === 0;

  return {
    wishlistItems,
    wishlistCount,
    isWishlistEmpty,
    toggleItem,
    removeItem,
    emptyWishlist,
    isWishlisted,
  };
}

export default useWishlist;
