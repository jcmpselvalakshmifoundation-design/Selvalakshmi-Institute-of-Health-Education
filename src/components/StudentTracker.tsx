import { useState, useEffect } from "react";
import { useStore } from "../context/StoreContext";
import { Student, HealthTracker, Course } from "../types";
import { Check, Save, Download, Upload, Eye, X, ExternalLink, Languages } from "lucide-react";

type Lang = "ta" | "en";

const t = {
  ta: {
    selectLanguage: "மொழி",
    dietPdfTitle: "உணவுக் கட்டுப்பாட்டுத் தாள் (PDF)",
    dietPdfDesc: "உங்களுக்கு வழங்கப்பட்ட உணவுக் கட்டுப்பாட்டுத் தாளைப் பார்க்கவும் அல்லது பதிவிறக்கவும்.",
    viewDietSheet: "உணவுத் தாளைப் பார்",
    downloadPdf: "PDF பதிவிறக்கு",
    openNewTab: "புதிய தாவலில் திற",
    close: "மூடு",
    pdfWarning: "⚠️ உலாவி பாதுகாப்பு காரணமாக கீழே PDF திறக்கவில்லை என்றால், புதிய தாவலில் திறந்து பார்க்கலாம் அல்லது பதிவிறக்கலாம்.",
    
    bloodReportTitle: "🩸 ரத்தப் பரிசோதனை அறிக்கை சரிபார்ப்பு (Physical Evidence)",
    bloodReportDesc: "நேரடிப் பயிற்சிக்கு உங்கள் அசல் ரத்தப் பரிசோதனை அறிக்கையைப் பதிவேற்றுவது கட்டாயமாகும் (800KB க்குள்).",
    uploadReport: "ரத்தப் பரிசோதனை அறிக்கை பதிவேற்றுக (PDF / Image)",
    reuploadReport: "மீண்டும் அறிக்கை பதிவேற்றுக",
    viewReport: "பதிவேற்றிய அறிக்கையைப் பார்",
    received: "✓ பெறப்பட்டது",
    
    assignmentTitle: "நேரடிப் பயிற்சி ஒப்படைப்பு வீடியோ (Assignment Video)",
    assignmentDesc: "உங்கள் பதிவு செய்யப்பட்ட பயிற்சி ஒப்படைப்பு வீடியோவின் இணைய முகவரியை (URL) வழங்கவும் (உதா: Google Drive, YouTube link).",
    videoUrlLabel: "வீடியோ URL",
    videoUrlPlaceholder: "https://...",
    
    dietTrackerTitle: "7 நாள் உணவு கண்காணிப்பு அட்டவணை (7-Day Diet Tracker)",
    dietTrackerDesc: "வழங்கப்பட்ட 1 வார உணவு அட்டவணையின்படி ஒவ்வொரு உணவு/பானத்தை அருந்திய பின் தேர்வு (Tick) செய்யவும்.",
    
    day: "நாள்",
    morningDrink: "காலை பானம்",
    morningDrinkSub: "(கொத்தமல்லி)",
    breakfast: "காலை உணவு",
    breakfastSub: "(தேங்காய்/பழங்கள்)",
    lunch: "மதிய உணவு",
    lunchSub: "(சாதாரண உணவு)",
    eveningDrink: "மாலை பானம்",
    eveningDrinkSub: "(ஆவாரம்பூ)",
    dinner: "இரவு உணவு",
    dinnerSub: "(இரவு 7 மணிக்கு முன்)",
    
    bloodTestTitle: "ரத்தப் பரிசோதனை மற்றும் ஆரோக்கிய கண்காணிப்பு",
    diseaseTitleLabel: "உடல்நலப் பிரச்சனை / நோயின் பெயர் (Disease Title)",
    diseasePlaceholder: "உதா: சர்க்கரை நோய் (Diabetes), ரத்த அழுத்தம் (BP)",
    bloodTestDesc: "நாள் 1 மற்றும் நாள் 8 க்கான உங்கள் ரத்தப் பரிசோதனை அளவுகளை (உணவுக்கு முன் & உணவுக்கு பின்) பதிவு செய்யவும்.",
    
    day1Test: "நாள் 1 பரிசோதனை",
    day8Test: "நாள் 8 பரிசோதனை",
    fastingLabel: "உணவுக்கு முன் / வெறும் வயிற்றில் அளவு (Fasting)",
    fastingPlaceholder: "உதா: 110",
    postPrandialLabel: "உணவுக்கு பின் அளவு (Post-Prandial)",
    postPrandialPlaceholder: "உதா: 140",
    
    saveButton: "தரவைச் சேமி",
    saving: "சேமிக்கப்படுகிறது...",
    saveSuccess: "ஆரோக்கிய கண்காணிப்பு விவரங்கள் வெற்றிகரமாக புதுப்பிக்கப்பட்டன!",
    fileTooLarge: "கோப்பு மிகவும் பெரியது. 800KB க்குள் உள்ள கோப்பை பதிவேற்றவும்."
  },
  en: {
    selectLanguage: "Language",
    dietPdfTitle: "Diet Worksheet PDF",
    dietPdfDesc: "View or download your prescribed diet worksheet.",
    viewDietSheet: "View Diet Sheet",
    downloadPdf: "Download PDF",
    openNewTab: "Open in New Tab",
    close: "Close",
    pdfWarning: "⚠️ If the PDF does not load below (blocked by browser security), you can view it directly in a new window or download it.",
    
    bloodReportTitle: "🩸 Blood Report Verification (Physical Evidence)",
    bloodReportDesc: "For offline courses, uploading your original blood test report is mandatory as physical evidence. Please upload your report in PDF or Image format (under 800KB).",
    uploadReport: "Upload Blood Report PDF / Image",
    reuploadReport: "Re-upload Blood Report",
    viewReport: "View Uploaded Report",
    received: "✓ Received",
    
    assignmentTitle: "Offline Course Assignment Video",
    assignmentDesc: "Please provide the URL for your recorded assignment video (e.g., Google Drive link, unlisted YouTube video).",
    videoUrlLabel: "Video URL",
    videoUrlPlaceholder: "https://...",
    
    dietTrackerTitle: "7-Day Diet Tracker",
    dietTrackerDesc: "Check the boxes after completing each meal/drink as per the provided 1-week diet chart.",
    
    day: "Day",
    morningDrink: "Morning Drink",
    morningDrinkSub: "(Coriander)",
    breakfast: "Breakfast",
    breakfastSub: "(Coconut/Fruits)",
    lunch: "Lunch",
    lunchSub: "(Regular)",
    eveningDrink: "Evening Drink",
    eveningDrinkSub: "(Avarampoo)",
    dinner: "Dinner",
    dinnerSub: "(Before 7 PM)",
    
    bloodTestTitle: "Blood Test & Health Tracker",
    diseaseTitleLabel: "Health Condition / Disease Title",
    diseasePlaceholder: "e.g. Diabetes, Hypertension",
    bloodTestDesc: "Enter your test levels (Before & After) for Day 1 and Day 8.",
    
    day1Test: "Day 1 Test",
    day8Test: "Day 8 Test",
    fastingLabel: "Before Food / Fasting Level",
    fastingPlaceholder: "e.g. 110",
    postPrandialLabel: "After Food / Post-Prandial Level",
    postPrandialPlaceholder: "e.g. 140",
    
    saveButton: "Save Tracker Data",
    saving: "Saving...",
    saveSuccess: "Tracker updated successfully!",
    fileTooLarge: "File is too large. Please upload a report/image under 800KB."
  }
};

