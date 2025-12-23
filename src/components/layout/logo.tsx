import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" prefetch={false}>
       <h1 className="text-xl md:text-2xl font-black tracking-[0.2em] italic uppercase">
        Math<span className="text-red-600 drop-shadow-[0_0_10px_#ff0000]">venture</span>
      </h1>
    </Link>
  );
}
