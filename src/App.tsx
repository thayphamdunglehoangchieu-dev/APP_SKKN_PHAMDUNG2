import { useState, useEffect } from "react";
import {
  GraduationCap,
  BookOpen,
  Calendar,
  School,
  Award,
  BookMarked,
  Milestone,
  CheckCircle,
  FileSpreadsheet,
  Settings,
  Scale,
  Key,
  Eye,
  EyeOff,
  ExternalLink,
  AlertTriangle,
  X
} from "lucide-react";

import { SKKNProject, InnovationCategory } from "./types";
import { INITIAL_PROJECT } from "./constants";
import ProjectList from "./components/ProjectList";
import TopicWizard from "./components/TopicWizard";
import WriterCanvas from "./components/WriterCanvas";
import EvidenceLab from "./components/EvidenceLab";
import CouncilReview from "./components/CouncilReview";
import Exporter from "./components/Exporter";

export default function App() {
  const [projects, setProjects] = useState<SKKNProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>("sample_project_1");
  const [activeTab, setActiveTab] = useState<string>("overview"); // overview, topic, writer, evidence, review, export

  // API Key & Model States
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem("gemini_api_key") || "");
  const [selectedModel, setSelectedModel] = useState<string>(() => localStorage.getItem("gemini_selected_model") || "gemini-3-flash-preview");
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [hasKey, setHasKey] = useState<boolean>(() => !!localStorage.getItem("gemini_api_key"));

  // Input states for form in Settings Modal
  const [inputKey, setInputKey] = useState<string>(apiKey);
  const [inputModel, setInputModel] = useState<string>(selectedModel);
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testError, setTestError] = useState<string>("");

  // Sync input values when settings modal opens
  useEffect(() => {
    if (showSettingsModal || !hasKey) {
      setInputKey(apiKey);
      setInputModel(selectedModel);
      setTestStatus("idle");
      setTestError("");
    }
  }, [showSettingsModal, hasKey, apiKey, selectedModel]);

  // Load projects from local storage or seed with the prepared sample project
  useEffect(() => {
    const stored = localStorage.getItem("skkn_copilot_projects_v1");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.length > 0) {
          setProjects(parsed);
          // Set active project to first or previous active
          const lastActive = localStorage.getItem("skkn_copilot_active_id");
          if (lastActive && parsed.some((p: any) => p.id === lastActive)) {
            setActiveProjectId(lastActive);
          } else {
            setActiveProjectId(parsed[0].id);
          }
          return;
        }
      } catch (e) {
        console.error("Failed to parse stored projects", e);
      }
    }

    // Default seed
    setProjects([INITIAL_PROJECT]);
    setActiveProjectId(INITIAL_PROJECT.id);
    localStorage.setItem("skkn_copilot_projects_v1", JSON.stringify([INITIAL_PROJECT]));
  }, []);

  // Save changes to local storage whenever projects mutate
  const saveProjects = (updatedList: SKKNProject[]) => {
    setProjects(updatedList);
    localStorage.setItem("skkn_copilot_projects_v1", JSON.stringify(updatedList));
  };

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || INITIAL_PROJECT;

  const handleSelectProject = (id: string) => {
    setActiveProjectId(id);
    localStorage.setItem("skkn_copilot_active_id", id);
    setActiveTab("writer"); // Move straight to writer on swap for smoother UX
  };

  const handleCreateProject = (data: {
    title: string;
    teacherName: string;
    subject: string;
    grade: string;
    school: string;
    year: string;
    category: InnovationCategory;
    rawIdea: string;
  }) => {
    const newProj: SKKNProject = {
      id: "project_" + Date.now(),
      title: data.title,
      teacherName: data.teacherName,
      subject: data.subject,
      grade: data.grade,
      school: data.school,
      year: data.year,
      category: data.category,
      rawIdea: data.rawIdea,
      outline: "",
      sections: {
        "1_1_ly_do": "",
        "1_2_muc_dich": "",
        "1_3_doi_tuong": "",
        "1_4_phuong_phap": "",
        "1_5_gioi_han": "",
        "2_1_co_so_ly_luan": "",
        "2_2_thuc_trang": "",
        "2_3_bien_phap": "",
        "3_hieu_qua": "",
        "4_1_bai_hoc": "",
        "4_2_kien_nghi": "",
      },
      surveyData: {
        title: "Khảo sát thực nghiệm lớp thực nghiệm trước và sau sáng kiến",
        metricLabel: "Mức độ tự chủ học tập",
        rows: [
          { label: "Rất Tích Cực", before: 20, after: 75 },
          { label: "Chấp hành tốt", before: 50, after: 20 },
          { label: "Còn Thụ Động", before: 30, after: 5 }
        ],
        interpretation: ""
      },
      evaluation: null,
      slides: null,
      createdAt: new Date().toISOString()
    };

    const updated = [...projects, newProj];
    saveProjects(updated);
    setActiveProjectId(newProj.id);
    localStorage.setItem("skkn_copilot_active_id", newProj.id);
    setActiveTab("topic"); // Move forward to brainstorming
  };

  const handleDeleteProject = (id: string) => {
    if (id === "sample_project_1") return; // Keep sample
    const filtered = projects.filter((p) => p.id !== id);
    saveProjects(filtered);
    if (activeProjectId === id) {
      const nextId = filtered[0]?.id || "sample_project_1";
      setActiveProjectId(nextId);
      localStorage.setItem("skkn_copilot_active_id", nextId);
    }
  };

  const handleUpdateProject = (updates: Partial<SKKNProject>) => {
    const updated = projects.map((p) => {
      if (p.id === activeProjectId) {
        return { ...p, ...updates };
      }
      return p;
    });
    saveProjects(updated);
  };

  const handleSaveSettings = () => {
    if (!inputKey.trim()) {
      alert("Vui lòng nhập API Key để tiếp tục sử dụng ứng dụng.");
      return;
    }
    localStorage.setItem("gemini_api_key", inputKey.trim());
    localStorage.setItem("gemini_selected_model", inputModel);
    setApiKey(inputKey.trim());
    setSelectedModel(inputModel);
    setHasKey(true);
    setShowSettingsModal(false);
  };

  const handleTestApiKey = async () => {
    if (!inputKey.trim()) {
      setTestStatus("error");
      setTestError("Vui lòng nhập API Key trước khi kiểm tra.");
      return;
    }

    setTestStatus("testing");
    setTestError("");

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${inputModel}:generateContent?key=${inputKey.trim()}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "Kiểm tra kết nối API Key" }] }],
            generationConfig: { maxOutputTokens: 5 }
          })
        }
      );

      if (response.ok) {
        setTestStatus("success");
      } else {
        const errData = await response.json();
        const errDetails = errData?.error?.message || `Lỗi HTTP ${response.status}`;
        setTestStatus("error");
        setTestError(errDetails);
      }
    } catch (err: any) {
      setTestStatus("error");
      setTestError(err?.message || "Lỗi mạng hoặc CORS không cho phép gọi trực tiếp.");
    }
  };

  const modelOptions = [
    { id: "gemini-3-flash-preview", name: "Gemini 3 Flash", desc: "Nhanh nhất & tối ưu chi phí (Khuyên dùng mặc định)", label: "Default" },
    { id: "gemini-3-pro-preview", name: "Gemini 3 Pro", desc: "Thông minh vượt trội, giải quyết lập luận sư phạm cực sâu sắc", label: "Premium" },
    { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", desc: "Tốc độ nhanh, ổn định và cân bằng tốt cho phân tích văn bản", label: "Standard" }
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 selection:bg-emerald-200">
      {/* Premium Emerald Header Bar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-50 shadow-sm" id="main_header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md">
              <Award className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-sans text-slate-900 tracking-tight flex items-center gap-1.5">
                Trợ lý Viết Sáng kiến Kinh nghiệm
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Giáo dục 4.0
                </span>
              </h1>
              <p className="text-xs text-slate-500">
                Lộ trình chuẩn hóa khoa học sư phạm & Đổi mới giảng dạy theo chương trình GDPT 2018
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Connected state & active project details */}
            {activeProject && (
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 p-2 rounded-xl text-xs max-w-sm md:max-w-md">
                <BookMarked className="w-4 h-4 text-emerald-600 shrink-0" />
                <div className="truncate">
                  <p className="font-semibold text-slate-800 truncate">
                    {activeProject.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                    <span className="font-medium text-slate-600">GV: {activeProject.teacherName}</span>
                    <span>•</span>
                    <span>{activeProject.school || "Trường THPT"}</span>
                  </div>
                </div>
              </div>
            )}

            {/* API Settings Section in Header */}
            <div className="flex items-center gap-2 bg-rose-50/50 border border-rose-100 px-3 py-1.5 rounded-xl">
              <a
                href="https://aistudio.google.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-rose-600 font-bold hover:text-rose-700 hover:underline flex items-center gap-1 shrink-0"
              >
                Lấy API key để sử dụng app
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-slate-300">|</span>
              <button
                onClick={() => setShowSettingsModal(true)}
                className="p-1 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer flex items-center gap-1 text-[11px] font-semibold"
                title="Cài đặt API Key & Model AI"
              >
                <Settings className="w-4 h-4" />
                Cài đặt
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" id="main_content_area">
        {/* Wizard Progression Step-indicator TABS */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-100 p-3" id="step_wizard_navigator">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-1 text-center">
            {[
              { id: "overview", label: "Quản lý Dự án", icon: Settings },
              { id: "topic", label: "Giai đoạn 1: Đề tài", icon: Milestone },
              { id: "writer", label: "Giai đoạn 2: Chắp bút", icon: GraduationCap },
              { id: "evidence", label: "Giai đoạn 3: Minh chứng", icon: FileSpreadsheet },
              { id: "review", label: "Giai đoạn 4: Thẩm định", icon: Scale },
              { id: "export", label: "Slide & Xuất bản", icon: CheckCircle },
            ].map((tab, index) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              
              let isCompleted = false;
              if (tab.id === "overview") {
                isCompleted = projects.length > 0;
              } else if (tab.id === "topic") {
                isCompleted = !!(activeProject && activeProject.outline && activeProject.outline.trim());
              } else if (tab.id === "writer") {
                isCompleted = !!(activeProject && Object.values(activeProject.sections).some(s => s && s.trim()));
              } else if (tab.id === "evidence") {
                isCompleted = !!(activeProject && activeProject.surveyData && activeProject.surveyData.interpretation && activeProject.surveyData.interpretation.trim());
              } else if (tab.id === "review") {
                isCompleted = !!(activeProject && activeProject.evaluation);
              } else if (tab.id === "export") {
                isCompleted = !!(activeProject && activeProject.slides);
              }

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col md:flex-row items-center justify-center gap-2 py-3 px-2 rounded-lg transition-all text-xs font-semibold border cursor-pointer ${
                    isActive
                      ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                      : "bg-white hover:bg-slate-50 border-transparent text-slate-600"
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    isCompleted
                      ? "bg-emerald-500 text-white"
                      : isActive
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-500"
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="w-3.5 h-3.5" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <TabIcon className={`w-4 h-4 shrink-0 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
                  <span className="hidden sm:inline truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tab content renderer */}
        <section className="min-h-[500px]" id="step_widget_renderer">
          {activeTab === "overview" && (
            <ProjectList
              projects={projects}
              activeProjectId={activeProjectId}
              onSelectProject={handleSelectProject}
              onCreateProject={handleCreateProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === "topic" && (
            <TopicWizard project={activeProject} onUpdateProject={handleUpdateProject} />
          )}

          {activeTab === "writer" && (
            <WriterCanvas project={activeProject} onUpdateProject={handleUpdateProject} />
          )}

          {activeTab === "evidence" && (
            <EvidenceLab project={activeProject} onUpdateProject={handleUpdateProject} />
          )}

          {activeTab === "review" && (
            <CouncilReview project={activeProject} onUpdateProject={handleUpdateProject} />
          )}

          {activeTab === "export" && (
            <Exporter project={activeProject} onUpdateProject={handleUpdateProject} />
          )}
        </section>
      </main>

      {/* Humble Footer */}
      <footer className="bg-white border-t border-slate-200 mt-16 py-8 select-none text-center">
        <div className="max-w-7xl mx-auto px-4 text-xs text-slate-400">
          <p className="font-sans">© 2026 Trợ lý Viết Sáng kiến Kinh nghiệm Giáo dục 4.0. Toàn bộ mã hóa nội bộ an toàn.</p>
          <p className="mt-1 text-[10px]">Được tinh chuẩn theo quy chế nghiên cứu sư phạm của Bộ Giáo dục & Đào tạo Việt Nam.</p>
        </div>
      </footer>

      {/* API Key Settings Modal (Mandatory or regular) */}
      {(showSettingsModal || !hasKey) && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full border border-slate-100 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-500 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Key className="w-5 h-5 text-white" />
                <div>
                  <h3 className="font-bold text-sm">Cấu hình Google Gemini AI</h3>
                  <p className="text-[10px] text-emerald-100">Cần thiết lập API Key cá nhân để thực hiện các chức năng AI</p>
                </div>
              </div>
              {hasKey && (
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors cursor-pointer text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
              {!hasKey && (
                <div className="flex bg-rose-50 border border-rose-100 rounded-xl p-4 text-xs text-rose-800 gap-3 items-start">
                  <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Yêu cầu thiết lập ban đầu:</span> Bạn cần cấu hình API Key cá nhân của Google Gemini để bắt đầu sử dụng trợ lý. Khóa này hoàn toàn được bảo mật trong bộ nhớ trình duyệt của riêng bạn.
                  </div>
                </div>
              )}

              {/* API Key Input */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-slate-700">Gemini API Key</label>
                  <a
                    href="https://aistudio.google.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-emerald-600 font-bold hover:underline flex items-center gap-0.5"
                  >
                    Lấy API key tại Google AI Studio <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    placeholder="Nhập khóa API Gemini (AIzaSy...)"
                    className="w-full text-xs font-mono border border-slate-300 rounded-lg pl-3 pr-10 py-3 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Model Cards Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">Chọn Mô hình AI mặc định</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {modelOptions.map((m) => {
                    const isSelected = inputModel === m.id;
                    return (
                      <div
                        key={m.id}
                        onClick={() => setInputModel(m.id)}
                        className={`border-2 rounded-xl p-3.5 cursor-pointer transition-all flex flex-col justify-between h-28 ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50/30 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-xs text-slate-800">{m.name}</span>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                            m.id === "gemini-3-flash-preview" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
                          }`}>
                            {m.label}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-snug">{m.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status and Error Alerts */}
              {testStatus === "success" && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>Kết nối thành công! API Key của bạn hoàn toàn hợp lệ.</span>
                </div>
              )}
              {testStatus === "error" && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3 space-y-1">
                  <div className="font-bold">Kiểm tra kết nối thất bại:</div>
                  <p className="text-[11px] font-mono leading-tight">{testError}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 px-6 py-4 flex items-center justify-between border-t border-slate-100">
              <button
                type="button"
                onClick={handleTestApiKey}
                disabled={testStatus === "testing" || !inputKey.trim()}
                className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 disabled:opacity-50 text-xs font-semibold px-4 py-2.5 rounded-lg transition-all cursor-pointer"
              >
                {testStatus === "testing" ? "Đang kết nối thử..." : "Kiểm tra kết nối"}
              </button>

              <button
                type="button"
                onClick={handleSaveSettings}
                disabled={!inputKey.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 text-xs font-bold px-6 py-2.5 rounded-lg transition-all shadow-sm cursor-pointer"
              >
                Lưu cài đặt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
