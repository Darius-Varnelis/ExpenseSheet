import { useState, useEffect } from "react";
import googleLoginImg from "../assets/Google Login.svg";

export function LoginPage() {
  const [csrfToken, setCsrfToken] = useState("");
  useEffect(() => {
    async function fetchCsrf() {
      const res = await fetch("/auth/csrf", {
        credentials: "include",
      });
      const data = await res.json();
      setCsrfToken(data.csrfToken);
    }
    fetchCsrf();
  }, []);
  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-8">
      <div className="bg-slate-800/50 border border-slate-700 rounded-md p-8 max-w-md w-full text-center">
        <header className="text-4xl font-extrabold text-white flex justify-center font-sans pb-6 italic">
          <h1>DB Expense Sheet</h1>
        </header>
        <form action="/auth/signin/google" method="POST">
          <input type="hidden" name="csrfToken" value={csrfToken}></input>
          <input
            type="hidden"
            name="callbackUrl"
            value={`${window.location.origin}`}
          ></input>
          <button
            type="submit"
            disabled={!csrfToken}
            className="cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <img
              src={googleLoginImg}
              alt="Sign in with Google"
              className="h-11 mx-auto"
            />
          </button>
        </form>
      </div>
    </div>
  );
}
