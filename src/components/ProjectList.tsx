import { Plus, BookOpen, Trash2, Milestone, Calendar, GraduationCap } from "lucide-react";
import { SKKNProject, InnovationCategory } from "../types";
import { CATEGORY_LABELS } from "../constants";

interface ProjectListProps {
  projects: SKKNProject[];
  activeProjectId: string;
  onSelectProject: (id: string) => void;
  onCreateProject: (projectData: {
    title: string;
    teacherName: string;
    subject: string;
    grade: string;
    school: string;
    year: string;
    category: InnovationCategory;
    rawIdea: string;
  }) => void;
  onDeleteProject: (id: string) => void;
}

import React, { useState } from "react";

export default function ProjectList({
  projects,
  activeProjectId,
  onSelectProject,
  onCreateProject,
  onDeleteProject,
}: ProjectListProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    teacherName: "",
    subject: "",
    grade: "",
    school: "",
    year: "2025 - 2026",
    category: "active_learning" as InnovationCategory,
    rawIdea: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.teacherName) {
      alert("Vui lòng điền tiêu đề sáng kiến và tên giáo viên.");
      return;
    }
    onCreateProject(formData);
    setFormData({
      title: "",
      teacherName: "",
      subject: "",
      grade: "",
      school: "",
      year: "2025 - 2026",
      category: "active_learning",
      rawIdea: "",
    });
    setShowCreateForm(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6" id="project_list_container">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900">Danh sách Dự án SKKN</h2>
          <p className="text-xs text-slate-500 mt-1">Lưu trữ nội bộ an toàn trên trình duyệt của bạn</p>
        </div>
        {!showCreateForm && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
            id="btn_new_project"
          >
            <Plus className="w-4.5 h-4.5" /> Thêm Dự án mới
          </button>
        )}
      </div>

      {showCreateForm ? (
        <form onSubmit={handleSubmit} className="bg-slate-50 border border-slate-200 rounded-xl p-5 mb-6">
          <h3 className="text-sm font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Milestone className="w-4 h-4 text-emerald-600" /> THÔNG TIN KHỞI TẠO SÁNG KIẾN
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Tiêu đề (hoặc Đề tài nháp) *</label>
              <textarea
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Nhập đề tài hoặc ý định sơ bộ của sáng kiến..."
                rows={2}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-400"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Ý tưởng sư phạm thô ban đầu</label>
              <textarea
                value={formData.rawIdea}
                onChange={(e) => setFormData({ ...formData, rawIdea: e.target.value })}
                placeholder="Ví dụ: Giúp học sinh học Sử lớp 10 đỡ chán bằng chuỗi dự án Canva và đóng vai làm slide thuyết trình..."
                rows={2}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Họ tên Giáo viên *</label>
              <input
                type="text"
                value={formData.teacherName}
                onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
                placeholder="Ví dụ: Cô Nguyễn Thị Mai"
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Môn học</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Ví dụ: Toán học, Lịch sử & Địa lý"
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Khối lớp</label>
              <input
                type="text"
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                placeholder="Ví dụ: Lớp 6, Lớp 10"
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Trường học</label>
              <input
                type="text"
                value={formData.school}
                onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                placeholder="Ví dụ: THCS Phan Chu Trinh"
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Năm học áp dụng</label>
              <input
                type="text"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                placeholder="2025 - 2026"
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Lĩnh vực Đổi mới cốt lõi</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as InnovationCategory })}
                className="w-full text-sm border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-white"
              >
                <option value="stem">Giáo dục khoa học & STEM</option>
                <option value="digital_transformation">Ứng dụng CNTT & Chuyển đổi số</option>
                <option value="active_learning">Dạy học Chủ động (Dự án, đảo ngược)</option>
                <option value="behavior_psychology">Tâm lý học đường & Kỷ luật tích cực</option>
                <option value="special_education">Giáo dục đặc biệt & hòa nhập</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 font-medium text-sm rounded-lg hover:bg-slate-100 transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-lg transition-colors shadow-sm"
            >
              Tạo dự án mới
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => {
          const isActive = project.id === activeProjectId;
          const isSample = project.id === "sample_project_1";

          return (
            <div
              key={project.id}
              className={`flex flex-col justify-between border rounded-xl p-5 transition-all relative ${
                isActive
                  ? "border-emerald-600 bg-emerald-50/20 ring-1 ring-emerald-600/30"
                  : "border-slate-200 hover:border-slate-300 bg-white"
              }`}
            >
              {isSample && (
                <span className="absolute top-3 right-3 bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Dự án Mẫu Chuẩn
                </span>
              )}

              <div>
                <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700 uppercase tracking-wider mb-3">
                  {CATEGORY_LABELS[project.category] || "Đổi mới"}
                </span>

                <h3 className="font-sans font-semibold text-sm text-slate-900 leading-snug line-clamp-2 min-h-[40px] mb-3">
                  {project.title}
                </h3>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                    GV: <span className="font-medium text-slate-700">{project.teacherName}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    Môn: <span className="font-semibold text-slate-700">{project.subject || "Chưa ghi"}</span> ({project.grade || "Cả cấp"})
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Năm học: <span className="text-slate-700">{project.year}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-slate-100 mt-4 pt-3.5">
                <button
                  onClick={() => onSelectProject(project.id)}
                  disabled={isActive}
                  className={`flex-1 text-center py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    isActive
                      ? "bg-slate-100 text-slate-400 cursor-default"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100/80"
                  }`}
                >
                  {isActive ? "Đang mở" : "Mở làm việc"}
                </button>
                {!isSample && (
                  <button
                    onClick={() => onDeleteProject(project.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                    title="Xóa dự án này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
