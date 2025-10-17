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

export default function VideoPlayer({ src, width = 640, height = 360 }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<any>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient || !videoRef.current) return;

    if (playerRef.current) {
      playerRef.current.dispose();
      playerRef.current = null;
    }

    playerRef.current = videojs(videoRef.current, {
      controls: true,
      responsive: true,
      fluid: true,
      sources: [{
        src,
        type: 'video/mp4'
      }],
      preload: 'auto'
    });

    let timeSet = false;
    playerRef.current.on('loadedmetadata', () => {
      if (!timeSet) {
        playerRef.current.currentTime(30);
        timeSet = true;
      }
    });

    playerRef.current.ready(() => {
      playerRef.current.controlBar.progressControl.hide();
      
      const Button = videojs.getComponent('Button');
      
      class SkipBackwardButton extends Button {
        constructor(player: any, options: any) {
          super(player, options);
          (this as any).controlText('Skip backward 5 seconds');
        }
        
        createEl() {
          return super.createEl('button', {
            className: 'vjs-skip-backward vjs-control vjs-button',
            innerHTML: '<span>⏪5</span>'
          });
        }
        
        handleClick() {
          const currentTime = (this as any).player().currentTime();
          (this as any).player().currentTime(Math.max(0, currentTime - 5));
        }
      }
      
      videojs.registerComponent('SkipBackwardButton', SkipBackwardButton);
      const skipBackward = new SkipBackwardButton(playerRef.current, {});
      playerRef.current.controlBar.addChild(skipBackward, {}, 2);
    });

    return () => {
      if (playerRef.current) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [src, isClient]);

  if (!isClient) {
    return (
      <div style={{ width, height, backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <video
        ref={videoRef}
        className="video-js vjs-default-skin"
        width={width}
        height={height}
        data-setup="{}"
      />
      <style dangerouslySetInnerHTML={{
        __html: `
          .vjs-progress-control {
            display: none !important;
          }
          .vjs-skip-backward {
            width: 3em;
            cursor: pointer;
          }
        `
      }} />
    </div>
  );
}