export function StudentTracker({ student, course }: { student: Student; course: Course }) {
  const { updateStudent, courses } = useStore();
  const [lang, setLang] = useState<Lang>("ta"); // Default in Tamil
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfViewerUrl, setPdfViewerUrl] = useState<string>("");

  const text = t[lang];

  const dietPdfUrl = course?.dietWorksheetUrl || courses.find(c => Boolean(c.dietWorksheetUrl))?.dietWorksheetUrl;

  useEffect(() => {
    let objectUrl = "";
    if (isPdfModalOpen && dietPdfUrl) {
      if (dietPdfUrl.startsWith("data:")) {
        try {
          const parts = dietPdfUrl.split(";base64,");
          const contentType = parts[0].split(":")[1] || "application/pdf";
          const raw = window.atob(parts[1]);
          const rawLength = raw.length;
          const uInt8Array = new Uint8Array(rawLength);
          for (let i = 0; i < rawLength; ++i) {
            uInt8Array[i] = raw.charCodeAt(i);
          }
          const blob = new Blob([uInt8Array], { type: contentType });
          objectUrl = URL.createObjectURL(blob);
          setPdfViewerUrl(objectUrl);
        } catch (e) {
          console.error("Error generating viewable PDF blob", e);
          setPdfViewerUrl(dietPdfUrl);
        }
      } else {
        setPdfViewerUrl(dietPdfUrl);
      }
    } else {
      setPdfViewerUrl("");
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isPdfModalOpen, dietPdfUrl]);
  
  const [healthTracker, setHealthTracker] = useState<HealthTracker>(
    student.healthTracker || {
      dailyDiet: {
        "1": { morningDrink: false, breakfast: false, lunch: false, eveningDrink: false, dinner: false },
        "2": { morningDrink: false, breakfast: false, lunch: false, eveningDrink: false, dinner: false },
        "3": { morningDrink: false, breakfast: false, lunch: false, eveningDrink: false, dinner: false },
        "4": { morningDrink: false, breakfast: false, lunch: false, eveningDrink: false, dinner: false },
        "5": { morningDrink: false, breakfast: false, lunch: false, eveningDrink: false, dinner: false },
        "6": { morningDrink: false, breakfast: false, lunch: false, eveningDrink: false, dinner: false },
        "7": { morningDrink: false, breakfast: false, lunch: false, eveningDrink: false, dinner: false },
      },
      bloodTestDay1: { fastingSugar: "", postPrandialSugar: "" },
      bloodTestDay8: { fastingSugar: "", postPrandialSugar: "" },
    }
  );

  const [assignmentVideoUrl, setAssignmentVideoUrl] = useState(student.assignmentVideoUrl || "");
  const [bloodReportUrl, setBloodReportUrl] = useState(student.bloodReportUrl || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await updateStudent({
      ...student,
      healthTracker,
      assignmentVideoUrl,
      bloodReportUrl
    });
    alert(text.saveSuccess);
    setIsSaving(false);
  };

  const handleBloodReportUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 800000) {
        alert(text.fileTooLarge);
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setBloodReportUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadPdf = (dataUrl: string, fileName: string) => {
    try {
      if (dataUrl.startsWith("data:")) {
        const parts = dataUrl.split(";base64,");
        const contentType = parts[0].split(":")[1];
        const raw = window.atob(parts[1]);
        const rawLength = raw.length;
        const uInt8Array = new Uint8Array(rawLength);
        for (let i = 0; i < rawLength; ++i) {
          uInt8Array[i] = raw.charCodeAt(i);
        }
        const blob = new Blob([uInt8Array], { type: contentType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.target = "_blank";
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Failed to download PDF:", error);
      window.open(dataUrl, "_blank");
    }
  };

  const updateDiet = (day: string, field: keyof typeof healthTracker.dailyDiet["1"], value: boolean) => {
    setHealthTracker({
      ...healthTracker,
      dailyDiet: {
        ...healthTracker.dailyDiet,
        [day]: {
          ...(healthTracker.dailyDiet[day] || { morningDrink: false, breakfast: false, lunch: false, eveningDrink: false, dinner: false }),
          [field]: value
        }
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Language Switcher Bar */}
      <div className="flex items-center justify-between bg-emerald-900 text-white p-3.5 rounded-xl shadow-xs">
        <div className="flex items-center gap-2">
          <Languages className="w-5 h-5 text-emerald-300" />
          <span className="text-sm font-semibold">{text.selectLanguage}</span>
        </div>
        <div className="flex items-center gap-1 bg-emerald-950 p-1 rounded-lg border border-emerald-700/50">
          <button 
            type="button"
            onClick={() => setLang("ta")}
            className={`px-3 py-1 rounded-md text-xs font-bold transition ${lang === "ta" ? "bg-emerald-500 text-white shadow-xs" : "text-emerald-200 hover:text-white"}`}
          >
            தமிழ் (Tamil)
          </button>
          <button 
            type="button"
            onClick={() => setLang("en")}
            className={`px-3 py-1 rounded-md text-xs font-bold transition ${lang === "en" ? "bg-emerald-500 text-white shadow-xs" : "text-emerald-200 hover:text-white"}`}
          >
            English
          </button>
        </div>
      </div>

      {dietPdfUrl && (
        <div className="bg-emerald-50 p-6 rounded-xl shadow-sm border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-emerald-950 mb-1">{text.dietPdfTitle}</h2>
            <p className="text-sm text-emerald-800">{text.dietPdfDesc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={() => setIsPdfModalOpen(true)}
              className="flex items-center justify-center gap-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 px-5 py-2.5 rounded-lg font-medium transition whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-4 h-4" /> {text.viewDietSheet}
            </button>
            <button 
              onClick={() => downloadPdf(dietPdfUrl, `${(course?.title || 'Course').replace(/\s+/g, '_')}_Diet_Worksheet.pdf`)}
              className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-emerald-700 transition whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" /> {text.downloadPdf}
            </button>
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {isPdfModalOpen && dietPdfUrl && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-emerald-950 text-white">
              <h3 className="font-semibold text-lg">{course?.title || text.dietPdfTitle}</h3>
              <button 
                onClick={() => setIsPdfModalOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 bg-slate-100 p-4 flex flex-col overflow-auto min-h-[50vh]">
              <div className="w-full text-center py-2 px-4 bg-amber-50 text-amber-950 border border-amber-200 rounded-lg text-xs mb-3 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
                <span className="font-medium text-left">
                  {text.pdfWarning}
                </span>
                <button
                  onClick={() => pdfViewerUrl && window.open(pdfViewerUrl, "_blank")}
                  className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded font-semibold text-[11px] shrink-0 transition cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" /> {text.openNewTab}
                </button>
              </div>
              <iframe 
                src={pdfViewerUrl} 
                className="w-full flex-1 min-h-[55vh] border-0 rounded-lg shadow-inner bg-white"
                title="Diet Worksheet PDF"
              />
            </div>
            <div className="p-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
              <button
                onClick={() => setIsPdfModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 transition text-sm font-medium cursor-pointer"
              >
                {text.close}
              </button>
              <button
                onClick={() => pdfViewerUrl && window.open(pdfViewerUrl, "_blank")}
                className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 border border-slate-300 rounded-lg font-semibold transition text-sm cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" /> {text.openNewTab}
              </button>
              <button
                onClick={() => downloadPdf(dietPdfUrl, `${(course?.title || 'Course').replace(/\s+/g, '_')}_Diet_Worksheet.pdf`)}
                className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-emerald-700 transition text-sm cursor-pointer"
              >
                <Download className="w-4 h-4" /> {text.downloadPdf}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blood Report Upload */}
      {course.isOffline && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-sage-200">
          <h2 className="text-xl font-serif font-bold text-sage-900 mb-4 border-b pb-2 flex items-center gap-2">
            {text.bloodReportTitle}
          </h2>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              {text.bloodReportDesc}
            </p>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <label className="cursor-pointer bg-sage-600 hover:bg-sage-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center justify-center transition gap-2">
                <Upload className="w-4 h-4" />
                <span>{bloodReportUrl ? text.reuploadReport : text.uploadReport}</span>
                <input 
                  type="file" 
                  accept="application/pdf,image/*" 
                  className="hidden" 
                  onChange={handleBloodReportUpload} 
                />
              </label>

              {bloodReportUrl && (
                <div className="flex items-center gap-4">
                  <a 
                    href={bloodReportUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sage-600 hover:text-sage-800 font-semibold text-sm underline flex items-center gap-1.5"
                  >
                    {text.viewReport}
                  </a>
                  <span className="text-xs text-green-600 bg-green-50 border border-green-100 px-2 py-1 rounded font-medium">
                    {text.received}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-xl shadow-sm border border-sage-200">
        <h2 className="text-xl font-serif font-bold text-sage-900 mb-4 border-b pb-2">{text.assignmentTitle}</h2>
        <div className="space-y-4">
          <p className="text-sm text-slate-600">{text.assignmentDesc}</p>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{text.videoUrlLabel}</label>
            <input 
              type="url" 
              value={assignmentVideoUrl} 
              onChange={e => setAssignmentVideoUrl(e.target.value)}
              className="w-full px-3 py-2 border rounded-md" 
              placeholder={text.videoUrlPlaceholder}
            />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-sage-200 overflow-x-auto">
        <h2 className="text-xl font-serif font-bold text-sage-900 mb-4 border-b pb-2">{text.dietTrackerTitle}</h2>
        <p className="text-sm text-slate-600 mb-4">{text.dietTrackerDesc}</p>
        
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-700 uppercase bg-sage-50">
            <tr>
              <th className="px-4 py-3">{text.day}</th>
              <th className="px-4 py-3 text-center">{text.morningDrink}<br/><span className="text-xs font-normal text-slate-500">{text.morningDrinkSub}</span></th>
              <th className="px-4 py-3 text-center">{text.breakfast}<br/><span className="text-xs font-normal text-slate-500">{text.breakfastSub}</span></th>
              <th className="px-4 py-3 text-center">{text.lunch}<br/><span className="text-xs font-normal text-slate-500">{text.lunchSub}</span></th>
              <th className="px-4 py-3 text-center">{text.eveningDrink}<br/><span className="text-xs font-normal text-slate-500">{text.eveningDrinkSub}</span></th>
              <th className="px-4 py-3 text-center">{text.dinner}<br/><span className="text-xs font-normal text-slate-500">{text.dinnerSub}</span></th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5, 6, 7].map(day => (
              <tr key={day} className="border-b">
                <td className="px-4 py-3 font-medium text-slate-900">{text.day} {day}</td>
                {["morningDrink", "breakfast", "lunch", "eveningDrink", "dinner"].map((field) => {
                  const dayStr = day.toString();
                  const isChecked = healthTracker.dailyDiet[dayStr]?.[field as keyof typeof healthTracker.dailyDiet["1"]] || false;
                  return (
                    <td key={field} className="px-4 py-3 text-center">
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        onChange={(e) => updateDiet(dayStr, field as any, e.target.checked)}
                        className="w-5 h-5 text-sage-600 rounded focus:ring-sage-500 cursor-pointer accent-sage-600"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-sage-200">
        <h2 className="text-xl font-serif font-bold text-sage-900 mb-4 border-b pb-2">{text.bloodTestTitle}</h2>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-1">{text.diseaseTitleLabel}</label>
          <input 
            type="text" 
            value={healthTracker.diseaseTitle || ""} 
            onChange={e => setHealthTracker({ ...healthTracker, diseaseTitle: e.target.value })}
            className="w-full px-3 py-2 border rounded-md" 
            placeholder={text.diseasePlaceholder}
          />
        </div>

        <p className="text-sm text-slate-600 mb-6">{text.bloodTestDesc}</p>
        
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800">{text.day1Test}</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{text.fastingLabel}</label>
              <input 
                type="text" 
                value={healthTracker.bloodTestDay1?.fastingSugar || ""} 
                onChange={e => setHealthTracker({
                  ...healthTracker,
                  bloodTestDay1: { ...(healthTracker.bloodTestDay1 || { fastingSugar: "", postPrandialSugar: "" }), fastingSugar: e.target.value }
                })}
                className="w-full px-3 py-2 border rounded-md" 
                placeholder={text.fastingPlaceholder}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{text.postPrandialLabel}</label>
              <input 
                type="text" 
                value={healthTracker.bloodTestDay1?.postPrandialSugar || ""} 
                onChange={e => setHealthTracker({
                  ...healthTracker,
                  bloodTestDay1: { ...(healthTracker.bloodTestDay1 || { fastingSugar: "", postPrandialSugar: "" }), postPrandialSugar: e.target.value }
                })}
                className="w-full px-3 py-2 border rounded-md" 
                placeholder={text.postPrandialPlaceholder}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-slate-800">{text.day8Test}</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{text.fastingLabel}</label>
              <input 
                type="text" 
                value={healthTracker.bloodTestDay8?.fastingSugar || ""} 
                onChange={e => setHealthTracker({
                  ...healthTracker,
                  bloodTestDay8: { ...(healthTracker.bloodTestDay8 || { fastingSugar: "", postPrandialSugar: "" }), fastingSugar: e.target.value }
                })}
                className="w-full px-3 py-2 border rounded-md" 
                placeholder={text.fastingPlaceholder}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{text.postPrandialLabel}</label>
              <input 
                type="text" 
                value={healthTracker.bloodTestDay8?.postPrandialSugar || ""} 
                onChange={e => setHealthTracker({
                  ...healthTracker,
                  bloodTestDay8: { ...(healthTracker.bloodTestDay8 || { fastingSugar: "", postPrandialSugar: "" }), postPrandialSugar: e.target.value }
                })}
                className="w-full px-3 py-2 border rounded-md" 
                placeholder={text.postPrandialPlaceholder}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-sage-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-sage-700 transition disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? text.saving : <><Save className="w-5 h-5" /> {text.saveButton}</>}
        </button>
      </div>
    </div>
  );
}

