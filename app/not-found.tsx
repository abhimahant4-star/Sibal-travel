import Image from "next/image";
import Link from "next/link";
import { PATHS } from "@/lib/paths";

export const metadata = { title: "Page not found | Sibal Travel", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-mist px-4 py-16 text-center">
      <div>
        <Link href="/" className="inline-block"><Image src="/logo/sibal-travel.png" alt="Sibal Travel" width={220} height={90} className="mx-auto h-24 w-auto" /></Link>
        <h1 className="mt-8 text-4xl font-bold">This road does not go anywhere</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-slate">The page may have moved, or the link may be incomplete.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/" className="btn btn-primary">Go to home</Link><Link href={PATHS.booking} className="btn btn-outline">Book a ride</Link></div>
      </div>
    </main>
  );
}
