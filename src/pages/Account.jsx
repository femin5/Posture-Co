import {
  UserRound,
  Mail,
  LogOut,
  ShoppingBag,
  ArrowRight,
  MapPin,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SignOutModal from "../components/SignOutModal";
import { logout, setUser } from "../app/features/authSlice";
import apiClient from "../services/apiClient";

function Account() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [addressForm, setAddressForm] = useState(() => ({
    address: user?.address || "",
    city: user?.city || "",
    postalCode: user?.postalCode || "",
  }));

  function handleLogout() {
    dispatch(logout());
    setShowSignOutModal(false);
    navigate("/login");
  }

  function handleAddressChange(event) {
    const { name, value } = event.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSaveAddress(event) {
    event.preventDefault();

    if (!user?.id) {
      setError("Unable to identify your account. Please sign in again.");
      return;
    }

    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      const updatedAddress = {
        address: addressForm.address.trim(),
        city: addressForm.city.trim(),
        postalCode: addressForm.postalCode.trim(),
      };

      await apiClient.patch(`/users/${user.id}`, updatedAddress);

      const safeUser = {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        createdAt: user.createdAt,
        ...updatedAddress,
      };

      dispatch(setUser(safeUser));

      setAddressForm(updatedAddress);
      setIsEditingAddress(false);
      setSuccess("Your delivery address has been saved.");
    } catch (err) {
      console.error("Failed to save address:", err);
      setError("Unable to save your address. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!user) {
    return null;
  }

  return (
    <div>
      <Navbar />

      <main className="min-h-[65vh] bg-white px-5 pb-14 pt-[123px] sm:pb-20 sm:pt-[158px]">
        <section className="mx-auto max-w-3xl text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
            Your account
          </p>

          <h1 className="mt-3 font-display text-4xl font-medium tracking-[-0.04em] text-ink sm:text-5xl">
            Welcome back{user.fullName ? `, ${user.fullName}` : ""}
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted">
            Manage your profile and continue exploring thoughtfully designed
            products for everyday comfort.
          </p>

          <div className="mt-10 border border-[#e4e2db] bg-white p-6 sm:p-9">
            <h2 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#55594f]">
              Personal information
            </h2>

            <div className="mx-auto mt-7 grid max-w-[300px] gap-6">
              <div className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-4">
                <UserRound
                  size={19}
                  strokeWidth={1.6}
                  className="mt-1 text-[#74776c]"
                />

                <div className="min-w-0 text-left">
                  <p className="text-[11px] text-[#85877f]">
                    Full name
                  </p>

                  <p className="mt-1 break-words text-sm font-medium text-ink">
                    {user.fullName || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-[20px_minmax(0,1fr)] items-start gap-4">
                <Mail
                  size={19}
                  strokeWidth={1.6}
                  className="mt-1 text-[#74776c]"
                />

                <div className="min-w-0 text-left">
                  <p className="text-[11px] text-[#85877f]">
                    Email address
                  </p>

                  <p className="mt-1 break-all text-sm font-medium text-ink">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-9 border-t border-[#eeeeec] pt-6 text-left">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#55594f]">
                  <MapPin size={17} />
                  Delivery address
                </h2>

                {!isEditingAddress && (
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setSuccess("");
                      setAddressForm({
                        address: user.address || "",
                        city: user.city || "",
                        postalCode: user.postalCode || "",
                      });
                      setIsEditingAddress(true);
                    }}
                    className="inline-flex items-center gap-2 text-xs text-[#55594f] hover:text-black"
                  >
                    <Pencil size={14} />
                    {user.address ? "Edit address" : "Add address"}
                  </button>
                )}
              </div>

              {isEditingAddress ? (
                <form
                  onSubmit={handleSaveAddress}
                  className="mt-5 grid gap-4"
                >
                  <label className="grid gap-2 text-xs text-[#666a60]">
                    Street address

                    <input
                      type="text"
                      name="address"
                      value={addressForm.address}
                      onChange={handleAddressChange}
                      required
                      autoComplete="street-address"
                      className="h-11 w-full border border-[#deddd5] px-3 text-sm text-ink outline-none focus:border-[#737b69]"
                      placeholder="House number, street, area"
                    />
                  </label>

                  <label className="grid gap-2 text-xs text-[#666a60]">
                    City

                    <input
                      type="text"
                      name="city"
                      value={addressForm.city}
                      onChange={handleAddressChange}
                      required
                      autoComplete="address-level2"
                      className="h-11 w-full border border-[#deddd5] px-3 text-sm text-ink outline-none focus:border-[#737b69]"
                      placeholder="Your city"
                    />
                  </label>

                  <label className="grid gap-2 text-xs text-[#666a60]">
                    PIN code

                    <input
                      type="text"
                      name="postalCode"
                      value={addressForm.postalCode}
                      onChange={handleAddressChange}
                      required
                      inputMode="numeric"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      autoComplete="postal-code"
                      title="Enter a valid 6-digit PIN code"
                      className="h-11 w-full border border-[#deddd5] px-3 text-sm text-ink outline-none focus:border-[#737b69]"
                      placeholder="6-digit PIN code"
                    />
                  </label>

                  {error && (
                    <p role="alert" className="text-xs text-red-600">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="inline-flex h-11 items-center gap-2 bg-[#000000] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#2f352b] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Check size={15} />
                      {isSaving ? "Saving..." : "Save address"}
                    </button>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => {
                        setAddressForm({
                          address: user.address || "",
                          city: user.city || "",
                          postalCode: user.postalCode || "",
                        });

                        setIsEditingAddress(false);
                        setError("");
                        setSuccess("");
                      }}
                      className="inline-flex h-11 items-center gap-2 border border-[#deddd5] px-5 text-xs text-[#55594f] transition-colors hover:bg-[#f5f4ef] disabled:opacity-50"
                    >
                      <X size={15} />
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-4">
                  {user.address ? (
                    <>
                      <p className="text-sm leading-6 text-ink">
                        {user.address}
                      </p>

                      <p className="mt-1 text-sm text-[#73766d]">
                        {[user.city, user.postalCode]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm leading-6 text-muted">
                      No delivery address saved yet. Add your address to make
                      checkout quicker.
                    </p>
                  )}
                </div>
              )}

              {success && (
                <p role="status" className="mt-3 text-xs text-green">
                  {success}
                </p>
              )}

              {!isEditingAddress && error && (
                <p role="alert" className="mt-3 text-xs text-red-600">
                  {error}
                </p>
              )}
            </div>

            <div className="mt-9 border-t border-[#eeeeec] pt-6">
              <button
                type="button"
                onClick={() => navigate("/orders")}
                className="flex w-full items-center justify-between border border-[#e4e2db] p-4 text-left transition-colors hover:bg-[#f8f7f3]"
              >
                <span className="flex items-center gap-3">
                  <ShoppingBag
                    size={19}
                    strokeWidth={1.6}
                    className="text-[#74776c]"
                  />

                  <span>
                    <span className="block text-sm font-medium text-ink">
                      Order History
                    </span>

                    <span className="mt-1 block text-xs text-[#85877f]">
                      View your previous orders and purchases
                    </span>
                  </span>
                </span>

                <ArrowRight
                  size={17}
                  strokeWidth={1.6}
                  className="text-[#74776c]"
                />
              </button>

              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowSignOutModal(true)}
                  className="inline-flex h-11 items-center justify-center gap-2 border border-[#deddd5] px-5 text-xs font-semibold text-[#55594f] transition-colors hover:bg-[#f5f4ef]"
                >
                  <LogOut size={15} />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {showSignOutModal && (
        <SignOutModal
          onCancel={() => setShowSignOutModal(false)}
          onConfirm={handleLogout}
        />
      )}
    </div>
  );
}

export default Account;