import type { Metadata } from 'next';
import DownloadsClient from './DownloadsClient';

export const metadata: Metadata = {
  title: 'Downloads | NCERT Books, Notes & Circulars | Vidya Coachings',
  description: 'Find official NCERT textbook PDFs for Classes 1–12, study notes and school circulars from Vidya Coachings.',
};

export default function DownloadsPage() {
  return <DownloadsClient />;
}
