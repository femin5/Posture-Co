
import { LogOut, X } from "lucide-react";

function SignOutModal({ onCancel, onConfirm }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-5"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signout-title"
        className="w-full max-w-[400px] bg-white p-6 shadow-xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center bg-[#f1f0eb]">
            <LogOut size={20} strokeWidth={1.5} />
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation"
            className="p-2 text-[#777a71] transition-colors hover:text-black"
          >
            <X size={19} />
          </button>
        </div>

        <h2
          id="signout-title"
          className="mt-6 text-xl font-medium tracking-tight text-ink"
        >
          Sign out of your account?
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted">
          Are you sure you want to sign out? You can sign back in anytime.
        </p>

        <div className="mt-7 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-[#deded6] px-4 py-3 text-xs font-medium text-ink transition-colors hover:bg-[#f5f4ef]"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 bg-[#383d33] px-4 py-3 text-xs font-medium text-white transition-colors hover:bg-[#252920]"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

export default SignOutModal;
