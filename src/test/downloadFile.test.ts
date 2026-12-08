import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadBlob } from '@/lib/downloadFile';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('photo downloads', () => {
  it('downloads the original JPEG and releases its URL after the browser has time to save it', () => {
    vi.useFakeTimers();
    const createObjectURL = vi.fn(() => 'blob:original-photo');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });
    const photo = new Blob(['original jpeg bytes'], { type: 'image/jpeg' });
    let savedName = '';
    let savedUrl = '';
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      savedName = this.download;
      savedUrl = this.href;
    });
    downloadBlob(photo, 'ASPIRE-5-RIV04174.jpg');
    expect(createObjectURL).toHaveBeenCalledWith(photo);
    expect(savedName).toBe('ASPIRE-5-RIV04174.jpg');
    expect(savedUrl).toBe('blob:original-photo');
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(30_000);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:original-photo');
  });
});