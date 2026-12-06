export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-16">
      <section aria-labelledby="welcome-title" className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="text-sm font-semibold tracking-wide text-blue-700">FINSIGHT AI</p>
        <h1 id="welcome-title" className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Financial intelligence workspace
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">
          The application foundation is ready for approved product work.
        </p>
      </section>
    </main>
  );
}
