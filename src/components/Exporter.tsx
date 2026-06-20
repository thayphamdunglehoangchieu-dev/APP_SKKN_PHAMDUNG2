import { useState } from "react";
import { Copy, Check, Presentation, FileDown, CheckSquare, RefreshCw, Sparkles, BookOpen, AlertTriangle } from "lucide-react";
import { SKKNProject, SECTION_LABELS, SECTION_CHAPTERS } from "../types";
import { generateCompletion } from "../services/aiService";

interface ExporterProps {
  project: SKKNProject;
  onUpdateProject: (updates: Partial<SKKNProject>) => void;
}

export default function Exporter({ project, onUpdateProject }: ExporterProps) {
  const [copiedAll, setCopiedAll] = useState(false);
  const [loadingSlides, setLoadingSlides] = useState(false);
  const [slideCopied, setSlideCopied] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [checklist, setChecklist] = useState({
    fontName: false,
    fontSize: false,
    lineSpacing: false,
    marginSize: false,
    alignText: false,
    pageNumbers: false
  });

  const compileWholeDocument = () => {
    let result = `${project.title.toUpperCase()}\n`;
    result += `Sáng kiến kinh nghiệm - Lĩnh vực: ${project.subject}\n`;
    result += `Báo cáo thực hiện: ${project.teacherName} tại ${project.school || "Trường"}\n`;
    result += `Năm học áp dụng: ${project.year}\n`;
    result += `==============================================\n\n`;

    let currentChapter = "";
    Object.entries(SECTION_LABELS).map(([key, label]) => {
      const chapter = SECTION_CHAPTERS[key];
      const content = project.sections[key as keyof typeof project.sections] || "(Chưa soạn thảo)";

      if (chapter !== currentChapter) {
        currentChapter = chapter;
        result += `\n${currentChapter}\n`;
        result += `----------------------------------------------\n`;
      }
      result += `\n${label}\n`;
      result += `${content}\n`;
    });

    // Add Survey analysis data if present
    if (project.surveyData.interpretation) {
      result += `\nBẢNG SỐ LIỆU MINH CHỨNG ĐỐI CHỨNG: ${project.surveyData.title}\n`;
      project.surveyData.rows.forEach(r => {
        result += `- ${r.label}: Trước: ${r.before}%, Sau: ${r.after}%\n`;
      });
      result += `Biện thuyết phân tích:\n${project.surveyData.interpretation}\n`;
    }

    return result;
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(compileWholeDocument());
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const generateOralSlides = async () => {
    setLoadingSlides(true);
    setError(null);

    const sectionsText = Object.entries(project.sections)
      .map(([key, value]) => `[Mục ${key}]: ${value || ""}`)
      .join("\n");

    const prompt = `
Hãy xây dựng KỊCH BẢN KHUNG SLIDE THUYẾT TRÌNH BÁO CÁO (Oral Defense Slide Outline) để giáo viên bảo vệ đề tài trước Hội đồng cấp Quận/Sở.

Đề tài: "${project.title}"
Giáo viên: "${project.teacherName}" tại trường "${project.school || "Trường học"}"
Môn học: "${project.subject}" Khối lớp: "${project.grade}"

Hãy bóc tách thành một loạt 4 Slide chủ đạo cốt lõi theo khuôn mẫu giáo dục Việt Nam:
Slide 1: Tiêu đề và Khai mạc Đề tài (Thông tin cá nhân, Đề tài, Mục tiêu cốt lõi)
Slide 2: Thực trạng nhức nhối & Sự cấp thiết lý do chọn đề tài (Nêu bật điểm nghẽn, các thông số yếu kém)
Slide 3: Các Biện pháp đổi mới đột phá (3 giải pháp, các bước thực hiện chi tiết)
Slide 4: Hiệu quả thực nghiệm chứng minh (Số liệu %, bài học sư phạm đắt giá và đề xuất kết án)

Yêu cầu xuất ra định dạng JSON chính quy khớp cấu trúc sau:
[
  {
    "title": "Tiêu đề trang Slide",
    "bullets": [
      "Ý chính mấu chốt 1 dành cho Slide (khớp tối đa 14 từ ngắn gọn trực quan)",
      "Ý chính mấu chốt 2",
      "Ý chính mấu chốt 3"
    ]
  },
  ... (đủ 4 slide)
]
    `;

    const systemInstruction = `Bạn là Chuyên gia thiết kế Slide đào tạo Sư phạm Việt Nam. Hãy phản hồi HOÀN TOÀN bằng cấu trúc JSON hợp lệ tuyệt đối. Không chèn mã hay text rác bên ngoài mâm JSON.`;

    try {
      const text = await generateCompletion(prompt, systemInstruction, 0.7);
      let cleanText = (text || "").trim();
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

      const parsedSlides = JSON.parse(cleanText);
      onUpdateProject({ slides: parsedSlides });
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Đã xảy ra lỗi lập kịch bản slide. Mời thử lại.");
    } finally {
      setLoadingSlides(false);
    }
  };

  const copySlideText = (slideIdx: number, slideObj: any) => {
    const text = `TITLE: ${slideObj.title}\n\nBULLETS:\n${slideObj.bullets.map((b: string) => `- ${b}`).join("\n")}`;
    navigator.clipboard.writeText(text);
    setSlideCopied(slideIdx);
    setTimeout(() => setSlideCopied(null), 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="exporter_container">
      {/* Exporter visual check formatting side */}
      <div className="lg:col-span-4 space-y-6">
        {/* Pre-export check list */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2.5 mb-4 flex items-center gap-1.5 animate-pulse">
            <CheckSquare className="w-4 h-4 text-emerald-600" />
            KIỂM TRA QUY CÁCH DÀN TRANG
          </h3>

          <ul className="space-y-3">
            {[
              { key: "fontName", text: "Font chữ: Đã chuyển đổi hoàn toàn Times New Roman" },
              { key: "fontSize", text: "Cỡ chữ: Căn chỉnh chuẩn 13pt hoặc 14pt đứng" },
              { key: "lineSpacing", text: "Khoảng dòng: Đã giãn dòng 1.5 Lines đều đặn" },
              { key: "marginSize", text: "Cấu lề biên: Trái 3cm, Trên/Dưới 2cm, Phải 1.5cm" },
              { key: "alignText", text: "Canh hàng: Đã căng chỉnh Justified đều 2 bên" },
              { key: "pageNumbers", text: "Đánh số trang: Đặt ở chính giữa phía chân trang" }
            ].map((item) => (
              <li key={item.key} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={checklist[item.key as keyof typeof checklist]}
                  onChange={(e) => setChecklist({ ...checklist, [item.key]: e.target.checked })}
                  className="w-4.5 h-4.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                />
                <span className={`text-xs ${checklist[item.key as keyof typeof checklist] ? "text-emerald-700 line-through select-none" : "text-slate-600"}`}>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Export Button */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 text-center">
          <h3 className="text-sm font-bold text-slate-800 mb-2">Sao chép Trọn vẹn SKKN</h3>
          <p className="text-[10px] text-slate-400 leading-normal mb-5">
            Bản gom tụ đồng bộ hóa toàn bộ các phần chương I, II, III, IV đầy đủ luận văn phục vụ lệnh copy dán ra MS Word cực kỳ phẳng gọn.
          </p>
          <button
            onClick={handleCopyAll}
            className="w-full inline-flex items-center gap-2 justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-3 rounded-lg transition-colors cursor-pointer shadow-md"
          >
            {copiedAll ? (
              <>
                <Check className="w-4 h-4" /> Đã Sao Chép Trọn Vẹn!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy Toàn Bộ Sáng Kiến (Microsoft Word)
              </>
            )}
          </button>
        </div>
      </div>

      {/* Oral Defense Slide Builder tab column */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-3.5 mb-5">
            <div>
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Presentation className="w-4 h-4 text-emerald-600" />
                SOẠN THẢO SLIDE THUYẾT TRÌNH BẢO VỆ (HỘI ĐỒNG ORAL DEFENSE)
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Lập kịch bản slide trực quan, ngắn gọn, gột bỏ nhồi nhét chữ</p>
            </div>
            <button
              onClick={generateOralSlides}
              disabled={loadingSlides}
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer shadow"
            >
              {loadingSlides ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Slide AI đang định dạng...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Tạo Kịch Bản Slide Báo Cáo
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-4 flex items-start gap-2.5 mb-4">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Lập kịch bản slide thất bại:</div>
                <p className="mt-1 text-xs opacity-90">{error}</p>
              </div>
            </div>
          )}

          {loadingSlides && (
            <div className="border border-slate-100 rounded-xl bg-slate-50 p-10 text-center flex flex-col items-center justify-center min-h-[250px]">
              <div className="w-10 h-10 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin mb-3"></div>
              <h5 className="text-xs font-bold text-slate-800">Đang chọn lọc tinh túy báo cáo...</h5>
              <p className="text-[10px] text-slate-400 max-w-xs leading-normal mt-1">Đang tóm lược biện pháp thực tế, bám đuôi các mốc chênh lệch biểu đồ lên slide trực diện.</p>
            </div>
          )}

          {!project.slides && !loadingSlides && (
            <div className="border border-dashed border-slate-200 rounded-xl py-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[250px]">
              <Presentation className="w-12 h-12 text-slate-300 mb-3 animate-pulse" />
              <h5 className="text-xs font-bold text-slate-700">Chưa tạo kịch bản Slide thuyết trình</h5>
              <p className="text-[10px] text-slate-500 max-w-sm mt-1 mb-4">Mô hình AI sẽ chắt lọc 4 trang slide tinh gọn nhất gồm: Đặt vấn đề, Biện pháp, Số liệu chênh thực chiến để giáo viên báo cáo xuất thần trước Hội đồng.</p>
              <button
                onClick={generateOralSlides}
                className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer shadow"
              >
                Khởi tạo Slide thuyết trình
              </button>
            </div>
          )}

          {project.slides && !loadingSlides && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
              {project.slides.map((slide, sIdx) => (
                <div key={sIdx} className="border border-slate-150 rounded-xl p-4 bg-slate-50 relative group shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="absolute top-3 right-3 bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded">
                      SLIDE {sIdx + 1}
                    </span>

                    <h4 className="font-sans font-bold text-xs text-slate-900 border-b border-slate-200/50 pb-1.5 mb-2.5 max-w-[80%] uppercase">
                      {slide.title}
                    </h4>

                    <ul className="space-y-1.5 min-h-[140px]">
                      {slide.bullets.map((point, pIdx) => (
                        <li key={pIdx} className="text-[11px] text-slate-700 leading-relaxed list-disc ml-3.5">
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-end border-t border-slate-200/50 mt-3 pt-2 text-right">
                    <button
                      onClick={() => copySlideText(sIdx, slide)}
                      className="inline-flex items-center gap-1.5 text-[9px] font-bold text-slate-500 hover:text-emerald-700 bg-white border border-slate-200 px-2 py-1 rounded transition-colors cursor-pointer"
                    >
                      {slideCopied === sIdx ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {slideCopied === sIdx ? "Đã chép" : "Copy nội dung"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
