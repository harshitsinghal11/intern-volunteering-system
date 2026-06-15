import { auth, currentUser } from '@clerk/nextjs/server';
import { supabaseAdmin } from './supabase/admin';

export async function getCurrentDbUser() {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  // 1. Check if the user already exists in Supabase
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('clerk_id', userId)
    .single();

  // 2. If the user exists, just return them
  if (user) {
    return user;
  }

  // 3. IF THE USER DOES NOT EXIST: Fetch their details from Clerk and sync them manually
  const clerkUser = await currentUser();
  
  if (!clerkUser) {
    return null;
  }

  const primaryEmail = clerkUser.emailAddresses[0]?.emailAddress;
  const name = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim();

  // Insert the missing user into Supabase
  const { data: newUser, error: insertError } = await supabaseAdmin
    .from('users')
    .insert([
      {
        clerk_id: userId,
        email: primaryEmail,
        name: name,
        role: 'volunteer', // Default role
      }
    ])
    .select() // Add .select() to return the newly created row
    .single();

  if (insertError) {
    console.error('Error auto-syncing user to Supabase:', insertError);
    return null;
  }

  console.log('User auto-synced successfully!');
  return newUser;
}