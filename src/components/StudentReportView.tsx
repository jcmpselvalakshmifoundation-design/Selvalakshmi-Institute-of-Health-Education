import React, { useState, useMemo } from "react";
import { Student, Course } from "../types";
import { 
  Users, 
  UserCheck, 
  Clock, 
  XCircle, 
  BookOpen, 
  Search, 
  Download, 
  Printer, 
  FileText, 
  CheckCircle2, 
  MapPin, 
  Phone, 
  Mail,
  KeyRound,
  Activity
} from "lucide-react";

interface StudentReportViewProps {
  students: Student[];
  courses: Course[];
}

export const StudentReportView: React.FC<StudentReportViewProps> = ({
  students,
  courses
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<string>("all");
  const [dateRangePreset, setDateRangePreset] = useState<"all" | "today" | "week" | "month" | "custom">("all");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  // Quick lookup map for courses
  const courseMap = useMemo(() => {
    const map = new Map<string, Course>();
    courses.forEach(c => {
      map.set(c.id, c);
      map.set(c.title, c);
    });
    return map;
  }, [courses]);

  // Filtered student roster
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // Search
      const searchLower = searchTerm.toLowerCase();
      const name = `${student.firstName || ''} ${student.lastName || ''}`.toLowerCase();
      const phone = (student.phone || '').toLowerCase();
      const email = (student.email || '').toLowerCase();
      const id = (student.id || '').toLowerCase();
      const place = (student.place || student.address || '').toLowerCase();

      const matchesSearch = !searchTerm || name.includes(searchLower) || phone.includes(searchLower) || email.includes(searchLower) || id.includes(searchLower) || place.includes(searchLower);

      if (!matchesSearch) return false;

      // Course filter
      if (selectedCourseId !== "all") {
        const studentCourse = courseMap.get(student.courseId) || courses.find(c => c.title.toLowerCase().trim() === student.courseId.toLowerCase().trim());
        const studentCourseId = studentCourse?.id || student.courseId;
        if (studentCourseId !== selectedCourseId) return false;
      }

      // Status filter
      if (selectedStatus !== "all") {
        if (student.status !== selectedStatus) return false;
      }

      // Payment Mode filter
      if (selectedPaymentMode !== "all") {
        const mode = student.paymentMode || "online";
        if (mode !== selectedPaymentMode) return false;
      }

      // Date Filter
      if (student.registrationDate) {
        const regDate = new Date(student.registrationDate);
        const now = new Date();

        if (dateRangePreset === "today") {
          const isToday = regDate.toDateString() === now.toDateString();
          if (!isToday) return false;
        } else if (dateRangePreset === "week") {
          const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          if (regDate < sevenDaysAgo) return false;
        } else if (dateRangePreset === "month") {
          const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          if (regDate < thirtyDaysAgo) return false;
        } else if (dateRangePreset === "custom") {
          if (startDate) {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            if (regDate < start) return false;
          }
          if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            if (regDate > end) return false;
          }
        }
      }

      return true;
    });
  }, [students, searchTerm, selectedCourseId, selectedStatus, selectedPaymentMode, dateRangePreset, startDate, endDate, courseMap, courses]);

  // Overall student statistics
  const stats = useMemo(() => {
    let total = filteredStudents.length;
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    let submittedBloodReports = 0;
    let submittedVideos = 0;

    filteredStudents.forEach(s => {
      if (s.status === "approved") approved++;
      else if (s.status === "pending") pending++;
      else if (s.status === "rejected") rejected++;

      if (s.bloodReportUrl) submittedBloodReports++;
      if (s.assignmentVideoUrl) submittedVideos++;
    });

    return { total, approved, pending, rejected, submittedBloodReports, submittedVideos };
  }, [filteredStudents]);

  // Export Student CSV
  const handleExportCSV = () => {
    const headers = [
      "Student ID", 
      "First Name", 
      "Last Name", 
      "Phone", 
      "Email", 
      "Place / Address", 
      "Course Enrolled", 
      "Registration Date", 
      "Status", 
      "Payment Mode", 
      "Payment Reference", 
      "Login Password",
      "Blood Report Submitted",
      "Assignment Video Submitted"
    ];

    const rows = filteredStudents.map(s => {
      const course = courseMap.get(s.courseId) || courses.find(c => c.title.toLowerCase().trim() === s.courseId.toLowerCase().trim());
      const dateStr = s.registrationDate ? new Date(s.registrationDate).toLocaleDateString("en-IN") : "";

      return [
        s.id,
        `"${s.firstName || ''}"`,
        `"${s.lastName || ''}"`,
        s.phone || "",
        s.email || "",
        `"${s.place || s.address || ''}"`,
        `"${course?.title || s.courseId}"`,
        dateStr,
        s.status.toUpperCase(),
        (s.paymentMode || "online").toUpperCase(),
        `"${s.paymentReference || ''}"`,
        s.password || "",
        s.bloodReportUrl ? "YES" : "NO",
        s.assignmentVideoUrl ? "YES" : "NO"
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Student_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Student Report PDF
  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const reportTitle = "Selvalakshmi Foundation - Student Registration & Academic Report";
    const dateGenerated = new Date().toLocaleString("en-IN");

    const rowsHtml = filteredStudents.map(s => {
      const course = courseMap.get(s.courseId) || courses.find(c => c.title.toLowerCase().trim() === s.courseId.toLowerCase().trim());
      const dateStr = s.registrationDate ? new Date(s.registrationDate).toLocaleDateString("en-IN") : "-";

      return `
        <tr>
          <td><strong>${s.id}</strong></td>
          <td>
            <strong>${s.firstName} ${s.lastName}</strong><br/>
            <small style="color:#666;">Phone: ${s.phone}</small><br/>
            <small style="color:#666;">Email: ${s.email || '-'}</small>
          </td>
          <td>${s.place || s.address || '-'}</td>
          <td>${course?.title || s.courseId}</td>
          <td>${dateStr}</td>
          <td><span class="status-${s.status}">${s.status.toUpperCase()}</span></td>
          <td>${(s.paymentMode || 'online').toUpperCase()}<br/><small style="color:#666;">Ref: ${s.paymentReference || '-'}</small></td>
          <td><code>${s.password || '-'}</code></td>
        </tr>
      `;
    }).join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${reportTitle}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 30px; color: #1e293b; }
            h1 { color: #2d4a3e; margin-bottom: 5px; }
            .subtitle { color: #64748b; font-size: 14px; margin-bottom: 20px; }
            .kpi-grid { display: flex; gap: 15px; margin-bottom: 25px; }
            .kpi-card { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; }
            .kpi-title { font-size: 12px; text-transform: uppercase; color: #64748b; font-weight: bold; }
            .kpi-value { font-size: 22px; font-weight: bold; color: #0f172a; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
            th { background-color: #f1f5f9; text-align: left; padding: 8px 10px; border-bottom: 2px solid #cbd5e1; color: #334155; }
            td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
            .status-approved { color: #166534; font-weight: bold; background: #dcfce7; padding: 2px 6px; border-radius: 4px; font-size: 10px; }
            .status-pending { color: #854d0e; font-weight: bold; background: #fef9c3; padding: 2px 6px; border-radius: 4px; font-size: 10px; }
            .status-rejected { color: #991b1b; font-weight: bold; background: #fee2e2; padding: 2px 6px; border-radius: 4px; font-size: 10px; }
            code { background: #e2e8f0; padding: 2px 4px; border-radius: 3px; font-family: monospace; }
            .footer { margin-top: 30px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <h1>Selvalakshmi Foundation</h1>
          <div class="subtitle">${reportTitle} — Generated on ${dateGenerated}</div>

          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-title">Total Enrolled</div>
              <div class="kpi-value">${stats.total}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-title">Approved</div>
              <div class="kpi-value">${stats.approved}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-title">Pending</div>
              <div class="kpi-value">${stats.pending}</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-title">Reports & Submissions</div>
              <div class="kpi-value">${stats.submittedBloodReports + stats.submittedVideos}</div>
            </div>
          </div>

          <h3>Student Roster (${filteredStudents.length} Records)</h3>
          <table>
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Details</th>
                <th>Place / Address</th>
                <th>Course</th>
                <th>Reg. Date</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Password</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer">
            Confidential — Student Records Document — Selvalakshmi Foundation Portal
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-sage-100">
        <div>
          <h2 className="text-2xl font-serif font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-7 h-7 text-sage-700" /> Student Master Report
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Detailed directory, registration statuses, student credentials, and academic activity reports.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-sage-50 text-sage-800 hover:bg-sage-100 border border-sage-200 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4 text-sage-600" /> Export CSV
          </button>
          <button
            onClick={handlePrintReport}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-sage-700 text-white hover:bg-sage-800 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print / PDF Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-sage-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Total Enrolled</span>
            <div className="p-2 bg-sage-50 rounded-xl text-sage-700">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-3">{stats.total}</div>
          <div className="text-xs text-slate-400 font-medium mt-1">Students in filter</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-sage-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-emerald-600">Approved Access</span>
            <div className="p-2 bg-emerald-50 rounded-xl text-emerald-700">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-3">{stats.approved}</div>
          <div className="text-xs text-emerald-600 font-medium mt-1">Active full portal users</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-sage-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-amber-600">Pending Review</span>
            <div className="p-2 bg-amber-50 rounded-xl text-amber-700">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-3">{stats.pending}</div>
          <div className="text-xs text-amber-600 font-medium mt-1">Awaiting admin verification</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-sage-100 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-blue-600">Health / Submissions</span>
            <div className="p-2 bg-blue-50 rounded-xl text-blue-700">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-3">{stats.submittedBloodReports + stats.submittedVideos}</div>
          <div className="text-xs text-blue-600 font-medium mt-1">Blood reports & assignment videos</div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-sage-100 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by student name, phone, email, student ID, or place..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sage-500/20 focus:border-sage-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setDateRangePreset("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "all" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              All Time
            </button>
            <button
              onClick={() => setDateRangePreset("today")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "today" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              Today
            </button>
            <button
              onClick={() => setDateRangePreset("week")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "week" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              Last 7 Days
            </button>
            <button
              onClick={() => setDateRangePreset("month")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "month" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              Last 30 Days
            </button>
            <button
              onClick={() => setDateRangePreset("custom")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${dateRangePreset === "custom" ? "bg-sage-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
            >
              Custom
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Course</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-sage-500"
            >
              <option value="all">All Courses</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-sage-500"
            >
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Payment Mode</label>
            <select
              value={selectedPaymentMode}
              onChange={(e) => setSelectedPaymentMode(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-sage-500"
            >
              <option value="all">All Modes</option>
              <option value="upi">UPI</option>
              <option value="online">Online / Gateway</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          {dateRangePreset === "custom" && (
            <div className="sm:col-span-3 md:col-span-1 flex items-center gap-2">
              <div className="flex-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-medium"
                />
              </div>
              <div className="flex-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 text-xs font-medium"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Student Master Roster Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-sage-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-sage-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">Student Directory ({filteredStudents.length})</h3>
          <span className="text-xs text-slate-500 font-medium">Filtered Roster Data</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3.5 px-4">Student ID & Name</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Course</th>
                <th className="py-3.5 px-4">Reg. Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Password</th>
                <th className="py-3.5 px-4">Submissions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No students match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const course = courseMap.get(s.courseId) || courses.find(c => c.title.toLowerCase().trim() === s.courseId.toLowerCase().trim());

                  return (
                    <tr key={s.id} className="hover:bg-sage-50/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{s.firstName} {s.lastName}</div>
                        <div className="text-[11px] text-sage-700 font-mono font-semibold">{s.id}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-slate-800 font-medium flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" /> {s.phone || '-'}
                        </div>
                        {s.email && (
                          <div className="text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3 text-slate-400" /> {s.email}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 max-w-[150px]">
                        <div className="truncate flex items-center gap-1" title={s.place || s.address}>
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" /> {s.place || s.address || '-'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <div className="font-semibold text-slate-800 truncate" title={course?.title || s.courseId}>
                          {course?.title || s.courseId}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {s.registrationDate ? new Date(s.registrationDate).toLocaleDateString("en-IN") : "-"}
                      </td>
                      <td className="py-3.5 px-4">
                        {s.status === "approved" && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Approved
                          </span>
                        )}
                        {s.status === "pending" && (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                        {s.status === "rejected" && (
                          <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                        {s.password ? (
                          <span className="bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-[11px]">
                            {s.password}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-[11px]">
                        <div className="flex flex-col gap-1">
                          {s.bloodReportUrl ? (
                            <span className="text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 text-[10px]">✓ Blood Report</span>
                          ) : (
                            <span className="text-slate-400 text-[10px]">No Blood Report</span>
                          )}
                          {s.assignmentVideoUrl ? (
                            <span className="text-blue-700 font-semibold bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 text-[10px]">✓ Assignment Video</span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
