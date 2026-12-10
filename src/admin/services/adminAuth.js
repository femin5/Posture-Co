
const ADMIN_SESSION_KEY = "postureco-admin-authenticated";

export function isAdminAuthenticated() {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
}

export function signInAdmin(email, password) {
  const expectedEmail =
    import.meta.env.VITE_ADMIN_EMAIL || "admin@postureco.com";

  const expectedPassword =
    import.meta.env.VITE_ADMIN_PASSWORD || "Admin@123";

  if (
    email.trim().toLowerCase() ===
      expectedEmail.trim().toLowerCase() &&
    password === expectedPassword
  ) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
    return true;
  }

  return false;
}

export function signOutAdmin() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}
