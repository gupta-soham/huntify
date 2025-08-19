"use client";

import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Maximize2, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface VideoPopupProps {
  children: React.ReactNode;
}

export function VideoPopup({ children }: VideoPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [videoBlobUrl, setVideoBlobUrl] = useState<string | null>(null);

  // Fetch video as blob and create object URL for reliable loading
  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const response = await fetch("/demo.mp4");

        if (!response.ok) {
          throw new Error(`Failed to fetch video: ${response.status}`);
        }

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);

        console.log(
          "[VideoPopup] video fetched successfully, blob URL:",
          blobUrl
        );
        setVideoBlobUrl(blobUrl);
        setIsVideoLoaded(true);
      } catch (error) {
        console.error("[VideoPopup] failed to fetch video:", error);
      }
    };

    fetchVideo();

    // Cleanup blob URL on unmount
    return () => {
      if (videoBlobUrl) {
        URL.revokeObjectURL(videoBlobUrl);
      }
    };
  }, []);

  // Auto-play when dialog opens
  useEffect(() => {
    if (!isOpen || !videoBlobUrl) return;

    const v = videoRef.current;
    if (!v) return;

    console.log(
      "[VideoPopup] dialog opened, setting video src to blob URL:",
      videoBlobUrl
    );

    // Set the video source to the blob URL
    v.src = videoBlobUrl;

    // Listen for video metadata to get duration
    const onLoadedMetadata = () => {
      setDuration(v.duration || 0);
      console.log("[VideoPopup] video metadata loaded, duration:", v.duration);
    };

    const onTimeUpdate = () => {
      setCurrentTime(v.currentTime || 0);
    };

    v.addEventListener("loadedmetadata", onLoadedMetadata);
    v.addEventListener("timeupdate", onTimeUpdate);

    // Attempt muted autoplay
    v.muted = true;
    v.play()
      .then(() => {
        console.log("[VideoPopup] autoplay successful");
        setIsPlaying(true);
        setIsMuted(true);
      })
      .catch((error) => {
        console.log("[VideoPopup] autoplay failed:", error);
        // Video is ready but autoplay blocked - user can click to play
      });

    return () => {
      v.removeEventListener("loadedmetadata", onLoadedMetadata);
      v.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, [isOpen, videoBlobUrl]);

  // Handle mouse movement for controls visibility
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch((error) => {
            console.log("Play failed:", error);
          });
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current
        .requestFullscreen()
        .then(() => {
          setIsFullscreen(true);
        })
        .catch((error) => {
          console.log("Fullscreen failed:", error);
        });
    } else if (document.fullscreenElement) {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current && duration > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      const seekTime = percent * duration;
      videoRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent
        className="max-w-6xl w-[95vw] h-[90vh] p-0 overflow-hidden bg-black/95 border-0"
        showCloseButton={false}
      >
        {/* Accessible title for screen readers (visually hidden) */}
        <DialogTitle className="sr-only">Huntify demo</DialogTitle>

        <motion.div
          ref={containerRef}
          className="relative w-full h-full bg-black"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => isPlaying && setShowControls(false)}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
        >
          {/* Enhanced Blurred Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/40 to-black/60" />

          {/* Video Element */}
          <video
            ref={videoRef}
            className="w-full h-full object-contain"
            src="/demo.mp4"
            playsInline
            onEnded={() => setIsPlaying(false)}
            onClick={togglePlayPause}
          />

          {/* Custom Video Controls */}
          <AnimatePresence>
            {showControls && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 pointer-events-none"
              >
                {/* Top Bar */}
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent p-6 pointer-events-auto">
                  <div className="flex justify-between items-center">
                    <motion.h3
                      className="text-white text-xl font-semibold"
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      Huntify Demo
                    </motion.h3>
                    <motion.button
                      onClick={() => setIsOpen(false)}
                      className="text-white/70 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.1 }}
                    >
                      <X className="w-6 h-6" />
                    </motion.button>
                  </div>
                </div>

                {/* Center Play Button (when paused) */}
                {!isPlaying && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-auto"
                  >
                    <motion.button
                      onClick={togglePlayPause}
                      className="bg-primary/90 hover:bg-primary text-white rounded-full p-6 shadow-2xl"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 17,
                      }}
                    >
                      <Play className="w-12 h-12 ml-1" fill="currentColor" />
                    </motion.button>
                  </motion.div>
                )}

                {/* Bottom Controls */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 pointer-events-auto">
                  {/* Progress Bar */}
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mb-4"
                  >
                    <div
                      className="w-full h-2 bg-white/20 rounded-full cursor-pointer overflow-hidden"
                      onClick={handleSeek}
                    >
                      <motion.div
                        className="h-full bg-primary rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 0.1 }}
                      />
                    </div>
                  </motion.div>

                  {/* Control Buttons */}
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-4">
                      <motion.button
                        onClick={togglePlayPause}
                        className="text-white hover:text-primary transition-colors p-2 rounded-full hover:bg-white/10"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {isPlaying ? (
                          <Pause className="w-6 h-6" fill="currentColor" />
                        ) : (
                          <Play className="w-6 h-6" fill="currentColor" />
                        )}
                      </motion.button>

                      <motion.button
                        onClick={toggleMute}
                        className="text-white hover:text-primary transition-colors p-2 rounded-full hover:bg-white/10"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {isMuted ? (
                          <VolumeX className="w-6 h-6" />
                        ) : (
                          <Volume2 className="w-6 h-6" />
                        )}
                      </motion.button>

                      <span className="text-white/80 text-sm font-medium">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                    </div>

                    <motion.button
                      onClick={toggleFullscreen}
                      className="text-white hover:text-primary transition-colors p-2 rounded-full hover:bg-white/10"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Maximize2 className="w-6 h-6" />
                    </motion.button>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading Indicator */}
          {!isVideoLoaded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-black/50"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full"
              />
            </motion.div>
          )}
        </motion.div>
      </DialogContent>

      {/* Enhanced Blur Overlay */}
      <DialogOverlay className="bg-black/80 backdrop-blur-xl" />
    </Dialog>
  );
}
