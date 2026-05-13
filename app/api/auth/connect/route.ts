import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json(
      { error: 'User ID required' },
      { status: 400 }
    );
  }

  try {
    const response = await fetch('https://api.nango.dev/connect/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.NANGO_SECRET_KEY!}`
      },
      body: JSON.stringify({
        end_user: {
          id: `user-${userId}`,
        },
        allowed_integrations: ['google-mail'],
      })
    });

    const data = await response.json();
console.log('Full Nango response:', JSON.stringify(data));
// ↑ add this line before the if (!response.ok) check

    if (!response.ok) {
      console.error('Nango session error:', data);
      return NextResponse.json(
        { error: 'Could not create session' },
        { status: 500 }
      );
    }

    // return token directly — frontend SDK uses it immediately
    return NextResponse.json({ token: data.data.token });
//                                    ↑ nested inside data.data
    //                                ↑ changed from authUrl to token

  } catch (err: unknown) {
    const error = err as Error;
    console.error('Nango error:', error.message);
    return NextResponse.json(
      { error: 'Could not generate auth URL', detail: error.message },
      { status: 500 }
    );
  }
}