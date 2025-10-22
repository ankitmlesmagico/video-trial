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
      // Show progress control but disable interaction
      const progressControl = playerRef.current.controlBar.progressControl;
      progressControl.show();

      // Completely disable all interactions on progress control
      const progressControlEl = progressControl.el();
      const progressHolder = progressControlEl.querySelector('.vjs-progress-holder');

      // Disable pointer events on all progress elements
      progressControlEl.style.pointerEvents = 'none';
      progressControlEl.style.cursor = 'default';

      if (progressHolder) {
        progressHolder.style.pointerEvents = 'none';
        progressHolder.style.cursor = 'default';
      }

      // Remove all event listeners from progress control
      progressControl.off('click');
      progressControl.off('mousedown');
      progressControl.off('touchstart');
      progressControl.off('mouseup');
      progressControl.off('mousemove');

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

      // Add mobile double-tap functionality with visual arrows
      const videoElement = playerRef.current.el();
      let tapCount = 0;
      let tapTimer: NodeJS.Timeout | null = null;

      const showSkipAnimation = () => {
        // Create skip back animation overlay
        const overlay = document.createElement('div');
        overlay.className = 'skip-back-overlay';
        overlay.innerHTML = `
          <div class="skip-back-animation">
            <div class="skip-arrows">
              <span>⏪</span>
              <span>⏪</span>
            </div>
            <div class="skip-text">-5s</div>
          </div>
        `;

        videoElement.appendChild(overlay);

        // Remove overlay after animation
        setTimeout(() => {
          if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
          }
        }, 1000);
      };

      const handleVideoTap = (e: TouchEvent) => {
        const rect = videoElement.getBoundingClientRect();
        const touch = e.touches[0] || e.changedTouches[0];
        const x = touch.clientX - rect.left;
        const videoWidth = rect.width;

        // Only handle taps on the left half of the video
        if (x < videoWidth / 2) {
          tapCount++;

          if (tapTimer) {
            clearTimeout(tapTimer);
          }

          tapTimer = setTimeout(() => {
            if (tapCount >= 2) {
              // Double tap or more - skip back 5 seconds
              const currentTime = playerRef.current.currentTime();
              playerRef.current.currentTime(Math.max(0, currentTime - 5));
              showSkipAnimation();
            }
            tapCount = 0;
          }, 300); // 300ms window for double tap

          e.preventDefault();
          e.stopPropagation();
        }
      };

      videoElement.addEventListener('touchend', handleVideoTap, { passive: false });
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
          /* Completely disable progress control interactions */
          .vjs-progress-control,
          .vjs-progress-control *,
          .vjs-progress-control .vjs-progress-holder,
          .vjs-progress-control .vjs-play-progress,
          .vjs-progress-control .vjs-load-progress,
          .vjs-progress-control .vjs-mouse-display {
            pointer-events: none !important;
            cursor: default !important;
            user-select: none !important;
          }
          
          /* Disable hover and active states */
          .vjs-progress-control:hover,
          .vjs-progress-control:active,
          .vjs-progress-control:focus,
          .vjs-progress-control:hover .vjs-progress-holder {
            transform: none !important;
            outline: none !important;
          }
          
          /* Disable touch actions completely */
          .vjs-progress-control {
            touch-action: none !important;
            -webkit-touch-callout: none !important;
            -webkit-user-select: none !important;
            -moz-user-select: none !important;
            -ms-user-select: none !important;
          }
          .vjs-skip-backward {
            width: 3em;
            cursor: pointer;
          }
          
          /* Mobile double-tap skip back animation */
          .skip-back-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 50%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            pointer-events: none;
            z-index: 1000;
          }
          
          .skip-back-animation {
            background: rgba(0, 0, 0, 0.7);
            border-radius: 50%;
            width: 80px;
            height: 80px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: white;
            animation: skipBackPulse 1s ease-out;
          }
          
          .skip-arrows {
            font-size: 24px;
            margin-bottom: 4px;
          }
          
          .skip-arrows span {
            display: inline-block;
            animation: skipArrowMove 0.6s ease-out;
          }
          
          .skip-arrows span:nth-child(2) {
            animation-delay: 0.1s;
          }
          
          .skip-text {
            font-size: 12px;
            font-weight: bold;
          }
          
          @keyframes skipBackPulse {
            0% {
              transform: scale(0.8);
              opacity: 0;
            }
            50% {
              transform: scale(1.1);
              opacity: 1;
            }
            100% {
              transform: scale(1);
              opacity: 0;
            }
          }
          
          @keyframes skipArrowMove {
            0% {
              transform: translateX(10px);
              opacity: 0;
            }
            50% {
              transform: translateX(0);
              opacity: 1;
            }
            100% {
              transform: translateX(-10px);
              opacity: 0.7;
            }
          }
        `
      }} />
    </div>
  );
}