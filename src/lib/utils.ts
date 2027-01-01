export const getImageUrl = (path: string | null | undefined): string => {
  if (!path) return '';
  
  // If it's already an absolute URL, return it
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  
  const rawBase = import.meta.env.VITE_STORAGE_URL 
    ? import.meta.env.VITE_STORAGE_URL.replace(/\/$/, '') 
    : 'http://localhost:8000';
    
  // If baseUrl already ends with /storage, remove it to avoid duplication
  const baseUrl = rawBase.endsWith('/storage') ? rawBase.slice(0, -8) : rawBase;
  
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  
  if (cleanPath.startsWith('/storage/')) {
    return `${baseUrl}${cleanPath}`;
  }
  
  return `${baseUrl}/storage${cleanPath}`;
};

export const getYouTubeID = (url?: string | null): string | null =>
  url?.match(/(?:youtu\.be\/|\/(?:v|embed|shorts|live)\/|[?&]v=)([\w-]{11})(?![\w-])/)?.[1] ?? null;
