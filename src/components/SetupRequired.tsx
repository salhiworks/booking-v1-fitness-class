// Production builds without Supabase settings show this instead of the site.
export default function SetupRequired() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f7f5] px-6 text-ink-900">
      <div className="card max-w-lg p-8 text-center sm:p-10">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-950">
          This website isn&apos;t connected to its database yet.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your
          hosting environment variables, then redeploy.
        </p>
      </div>
    </div>
  );
}
