import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import ReactPlayer from "react-player";
import Hls from "hls.js";
if (typeof window !== "undefined") {
  window.Hls = Hls;
}
import { User, PlayCircle, Award, Leaf, ListChecks, X, CheckCircle, XCircle, Activity } from "lucide-react";
import ReactPlayer from "react-player";
import Hls from "hls.js";
if (typeof window !== "undefined") {
  window.Hls = Hls;
}
import { cn } from "../lib/utils";
import { StudentTracker } from "../components/StudentTracker";

export function Dashboard() {
  const { students, courses, videos, logoUrl, loggedStudentId, updateStudent, isAdmin, logoutStudent } = useStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"id" | "videos" | "cert" | "tracker">("id");
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [activeQuizVideoId, setActiveQuizVideoId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  // Use the authenticated student
  let student = students.find(s => s.id === loggedStudentId);

  // Fallback to simulated/demo student for Admin Preview Mode
  if (!student && (loggedStudentId?.startsWith("MOCK-STUDENT-") || isAdmin)) {
    let mockCourseId = "";
    if (loggedStudentId?.startsWith("MOCK-STUDENT-")) {
      mockCourseId = loggedStudentId.replace("MOCK-STUDENT-", "");
    } else {
      mockCourseId = courses[0]?.id || "";
    }
    
    student = {
      id: loggedStudentId || `MOCK-STUDENT-${mockCourseId}`,
      firstName: "Admin (Demo",
      lastName: "Student)",
      email: "demo@selvalakshmi.edu",
      phone: "9876543210",
      courseId: mockCourseId,
      address: "Selvalakshmi Institute, Tamil Nadu",
      registrationDate: new Date().toISOString(),
      status: "approved",
      quizResults: {}
    };
  }

  if (!student) {
    return <div className="min-h-[50vh] flex items-center justify-center">Loading student data...</div>;
  }

  const course = courses.find(c => c.id === student.courseId) || courses[0];
  const myVideos = videos.filter(v => v.courseId === student.courseId);

  const registrationDate = new Date(student.registrationDate);
  const thirtyDaysLater = new Date(registrationDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  const isAccessExpired = course?.isOffline && new Date() > thirtyDaysLater;

  const submitQuiz = () => {
    if (!activeQuizVideoId) return;
    const activeVideo = myVideos.find(v => v.id === activeQuizVideoId);
    if (!activeVideo || !activeVideo.quiz) return;
    
    let score = 0;
    activeVideo.quiz.questions.forEach(q => {
      if (quizAnswers[q.id] === q.correctAnswer) {
        score++;
      }
    });
    
    const percentage = score / activeVideo.quiz.questions.length;
    let grade = "F";
    if (percentage >= 0.9) grade = "A";
    else if (percentage >= 0.75) grade = "B";
    else if (percentage >= 0.6) grade = "C";
    
    const newQuizResults = { 
      ...(student.quizResults || {}), 
      [activeQuizVideoId]: { 
        videoId: activeQuizVideoId,
        score,
        total: activeVideo.quiz.questions.length,
        grade,
        completedAt: new Date().toISOString()
      }
    };
    
    updateStudent({ ...student, quizResults: newQuizResults });
    setActiveQuizVideoId(null);
  };

  const activeQuizVideo = activeQuizVideoId ? myVideos.find(v => v.id === activeQuizVideoId) : null;

  return (
    <div className="min-h-screen flex flex-col">
      {isAdmin && (
        <div className="bg-amber-600 text-white px-4 py-3 text-center text-sm font-medium flex flex-wrap items-center justify-center gap-3 shadow-sm relative z-40">
          <span>🛡️ <strong>Admin Demo Mode:</strong> You are previewing the student portal view for <strong>{course?.title || "Course"}</strong>.</span>
          <button 
            onClick={() => {
              logoutStudent();
              navigate("/admin");
            }}
            className="bg-white text-amber-900 px-3 py-1 rounded font-bold hover:bg-slate-100 transition text-xs shadow-sm"
          >
            Back to Admin Panel
          </button>
        </div>
      )}
      <div className="flex-1 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar */}
          <div className="w-full md:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-sage-100 overflow-hidden sticky top-24">
              <div className="p-6 border-b border-sage-100 text-center">
                <div className="w-20 h-20 bg-sage-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <User className="w-10 h-10 text-sage-600" />
                </div>
                <h2 className="font-bold text-slate-900">{student.firstName} {student.lastName}</h2>
                <p className="text-sm text-slate-500">Student</p>
                <div className="mt-2">
                  <span className={cn(
                    "px-2 py-1 text-xs font-medium rounded-full",
                    (student.status || "pending") === "approved" && "bg-green-100 text-green-700",
                    (student.status || "pending") === "pending" && "bg-yellow-100 text-yellow-700",
                    (student.status || "pending") === "rejected" && "bg-red-100 text-red-700"
                  )}>
                    {(student.status || "pending").charAt(0).toUpperCase() + (student.status || "pending").slice(1)}
                  </span>
                </div>
              </div>
              <div className="p-2 space-y-1">
                <button
                  onClick={() => setActiveTab("id")}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-sm font-medium transition",
                    activeTab === "id" ? "bg-sage-50 text-sage-700" : "text-slate-600 hover:bg-slate-50",
                    (student.status || "pending") !== "approved" && "opacity-50 cursor-not-allowed pointer-events-none"
                  )}
                  disabled={(student.status || "pending") !== "approved"}
                >
                  <User className="w-5 h-5" /> Student Profile & ID
                </button>
                <button
                  onClick={() => setActiveTab("videos")}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-sm font-medium transition",
                    activeTab === "videos" ? "bg-sage-50 text-sage-700" : "text-slate-600 hover:bg-slate-50",
                    (student.status || "pending") !== "approved" && "opacity-50 cursor-not-allowed pointer-events-none"
                  )}
                  disabled={(student.status || "pending") !== "approved"}
                >
                  <PlayCircle className="w-5 h-5" /> Video Library
                </button>
                <button
                  onClick={() => setActiveTab("cert")}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-sm font-medium transition",
                    activeTab === "cert" ? "bg-sage-50 text-sage-700" : "text-slate-600 hover:bg-slate-50",
                    (student.status || "pending") !== "approved" && "opacity-50 cursor-not-allowed pointer-events-none"
                  )}
                  disabled={(student.status || "pending") !== "approved"}
                >
                  <Award className="w-5 h-5" /> Certificates
                </button>
                <button
                  onClick={() => setActiveTab("tracker")}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-sm font-medium transition",
                    activeTab === "tracker" ? "bg-sage-50 text-sage-700" : "text-slate-600 hover:bg-slate-50",
                    (student.status || "pending") !== "approved" && "opacity-50 cursor-not-allowed pointer-events-none"
                  )}
                  disabled={(student.status || "pending") !== "approved"}
                >
                  <Activity className="w-5 h-5" /> Offline Tracker
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            {(student.status || "pending") === "pending" && (
              <div className="bg-yellow-50 border border-yellow-200 p-8 rounded-xl text-center space-y-4">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-2xl text-yellow-600">⏳</span>
                </div>
                <h2 className="text-xl font-bold text-yellow-800">Application Pending Approval</h2>
                <p className="text-yellow-700 max-w-md mx-auto">
                  Your registration for the <strong>{course?.title}</strong> has been received. Our administrators are currently reviewing your payment and application. You will be able to access the portal once approved.
                </p>
              </div>
            )}
            
            {(student.status || "pending") === "rejected" && (
              <div className="bg-red-50 border border-red-200 p-8 rounded-xl text-center space-y-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-2xl text-red-600">❌</span>
                </div>
                <h2 className="text-xl font-bold text-red-800">Application Rejected</h2>
                <p className="text-red-700 max-w-md mx-auto">
                  Your registration for the <strong>{course?.title}</strong> could not be approved. Please contact our support team for more information regarding your payment or application details.
                </p>
              </div>
            )}

            {(student.status || "pending") === "approved" && activeTab === "id" && (
              <div className="space-y-6">
                <h1 className="text-2xl font-serif font-bold text-sage-900">Student Identity Card</h1>
                <div className="bg-white p-8 rounded-xl shadow-sm border border-sage-100 max-w-md relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-sage-100 rounded-bl-full -z-0"></div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                      {logoUrl ? (
                         <div className="w-16 h-16 rounded-full border border-sage-200 bg-white flex items-center justify-center overflow-hidden p-2.5">
                           <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                         </div>
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-sage-100 flex items-center justify-center">
                          <Leaf className="w-10 h-10 text-sage-600" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-serif font-bold text-sage-900 leading-tight">Selvalakshmi</h3>
                        <p className="text-xs text-sage-600 uppercase tracking-widest">Institute of Health Education</p>
                      </div>
                    </div>

                    <div className="flex gap-6 mb-8">
                      <div className="w-24 h-32 bg-slate-100 border-2 border-sage-200 rounded-md flex items-center justify-center flex-shrink-0">
                         <span className="text-xs text-slate-400">Photo</span>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">Name</p>
                        <p className="font-bold text-slate-900 mb-4">{student.firstName} {student.lastName}</p>
                        
                        <p className="text-xs text-slate-500 mb-1">Course Enrolled</p>
                        <p className="font-bold text-slate-900 mb-4 text-sm">{course?.title} ({course?.duration})</p>
                        
                        <p className="text-xs text-slate-500 mb-1">Student ID</p>
                        <p className="font-mono text-sage-700 font-bold">{student.id}</p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-xs text-slate-500">
                      <p>Valid through: Dec {new Date(student.registrationDate).getFullYear()}</p>
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=50x50&data=${student.id}`} alt="QR Code" className="w-10 h-10 opacity-50" />
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {(student.status || "pending") === "approved" && activeTab === "videos" && (
              <div className="space-y-6">
                <h1 className="text-2xl font-serif font-bold text-sage-900">{course.isWebinar ? "Webinar Modules" : "Video Library"}</h1>
                
                {isAccessExpired ? (
                  <div className="bg-red-50 border border-red-200 p-8 rounded-xl text-center space-y-4 mt-6">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                      <span className="text-2xl text-red-600">⏳</span>
                    </div>
                    <h2 className="text-xl font-bold text-red-800">Access Expired</h2>
                    <p className="text-red-700 max-w-md mx-auto">
                      Your 30-day access to this offline course material has expired.
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-slate-600 mb-8">Access your enrolled course modules here.</p>
                    
                    {course.libraryVideoUrl && (
                      <div className="bg-gradient-to-r from-sage-50 to-white rounded-xl shadow-sm border border-sage-200 overflow-hidden mb-8 p-6">
                        <div className="flex flex-col lg:flex-row gap-6 items-center">
                          <div className="w-full lg:w-1/2 aspect-video bg-slate-900 rounded-lg overflow-hidden relative shrink-0">
                            {playingVideoId === "course-main" ? (() => {
                              const videoUrl = course.libraryVideoUrl || "";
                              const isAudio = videoUrl.toLowerCase().startsWith("data:audio/") || 
                                              videoUrl.toLowerCase().endsWith(".mp3") || 
                                              videoUrl.toLowerCase().endsWith(".wav") || 
                                              videoUrl.toLowerCase().endsWith(".m4a") || 
                                              videoUrl.toLowerCase().endsWith(".ogg") || 
                                              videoUrl.toLowerCase().endsWith(".aac");
                              const isUploadedVideo = !isAudio && (
                                videoUrl.toLowerCase().endsWith(".m3u8") ||
                                videoUrl.includes("firebasestorage.googleapis.com") ||
                                (!videoUrl.includes("youtube.com") && !videoUrl.includes("youtu.be") && videoUrl.startsWith("http")) ||
                                videoUrl.toLowerCase().startsWith("data:video/") || 
                                videoUrl.toLowerCase().endsWith(".mp4") || 
                                videoUrl.toLowerCase().endsWith(".webm") || 
                                videoUrl.toLowerCase().endsWith(".mov") || 
                                videoUrl.toLowerCase().endsWith(".avi") || 
                                videoUrl.toLowerCase().endsWith(".mkv")
                              );
