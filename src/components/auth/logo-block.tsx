import Image from "next/image";

type LogoBlockProps = {
  title: string;
};

function logoAlt(title: string) {
  const main = title.split(" / ")[0]?.trim();
  return main || title;
}

export function LogoBlock({ title }: LogoBlockProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-10 sm:text-left">
      <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
        <Image
          src="/logo111.png"
          alt={logoAlt(title)}
          fill
          sizes="(max-width: 639px) 80px, 96px"
          className="object-contain"
          priority
        />
      </div>
      <h1 className="text-2xl font-semibold text-white sm:text-3xl">{title}</h1>
    </div>
  );
}
