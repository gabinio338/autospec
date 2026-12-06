import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { planId, method, userId } = await req.json();

    if (!planId || !userId) {
      return NextResponse.json({ error: 'არასრული მონაცემები' }, { status: 400 });
    }

    const amount = planId === 'ultra' ? 7.0 : 3.0;
    const planName = planId === 'ultra' ? 'AutoSpec Ultra (1 თვე)' : 'AutoSpec Pro (1 თვე)';

    // მომავალში აქ ჩაჯდება BOG Pay / TBC Pay / Flitt-ის რეალური API მოთხოვნა:
    // თუ BOG_CLIENT_ID და BOG_SECRET_KEY იქნება .env.local-ში, დააბრუნებს ბანკის redirectUrl-ს!
    if (process.env.BOG_CLIENT_ID && process.env.BOG_SECRET_KEY) {
      // აქ დაუკავშირდება საქართველოს ბანკის გადახდის სისტემას
    }

    const transactionId = `TXN-${Date.now().toString().slice(-8)}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('ka-GE');

    return NextResponse.json({
      success: true,
      transaction: {
        id: transactionId,
        planId,
        planName,
        amount: `${amount.toFixed(2)} ₾`,
        method: method || 'card',
        date: new Date().toLocaleDateString('ka-GE'),
        expiresAt,
        status: 'გადახდილია',
      },
    });
  } catch {
    return NextResponse.json({ error: 'გადახდის დამუშავების შეცდომა' }, { status: 500 });
  }
}
