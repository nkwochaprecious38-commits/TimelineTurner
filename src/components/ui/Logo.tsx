import Image from 'next/image';
import Link from 'next/link';
export default function Logo({ className = 'h-[52px] w-auto', chip = false }: { className?: string; chip?: boolean }) {
  const img = <Image src="/logo.png" alt="TimelineTuner" width={434} height={277} priority className={className} />;
  return <Link href="/" aria-label="TimelineTuner home" className={chip ? 'inline-block rounded-lg bg-white px-3 py-2' : 'inline-block'}>{img}</Link>;
}
