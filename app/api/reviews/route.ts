const DEFAULT_URL = 'https://script.google.com/macros/s/AKfycbwmWQ5d_Jyr-WT1eQAEFtXoHBX6AFDrnUGjuBpC21xJrMxlMhpyhC2U4gmhLUQ8nW1jDQ/exec';

function reviewUrl() {
  return process.env.GAS_REVIEWS_URL || process.env.NEXT_PUBLIC_GAS_REVIEWS_URL || DEFAULT_URL;
}

export async function GET() {
  try {
    const response = await fetch(reviewUrl(), { cache: 'no-store', signal: AbortSignal.timeout(12_000) });
    if (!response.ok) throw new Error('Review provider request failed');
    const reviews: unknown = await response.json();
    if (!Array.isArray(reviews)) throw new Error('Invalid review response');

    return Response.json(reviews.flatMap((review) => {
      if (typeof review?.name !== 'string' || typeof review.role !== 'string' || typeof review.text !== 'string') return [];
      const rating = Number(review.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return [];
      return [{ name: review.name, role: review.role, rating, text: review.text, date: typeof review.date === 'string' ? review.date : '' }];
    }));
  } catch {
    return Response.json({ error: 'Reviews are temporarily unavailable.' }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const role = typeof body?.role === 'string' ? body.role.trim() : '';
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  const rating = body?.rating;

  if (!name || !role || !text || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: 'Enter your name, role, rating, and review.' }, { status: 400 });
  }

  try {
    const response = await fetch(reviewUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ name: name.slice(0, 150), role: role.slice(0, 150), text: text.slice(0, 2000), rating, ip: '' }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) throw new Error('Review provider request failed');
    const result = await response.json();
    if (result?.success === true) return Response.json({ success: true });
    const error = typeof result?.error === 'string' ? result.error : 'Could not submit your review.';
    return Response.json({ error }, { status: 422 });
  } catch {
    return Response.json({ error: 'Review service is temporarily unavailable. Please try again.' }, { status: 502 });
  }
}
