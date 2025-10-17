'use client';

import { useState } from 'react';
import VideoPlayer from '../components/VideoPlayer';

export default function Home() {
  const [currentVideo, setCurrentVideo] = useState('https://vjs.zencdn.net/v/oceans.mp4');

  const videos = [
    {
      src: 'https://vjs.zencdn.net/v/oceans.mp4',
      title: 'Oceans',
      poster: 'https://vjs.zencdn.net/v/oceans.png'
    },
    {
      src: 'https://media.w3.org/2010/05/sintel/trailer_hd.mp4',
      title: 'Sintel Trailer',
      poster: ''
    },
    {
      src: 'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4',
      title: 'Big Buck Bunny',
      poster: ''
    }
  ];

  return (
    <div className="min-h-screen p-8 bg-gray-100 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white">
          Video.js Player Demo
        </h1>
        
        <div className="mb-6">
          <VideoPlayer 
            src={currentVideo}
            poster={videos.find(v => v.src === currentVideo)?.poster}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {videos.map((video, index) => (
            <button
              key={index}
              onClick={() => setCurrentVideo(video.src)}
              className={`p-4 rounded-lg border transition-colors ${
                currentVideo === video.src
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-white border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {video.title}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
            Video.js Features Included:
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-300">
            <li>• Play/Pause controls</li>
            <li>• Volume control</li>
            <li>• Fullscreen mode</li>
            <li>• Progress bar with scrubbing</li>
            <li>• Playback speed control (0.5x - 2x)</li>
            <li>• Responsive design</li>
            <li>• Keyboard shortcuts</li>
            <li>• Event listeners</li>
            <li>• Poster images</li>
            <li>• Multiple video sources</li>
            <li>• HTML5 video with fallbacks</li>
            <li>• Touch-friendly controls</li>
            <li>• 10-second skip buttons</li>
            <li>• Arrow key shortcuts (←/→ for 10s skip)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
