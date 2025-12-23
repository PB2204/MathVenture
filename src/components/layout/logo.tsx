import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" prefetch={false}>
       <h1 className="text-2xl font-bold tracking-widest text-white uppercase italic">
        Math<span className="text-red-600 drop-shadow-[0_0_10px_#ef4444]">venture</span>
      </h1>
    </Link>
  );
}
