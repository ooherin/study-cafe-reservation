import { connection } from 'next/server';
import ReservationPage from '@/features/reservation/components/ReservationPage';
import { getTodayInSeoul } from '@/features/reservation/date';

export default async function HomePage() {
  await connection()

  return <ReservationPage initialDate={getTodayInSeoul()} />
}
