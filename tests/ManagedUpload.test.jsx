// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useUpload } from '../src/hooks/useUpload';

const mock = vi.hoisted(() => ({ enabled: true, upload: vi.fn(), post: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock('../src/utils/backendDeletion', () => ({ get managedCloudinaryEnabled() { return mock.enabled; }, uploadManagedCloudinary: mock.upload }));
vi.mock('../src/config/cloudinary', () => ({ CLOUDINARY_UPLOAD_URL: 'https://api.cloudinary.com/v1_1/sample/auto/upload', cloudinaryConfig: { cloudName: 'sample', uploadPreset: 'unsigned' }, MAX_FILE_SIZE: 10000000 }));
vi.mock('axios', () => ({ default: { post: mock.post } }));
vi.mock('react-hot-toast', () => ({ default: { success: mock.success, error: mock.error } }));
const verified = { managedAssetId: 'a1', publicId: 'notes-app/owner/a1.pdf', resourceType: 'raw', url: 'https://res.cloudinary.com/sample/raw/upload/a1.pdf', bytes: 10 };
beforeEach(() => { mock.enabled = true; mock.upload.mockReset().mockResolvedValue(verified); mock.post.mockReset().mockResolvedValue({ data: { secure_url: verified.url } }); mock.success.mockClear(); mock.error.mockClear(); });
afterEach(cleanup);
it('uploads through the authenticated backend and uses only server-verified metadata', async () => {
  const { result } = renderHook(() => useUpload()); let upload;
  await act(async () => { upload = await result.current.uploadToCloudinary(new File(['123'], 'a.pdf', { type: 'application/pdf' }), 'raw'); });
  expect(mock.upload).toHaveBeenCalledWith({ resourceType: 'raw', filename: 'a.pdf', mimeType: 'application/pdf', base64: 'MTIz' });
  expect(upload).toMatchObject(verified);
  expect(mock.post).not.toHaveBeenCalled();
});
it('does not fall back to an unverified URL if backend verification fails', async () => {
  mock.upload.mockResolvedValueOnce(null);
  const { result } = renderHook(() => useUpload()); let upload;
  await act(async () => { upload = await result.current.uploadToCloudinary(new File(['123'], 'a.pdf'), 'raw'); });
  expect(upload).toBeNull();
  expect(mock.error).toHaveBeenCalledWith(expect.stringContaining('may exist in cloud storage'));
});
it('preserves the legacy upload flow when managed uploads are not enabled', async () => {
  mock.enabled = false; mock.post.mockResolvedValueOnce({ data: { secure_url: 'https://example.com/file', public_id: 'legacy' } });
  const { result } = renderHook(() => useUpload()); let upload;
  await act(async () => { upload = await result.current.uploadToCloudinary(new File(['123'], 'a.pdf'), 'raw'); });
  expect(mock.upload).not.toHaveBeenCalled(); expect(upload.publicId).toBe('legacy');
  expect(mock.post.mock.calls[0][1].get('upload_preset')).toBe('unsigned');
});
