import Link from 'next/link';
import './Footer.css';
import BrandLogo from '@/components/brand/BrandLogo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">

        <div className="footer-mark">
          <BrandLogo variant="footer" />
          <p className="footer-legacy">WEAR YOUR LEGACY.</p>
        </div>

        <div className="footer-newsletter">
          <div className="newsletter-content">
            <h2 className="editorial-h1">BE THE FIRST TO KNOW</h2>
            <p>New drops. Limited editions. Forged for those who wear their purpose.</p>
          </div>
          <form className="newsletter-form">
            <input type="email" placeholder="YOUR EMAIL ADDRESS" required />
            <button type="submit" className="btn-primary">JOIN</button>
          </form>
        </div>

        <div className="footer-top">
          <div className="footer-brand">
            <p>
              Premium streetwear inspired by discipline, strength and individuality.
              Every thread is a mark. Every drop is a legacy.
            </p>
            <div className="footer-social">
              <a href="#" className="social-link" aria-label="Instagram">IG</a>
              <a href="#" className="social-link" aria-label="Pinterest">PT</a>
              <a href="#" className="social-link" aria-label="Facebook">FB</a>
              <a href="#" className="social-link" aria-label="Twitter/X">X</a>
            </div>
          </div>

          <div className="footer-links">
            <h3>Shop</h3>
            <Link href="/shop">All Products</Link>
            <Link href="/collection/shadow">Shadow</Link>
            <Link href="/collection/ronin">Ronin</Link>
            <Link href="/collection/eclipse">Eclipse</Link>
            <Link href="/collection/crimson">Crimson</Link>
          </div>

          <div className="footer-links">
            <h3>Help</h3>
            <Link href="/faq">FAQs</Link>
            <Link href="/shipping-returns">Shipping & Returns</Link>
            <Link href="/faq">Size Guide</Link>
            <Link href="/contact">Contact Us</Link>
          </div>

          <div className="footer-links">
            <h3>Company</h3>
            <Link href="/about">About Us</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms & Conditions</Link>
            <Link href="/admin">Admin</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} THE SOUL VASTRA. ALL RIGHTS RESERVED.</p>
          <div className="footer-bottom-links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <span>DESIGNED WITH PASSION.</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
