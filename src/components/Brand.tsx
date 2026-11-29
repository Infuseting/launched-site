import Image from 'next/image';

export default function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src="/logo-small.png"
        alt=""
        width={30}
        height={30}
        className="size-7 shrink-0 rounded-md"
      />
      <span className="font-display font-extrabold tracking-tight">LAUNCHED</span>
    </span>
  );
}
