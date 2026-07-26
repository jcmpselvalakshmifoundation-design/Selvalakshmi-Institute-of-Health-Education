import re

with open('src/pages/Dashboard.tsx', 'r') as f:
    content = f.read()

# Replace the library video logic
# Find "if (isAudio) {" and then find the corresponding "})() : ("

start_idx = content.find('if (isAudio) {')
end_idx = content.find('})() : (', start_idx)

if start_idx != -1 and end_idx != -1:
    replacement_lib = """if (isAudio) {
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
                            """
    content = content[:start_idx] + replacement_lib + content[end_idx:]

# Replace the myVideos logic
start_myvid = content.find('{playingVideoId === video.id && video.url ? (')
end_myvid = content.find(') : (', start_myvid)
end_myvid2 = content.find('onClick={() => setPlayingVideoId(video.id)}', end_myvid)
# actually just replace the block between {playingVideoId === video.id && video.url ? ( and the ) : (
if start_myvid != -1 and end_myvid != -1:
    replacement_myvid = """{playingVideoId === video.id && video.url ? (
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
                          """
    content = content[:start_myvid] + replacement_myvid + content[end_myvid:]

with open('src/pages/Dashboard.tsx', 'w') as f:
    f.write(content)
