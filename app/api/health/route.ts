import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { isStripeConfigured } from '@/lib/stripe/config';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'construction-connect',
    supabaseConfigured: isSupabaseConfigured(),
    stripeConfigured: isStripeConfigured(),
    timestamp: new Date().toISOString(),
  });
}
