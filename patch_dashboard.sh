#!/bin/bash

# Add Hls import
sed -i 's/import ReactPlayer from "react-player";/import ReactPlayer from "react-player";\nimport Hls from "hls.js";\nif (typeof window !== "undefined") {\n  window.Hls = Hls;\n}/g' src/pages/Dashboard.tsx

# Patch library video logic
cat << 'REPLACE_LIB' > tmp_lib.txt
                              if (isAudio) {
                                return (
                                  <div className="w-full h-full bg-slate-950 p-6 flex flex-col items-center justify-center gap-4 relative">
                                    {course.imageUrl && (
                                      <img src={course.imageUrl} alt={course.title} className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm" />
                                    )}
                                    <div className="relative z-10 w-full flex flex-col items-center gap-2">
                                      <span className="text-white text-xs font-semibold uppercase tracking-wider bg-sage-800 px-3 py-1 rounded">Course Audio Introduction</span>
                                      <audio src={course.libraryVideoUrl} controls className="w-full max-w-md h-10" />
                                    </div>
                                  </div>
                                );
                              } else if (ReactPlayer.canPlay(videoUrl) || videoUrl.toLowerCase().includes('.m3u8') || videoUrl.toLowerCase().includes('.mp4')) {
                                return (
                                  <div className="w-full h-full bg-slate-900 relative">
                                    <ReactPlayer
                                      url={videoUrl}
                                      playing={true}
                                      controls={true}
                                      width="100%"
                                      height="100%"
                                      config={{ file: { forceHLS: videoUrl.toLowerCase().includes('.m3u8') } }}
                                      style={{ position: "absolute", top: 0, left: 0 }}
                                    />
                                  </div>
                                );
                              } else {
                                return (
                                  <div className="w-full h-full bg-slate-900 relative">
                                    <iframe
                                      src={getAutoplayUrl(videoUrl)}
                                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                      allowFullScreen
                                      className="absolute inset-0 w-full h-full border-0"
                                    ></iframe>
                                  </div>
                                );
                              }
REPLACE_LIB

# Patch myVideos logic
cat << 'REPLACE_MYVID' > tmp_myvid.txt
                          {playingVideoId === video.id && video.url ? (
                            <div className="aspect-video w-full bg-slate-900 relative overflow-hidden">
                              {(ReactPlayer.canPlay(video.url) || video.url.toLowerCase().includes('.m3u8') || video.url.toLowerCase().includes('.mp4')) ? (
                                <ReactPlayer
                                  url={video.url}
                                  playing={true}
                                  controls={true}
                                  width="100%"
                                  height="100%"
                                  config={{ file: { forceHLS: video.url.toLowerCase().includes('.m3u8') } }}
                                  style={{ position: "absolute", top: 0, left: 0 }}
                                />
                              ) : (
                                <iframe
                                  src={getAutoplayUrl(video.url)}
                                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                  allowFullScreen
                                  className="absolute inset-0 w-full h-full border-0"
                                ></iframe>
                              )}
                            </div>
REPLACE_MYVID

# Use awk to replace the library video logic
awk '/if \(isAudio\) \{/{flag=1} /\}\)\(\) : \(\{/{if(flag){system("cat tmp_lib.txt"); flag=0; print "                            })() : ("} else {print}} !flag && $0 !~ /\}\)\(\) : \(\{/' src/pages/Dashboard.tsx > temp1.tsx

# Wait, `temp1.tsx` logic is slightly wrong. The exact string is `})() : (`
# Let's write a python script to patch it exactly.
