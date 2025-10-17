'use client';

import { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  width?: number;
  height?: number;
}

export default function VideoPlayer({ src, poster, width = 640, height = 360 }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<any>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.dispose();
      playerRef.current = null;
    }
    
    if (videoRef.current) {
      playerRef.current = videojs(videoRef.current, {
        controls: true,
        responsive: true,
        fluid: true,
        playbackRates: [0.5, 1, 1.25, 1.5, 2],
        plugins: {},
        sources: [{
          src,
          type: 'video/mp4'
        }],
        poster,
        preload: 'metadata',
        html5: {
          vhs: {
            overrideNative: true
          }
        }
      });

      // Add event listeners for all Video.js features
      playerRef.current.on('ready', () => {
        console.log('Player is ready');
      });
      
      let timeSet = false;
      playerRef.current.on('loadedmetadata', () => {
        if (!timeSet) {
          setTimeout(() => {
            playerRef.current.currentTime(30);
            timeSet = true;
          }, 100);
        }
      });

      playerRef.current.on('play', () => {
        console.log('Video started playing');
      });

      playerRef.current.on('pause', () => {
        console.log('Video paused');
      });

      playerRef.current.on('ended', () => {
        console.log('Video ended');
      });

      playerRef.current.on('volumechange', () => {
        console.log('Volume changed');
      });

      playerRef.current.on('fullscreenchange', () => {
        console.log('Fullscreen toggled');
      });

      // Hide progress bar and seek controls
      playerRef.current.ready(() => {
        playerRef.current.controlBar.progressControl.hide();
        
        // Remove duplicate time setting
        
        // Add custom 5-second backward skip button
        const Button = videojs.getComponent('Button');
        
        class SkipBackwardButton extends Button {
          constructor(player: any, options: any) {
            super(player, options);
            this.controlText('Skip backward 5 seconds');
          }
          
          createEl() {
            const button = super.createEl('button', {
              className: 'vjs-skip-backward vjs-control vjs-button',
              innerHTML: '<span aria-hidden="true" class="vjs-icon-replay-5"></span><span class="vjs-control-text">Skip backward 5 seconds</span>'
            });
            return button;
          }
          
          handleClick() {
            const currentTime = this.player().currentTime();
            this.player().currentTime(Math.max(0, currentTime - 5));
          }
        }
        
        videojs.registerComponent('SkipBackwardButton', SkipBackwardButton);
        
        const skipBackward = new SkipBackwardButton(playerRef.current, {});
        
        playerRef.current.controlBar.addChild(skipBackward, {}, 2);
      });

      // Add keyboard shortcuts
      playerRef.current.on('keydown', (event: any) => {
        if (event.which === 37) { // Left arrow
          event.preventDefault();
          const currentTime = playerRef.current.currentTime();
          playerRef.current.currentTime(Math.max(0, currentTime - 5));
        }
      });
    }

    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [src, poster]);

  if (!isClient) {
    return (
      <div className="video-container" style={{ width, height, backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="text-white">Loading player...</div>
      </div>
    );
  }

  return (
    <div className="video-container">
      <video
        ref={videoRef}
        className="video-js vjs-default-skin"
        width={width}
        height={height}
        data-setup="{}"
      />
      <style jsx global>{`
        .vjs-skip-backward {
          width: 3em;
          cursor: pointer;
        }
        .vjs-skip-backward:before {
          content: '⏪5';
          font-size: 1.2em;
        }
        .vjs-icon-replay-5:before {
          font-family: Arial, sans-serif;
          content: '⏪5';
        }
        .vjs-progress-control {
          display: none !important;
        }
        .vjs-seek-to-live-control {
          display: none !important;
        }
      `}</style>
    </div>
  );
}