import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import supabase from '@/lib/supabase';

export async function POST(request: Request) {

  const body = await request.json();
  const { email, password } = body;

  // Step 1 — validate input
  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email and password required' },
      { status: 400 }
    );
  }

  // Step 2 — find user in database
  const { data: user, error } = await supabase
    .from('users')
    .select('id, email, password, role')
    //                  ↑ we need the hashed password to compare
    .eq('email', email)
    .single();

  if (error || !user) {
    // user not found — return same error as wrong password
    // never tell attacker WHICH one was wrong — security best practice
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Step 3 — compare password against hash
  const passwordMatch = await bcrypt.compare(password, user.password);
  //                                  ↑              ↑
  //                            what user typed   hash from DB
  // bcrypt hashes the plain text and compares — you never decrypt the hash

  if (!passwordMatch) {
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }

  // Step 4 — create real JWT token
  const token = jwt.sign(
    // payload — data baked into the token
    {
      userId: user.id,
      email:  user.email,
      role:   user.role
    },
    // secret key — from .env.local
    process.env.JWT_SECRET!,
    // options
    { expiresIn: '7d' }
    //            ↑ token expires in 7 days
    //              after that user must login again
  );

  // Step 5 — return token, never return the password
  // create the response
const response = NextResponse.json({
  token,
  user: {
    id:    user.id,
    email: user.email,
    role:  user.role
  }
}, { status: 200 });

// set token as httpOnly cookie
response.cookies.set('token', token, {
  httpOnly: true,
  // ↑ JavaScript cannot read this cookie
  //   XSS attacks cannot steal it
  //   only sent automatically with every request

  secure: process.env.NODE_ENV === 'production',
  // ↑ in production — only send over HTTPS
  //   in development — HTTP is fine

  sameSite: 'lax',
  // ↑ protects against CSRF attacks
  //   cookie only sent for same-site requests

  maxAge: 60 * 60 * 24 * 7,
  // ↑ cookie lives for 7 days
  //   60 seconds × 60 minutes × 24 hours × 7 days
  //   matches JWT expiry
  
  path: '/'
  // ↑ cookie sent on all routes
});

return response;
}