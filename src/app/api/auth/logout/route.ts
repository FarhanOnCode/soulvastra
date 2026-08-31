import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set('demo_session', '', { path: '/', maxAge: 0 });
  response.cookies.set('admin_mock_session', '', { path: '/', maxAge: 0 });
  return response;
}
