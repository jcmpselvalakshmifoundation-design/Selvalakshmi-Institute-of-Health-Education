with open("src/pages/Register.tsx", "r") as f:
    content = f.read()

start_marker = '{selectedCourseObj.videoUrl ? ('
end_marker = '                  </div>\n                ) : selectedCourseObj.imageUrl'

start_idx = content.find(start_marker)
end_idx = content.find(end_marker, start_idx)

if start_idx != -1 and end_idx != -1:
    replacement = """{selectedCourseObj.videoUrl ? (
                  <div className="mb-6 rounded-lg overflow-hidden border border-slate-100 shadow-inner bg-slate-50 relative aspect-video">
                    {isExpired ? (
                      <div className="absolute inset-0 bg-sage-950/95 flex flex-col items-center justify-center text-center p-4 z-10">
                        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-2 border border-red-500/20">
                          <span className="w-6 h-6 text-red-400 font-bold text-xl block">!</span>
                        </div>
                        <h4 className="text-white font-serif font-bold text-sm mb-1">{language === "en" ? "Free Preview Ended" : "இலவச முன்னோட்டம் முடிந்தது"}</h4>
                        <p className="text-sage-200 text-[11px] leading-relaxed max-w-[240px] mb-3">
                          {language === "en" ? "Complete registration to unlock full course lectures, certification & study materials!" : "முழு வகுப்பு வீடியோக்களையும் காணப் பதிவு செய்து கட்டணம் செலுத்தவும்!"}
                        </p>
                        <button
                          onClick={() => {
                            setIsExpired(false);
                            setTimeLeft(120);
                          }}
                          className="bg-white/10 hover:bg-white/20 text-white font-medium text-xs px-2 py-1.5 rounded transition"
                        >
                          {language === "en" ? "Reset Preview" : "முன்னோட்டத்தை மீட்டமை"}
                        </button>
                      </div>
                    ) : isPlaying ? (
                      (() => {
                        const videoUrl = selectedCourseObj.videoUrl || "";
                        const isUploaded = videoUrl.startsWith("data:");
                        const isAudio = videoUrl.toLowerCase().startsWith('data:audio/') || 
                                        (!isUploaded && (
                                          videoUrl.toLowerCase().includes('.mp3') || 
                                          videoUrl.toLowerCase().includes('.wav') || 
                                          videoUrl.toLowerCase().includes('.m4a') || 
                                          videoUrl.toLowerCase().includes('.ogg') || 
                                          videoUrl.toLowerCase().includes('.aac')
                                        ));
                        
                        const isUploadedVideo = !isAudio && (
                          isUploaded ||
                          videoUrl.toLowerCase().includes('.mp4') || 
                          videoUrl.toLowerCase().includes('.webm') || 
                          videoUrl.toLowerCase().includes('.mov') || 
                          videoUrl.toLowerCase().includes('.avi') || 
                          videoUrl.toLowerCase().includes('.mkv') ||
                          videoUrl.includes('firebasestorage.googleapis.com') ||
                          (!videoUrl.includes('youtube.com') && !videoUrl.includes('youtu.be') && videoUrl.startsWith('http'))
                        );

                        if (isAudio) {
                          return (
                            <div className="w-full h-full bg-slate-950 p-6 flex flex-col items-center justify-center gap-4 relative">
                              {selectedCourseObj.imageUrl && (
                                <img src={selectedCourseObj.imageUrl} alt={selectedCourseObj.title} className="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm" />
                              )}
                              <div className="relative z-10 w-full flex flex-col items-center gap-2">
                                <span className="text-white text-xs font-semibold uppercase tracking-wider bg-sage-800 px-3 py-1 rounded">Course Audio Introduction</span>
                                <audio src={selectedCourseObj.videoUrl} autoPlay controls className="w-full max-w-md h-10" />
                              </div>
                              <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm text-white text-xs px-2 py-1 rounded flex items-center gap-1.5 font-mono z-10">
                                <span>Preview: {formatTime(timeLeft)}</span>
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
                              <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm text-white text-xs px-2 py-1 rounded flex items-center gap-1.5 font-mono z-10 pointer-events-none">
                                <span>Preview: {formatTime(timeLeft)}</span>
                              </div>
                            </div>
                          );
                        } else {
                          let embedUrl = videoUrl;
                          if (embedUrl && !/^https?:\/\//i.test(embedUrl)) {
                            embedUrl = "https://" + embedUrl;
                          }
                          if (embedUrl.includes("youtube.com/watch?v=")) {
                            embedUrl = embedUrl.replace("youtube.com/watch?v=", "youtube.com/embed/");
                          } else if (embedUrl.includes("youtu.be/")) {
                            embedUrl = embedUrl.replace("youtu.be/", "youtube.com/embed/");
                          }
                          const separator = embedUrl.includes("?") ? "&" : "?";
                          embedUrl = `${embedUrl}${separator}autoplay=1`;
                          return (
                            <div className="w-full h-full relative">
                              <iframe 
                                src={embedUrl}
                                className="w-full h-full border-0 absolute inset-0"
                                allowFullScreen
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              />
                              <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm text-white text-xs px-2 py-1 rounded flex items-center gap-1.5 font-mono z-10 pointer-events-none">
                                <span>Preview: {formatTime(timeLeft)}</span>
                              </div>
                            </div>
                          );
                        }
                      })()
                    ) : (
                      <div className="relative w-full h-full cursor-pointer" onClick={(e) => { e.preventDefault(); if (!isExpired) setIsPlaying(true); }}>
                        {selectedCourseObj.imageUrl ? (
                          <img
                            src={selectedCourseObj.imageUrl}
                            alt={selectedCourseObj.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-sage-100 text-sage-400">
                            <span>No Thumbnail</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition flex flex-col items-center justify-center gap-2">
                          <div className="w-12 h-12 rounded-full bg-white/90 group-hover:bg-white text-sage-700 flex items-center justify-center shadow-lg transition duration-300 transform group-hover:scale-110">
                            <PlayCircle className="w-6 h-6 fill-current text-sage-700" />
                          </div>
                          <span className="bg-black/60 backdrop-blur-sm text-white text-[11px] px-2.5 py-1 rounded-full font-medium tracking-wide shadow">
                            Watch 2-Min Free Preview
                          </span>
                        </div>
                      </div>
                    )}"""
    content = content[:start_idx] + replacement + content[end_idx:]

with open("src/pages/Register.tsx", "w") as f:
    f.write(content)
