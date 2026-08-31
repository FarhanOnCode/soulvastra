'use client';
import Link from 'next/link';
import { LayoutDashboard, ShoppingBag, Users, Package, Settings, LogOut, Tag, Layers, BarChart2, Star, Home, Ticket, Truck, Store, UserCircle } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import BrandLogo from '@/components/brand/BrandLogo';
import './admin.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    document.cookie = 'admin_mock_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'demo_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    router.push('/admin/login');
    router.refresh();
  };

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/products', label: 'Products', icon: ShoppingBag },
    { href: '/admin/categories', label: 'Categories', icon: Tag },
    { href: '/admin/collections', label: 'Collections', icon: Layers },
    { href: '/admin/orders', label: 'Orders', icon: Package },
    { href: '/admin/customers', label: 'Customers', icon: Users },
    { href: '/admin/inventory', label: 'Inventory', icon: BarChart2 },
    { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
    { href: '/admin/reviews', label: 'Reviews', icon: Star },
    { href: '/admin/homepage', label: 'Homepage CMS', icon: Home },
    { href: '/admin/shipping', label: 'Shipping', icon: Truck },
    { href: '/admin/store-settings', label: 'Store Info', icon: Store },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
    { href: '/admin/profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <BrandLogo href="/admin" variant="admin" />
          <span>ADMIN PANEL</span>
        </div>

        <nav className="admin-nav">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || (href !== '/admin' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={isActive ? 'active' : ''}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="admin-footer">
          <Link href="/" className="admin-nav-link-small">← View Store</Link>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
      <main className="admin-main">
        {children}
      </main>
    </div>
  );
}
