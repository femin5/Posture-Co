
import { useCallback, useRef, useState } from "react";

/** A Posture&Co-themed replacement for the browser's native confirm() popup. */
export function useAdminConfirm() {
  const [options, setOptions] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (message, title = "Please confirm") =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setOptions({ message, title });
      }),
    []
  );

  const finish = useCallback((result) => {
    resolver.current?.(result);
    resolver.current = null;
    setOptions(null);
  }, []);

  const dialog = options ? (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#182019]/50 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) finish(false);
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
        aria-describedby="admin-confirm-message"
        className="w-full max-w-md rounded-2xl border border-[#e7eae4] bg-white p-6 shadow-2xl"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#778271]">
          Posture&Co · Administration
        </p>

        <h2
          id="admin-confirm-title"
          className="mt-3 text-lg font-semibold tracking-tight text-[#20251f]"
        >
          {options.title}
        </h2>

        <p
          id="admin-confirm-message"
          className="mt-2 text-sm leading-6 text-[#697365]"
        >
          {options.message}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => finish(false)}
            className="h-10 rounded-lg border border-[#dfe3da] px-4 text-xs font-semibold text-[#4e584b] transition hover:bg-[#f7f8f5]"
          >
            Go back
          </button>

          <button
            type="button"
            onClick={() => finish(true)}
            className="h-10 rounded-lg bg-[#263329] px-4 text-xs font-semibold text-white transition hover:bg-[#394b3b]"
          >
            Confirm
          </button>
        </div>
      </section>
    </div>
  ) : null;

  return { confirm, dialog };
}
