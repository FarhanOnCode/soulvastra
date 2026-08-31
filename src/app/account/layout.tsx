'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSessionStore } from '@/store/sessionStore';

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const logout = useSessionStore((s) => s.logout);
  const isActive = (path: string) => pathname === path;

  return (
    <div className="container" style={{ minHeight: '80vh', paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-24)', display: 'flex', gap: 'var(--space-16)' }}>
      
      {/* Sidebar */}
      <aside style={{ width: '220px', flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-color)', paddingRight: 'var(--space-8)' }}>
        <p className="label-accent" style={{ marginBottom: 'var(--space-2)' }}>Account</p>
        <h2 className="editorial-h2" style={{ marginBottom: 'var(--space-8)', fontSize: '2rem' }}>DASHBOARD</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {[
            { name: 'Profile', path: '/account/profile' },
            { name: 'Orders', path: '/account/orders' },
            { name: 'Addresses', path: '/account/addresses' },
            { name: 'Wishlist', path: '/wishlist' },
          ].map(link => (
            <Link 
              key={link.path} 
              href={link.path} 
              style={{ 
                padding: '12px 0', 
                borderBottom: '1px solid var(--border-subtle)', 
                color: isActive(link.path) ? 'var(--off-white)' : 'var(--silver)',
                fontWeight: isActive(link.path) ? 600 : 400,
                fontSize: '0.8rem',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                transition: 'color var(--t-fast)'
              }}
            >
              {link.name}
            </Link>
          ))}
          
          <Link 
            href="/login" 
            onClick={async () => {
              logout();
              await fetch('/api/auth/logout', { method: 'POST' });
            }}
            style={{ 
              padding: '12px 0', 
              color: 'var(--ash)', 
              fontSize: '0.8rem',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginTop: 'var(--space-8)'
            }}
          >
            Logout
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1 }}>
        {children}
      </main>
    </div>
  );
}
