import Link from 'next/link';

const NotFound = () => (
  <main className="flex min-h-screen items-center justify-center px-6 text-center">
    <div>
      <p className="text-primary text-sm font-bold tracking-[0.3em] uppercase">
        404
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">Page not found</h1>
      <Link className="btn btn-primary mt-6" href="/">
        Return home
      </Link>
    </div>
  </main>
);

export default NotFound;
