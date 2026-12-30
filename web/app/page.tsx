import { connection } from 'next/server';
import ReservationPage from '@/features/reservation/components/ReservationPage';

export default async function HomePage() {
  await connection()

  return <ReservationPage />
}
