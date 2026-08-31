import { NextResponse } from 'next/server';
import { getCheckoutConfig } from '@/lib/db';

export async function GET() {
  return NextResponse.json(getCheckoutConfig());
}
