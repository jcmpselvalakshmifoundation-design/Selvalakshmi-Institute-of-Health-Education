#!/bin/bash

# Add Hls import
sed -i 's/import ReactPlayer from "react-player";/import ReactPlayer from "react-player";\nimport Hls from "hls.js";\nif (typeof window !== "undefined") {\n  window.Hls = Hls;\n}/g' src/pages/Courses.tsx

# Replace the complicated render logic
cat << 'REPLACE' > tmp_replace.txt
            if (isAudio) {
              return (
                <div className="w-full h-full relative flex flex-col justify-center items-center p-4 bg-sage-900">
                  {course.imageUrl && (
                    <img
                      src={course.imageUrl}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm"
                    />
                  )}
                  <div className="relative z-10 w-full flex flex-col items-center gap-2">
                    <span className="text-white text-[10px] font-semibold uppercase tracking-wider bg-sage-800 px-2 py-0.5 rounded">Audio Preview</span>
                    <audio
                      src={course.videoUrl}
                      autoPlay
                      controls
                      className="w-full max-w-[240px] h-8"
                    />
                  </div>
                  <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm text-white text-xs px-2 py-1 rounded flex items-center gap-1.5 font-mono z-10">
                    <Clock className="w-3 h-3 text-amber-400 animate-pulse" />
                    <span>Preview: {formatTime(timeLeft)}</span>
                  </div>
                </div>
              );
            } else if (ReactPlayer.canPlay(videoUrl) || videoUrl.toLowerCase().includes('.m3u8') || videoUrl.toLowerCase().includes('.mp4')) {
              return (
                <div className="w-full h-full relative bg-slate-900">
                  <ReactPlayer 
                    url={videoUrl}
                    playing={true}
                    controls={true}
                    width="100%"
                    height="100%"
                    config={{ file: { forceHLS: videoUrl.toLowerCase().includes('.m3u8') } }}
                    style={{ position: "absolute", top: 0, left: 0 }}
                  />
                  <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm text-white text-xs px-2 py-1 rounded flex items-center gap-1.5 font-mono z-10 pointer-events-none">
                    <Clock className="w-3 h-3 text-amber-400 animate-pulse" />
                    <span>Preview: {formatTime(timeLeft)}</span>
                  </div>
                </div>
              );
            } else {
              return (
                <div className="w-full h-full relative bg-slate-900">
                  <iframe
                    src={getAutoplayUrl(videoUrl)}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-0"
                  ></iframe>
                  <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm text-white text-xs px-2 py-1 rounded flex items-center gap-1.5 font-mono z-10 pointer-events-none">
                    <Clock className="w-3 h-3 text-amber-400 animate-pulse" />
                    <span>Preview: {formatTime(timeLeft)}</span>
                  </div>
                </div>
              );
            }
REPLACE

# Extract the part to replace
awk '/if \(isAudio\) \{/{flag=1} /\}\)\(\)/{if(flag){system("cat tmp_replace.txt"); flag=0}} !flag' src/pages/Courses.tsx > temp_courses.tsx

mv temp_courses.tsx src/pages/Courses.tsx
rm tmp_replace.txt
