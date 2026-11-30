import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <h1 className="m-0 text-xl font-extrabold text-moz-black">Page not found</h1>
      <p className="m-0 text-sm text-moz-gray-mid">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/" className="btn-ghost mt-2">
        ← Back to Home
      </Link>
    </div>
  );
}
