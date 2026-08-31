import Link from 'next/link';
import './BrandLogo.css';

type BrandLogoProps = {
  href?: string | null;
  variant?: 'nav' | 'footer' | 'admin' | 'stamp';
  className?: string;
};

export default function BrandLogo({
  href = '/',
  variant = 'nav',
  className = '',
}: BrandLogoProps) {
  const inner =
    variant === 'footer' || variant === 'stamp' ? (
      <span className={`brand-logo brand-logo-${variant} ${className}`.trim()}>
        <img src="/brand/logo.png" alt="The Soul Vastra" className="brand-logo-img" />
        {variant === 'footer' && (
          <span className="brand-tagline">
            THREADS OF PURPOSE. <em>WORN BY SOUL.</em>
          </span>
        )}
      </span>
    ) : (
      <span className={`brand-logo brand-logo-${variant} ${className}`.trim()}>
        <img src="/brand/logo.png" alt="" className="brand-logo-icon" />
        <span className="brand-wordmark">
          <span className="brand-the">THE</span>
          <span className="brand-name">SOUL VASTRA</span>
        </span>
      </span>
    );

  if (!href) return inner;
  return (
    <Link href={href} className="brand-logo-link" aria-label="The Soul Vastra home">
      {inner}
    </Link>
  );
}
