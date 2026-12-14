type LoginProps = {
  email: string
  password: string
  error: string
  pending: boolean
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onLogin: () => Promise<void>
}

export default function Login({
  email,
  password,
  error,
  pending,
  onEmailChange,
  onPasswordChange,
  onLogin
}: LoginProps) {
  return (
    <form
      onSubmit={e => {
        e.preventDefault()
        if (!pending) void onLogin()
      }}
      className="space-y-3"
      aria-busy={pending}
    >
      <label className="block space-y-1 text-sm text-slate-300">
        <span>Email</span>
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          value={email}
          disabled={pending}
          onChange={e => onEmailChange(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900
            px-3 py-2 text-white focus:border-cyan-400 focus:outline-none
            disabled:opacity-60"
        />
      </label>
      <label className="block space-y-1 text-sm text-slate-300">
        <span>Password</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          disabled={pending}
          onChange={e => onPasswordChange(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-900
            px-3 py-2 text-white focus:border-cyan-400 focus:outline-none
            disabled:opacity-60"
        />
      </label>
      {error && <p role="alert" className="break-words text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={pending || !email.trim() || !password}
        className="w-full rounded-lg bg-cyan-500 px-4 py-2 text-sm
          font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
      >
        {pending ? "Signing in…" : "Sign In"}
      </button>
    </form>
  )
}
