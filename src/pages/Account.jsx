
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
import { profileSchema, addressSchema } from "../schemas/accountSchema";

function Account() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [addressError, setAddressError] = useState("");
  const [addressSuccess, setAddressSuccess] = useState("");

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
  });

  const [addressForm, setAddressForm] = useState({
    address: user?.address || "",
    city: user?.city || "",
    postalCode: user?.postalCode || "",
  });

  function handleLogout() {
    dispatch(logout());
    setShowSignOutModal(false);
    navigate("/login");
  }

  function handleProfileChange(e) {
    const { name, value } = e.target;

    setProfileForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSaveProfile(e) {
    e.preventDefault();

    const validation = profileSchema.safeParse(profileForm);

    if (!validation.success) {
      setProfileError(
        validation.error.issues[0]?.message ||
          "Please check your profile details."
      );
      return;
    }

    const { fullName, email } = validation.data;

    if (!user?.id) {
      setProfileError(
        "Unable to identify your account. Please sign in again."
      );
      return;
    }

    setIsSavingProfile(true);
    setProfileError("");
    setProfileSuccess("");
    setAddressError("");

    try {
      const response = await apiClient.get("/users", {
        params: { email },
      });

      const emailAlreadyExists = response.data.some(
        (existingUser) =>
          String(existingUser.id) !== String(user.id) &&
          existingUser.email?.toLowerCase() === email.toLowerCase()
      );

      if (emailAlreadyExists) {
        setProfileError("This email address is already registered.");
        return;
      }

      const updatedProfile = {
        ...user,
        fullName,
        email,
      };

      await apiClient.patch(`/users/${user.id}`, {
        fullName,
        email,
      });

      dispatch(setUser(updatedProfile));
      setProfileForm({ fullName, email });
      setIsEditingProfile(false);
      setProfileSuccess("Profile updated successfully.");
    } catch (err) {
      console.error("Profile update failed:", err);
      setProfileError("Unable to update your profile. Please try again.");
    } finally {
      setIsSavingProfile(false);
    }
  }

  function handleAddressChange(e) {
    const { name, value } = e.target;

    setAddressForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSaveAddress(e) {
    e.preventDefault();

    const validation = addressSchema.safeParse(addressForm);

    if (!validation.success) {
      setAddressError(
        validation.error.issues[0]?.message ||
          "Please check your delivery address."
      );
      return;
    }

    const { address, city, postalCode } = validation.data;

    if (!user?.id) {
      setAddressError(
        "Unable to identify your account. Please sign in again."
      );
      return;
    }

    setIsSavingAddress(true);
    setAddressError("");
    setAddressSuccess("");
    setProfileError("");

    try {
      const updatedAddress = {
        address,
        city,
        postalCode,
      };

      await apiClient.patch(`/users/${user.id}`, updatedAddress);

      dispatch(
        setUser({
          ...user,
          ...updatedAddress,
        })
      );

      setAddressForm(updatedAddress);
      setIsEditingAddress(false);
      setAddressSuccess("Delivery address saved successfully.");
    } catch (err) {
      console.error("Address update failed:", err);
      setAddressError("Unable to save your address. Please try again.");
    } finally {
      setIsSavingAddress(false);
    }
  }

  if (!user) {
    return null;
  }

  return (
    <div>
      <Navbar />

      <main className="min-h-[65vh] bg-white px-5 pb-12 pt-24 sm:px-8 sm:pb-16 sm:pt-28">
        <div className="mx-auto max-w-6xl">
          {/* Page heading */}
          <header className="mb-8 text-center sm:mb-10">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
              Your account
            </p>

            <h1 className="mt-3 break-words font-display text-3xl font-medium leading-tight tracking-[-0.04em] text-ink sm:text-4xl">
              Welcome back
              {user.fullName ? `, ${user.fullName}` : ""}
            </h1>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
              Manage your profile, update your delivery details, and keep
              track of your purchases.
            </p>
          </header>

          {/* Account information */}
          <section className="border border-[#e4e2db] bg-white">
            <div className="p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#74776c]">
                    Account details
                  </p>

                  <h2 className="mt-2 font-display text-xl font-medium tracking-[-0.035em] text-ink">
                    Personal information
                  </h2>
                </div>

                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileForm({
                        fullName: user.fullName || "",
                        email: user.email || "",
                      });
                      setProfileError("");
                      setProfileSuccess("");
                      setIsEditingProfile(true);
                    }}
                    className="inline-flex shrink-0 items-center gap-2 py-1 text-[11px] font-medium text-[#55594f] transition-colors hover:text-black"
                  >
                    <Pencil size={14} />
                    Edit profile
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form
                  onSubmit={handleSaveProfile}
                  noValidate
                  className="mt-7 grid gap-5"
                >
                  <label className="grid gap-2 text-xs text-[#666a60]">
                    Full name
                    <input
                      type="text"
                      name="fullName"
                      value={profileForm.fullName}
                      onChange={handleProfileChange}
                      required
                      minLength={2}
                      autoComplete="name"
                      className="h-11 w-full border border-[#deddd5] bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-[#737b69]"
                      placeholder="Enter your full name"
                    />
                  </label>

                  <label className="grid gap-2 text-xs text-[#666a60]">
                    Email address
                    <input
                      type="email"
                      name="email"
                      value={profileForm.email}
                      onChange={handleProfileChange}
                      required
                      autoComplete="email"
                      className="h-11 w-full border border-[#deddd5] bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-[#737b69]"
                      placeholder="Enter your email address"
                    />
                  </label>

                  {profileError && (
                    <p role="alert" className="text-xs leading-5 text-red-600">
                      {profileError}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="inline-flex h-11 items-center justify-center gap-2 bg-black px-5 text-xs font-semibold text-white transition-colors hover:bg-[#2f352b] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Check size={15} />
                      {isSavingProfile ? "Saving..." : "Save changes"}
                    </button>

                    <button
                      type="button"
                      disabled={isSavingProfile}
                      onClick={() => {
                        setProfileForm({
                          fullName: user.fullName || "",
                          email: user.email || "",
                        });
                        setIsEditingProfile(false);
                        setProfileError("");
                      }}
                      className="inline-flex h-11 items-center justify-center gap-2 border border-[#deddd5] px-5 text-xs text-[#55594f] transition-colors hover:bg-[#f5f4ef] disabled:opacity-50"
                    >
                      <X size={15} />
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-7 grid gap-6 sm:grid-cols-2 sm:gap-8">
                  <div className="flex min-w-0 items-start gap-4">
                    <UserRound
                      size={19}
                      strokeWidth={1.5}
                      className="mt-1 shrink-0 text-[#74776c]"
                    />

                    <div className="min-w-0">
                      <p className="text-[11px] text-[#85877f]">Full name</p>
                      <p className="mt-1.5 break-words text-sm font-medium text-ink">
                        {user.fullName || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-start gap-4">
                    <Mail
                      size={19}
                      strokeWidth={1.5}
                      className="mt-1 shrink-0 text-[#74776c]"
                    />

                    <div className="min-w-0">
                      <p className="text-[11px] text-[#85877f]">
                        Email address
                      </p>
                      <p className="mt-1.5 break-all text-sm font-medium text-ink">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {profileSuccess && !isEditingProfile && (
                <p role="status" className="mt-5 text-xs leading-5 text-green">
                  {profileSuccess}
                </p>
              )}
            </div>

            {/* Delivery address */}
            <div className="border-t border-[#e4e2db] p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <MapPin
                    size={19}
                    strokeWidth={1.5}
                    className="mt-0.5 shrink-0 text-[#74776c]"
                  />

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#74776c]">
                      Your details
                    </p>

                    <h2 className="mt-2 font-display text-xl font-medium tracking-[-0.035em] text-ink">
                      Delivery address
                    </h2>
                  </div>
                </div>

                {!isEditingAddress && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddressForm({
                        address: user.address || "",
                        city: user.city || "",
                        postalCode: user.postalCode || "",
                      });
                      setAddressError("");
                      setAddressSuccess("");
                      setIsEditingAddress(true);
                    }}
                    className="inline-flex shrink-0 items-center gap-2 py-1 text-[11px] font-medium text-[#55594f] transition-colors hover:text-black"
                  >
                    <Pencil size={14} />
                    {user.address ? "Edit address" : "Add address"}
                  </button>
                )}
              </div>

              {isEditingAddress ? (
                <form
                  onSubmit={handleSaveAddress}
                  noValidate
                  className="mt-7 grid gap-5"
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
                      className="h-11 w-full border border-[#deddd5] bg-white px-3 text-sm text-ink outline-none focus:border-[#737b69]"
                      placeholder="House number, street, area"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <label className="grid gap-2 text-xs text-[#666a60]">
                      City
                      <input
                        type="text"
                        name="city"
                        value={addressForm.city}
                        onChange={handleAddressChange}
                        required
                        autoComplete="address-level2"
                        className="h-11 w-full border border-[#deddd5] bg-white px-3 text-sm text-ink outline-none focus:border-[#737b69]"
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
                        pattern="[1-9][0-9]{5}"
                        maxLength={6}
                        autoComplete="postal-code"
                        title="Enter a valid 6-digit Indian PIN code"
                        className="h-11 w-full border border-[#deddd5] bg-white px-3 text-sm text-ink outline-none focus:border-[#737b69]"
                        placeholder="6-digit PIN code"
                      />
                    </label>
                  </div>

                  {addressError && (
                    <p role="alert" className="text-xs leading-5 text-red-600">
                      {addressError}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={isSavingAddress}
                      className="inline-flex h-11 items-center justify-center gap-2 bg-black px-5 text-xs font-semibold text-white transition-colors hover:bg-[#2f352b] disabled:opacity-50"
                    >
                      <Check size={15} />
                      {isSavingAddress ? "Saving..." : "Save address"}
                    </button>

                    <button
                      type="button"
                      disabled={isSavingAddress}
                      onClick={() => {
                        setAddressForm({
                          address: user.address || "",
                          city: user.city || "",
                          postalCode: user.postalCode || "",
                        });
                        setIsEditingAddress(false);
                        setAddressError("");
                      }}
                      className="inline-flex h-11 items-center justify-center gap-2 border border-[#deddd5] px-5 text-xs text-[#55594f] transition-colors hover:bg-[#f5f4ef] disabled:opacity-50"
                    >
                      <X size={15} />
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-7">
                  {user.address ? (
                    <div className="border border-[#e4e2db] bg-[#faf9f6] p-5 sm:p-6">
                      <p className="text-sm leading-6 text-ink">
                        {user.address}
                      </p>

                      <p className="mt-1 text-sm leading-6 text-[#73766d]">
                        {[user.city, user.postalCode]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  ) : (
                    <div className="border border-[#e4e2db] p-5 sm:p-6">
                      <p className="text-sm leading-6 text-muted">
                        No delivery address saved yet. Add your address to
                        make checkout quicker.
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setAddressForm({
                            address: user.address || "",
                            city: user.city || "",
                            postalCode: user.postalCode || "",
                          });
                          setAddressError("");
                          setIsEditingAddress(true);
                        }}
                        className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#55594f] transition-colors hover:text-black"
                      >
                        Add delivery address
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {addressSuccess && !isEditingAddress && (
                <p role="status" className="mt-4 text-xs leading-5 text-green">
                  {addressSuccess}
                </p>
              )}
            </div>
          </section>

          {/* Order history */}
          <section className="mt-6">
            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="group flex w-full items-center justify-between gap-4 border border-[#e4e2db] bg-white p-5 text-left transition-colors hover:bg-[#faf9f6] sm:p-6"
            >
              <span className="flex min-w-0 items-center gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#e4e2db]">
                  <ShoppingBag
                    size={18}
                    strokeWidth={1.5}
                    className="text-[#74776c]"
                  />
                </span>

                <span className="min-w-0">
                  <span className="block text-sm font-medium text-ink">
                    Order history
                  </span>

                  <span className="mt-1 block text-xs leading-5 text-[#85877f]">
                    View your previous orders and purchases
                  </span>
                </span>
              </span>

              <ArrowRight
                size={18}
                strokeWidth={1.5}
                className="shrink-0 text-[#74776c] transition-transform group-hover:translate-x-1"
              />
            </button>
          </section>

          {/* Sign out */}
          <div className="flex justify-center pt-8">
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
