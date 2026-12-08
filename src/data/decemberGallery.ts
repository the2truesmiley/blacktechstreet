import { aspire5Photos } from './aspire5Gallery';
import type { GalleryPhoto } from '@/hooks/useGalleryPhotos';

/** The same originals power the dedicated album and the main gallery. */
export const decemberGalleryPhotos: GalleryPhoto[] = aspire5Photos.map((photo, index) => ({
  id: `aspire-dec5-${photo.id}`,
  title: `ASPIRE AI Workshop · December 5 · Photo ${String(index + 1).padStart(2, '0')}`,
  event_date: '2026-12-05T12:00:00',
  location: 'Langston University, Tulsa',
  tags: ['ASPIRE', 'Workshop', 'Community', 'December 2026'],
  image_url: photo.url,
  created_at: '2026-12-05T12:00:00',
}));

export const decemberHighlights = ['riv03962', 'riv04024', 'riv03906'].map(id =>
  aspire5Photos.find(photo => photo.id === id)!
);