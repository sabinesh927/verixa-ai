import React, { useEffect, useState, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  CircleUserRound,
  ArrowRight,
  Mail,
  LogOut,
  X,
  FolderOpen,
  Command,
  Trash2,
  Save,
  Search,
  ShieldCheck,
} from "lucide-react";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const client =
  url && key
    ? createClient(url, key, {
        auth: { detectSessionInUrl: true, flowType: "pkce" },
      })
    : null;
export function Modal({ close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="glass"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modalBody">
        <button className="exit" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function useAccount() {
  const [user, U] = useState(null);
  useEffect(() => {
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((event, session) =>
      U(session?.user || null),
    );
    return () => data.subscription.unsubscribe();
  }, []);
  return [user, U];
}
export function storage(method, value) {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open("verixa-product-2", 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore("projects", { keyPath: "id" });
    r.onerror = () => reject(r.error);
    r.onsuccess = () => {
      const db = r.result,
        tx = db.transaction(
          "projects",
          method === "getAll" ? "readonly" : "readwrite",
        );
      const store = tx.objectStore("projects");
      const request =
        method === "getAll" ? store.getAll() : store[method](value);
      tx.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
