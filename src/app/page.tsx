import { redirect } from 'next/navigation';

/** The lots list is the home screen; it prompts for a profile when none is saved. */
export default function HomePage() {
  redirect('/lots');
}
