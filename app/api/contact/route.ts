import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!name || !phone || !message) {
    return NextResponse.json({ error: 'Name, phone, and message are required.' }, { status: 400 });
  }

  try {
    const supabase = createServerClient();
    const { error, status } = await supabase.from('contacts').insert({
      name: name.slice(0, 150),
      phone: phone.slice(0, 20),
      email: email.slice(0, 200) || null,
      message: message.slice(0, 600),
    }).abortSignal(AbortSignal.timeout(10_000));

    if (error) {
      console.error('Contact submission failed', { status, code: error.code });
      throw new Error('Contact database request failed');
    }
  } catch {
    return NextResponse.json(
      { error: 'The message could not be sent right now. Please try again or call us.' },
      { status: 503 },
    );
  }

  return NextResponse.json({ success: true, message: 'Message sent successfully' });
}
