import { NextResponse } from 'next/server';

const DEMO_USERS = [
  { email: 'customer@soulvastra.demo', password: 'Customer@123', firstName: 'Demo', lastName: 'Customer', role: 'CUSTOMER' as const },
  { email: 'admin@soulvastra.demo', password: 'Admin@123', firstName: 'Admin', lastName: 'User', role: 'ADMIN' as const },
];

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  const match = DEMO_USERS.find((u) => u.email === email && u.password === password);
  if (match) {
    const { password: _pw, ...user } = match;
    const response = NextResponse.json({ user });
    if (user.role === 'ADMIN') {
      response.cookies.set('admin_mock_session', 'true', { path: '/' });
    }
    response.cookies.set('demo_session', user.role, { path: '/' });
    return response;
  }

  if (email && password.length >= 4) {
    const user = {
      email,
      firstName: body.firstName || 'Soul',
      lastName: body.lastName || 'Guest',
      role: 'CUSTOMER' as const,
    };
    const response = NextResponse.json({ user });
    response.cookies.set('demo_session', 'CUSTOMER', { path: '/' });
    return response;
  }

  return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
}
