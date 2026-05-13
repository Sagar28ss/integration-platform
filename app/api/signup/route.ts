import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import supabase from '@/lib/supabase';
//               ↑ @ means root of your project
//                 same as ../../lib/supabase but cleaner

export async function POST(request: Request) {

  // Step 1 — read request body
  const body = await request.json();
  const { email, password } = body;

  // Step 2 — validate input
  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email and password required' },
      { status: 400 }
    );
  }

  // Step 3 — validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return NextResponse.json(
      { error: 'Invalid email format' },
      { status: 400 }
    );
  }

  // Step 4 — validate password strength
  if (password.length < 8) {
    return NextResponse.json(
      { error: 'Password must be at least 8 characters' },
      { status: 400 }
    );
  }

  // Step 5 — hash the password
  // NEVER store plain text passwords in database
  // bcrypt turns "password123" into "$2a$10$xK9..." — irreversible
  const hashedPassword = await bcrypt.hash(password, 10);
  //                                            ↑
  //                                   salt rounds — how many times
  //                                   to scramble the hash
  //                                   10 is the industry standard
  //                                   higher = more secure but slower

  // Step 6 — check if user already exists
  const { data: existingUser } = await supabase
    .from('users')           // which table
    .select('id')            // which columns to return
    .eq('email', email)      // WHERE email = email
    .single();               // expect one row or null

  if (existingUser) {
    return NextResponse.json(
      { error: 'Email already registered' },
      { status: 409 }
      //        ↑ 409 = conflict — resource already exists
    );
  }

  // Step 7 — insert new user into database
  const { data: newUser, error } = await supabase
    .from('users')
    .insert({
      email:    email,
      password: hashedPassword,  // hashed — never plain text
      role:     'student'
    })
    .select('id, email, role')   // return these columns after insert
    .single();

  if (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Could not create account' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    message: 'Account created successfully',
    user: newUser
  }, { status: 201 });
  //          ↑ 201 = Created — more specific than 200 for new resources
}