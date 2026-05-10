"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
      } else {
        router.push("/");
        router.refresh();
      }
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
      } else {
        setMessage("Conta criada! Verifica o teu email para confirmar, depois faz login.");
        setMode("login");
      }
    }

    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#0a0f1e] flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8">

        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-blue-900/30 border border-blue-700/40 rounded-full px-3 py-1 text-xs text-blue-400 font-mono mb-2">
            Research Preview
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">
            Bio<span className="text-blue-400">Agent</span>
          </h1>
          <p className="text-slate-500 text-sm">
            {mode === "login" ? "Entra na tua conta" : "Cria uma conta gratuita"}
          </p>
        </div>

        {/* Form */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="nome@exemplo.com"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono text-sm transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                minLength={6}
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono text-sm transition-colors"
              />
            </div>

            {error && (
              <p className="text-red-400 text-xs font-mono bg-red-900/20 border border-red-700/40 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
            {message && (
              <p className="text-green-400 text-xs font-mono bg-green-900/20 border border-green-700/40 rounded-lg px-3 py-2">
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium py-3 rounded-lg transition-colors text-sm"
            >
              {loading ? "Aguarda…" : mode === "login" ? "Entrar" : "Criar conta"}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-800 text-center">
            <button
              onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(null); setMessage(null); }}
              className="text-xs text-slate-500 hover:text-blue-400 transition-colors font-mono"
            >
              {mode === "login" ? "Não tens conta? Regista-te" : "Já tens conta? Entra"}
            </button>
          </div>
        </div>

      </div>
    </main>
  );
}
