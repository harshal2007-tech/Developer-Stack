import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="label text-terminal">Error 404</p>
      <h1 className="mt-3 font-display text-5xl font-bold">Not found</h1>
      <p className="mt-4 text-muted">That page or tool isn&apos;t in the index. It may have been renamed or removed.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/explore" className="btn btn-primary">
          Explore tools
        </Link>
        <Link href="/" className="btn btn-outline">
          Go home
        </Link>
      </div>
    </div>
  );
}
