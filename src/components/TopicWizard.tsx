import React, { useState } from "react";
import { 
  Sparkles, 
  Check, 
  ChevronRight, 
  AlertCircle, 
  FileText, 
  Send, 
  Calendar,
  Paperclip,
  Trash2,
  Upload,
  Edit2,
  FileSpreadsheet,
  CheckCircle,
  Award,
  ShieldCheck,
  HelpCircle,
  Lightbulb,
  BookOpen
} from "lucide-react";
import mammoth from "mammoth";
import { SKKNProject } from "../types";
import { CATEGORY_LABELS } from "../constants";
import { generateCompletion } from "../services/aiService";

interface TopicWizardProps {
  project: SKKNProject;
  onUpdateProject: (updates: Partial<SKKNProject>) => void;
}

export default function TopicWizard({ project, onUpdateProject }: TopicWizardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<{
    titles: { category: string; title: string; explanation: string }[];
    outline: string;
  } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [showDirectEdit, setShowDirectEdit] = useState(false);
  const [readingFile, setReadingFile] = useState(false);
  const [extractingCriteria, setExtractingCriteria] = useState(false);

  const handleExtractCriteria = async (guidelinesText: string, fileName?: string) => {
    if (!guidelinesText) return;
    setExtractingCriteria(true);
    const systemInstruction = `Bạn là Trợ lý Giáo dục Cao cấp, chuyên phân tích văn bản hướng dẫn, công văn và điều lệ chấm điểm sáng kiến kinh nghiệm của Sở Giáo dục để bóc tách các tiêu chí chấm thi cụ thể. Hãy trả về kết quả hoàn toàn bằng JSON khớp 100% định dạng được yêu cầu, KHÔNG dán text thừa ngoài khối JSON.`;
    const prompt = `Hãy đọc văn bản quy định hướng dẫn chấm sáng kiến kinh nghiệm sau đây, trích xuất ra tối đa 4-6 tiêu chí chấm điểm cốt lõi nhất dưới dạng mảng JSON gồm các đối tượng có trường "title" (tên tiêu chí), "weight" (trọng số điểm hoặc mô tả điểm, VD: '2 điểm' hoặc 'Điểm tối đa: 20'), và "description" (mô tả ngắn gọn trọng tâm yêu cầu cần làm của tiêu chí này).

Văn bản quy định:
"""
${guidelinesText}
"""

Định dạng JSON yêu cầu xuất ra:
{
  "criteria": [
    {
      "title": "Tên tiêu chí dễ hiểu, ngắn gọn và bao quát",
      "weight": "Trọng số/Điểm số tối đa",
      "description": "Mô tả cụ thể yêu cầu giáo viên cần chứng minh trong tài liệu"
    }
  ]
}`;

    try {
      const text = await generateCompletion(prompt, systemInstruction, 0.15);
      let cleanText = text || "";
      cleanText = cleanText.trim();
        if (cleanText.startsWith("```json")) {
          cleanText = cleanText.substring(7);
        }
        if (cleanText.startsWith("```")) {
          cleanText = cleanText.substring(3);
        }
        if (cleanText.endsWith("```")) {
          cleanText = cleanText.substring(0, cleanText.length - 3);
        }
        cleanText = cleanText.trim();

        const parsed = JSON.parse(cleanText);
        if (parsed.criteria && Array.isArray(parsed.criteria)) {
          onUpdateProject({
            officialGuidelines: guidelinesText,
            guidelineFileName: fileName || project.guidelineFileName || "Van_ban_tu_dan.txt",
            officialCriteria: parsed.criteria
          });
          return parsed.criteria;
        }
    } catch (e) {
      console.error("Lỗi khi tự động trích xuất tiêu chí chấm thi:", e);
    } finally {
      setExtractingCriteria(false);
    }
  };

  const handleFileUpload = (file: File) => {
    if (!file) return;
    setReadingFile(true);

    if (file.name.endsWith(".docx")) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target?.result as ArrayBuffer;
          const result = await mammoth.extractRawText({ arrayBuffer });
          await handleExtractCriteria(result.value, file.name);
          setReadingFile(false);
        } catch (err) {
          console.error(err);
          alert("Lỗi khi giải mã tệp tin .docx bằng thư viện Mammoth. Hãy chắc chắn tệp không bị mã hóa hoặc lỗi.");
          setReadingFile(false);
        }
      };
      reader.onerror = () => {
        alert("Lỗi: Không thể đọc tệp tin Word (.docx) này.");
        setReadingFile(false);
      };
      reader.readAsArrayBuffer(file);
    } else {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const text = e.target?.result as string;
        await handleExtractCriteria(text, file.name);
        setReadingFile(false);
      };
      reader.onerror = () => {
        alert("Lỗi: Không thể đọc tệp tin này.");
        setReadingFile(false);
      };
      reader.readAsText(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleGenerateIdeas = async () => {
    setLoading(true);
    setError(null);

    const guidelinesText = project.officialGuidelines
      ? `\nCÔNG VĂN QUY QUY ĐỊNH MẪU SÁNG KIẾN VÀ TIÊU CHÍ CHẤM ĐIỂM CỦA SỞ GIÁO DỤC:
${project.officialGuidelines}
-> QUY TẮC PHẢI TUÂN THỦ: Hãy bám sát và đối chiếu với các nguyên tắc, tiêu chí chấm thi hoặc mẫu kết cấu được nêu trong công văn này để đề xuất tên đề tài và cấu trúc đề cương HOÀN TOÀN đúng định dạng khuôn mẫu của họ.`
      : "";

    const prompt = `Ý tưởng ban đầu của giáo viên: "${project.rawIdea || project.title}"
Môn học: "${project.subject || "Lĩnh vực giáo dục chung"}"
Khối lớp: "${project.grade || "Cả nhà trường"}"
Lĩnh vực đổi mới: "${CATEGORY_LABELS[project.category]}"
Giáo viên: "${project.teacherName}" tại trường "${project.school || "Trường phổ thông"}"
${guidelinesText}

Nhiệm vụ:
Hãy phân tích ý tưởng này và gợi ý 3 TÊN ĐỀ TÀI SÁNG KIẾN KINH NGHIỆM CHUẨN và XÂY DỰNG ĐỀ CƯƠNG CHI TIẾT.

Tên đề tài bắt buộc phải đạt các tiêu chí giáo dục 4.0 sau:
- Kêu, thu hút, đúng cấu trúc sư phạm Việt Nam (Ví dụ: "Một số giải pháp...", "Ứng dụng...", "Bồi dưỡng năng lực tự học của học sinh qua...", "nhằm nâng cao chất lượng dạy học môn...").
- Bám sát chương trình GDPT 2018 (phát triển năng lực, phẩm chất cụ thể của học sinh).
- Có tính đổi mới rõ rệt.

Đồng thời, thiết kế một Bản Đề Cương Chi Tiết mẫu chung bằng markdown với 4 phần chuẩn mực giáo dục Việt Nam:
PHẦN I: ĐẶT VẤN ĐỀ (1. Lý do, 2. Mục đích, 3. Đối tượng, 4. Phương pháp, 5. Giới hạn)
PHẦN II: GIẢI QUYẾT VẤN ĐỀ (1. Cơ sở lý luận, 2. Thực trạng, 3. Các biện pháp chi tiết gồm 3 biện pháp cụ thể thực hiện)
PHẦN III: HIỆU QUẢ CỦA SÁNG KIẾN KINH NGHIỆM
PHẦN IV: KẾT LUẬN VÀ KIẾN NGHỊ (1. Bài học kinh nghiệm, 2. Đề xuất kiến nghị)

Yêu cầu xuất ra định dạng JSON chính khít mã hóa tuyệt đối như sau:
{
  "titles": [
    {
      "category": "Tập trung cốt lõi đổi mới",
      "title": "Tên Đề tài Sáng kiến 1 đầy đủ tinh hoa",
      "explanation": "Giải trình tại sao đề tài này sắc bén, hợp thời đại và có lợi thế đạt giải cao"
    },
    ... (đủ 3 gợi ý)
  ],
  "outline": "nội dung đề cương chi tiết định dạng Markdown hoàn chỉnh với hệ mục 1., a), b) chuẩn mực"
}`;

    const systemInstruction = `Bạn là Chuyên gia Cố vấn Giáo dục Cao cấp, chuyên giúp giáo viên lập đề tài Sáng kiến kinh nghiệm (SKKN) chuẩn hóa theo chương trình GDPT 2018 của Bộ GD&ĐT Việt Nam. Hãy phản hồi hoàn toàn bằng JSON khớp 100% định dạng được yêu cầu, KHÔNG dán text thừa ngoài khối JSON.`;

    try {
      const text = await generateCompletion(prompt, systemInstruction, 0.85);
      
      // Attempt to clean JSON in case of extra markdown backticks
      let cleanText = text || "";
      cleanText = cleanText.trim();
      if (cleanText.startsWith("```json")) {
        cleanText = cleanText.substring(7);
      }
      if (cleanText.startsWith("```")) {
        cleanText = cleanText.substring(3);
      }
      if (cleanText.endsWith("```")) {
        cleanText = cleanText.substring(0, cleanText.length - 3);
      }
      cleanText = cleanText.trim();

      const parsed = JSON.parse(cleanText);
      setSuggestions(parsed);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Đã xảy ra lỗi khi phân tích ý tưởng. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const applyTitle = (chosenTitle: string) => {
    onUpdateProject({ title: chosenTitle });
  };

  const applyOutline = () => {
    if (suggestions?.outline) {
      onUpdateProject({ outline: suggestions.outline });
      alert("Đã chuyển giao thành công Bản đề cương chi tiết vào dự án của bạn!");
    }
  };

  return (
    <div className="space-y-6" id="topic_wizard_container">
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-xl font-bold text-slate-900 font-sans">Giai đoạn 1: Định hướng Đề tài & Đề cương</h2>
            <p className="text-xs text-slate-500 mt-1">Cá nhân hóa lộ trình nghiên cứu và tối ưu hóa tiếng nói học thuật của bạn</p>
          </div>
          <button
            onClick={handleGenerateIdeas}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-medium text-sm px-5 py-2.5 rounded-lg transition-all shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "AI Đang xử lý kịch bản..." : "Gợi ý Đề tài & Đề cương"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 border border-slate-100 rounded-xl p-5 bg-slate-50/50">
            <h3 className="font-semibold text-xs text-slate-600 uppercase tracking-wider mb-4">Thông tin cốt lõi hiện tại</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Đề tài hiện tâm đắc:</label>
                <p className="text-sm font-medium text-slate-800 italic leading-relaxed bg-white border border-slate-200 rounded-lg p-3">
                  "{project.title}"
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Môn học:</label>
                  <p className="text-xs font-semibold text-slate-700 bg-white border border-slate-100 p-2 rounded-lg">{project.subject || "Chưa thiết đặt"}</p>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Khối lớp:</label>
                  <p className="text-xs font-semibold text-slate-700 bg-white border border-slate-100 p-2 rounded-lg">{project.grade || "Chưa thiết đặt"}</p>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Ý tưởng thô sơ mộc mạc của bạn:</label>
                <p className="text-xs text-slate-600 bg-emerald-50/30 border border-emerald-100/50 rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
                  {project.rawIdea || "Bạn chưa ghi ý tưởng thô. Hãy bấm vào thêm dự án để ghi lại mong muốn đổi mới giảng dạy thực tế ngoài đời của bạn để AI định hướng tốt nhất."}
                </p>
              </div>

              {/* Công văn & Tiêu chí Sở Giáo dục đính kèm */}
              <div className="border-t border-slate-200/60 pt-4 mt-4">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1">
                  <Paperclip className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Quy chuẩn công văn & Tiêu chí Sở GD:</span>
                </label>
                
                {readingFile ? (
                  <div className="border border-emerald-200 bg-emerald-50/20 rounded-lg p-6 text-center animate-pulse">
                    <span className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin inline-block mb-2"></span>
                    <p className="text-xs text-emerald-850 font-bold">Đang phân tích, trích xuất cấu trúc văn bản từ file Word (.docx)...</p>
                    <p className="text-[10px] text-slate-400 mt-1">Hệ thống đang bóc tách từng mục lục, chương lề, và tiêu chí khảo sát chấm thi...</p>
                  </div>
                ) : project.officialGuidelines ? (
                  <div className="bg-emerald-50/40 border border-emerald-100 rounded-lg p-3 space-y-2">
                    <div className="flex items-start justify-between gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="text-xs font-semibold text-emerald-800 truncate block" title={project.guidelineFileName || "Văn bản đính kèm"}>
                          {project.guidelineFileName || "cong_van_huong_dan_so.docx"}
                        </span>
                      </div>
                      <button
                        onClick={() => onUpdateProject({ officialGuidelines: "", guidelineFileName: "" })}
                        className="text-slate-400 hover:text-red-500 transition-colors p-0.5 shrink-0 hover:scale-110 cursor-pointer"
                        title="Xóa tài liệu này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 italic leading-relaxed">
                      Đã nạp chính xác tệp tin hướng dẫn & trích xuất {project.officialGuidelines.length} ký tự đặc tả quy chuẩn chấm điểm từ Sở GD&ĐT. AI sẽ dựa hoàn toàn trên khung này để dựng đề cương chuẩn chương, mục.
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowDirectEdit(!showDirectEdit)}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" /> {showDirectEdit ? "Thu nhỏ bộ sửa" : "Xem văn bản đã trích xuất / Chỉnh sửa"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border border-dashed rounded-lg p-4 text-center transition-all cursor-pointer ${
                      dragActive
                        ? "border-emerald-500 bg-emerald-50/30 shadow-md"
                        : "border-slate-200 hover:border-emerald-300 bg-white"
                    }`}
                  >
                    <Upload className="w-8 h-8 text-emerald-500 mx-auto mb-2.5 animate-bounce" />
                    <p className="text-xs text-slate-750 font-bold mb-1">
                      Kéo thả file Word (.docx) hướng dẫn của Sở GD tại đây
                    </p>
                    <p className="text-[10px] text-slate-500 mb-2 leading-relaxed">
                      Hỗ trợ file Microsoft Word <b>.docx</b>, <b>.txt</b> hoặc sao chép thủ công. Hệ thống tự bóc tách tiêu chí chấm điểm & kết cấu chương mục.
                    </p>
                    
                    <div className="flex justify-center gap-2 flex-wrap">
                      <label className="bg-emerald-600 hover:bg-emerald-700 hover:shadow-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors">
                        Chọn tệp .docx / .txt
                        <input
                          type="file"
                          accept=".docx,.txt,.md,.json"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFileUpload(e.target.files[0]);
                            }
                          }}
                        />
                      </label>
                      <button
                        onClick={() => setShowDirectEdit(true)}
                        className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Chép dán văn bằng tay
                      </button>
                    </div>
                  </div>
                )}

                {/* Direct text-area for manual copy-pasting */}
                {showDirectEdit && (
                  <div className="mt-3 space-y-2 animate-fade-in">
                    <label className="block text-[9px] font-bold text-slate-500">NỘI DUNG VĂN BẢN QUY ĐỊNH CỦA SỞ:</label>
                    <textarea
                      value={project.officialGuidelines || ""}
                      onChange={(e) =>
                        onUpdateProject({
                          officialGuidelines: e.target.value,
                          guidelineFileName: project.guidelineFileName || "Van_ban_tu_dan.txt"
                        })
                      }
                      placeholder="Dán các tiêu chí chấm điểm sáng kiến của Sở, hướng dẫn kết cấu chương, hoặc mẫu mong muốn..."
                      className="w-full h-32 text-[10px] font-mono leading-relaxed border border-slate-200 bg-slate-50 focus:bg-white rounded p-2 outline-none resize-none shadow-inner text-slate-800"
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={() => setShowDirectEdit(false)}
                        className="text-[9px] bg-slate-900 hover:bg-slate-800 text-white font-bold px-2 py-1 rounded transition-colors cursor-pointer"
                      >
                        Thu gọn
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 space-y-4">
            {/* Visual Grading Criteria and Focus Areas Panel */}
            <div id="visual_grading_criteria_panel" className="border border-slate-200/80 rounded-xl bg-gradient-to-br from-white to-slate-50/40 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                    TIÊU CHÍ CHẤM ĐIỂM SÁNG KIẾN KINH NGHIỆM
                  </h3>
                  <p className="text-[11px] text-slate-500">Trọng tâm đánh giá khoa học giúp định hướng cấu trúc & nội dung chắp bút chặt chẽ nhất</p>
                </div>
                <div>
                  {project.officialCriteria && project.officialCriteria.length > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100/60 shadow-sm animate-fade-in">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                      Theo tiêu chí của Sở
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full border border-slate-200/50">
                      <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                      Quy chuẩn mặc định
                    </span>
                  )}
                </div>
              </div>

              {extractingCriteria ? (
                <div className="py-6 text-center space-y-3 animate-pulse bg-slate-50 border border-slate-100 rounded-lg">
                  <span className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin inline-block"></span>
                  <p className="text-xs text-emerald-800 font-bold">Đang dùng AI trích xuất các tiêu chuẩn thang điểm riêng...</p>
                  <p className="text-[10px] text-slate-400">Hệ thống đang tự động bóc tách các mục rà soát chi tiết từ tệp tin quy chế của bạn.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {(project.officialCriteria && project.officialCriteria.length > 0
                    ? project.officialCriteria
                    : [
                        {
                          title: "Tính mới & Tính Sáng tạo sư phạm",
                          weight: "Tối đa: 5.0 điểm",
                          description: "Giải pháp khắc phục được các điểm nghẽn thực tiễn, đề xuất phương án đổi mới cụ thể đúng định hướng chương trình GDPT 2018."
                        },
                        {
                          title: "Tính Sư phạm & Lập luận Khoa học",
                          weight: "Tối đa: 5.0 điểm",
                          description: "Hệ thống cơ sở lý luận mạch lạc, tiến trình bài viết logíc, hệ phương pháp dễ dàng chuyển giao cho đồng nghiệp ứng dụng."
                        },
                        {
                          title: "Tính Thực tiễn & Hiệu quả Giáo dục",
                          weight: "Tối đa: 5.0 điểm",
                          description: "Khảo sát thực tiễn rõ ràng, bộc lộ sự phát triển vượt trội của học sinh thông qua các bảng số liệu đối chứng trước & sau."
                        },
                        {
                          title: "Khả năng nhân rộng trong Ngành",
                          weight: "Tối đa: 5.0 điểm",
                          description: "Đề tài có giá trị đúc kết tri thức cao, khả thi để áp dụng rộng rãi tại đơn vị trường học hoặc các khối cơ sở địa phương khác."
                        }
                      ]
                  ).map((c, idx) => {
                    const colors = [
                      { bg: "bg-emerald-50/60 hover:bg-emerald-50", border: "border-emerald-100", text: "text-emerald-800", icon: "text-emerald-600", fill: "bg-emerald-100/30" },
                      { bg: "bg-teal-50/60 hover:bg-teal-50", border: "border-teal-100", text: "text-teal-850", icon: "text-teal-600", fill: "bg-teal-100/30" },
                      { bg: "bg-amber-50/60 hover:bg-amber-50", border: "border-amber-100", text: "text-amber-850", icon: "text-amber-600", fill: "bg-amber-100/30" },
                      { bg: "bg-sky-50/60 hover:bg-sky-50", border: "border-sky-100", text: "text-sky-850", icon: "text-sky-600", fill: "bg-sky-100/30" },
                      { bg: "bg-rose-50/60 hover:bg-rose-50", border: "border-rose-100", text: "text-rose-850", icon: "text-rose-600", fill: "bg-rose-100/30" },
                      { bg: "bg-indigo-50/60 hover:bg-indigo-50", border: "border-indigo-100", text: "text-indigo-850", icon: "text-indigo-600", fill: "bg-indigo-100/30" },
                    ];
                    const color = colors[idx % colors.length];

                    return (
                      <div
                        key={idx}
                        className={`border rounded-lg p-3 w-full space-y-1.5 transition-all hover:shadow-sm hover:scale-[1.01] ${color.bg} ${color.border}`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${color.fill}`}>
                              {idx % 4 === 0 ? (
                                <Lightbulb className={`w-3 h-3 ${color.icon}`} />
                              ) : idx % 4 === 1 ? (
                                <BookOpen className={`w-3 h-3 ${color.icon}`} />
                              ) : idx % 4 === 2 ? (
                                <FileSpreadsheet className={`w-3 h-3 ${color.icon}`} />
                              ) : (
                                <ShieldCheck className={`w-3 h-3 ${color.icon}`} />
                              )}
                            </span>
                            <span className="text-xs font-bold text-slate-850 truncate" title={c.title}>
                              {idx + 1}. {c.title}
                            </span>
                          </div>
                          {c.weight && (
                            <span className="text-[9px] font-bold bg-white text-slate-700 border border-slate-250/50 px-1.5 py-0.5 rounded shrink-0">
                              {c.weight}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
                          {c.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {project.officialGuidelines && (!project.officialCriteria || project.officialCriteria.length === 0) && !extractingCriteria && (
                <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] text-amber-800 leading-normal max-w-md">
                     Bạn có văn bản Sở GD đính kèm nhưng chưa được lọc thang điểm riêng độc quyền. Hãy bấm kích hoạt trí tuệ nhân tạo để trích xuất nhanh.
                  </p>
                  <button
                    onClick={() => handleExtractCriteria(project.officialGuidelines || "")}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-3 py-1 rounded transition-colors cursor-pointer"
                  >
                    ✨ Quét tiêu chí bằng AI
                  </button>
                </div>
              )}

              {project.officialGuidelines && (
                <div className="flex justify-end pt-1">
                  <p className="text-[10px] text-slate-400 italic flex items-center gap-1">
                     Nguồn cung cấp dữ liệu: <b className="text-slate-600">{project.guidelineFileName || "cong_van_huong_dan_so.docx"}</b>
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold">Đã xảy ra sự cố ngoại lệ</h4>
                  <p className="mt-1 text-xs opacity-90">{error}</p>
                  <p className="mt-2 text-[10px] font-medium opacity-80">Gợi ý: Hãy cấu hình API Key chính xác từ Secrets Panel phía sau giao diện AI Studio.</p>
                </div>
              </div>
            )}

            {!suggestions && !loading && (
              <div className="border border-dashed border-slate-200 rounded-xl p-10 text-center text-slate-400 flex flex-col items-center justify-center min-h-[300px]">
                <Sparkles className="w-12 h-12 text-slate-300 mb-3 animate-pulse" />
                <h4 className="font-semibold text-sm text-slate-600">Sẵn sàng kiến tạo danh mục SKKN hội đồng</h4>
                <p className="text-xs max-w-sm mt-1 mb-4">AI sẽ dựa trên môn học và các điểm nghẽn thực tế để đề xuất các tựa đề đậm đà triết lý giáo dục Việt Nam</p>
                <button
                  onClick={handleGenerateIdeas}
                  className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors hover:bg-slate-800"
                >
                  <Send className="w-3.5 h-3.5" /> Thống trị Ý tưởng Học thuật ngay
                </button>
              </div>
            )}

            {loading && (
              <div className="border border-slate-100 rounded-xl p-10 text-center flex flex-col items-center justify-center bg-white min-h-[300px]">
                <div className="relative w-16 h-16 mb-5">
                  <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
                </div>
                <h4 className="font-semibold text-slate-800 text-sm">Chuyên gia AI Đang lập lộ trình khoa học...</h4>
                <p className="text-xs text-slate-500 max-w-xs mt-1">Đang phân tích xu hướng của Sở GD&ĐT, cân đối Chương trình phổ thông 2018 và gọt giũa thuật ngữ sư phạm</p>
              </div>
            )}

            {suggestions && (
              <div className="space-y-6 animate-fade-in">
                {/* Titles section */}
                <div className="space-y-3">
                  <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <span className="w-1.5 h-4 bg-emerald-600 rounded-full" />
                    Đề suất 3 Tên đề tài sắc sảo đạt chất lượng đạt huy chương
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    {suggestions.titles.map((t, idx) => {
                      const isApplied = project.title === t.title;

                      return (
                        <div
                          key={idx}
                          className={`border rounded-xl p-4 transition-all relative ${
                            isApplied
                              ? "border-emerald-500 bg-emerald-50/10"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <span className="inline-block bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase mb-2">
                            {t.category}
                          </span>
                          <h4 className="font-sans font-bold text-sm text-slate-900 mb-1 leading-relaxed">
                            {t.title}
                          </h4>
                          <p className="text-xs text-slate-500 leading-relaxed mb-3">
                            {t.explanation}
                          </p>
                          <button
                            onClick={() => applyTitle(t.title)}
                            disabled={isApplied}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                              isApplied
                                ? "bg-slate-100 text-slate-400 cursor-default"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white"
                            }`}
                          >
                            {isApplied ? (
                              <>
                                <Check className="w-3.5 h-3.5" /> Đã lựa chọn
                              </>
                            ) : (
                              <>
                                Chọn đề tài này <ChevronRight className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Special Document Guidelines Uploader inside outline section */}
                <div id="docx_outline_guidelines_sync" className="border border-emerald-100 rounded-xl bg-gradient-to-r from-emerald-50/50 to-teal-50/20 p-5 space-y-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                        Thiết lập Văn bản Quy định của Sở (.docx / .txt)
                        <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">Bắt buộc theo mẫu</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Tải thông tin thể lệ chấm thi hoặc dàn bài chi tiết để AI làm căn cứ thiết kế khung đề cương và lập luận sư phạm ở các giai đoạn sau phù hợp nhất.
                      </p>
                    </div>
                  </div>

                  {readingFile ? (
                    <div className="border border-emerald-200 bg-white rounded-lg p-6 text-center animate-pulse">
                      <span className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin inline-block mb-2"></span>
                      <p className="text-xs text-emerald-800 font-bold">Đang trích xuất dữ liệu mẫu từ tệp Word (.docx)...</p>
                    </div>
                  ) : project.officialGuidelines ? (
                    <div className="bg-white border border-emerald-100 rounded-lg p-3.5 space-y-3">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="text-xs font-bold text-emerald-950 truncate block" title={project.guidelineFileName}>
                            {project.guidelineFileName || "cong_van_huong_dan_so.docx"}
                          </span>
                        </div>
                        <button
                          onClick={() => onUpdateProject({ officialGuidelines: "", guidelineFileName: "" })}
                          className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          title="Xóa công văn quy lề này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-[10px] text-slate-500 italic leading-relaxed">
                        Hệ thống đã nhận diện {project.officialGuidelines.length} ký tự đặc tá quy định của Sở. AI đã cập nhật thuật toán bám lề, bám chương khi soạn thảo & phản biện.
                      </p>

                      <div className="flex items-center justify-between gap-1">
                        <button
                          onClick={() => setShowDirectEdit(!showDirectEdit)}
                          className="text-emerald-700 hover:underline text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          {showDirectEdit ? "Thu gọn văn bản" : "Xem / Sửa trực tiếp quy lề"}
                        </button>
                        <button
                          onClick={handleGenerateIdeas}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-all shadow-sm cursor-pointer"
                        >
                          Tái tạo Đề cương theo mẫu của Sở ngay
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border border-dashed rounded-lg p-5 text-center transition-all cursor-pointer bg-white ${
                        dragActive
                          ? "border-emerald-500 bg-emerald-50/20 shadow-inner"
                          : "border-slate-200 hover:border-emerald-400"
                      }`}
                    >
                      <Upload className="w-8 h-8 text-emerald-600 mx-auto mb-2 animate-bounce" />
                      <p className="text-xs text-slate-700 font-bold mb-1">
                        Thả file Word (.docx) chứa quy chuẩn/mẫu của Sở tại đây, hoặc nhấp chọn file
                      </p>
                      <p className="text-[10px] text-slate-400 mb-3 block">
                        Đọc tự động 100% nội dung để liên kết thông suốt các Giai đoạn 2 (Chắp bút) & 4 (Thẩm định).
                      </p>
                      
                      <div className="flex justify-center gap-1.5 flex-wrap">
                        <label className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-all shadow">
                          Tải lên File .docx / .txt
                          <input
                            type="file"
                            accept=".docx,.txt"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                handleFileUpload(e.target.files[0]);
                              }
                            }}
                          />
                        </label>
                        <button
                          onClick={() => setShowDirectEdit(true)}
                          className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all"
                        >
                          Tự gõ dán nhanh
                        </button>
                      </div>
                    </div>
                  )}

                  {showDirectEdit && (
                    <div className="mt-2 space-y-1 bg-white border border-slate-200 p-3 rounded-lg animate-fade-in shadow-inner">
                      <label className="block text-[9px] font-bold text-slate-400">CHI TIẾT VĂN BẢN ĐÃ TRÍCH XUẤT:</label>
                      <textarea
                        value={project.officialGuidelines || ""}
                        onChange={(e) =>
                          onUpdateProject({
                            officialGuidelines: e.target.value,
                            guidelineFileName: project.guidelineFileName || "Van_ban_tu_dan.txt"
                          })
                        }
                        placeholder="Hãy dán các yêu cầu về chương mục, tiêu chí chấm thi hoặc kết cấu của Sở Giáo dục tại đây..."
                        className="w-full h-32 text-[10px] font-mono leading-relaxed border border-slate-200 bg-slate-50 focus:bg-white rounded p-2 focus:ring-1 focus:ring-emerald-500 outline-none resize-none text-slate-700"
                      />
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => handleGenerateIdeas()}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-bold px-2 py-1 rounded transition-colors cursor-pointer"
                        >
                          Cấu trúc lại đề cương mới
                        </button>
                        <button
                          onClick={() => setShowDirectEdit(false)}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-bold px-2 py-1 rounded transition-colors cursor-pointer"
                        >
                          Ẩn đi
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Outline selection */}
                {suggestions.outline && (
                  <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
                    <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex items-center justify-between">
                      <h4 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-500" />
                        Khung đề cương chi tiết định dạng chuẩn của Sở GD&ĐT
                      </h4>
                      <button
                        onClick={applyOutline}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-sm"
                      >
                        Áp dụng Đề Cương vào Dự Án
                      </button>
                    </div>
                    <div className="p-5 max-h-[350px] overflow-y-auto text-xs font-mono text-slate-700 whitespace-pre-wrap bg-slate-950 text-emerald-400 p-4 rounded-b-xl leading-relaxed">
                      {suggestions.outline}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
