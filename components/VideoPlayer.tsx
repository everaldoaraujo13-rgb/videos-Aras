import React from 'react';

interface VideoPlayerProps {
  videoUrl: string | null;
  aspectRatio: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl, aspectRatio }) => {
  if (!videoUrl) return null;

  // Determine container aspect ratio class
  const ratioClass = aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16] max-w-sm mx-auto';

  return (
    <div className="w-full h-full flex flex-col items-center justify-center animate-fade-in">
      <div className={`relative w-full ${ratioClass} bg-black rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10`}>
        <video 
          src={videoUrl} 
          controls 
          autoPlay 
          loop 
          className="w-full h-full object-cover"
        />
      </div>
      <div className="mt-4 flex gap-4">
        <a 
          href={videoUrl} 
          download="veo-generated-video.mp4"
          className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Download Video
        </a>
      </div>
    </div>
  );
};