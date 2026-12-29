import CancelForm from '@/features/reservation/components/CancelForm';
import DatePicker from '@/features/reservation/components/DatePicker';
import ReservationForm from '@/features/reservation/components/ReservationForm';
import Timetable from '@/features/reservation/components/Timetable';

export default function HomePage() {
  return (
    <main>
      <header className="page-header">
        <h1>스터디카페 예약</h1>
        <DatePicker />
      </header>

      <div className="layout">
        <Timetable />
        <div className="side">
          <ReservationForm />
          <CancelForm />
        </div>
      </div>
    </main>
  );
}
