import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell flex min-h-svh flex-col items-start justify-center">
      <h1 className="wide text-title">This page doesn&apos;t exist</h1>
      <p className="mt-5 text-lead text-soft">The link may be old or mistyped. Everything is on the home page.</p>
      <Link href="/" className="btn btn-primary mt-8">
        Go to the home page
      </Link>
    </main>
  );
}
