import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Instagram, Facebook, Linkedin, Loader2, Maximize2 } from 'lucide-react';
import { TopNavBar } from '@/components/timeline/TopNavBar';
import { Footer } from '@/components/timeline/Footer';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useSEO } from '@/hooks/useSEO';
import { aspire5Photos } from '@/data/aspire5Gallery';
import { aspire5Previews } from '@/data/aspire5Previews';
import { deliverFile } from '@/lib/downloadFile';

const socials = [
  { name: 'Instagram', tag: '@blacktechstreet', url: 'https://instagram.com/blacktechstreet', icon: Instagram },
  { name: 'Facebook', tag: '@blacktechstreet', url: 'https://facebook.com/blacktechstreet', icon: Facebook },
  { name: 'LinkedIn', tag: 'Black Tech Street', url: 'https://www.linkedin.com/company/76900155', icon: Linkedin },
];

function SocialTags() {
  return <div className="flex flex-wrap gap-2">
    {socials.map(social => <Button asChild variant="outline" size="sm" className="min-h-11" key={social.name}>
      <a href={social.url} target="_blank" rel="noopener noreferrer" title={`${social.name}: ${social.tag}`}>
        <social.icon aria-hidden="true" />{social.name}
      </a>
    </Button>)}
  </div>;
}

export default function Aspire5Gallery() {
  useSEO({ title: 'ASPIRE 5 Gallery | Black Tech Street', description: 'View and download photos from the ASPIRE 5 AI Workshop certificate celebration. Tag Black Tech Street when you share your photos.', canonical: 'https://blacktechstreet.ai/aspiredec5gallery' });
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [downloadIndex, setDownloadIndex] = useState<number | null>(null);
  const [file, setFile] = useState<Blob | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const activePhoto = activeIndex === null ? null : aspire5Photos[activeIndex];
  const downloadPhoto = downloadIndex === null ? null : aspire5Photos[downloadIndex];
  const step = (delta: number) => setActiveIndex(index => index === null ? null : (index + delta + aspire5Photos.length) % aspire5Photos.length);

  useEffect(() => {
    if (!downloadPhoto) return;
    const controller = new AbortController();
    setFile(null);
    setError(false);
    fetch(downloadPhoto.url, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Photo unavailable');
        return response.blob();
      })
      .then(blob => {
        if (!blob.size || !blob.type.startsWith('image/')) throw new Error('Invalid photo');
        setFile(blob);
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [downloadPhoto, attempt]);

  useEffect(() => {
    if (activeIndex === null || downloadIndex !== null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, downloadIndex]);

  const prepareDownload = (index: number) => {
    setFile(null);
    setError(false);
    setActiveIndex(null);
    setDownloadIndex(index);
  };

  return <div className="min-h-screen bg-background text-foreground">
    <TopNavBar />
    <main className="mx-auto max-w-6xl px-5 pb-16 pt-28 sm:pt-32">
      <Button asChild variant="link" className="mb-5 h-auto p-0"><Link to="/gallery"><ArrowLeft />All galleries</Link></Button>
      <header className="mb-8 border-b border-border pb-8">
        <h1 className="font-display text-4xl font-bold sm:text-6xl">ASPIRE 5 <span className="text-primary">Gallery</span></h1>
        <p className="mt-4 text-lg text-muted-foreground">ASPIRE AI Workshop · Certificate celebration · {aspire5Photos.length} photos</p>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="mb-2 font-medium">Sharing your moment? Tag us.</p>
            <p className="text-sm text-muted-foreground">@blacktechstreet on Instagram and Facebook.<br />Black Tech Street on LinkedIn.</p>
          </div>
          <SocialTags />
        </div>
      </header>
      <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {aspire5Photos.map((photo, index) => <figure key={photo.id} className="min-w-0">
          <Button variant="ghost" className="group relative block h-auto w-full overflow-hidden rounded-lg p-0 hover:bg-transparent" aria-label={`View photo ${index + 1}`} onClick={() => setActiveIndex(index)}>
            <img src={aspire5Previews[photo.id]} alt={photo.alt} width="720" height="480" loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async" className="aspect-[3/2] w-full bg-muted object-contain" />
            <span className="absolute bottom-3 right-3 rounded-md bg-background/80 p-2 text-foreground"><Maximize2 /></span>
          </Button>
          <figcaption className="mt-3 flex items-center justify-end gap-2">
            <Button variant="ghost" size="sm" className="min-h-11" onClick={() => prepareDownload(index)} aria-label={`Download photo ${index + 1}`}><Download />Download</Button>
          </figcaption>
        </figure>)}
      </div>
    </main>
    <Dialog open={!!activePhoto} onOpenChange={open => { if (!open) setActiveIndex(null); }}>
      <DialogContent className="max-h-[95dvh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto rounded-lg p-4 pt-16 [&>button]:h-11 [&>button]:w-11" >
        {activePhoto && <>
          <DialogTitle>ASPIRE 5 Gallery</DialogTitle>
          <DialogDescription className="sr-only">{activePhoto.alt}</DialogDescription>
          <img src={activePhoto.url} alt={activePhoto.alt} className="max-h-[60dvh] w-full object-contain" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2"><Button variant="outline" size="icon" className="h-11 w-11" title="Previous photo" aria-label="Previous photo" onClick={() => step(-1)}><ChevronLeft /></Button><Button variant="outline" size="icon" className="h-11 w-11" title="Next photo" aria-label="Next photo" onClick={() => step(1)}><ChevronRight /></Button></div>
            <Button className="min-h-11" onClick={() => { if (activeIndex !== null) prepareDownload(activeIndex); }}><Download />Download</Button>
          </div>
        </>}
      </DialogContent>
    </Dialog>
    <Dialog open={!!downloadPhoto} onOpenChange={open => { if (!open) setDownloadIndex(null); }}>
      <DialogContent className="max-h-[95dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg pt-16 [&>button]:min-h-11">
        <DialogTitle className="font-display text-2xl">Your moment. Tag Black Tech Street.</DialogTitle>
        <DialogDescription>When you post your ASPIRE 5 photo, please tag @blacktechstreet on Instagram and Facebook, or Black Tech Street on LinkedIn.</DialogDescription>
        {downloadPhoto && <img src={aspire5Previews[downloadPhoto.id]} alt={downloadPhoto.alt} width="720" height="480" className="max-h-[30dvh] w-full rounded-md object-contain" />}
        <SocialTags />
        <p className="text-sm text-muted-foreground">Original photo · JPG · 1920 × 1280</p>
        {error ? <div role="alert" className="space-y-3"><p className="text-sm text-destructive">This photo could not be prepared. Please try again.</p><Button variant="outline" onClick={() => setAttempt(value => value + 1)}>Try again</Button></div>
          : <Button disabled={!file} onClick={() => { if (file && downloadPhoto) void deliverFile(file, downloadPhoto.filename); }}>{file ? <Download /> : <Loader2 className="animate-spin" />}{file ? 'Download original photo' : 'Preparing photo…'}</Button>}
      </DialogContent>
    </Dialog>
    <div className="mx-auto max-w-6xl px-5 [&_footer_.grid]:md:grid-cols-2 [&_footer_.grid]:lg:grid-cols-4"><Footer /></div>
  </div>;
}