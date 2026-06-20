import { useState, useRef } from "react";
import {
  FileText,
  Sparkles,
  BookOpen,
  ArrowRight,
  RefreshCw,
  Copy,
  FolderSync,
  VolumeX,
  Scale,
  Settings,
  AlertCircle,
  Wand2,
  Check,
  Languages
} from "lucide-react";
import { SKKNProject, SECTION_LABELS, SECTION_CHAPTERS } from "../types";
import { LEGAL_REFERENCES, FORMATTING_RULES } from "../constants";
import { generateCompletion } from "../services/aiService";

interface WriterCanvasProps {
  project: SKKNProject;
  onUpdateProject: (updates: Partial<SKKNProject>) => void;
}

export default function WriterCanvas({ project, onUpdateProject }: WriterCanvasProps) {
  const [activeSectionKey, setActiveSectionKey] = useState<string>("1_1_ly_do");
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotError, setCopilotError] = useState<string | null>(null);
  const [copilotResult, setCopilotResult] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [sectionStatuses, setSectionStatuses] = useState<Record<string, "idle" | "loading" | "error">>({});

  const activeContent = project.sections[activeSectionKey as keyof typeof project.sections] || "";

  const handleTextChange = (value: string) => {
    const updatedSections = { ...project.sections, [activeSectionKey]: value };
    onUpdateProject({ sections: updatedSections });
  };

  const handleCopilotAction = async (actionType: "draft" | "academic" | "legal" | "elaborate") => {
    setCopilotLoading(true);
    setCopilotError(null);
    setCopilotResult("");
    setSectionStatuses(prev => ({ ...prev, [activeSectionKey]: "loading" }));

    let prompt = "";
    const sectionName = SECTION_LABELS[activeSectionKey];
    const chapterName = SECTION_CHAPTERS[activeSectionKey];

    const guidelinesText = project.officialGuidelines
      ? `\nQUY CHUẨN CÔNG VĂN / YÊU CẦU MẪU CỦA SỞ GIÁO DỤC CHO SÁNG KIẾN:
${project.officialGuidelines}
-> QUY TẮC BẮT BUỘC: Hãy bảo đảm nội dũng soạn thảo này đáp ứng tuyệt đối định dạng, văn phong, tiêu chí chấm điểm và hướng dẫn cụ thể từ văn bản quy chế trên của Sở.`
      : "";

    const context = `
Họ tên giáo viên đóng vai trò nghiên cứu: "${project.teacherName}"
Trường: "${project.school || "Trường học"}"
Đề tài sáng kiến: "${project.title}"
Môn học: "${project.subject || "Chung"}"
Khối lớp: "${project.grade || "Chung"}"
Năm học: "${project.year}"
Lĩnh vực: "${project.category}"
Toàn bộ đề cương sáng kiến đề ra: 
"${project.outline || "Chưa lập đề cương rõ"}"${guidelinesText}
    `;

    if (actionType === "draft") {
      prompt = `
Dựa vào bối cảnh dự án sau:
${context}

Nhiệm vụ:
Hãy CHẤP BÚT VIẾT NHÁP hoàn chỉnh cho mục "${sectionName}" thuộc chương "${chapterName}".

Yêu cầu cụ thể:
1. Áp dụng văn phong sư phạm hàn lâm, học thuật cực kì trang trọng, chuẩn chỉ ngôn từ Việt Nam.
2. Không viết lý thuyết suông chung chung. Đưa vào các ví dụ sư phạm thực tế phù hợp môn "${project.subject}" và học sinh "${project.grade}".
3. Viết khoảng 350 - 600 từ với kết cấu lập luận khoa học chặt chẽ. Đảm bảo tính pháp lý dựa theo Chương trình GDPT 2018.
4. KHÔNG hiển thị tiêu đề phần, hãy trực tiếp bắt đầu vào phần nội dung văn bản.
      `;
    } else if (actionType === "academic") {
      if (!activeContent.trim()) {
        setCopilotError("Vui lòng gõ trước một vài ý tưởng hoặc câu từ nháp ở khung soạn thảo bên trái để AI có dữ liệu biên tập.");
        setCopilotLoading(false);
        return;
      }
      prompt = `
Bối cảnh dự án:
${context}

Đoạn văn nháp hiện tại của giáo viên viết tại mục "${sectionName}": 
"${activeContent}"

Nhiệm vụ:
Hãy biên tập, gọt giũa và HÀN LÂM HÓA VĂN PHONG cho đoạn nháp trên thành văn phong sư phạm chuẩn mực, học thuật cao.

Yêu cầu cụ thể:
1. Loại bỏ hoàn toàn ngôn ngữ đời thường, tiếng lóng, khẩu ngữ cá nhân.
2. Nâng cấp từ vựng sang chuẩn giáo dục học (Ví dụ: thay vì "bắt học sinh phải làm" chuyển thành "thiết lập môi trường khích lệ học sinh kiến tạo hoạt động học tập", "học sinh lười" thành "năng lực tự thân của học sinh chưa được đánh thức lý tưởng").
3. Giữ nguyên ý tưởng thực tế tế nhị gốc của giáo viên, chỉ nâng cấp lập luận sắc bén khoa học sư phạm. Kết quả phải mượt mà tự nhiên, viết ngay thành các đoạn văn hoàn chỉnh.
      `;
    } else if (actionType === "legal") {
      prompt = `
Bối cảnh dự án:
${context}

Nhiệm vụ:
Hãy đề xuất và soạn thảo đoạn văn TRÍCH DẪN PHÁP LÝ giáo dục sắc bén phù hợp nhất để củng cố sức thuyết phục khoa học khi đưa vào mục "${sectionName}".

Yêu cầu gợi ý:
1. Hãy tìm cách trích dẫn khéo léo các quy định, thông tư chỉ đạo chính thống của Bộ Giáo dục Việt Nam (Ví dụ: Thông tư 32/2018/TT-BGDĐT về Chương Trình GDPT 2018, Nghị quyết 29-NQ/TW về Đổi mới toàn diện GD-ĐT, Thông tư 22/2021 hoặc 27/2020 quy định về đánh giá học sinh).
2. Viết sẵn dưới dạng liên kết đoạn văn hoàn chỉnh để giáo viên có thể chèn trực tiếp làm luận cứ hành chính cho sáng kiến kinh nghiệm.
      `;
    } else if (actionType === "elaborate") {
      prompt = `
Bối cảnh dự án:
${context}

Mục tiêu:
Hãy viết giải trình MỞ RỘNG BIỆN PHÁP thực tế hành động cho mục "${sectionName}" (bình thường là mục biện pháp thực hiện 2.3).

Yêu cầu:
1. Bản phát triển chi tiết phải bóc tách quy trình thành các bước cụ thể:
   - Bước 1: Chuẩn bị học liệu số / Thiết lập nội dung.
   - Bước 2: Tổ chức trên lớp (Giáo viên điều phối, Học sinh hoạt động).
   - Bước 3: Đánh giá và sản phẩm đầu ra của học sinh.
2. Đưa ra chi tiết kỹ thuật ví dụ trực quan như: cách chia nhóm thế nào, phiếu học tập thiết kế gì, cách tính điểm cụ thể bằng thang đo Rubric. Tránh viết chung chung kiểu lý thuyết.
      `;
    }

    const systemInstruction = `Bạn là Chuyên gia Cố vấn Sư phạm Cao cấp, có văn phong cực kì hàn lâm, thông thạo giáo dục học, chương trình GDPT 2018 của Bộ GD&ĐT Việt Nam. Hãy phản hồi hoàn toàn bằng ngôn ngữ sư phạm Việt Nam trang trọng chuẩn mực khoa học.`;

    try {
      const text = await generateCompletion(prompt, systemInstruction, 0.7);
      setCopilotResult(text || "AI không thể khởi tạo dữ liệu.");
      setSectionStatuses(prev => ({ ...prev, [activeSectionKey]: "idle" }));
    } catch (err: any) {
      console.error(err);
      setCopilotError(err?.message || "Đã xảy ra lỗi hệ thống trợ lý.");
      setSectionStatuses(prev => ({ ...prev, [activeSectionKey]: "error" }));
    } finally {
      setCopilotLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(copilotResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const injectToEditor = () => {
    if (copilotResult) {
      const combined = activeContent
        ? `${activeContent}\n\n${copilotResult}`
        : copilotResult;
      handleTextChange(combined);
      setCopilotResult("");
      alert("Đã chèn nội dung vào khung thảo nháp thành công!");
    }
  };

  const wordCount = activeContent ? activeContent.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = activeContent ? activeContent.length : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="writer_canvas_container">
      {/* Selection Column - Left side on desktop */}
      <div className="lg:col-span-3 space-y-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5 flex items-center justify-between">
            <span>CẤU TRÚC 4 PHẦN CHUẨN</span>
            <FileText className="w-3.5 h-3.5" />
          </h3>
          <nav className="space-y-1">
            {Object.entries(SECTION_LABELS).map(([key, label]) => {
              const content = project.sections[key as keyof typeof project.sections] || "";
              const hasContent = content.trim().length > 0;
              const words = content.trim().split(/\s+/).filter(Boolean).length;
              const isSelected = key === activeSectionKey;
              const status = sectionStatuses[key] || "idle";

              return (
                <button
                  key={key}
                  onClick={() => {
                    setActiveSectionKey(key);
                    setCopilotResult("");
                  }}
                  className={`w-full text-left p-2.5 rounded-lg text-xs font-medium transition-all flex items-start gap-2.5 group relative ${
                    isSelected
                      ? "bg-emerald-600 text-white shadow-sm font-semibold"
                      : "text-slate-700 hover:bg-slate-50 border border-transparent hover:border-slate-100"
                  }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${
                      isSelected
                        ? "bg-white"
                        : status === "loading"
                        ? "bg-sky-400 animate-ping"
                        : status === "error"
                        ? "bg-rose-500 animate-pulse"
                        : hasContent
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate leading-normal">{label}</p>
                    {status === "loading" && (
                      <span className={`text-[9px] block mt-0.5 text-sky-300 font-medium ${isSelected ? "text-white" : ""}`}>
                        Đang soạn thảo...
                      </span>
                    )}
                    {status === "error" && (
                      <span className={`text-[9px] block mt-0.5 text-rose-500 font-semibold ${isSelected ? "text-white" : ""}`}>
                        Đã dừng do lỗi
                      </span>
                    )}
                    {status === "idle" && hasContent && (
                      <span
                        className={`text-[9px] block mt-0.5 ${
                          isSelected ? "text-emerald-100" : "text-slate-400"
                        }`}
                      >
                        {words} từ
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Formatting Rules Panel */}
        <div className="bg-slate-55 bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-xl p-5 border border-slate-800 shadow-xl">
          <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Settings className="w-4 h-4" /> QUY CHUẨN ĐỊNH DẠNG SKKN
          </h3>
          <div className="space-y-2.5 text-xs text-slate-300">
            <p>
              <strong className="text-white">Font chữ:</strong> {FORMATTING_RULES.font}
            </p>
            <p>
              <strong className="text-white">Cỡ chữ:</strong> {FORMATTING_RULES.fontSize}
            </p>
            <p>
              <strong className="text-white">Giãn dòng:</strong> {FORMATTING_RULES.lineSpacing}
            </p>
            <div>
              <strong className="text-white text-[11px] block mb-1">Căn lề chuẩn văn bản:</strong>
              <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-2 rounded-lg border border-slate-800 text-[10px]/normal text-slate-400 font-mono">
                <div>Phía Trên: {FORMATTING_RULES.margins.top}</div>
                <div>Phía Dưới: {FORMATTING_RULES.margins.bottom}</div>
                <div>Lề Trái: {FORMATTING_RULES.margins.left}</div>
                <div>Lề Phải: {FORMATTING_RULES.margins.right}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace Column */}
      <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Editor Pane */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between" id="rich_content_editor_pane">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                {SECTION_CHAPTERS[activeSectionKey]}
              </span>
              <span className="text-xs font-bold font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                {wordCount} TỪ | {charCount} KÝ TỰ
              </span>
            </div>

            <h2 className="font-sans font-bold text-base text-slate-800 mb-2">
              {SECTION_LABELS[activeSectionKey]}
            </h2>

            {/* Simulated Margin Ruler for Professional UX */}
            <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono bg-slate-50 border border-slate-200/60 p-1.5 rounded-lg mb-4 select-none">
              <Scale className="w-3.5 h-3.5 text-slate-400" />
              <span>Căn chỉnh lề: Trái 3.0cm | Phải 1.5cm | Trên-Dưới 2.0cm</span>
            </div>

            <textarea
              value={activeContent}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Bắt đầu viết nháp ý tưởng, các bước giải quyết thực trạng hoặc ghi dữ liệu biên tập tại đây..."
              className="w-full h-[400px] text-sm leading-relaxed border border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-400 resize-none font-serif text-slate-900 shadow-inner"
              style={{ fontFamily: "Times New Roman, serif", fontSize: "14px" }}
            />
          </div>

          <div className="text-[10px] text-slate-400 text-right mt-3 italic">
            Chương trình tự động lưu trực tiếp dữ liệu vào LocalStorage an toàn
          </div>
        </div>

        {/* AI Pedagogical Copilot Pane */}
        <div className="bg-white rounded-xl shadow-sm border border-emerald-100/50 p-6 flex flex-col justify-between" id="ai_copilot_consultant_pane">
          <div>
            <div className="flex items-center justify-between border-b border-emerald-50 pb-3 mb-4">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 text-xs font-bold px-2.5 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> TRỢ LÝ CHẤP BÚT BIÊN TẬP
              </span>
              <BookOpen className="w-4 h-4 text-emerald-600" />
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Khơi gợi tư duy Sư phạm, lồng ghép học thuật cấp cao và đối chất chính hữu hệ thống pháp lý Việt Nam chỉ thông qua một nút bấm.
            </p>

            <div className="grid grid-cols-2 gap-2.5 mb-5">
              <button
                onClick={() => handleCopilotAction("draft")}
                className="flex items-center gap-2 justify-center bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs py-2.5 rounded-xl border border-emerald-200/50 transition-colors shadow-sm cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" /> Khởi tạo Nháp
              </button>
              <button
                onClick={() => handleCopilotAction("academic")}
                className="flex items-center gap-2 justify-center bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs py-2.5 rounded-xl border border-amber-200/40 transition-colors shadow-sm cursor-pointer"
              >
                <Languages className="w-3.5 h-3.5" /> Hàn lâm hóa văn phong
              </button>
              <button
                onClick={() => handleCopilotAction("legal")}
                className="flex items-center gap-2 justify-center bg-blue-50 hover:bg-blue-100 text-blue-900 font-semibold text-xs py-2.5 rounded-xl border border-blue-200/40 transition-colors shadow-sm cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5" /> Trích dẫn Pháp lý
              </button>
              <button
                onClick={() => handleCopilotAction("elaborate")}
                className="flex items-center gap-2 justify-center bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-semibold text-xs py-2.5 rounded-xl border border-indigo-200/40 transition-colors shadow-sm cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" /> Mở rộng Biện pháp hành động
              </button>
            </div>

            {/* Curated Pre-Citations for Quick Insert */}
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 mb-4">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> Kho Thư viện Pháp lý Nhanh
              </h4>
              <div className="flex flex-wrap gap-1.5 max-h-[100px] overflow-y-auto pr-1">
                {LEGAL_REFERENCES.map((ref, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const citationText = `\n\nĐối chiếu theo quy định tại "${ref.code} - ${ref.name}" về nội dung: "${ref.desc}". Sáng kiến này củng cố trực tiếp cho cơ sở pháp lý và tính cấp quan yếu của việc đổi mới biện pháp giáo dục trên.`;
                      handleTextChange(activeContent ? `${activeContent}${citationText}` : citationText.trim());
                    }}
                    className="text-[10px] font-semibold bg-white border border-slate-200 rounded-md px-2 py-1 hover:border-emerald-500 hover:text-emerald-700 transition-colors cursor-pointer text-slate-700 block text-left truncate max-w-full"
                    title={`${ref.name}: Click để chèn nhanh văn bản trích dẫn chính chuẩn`}
                  >
                    + {ref.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Display */}
            {copilotLoading && (
              <div className="border border-emerald-100 bg-emerald-50/10 rounded-xl p-6 text-center animate-pulse flex flex-col items-center justify-center min-h-[180px]">
                <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
                <h5 className="text-xs font-bold text-slate-700">Chuyên gia Chấp bút đang gieo chữ...</h5>
                <p className="text-[10px] text-slate-400 mt-1 max-w-xs leading-normal">Đang gọt giũa kịch bản sư phạm, bảo dưỡng kết cấu Times New Roman học thuật</p>
              </div>
            )}

            {copilotError && (
              <div className="flex bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700 gap-2.5 items-start">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>{copilotError}</div>
              </div>
            )}

            {copilotResult && !copilotLoading && (
              <div className="border border-emerald-200 bg-emerald-50/10 rounded-xl p-4 space-y-3 animate-fade-in">
                <div className="text-xs font-serif leading-relaxed text-slate-700 overflow-y-auto max-h-[220px] whitespace-pre-wrap p-3 bg-white border border-emerald-100 rounded-lg shadow-inner">
                  {copilotResult}
                </div>
                <div className="flex items-center gap-2 justify-end pt-1">
                  <button
                    onClick={copyToClipboard}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold border border-slate-200 hover:bg-slate-50 text-slate-600 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Đã sao chép" : "Sao chép"}
                  </button>
                  <button
                    onClick={injectToEditor}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-sm"
                  >
                    Chèn vào vị trí biên soạn
                  </button>
                </div>
              </div>
            )}

            {!copilotResult && !copilotLoading && (
              <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-400 flex flex-col items-center justify-center min-h-[180px]">
                <Sparkles className="w-9 h-9 text-slate-300 mb-2 animate-bounce" />
                <h5 className="text-xs font-bold text-slate-600">Sẵn sàng đồng hành xuất bản</h5>
                <p className="text-[10px] text-slate-500 max-w-[220px] leading-relaxed mt-1">Khi cần gợi ý, sửa chữ hay đối chiếu văn bản, hãy chọn chức năng phía trên</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
