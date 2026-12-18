import Link from 'next/link';

export default function BrandLogo({
  href = '/',
  subtitle = 'AI Tariff Analyzer',
  size = 'md',
  dark = false,
}) {
  const imgSize = size === 'lg' ? 'w-12 h-12' : size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const titleSize = size === 'lg' ? 'text-headline-lg' : 'text-headline-md';

  const content = (
    <div className="flex items-center gap-3">
      <div
        className={`${imgSize} rounded-md overflow-hidden bg-light-inverse-surface border border-light-outline-variant shrink-0 flex items-center justify-center shadow-sm`}
      >
        <img
          src="/images/billsense-logo.png"
          alt="BillSense Logo"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex flex-col min-w-0">
        <span
          className={`font-headline ${titleSize} leading-tight ${
            dark ? 'text-light-inverse-on-surface' : 'text-light-on-surface'
          }`}
        >
          BillSense
        </span>
        {subtitle && (
          <span
            className={`font-label text-label-sm truncate ${
              dark ? 'text-warm-taupe' : 'text-light-on-surface-variant'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
    >
      {content}
    </Link>
  );
}
