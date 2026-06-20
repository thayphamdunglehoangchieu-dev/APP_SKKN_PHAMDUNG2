import { useState } from "react";
import { Sparkles, Scale, AlertTriangle, ShieldCheck, RefreshCw, BookmarkCheck } from "lucide-react";
import { SKKNProject, ProjectEvaluation } from "../types";
import { generateCompletion } from "../services/aiService";

interface CouncilReviewProps {
  project: SKKNProject;
  onUpdateProject: (updates: Partial<SKKNProject>) => void;
}

export default function CouncilReview({ project, onUpdateProject }: CouncilReviewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const evaluation = project.evaluation;

  const handleSimulateAssessment = async () => {
    setLoading(true);
    setError(null);

    // Concatenate current wrote text sections to assess
    const sectionsText = Object.entries(project.sections)
      .map(([key, value]) => `[MỤC ${key}]: ${value || "(Để trống chưa viết)"}`)
      .join("\n\n");

    const guidelinesText = project.officialGuidelines
      ? `\nTIÊU CHÍ VÀ YÊU CẦU ĐÁNH GIÁ CỦA SỞ GIÁO DỤC (Giáo viên đính kèm):
${project.officialGuidelines}
-> YÊU CẦU: Đối chiếu nghiêm khắc bài viết nháp của giáo viên với các tiêu chuẩn, tiêu chí của sở giáo dục được định nghĩa ở trên để chấm chỉ số điểm và đưa ra nhận xét sai lệch so với khung quy định này.`
      : "";

    const prompt = `
Hãy thẩm định Sáng kiến kinh nghiệm (SKKN) giáo dục sau đây đóng vai là một bộ ba HỘI ĐỒNG THẨM ĐỊNH chấm thi nghiêm khắc bậc nhất.

Thông tin đề tài:
Tên đề tài: "${project.title}"
Giáo viên: "${project.teacherName}" tại trường "${project.school || "Trường phổ thông"}"
Môn học: "${project.subject || "Chung"}"
Khối lớp: "${project.grade || "Chung"}"
Số liệu đối chứng khảo sát thu hoạch:
- Tiêu chí: "${project.surveyData.title}"
- Kết quả khảo sát: ${JSON.stringify(project.surveyData.rows)}
${guidelinesText}

Toàn bộ nội dung văn bản nháp giáo viên đã viết:
${sectionsText}

Nhiệm vụ:
Hãy chạy quy trình mô phỏng thẩm định hội đồng nâng cao và chấm điểm cho đề tài dựa trên 4 bộ tiêu chí then chốt (đồng thời cân nhắc mức độ tuân thủ quy chuẩn hướng dẫm của sở nếu có ở trên):
1. Tính mới (Novelty) (Điểm từ 0 đến 10, bộc lộ sáng tạo trong việc phát triển năng lực GDPT 2018).
2. Tính khoa học (Scientific) (Điểm từ 0 đến 10, kết cấu lập luận sư phạm, cơ sở lý luận, phương pháp đối chứng rõ ràng).
3. Tính hiệu quả giáo dục (Effectiveness) (Điểm từ 0 đến 10, sự bộc chuyển của kỹ năng học sinh thực hành).
4. Tính khả thi & Nhân rộng (Feasibility) (Điểm từ 0 đến 10, hạ tầng đơn giản để các trường nghèo thực hành được).

Đồng thời:
- Chỉ ra 2 câu hỏi CHẤT VẤN KHÓ KHĂN mà hội đồng giám khảo cấp Quận/Sở thường hóc búa giáo viên trong buổi bảo vệ oral defense, kèm theo gợi ý trả lời TRƯỚC mặt hội đồng cực kỳ thuyết phục, gạt bỏ lo lắng lúng túng.
- Chỉ ra danh sách 2-4 lỗi chính tả, sự thiếu hụt văn phong chính trị/quản lý cần giáo dục gọt giũa lại.

Định dạng xuất ra bắt buộc phải là JSON sạch sẽ 100% khớp các trường sau:
{
  "noveltyScore": 8.5,
  "noveltyFeedback": "Lợi khen hoặc phê bình chi tiết của hội đồng về tính mới...",
  "scientificScore": 9.0,
  "scientificFeedback": "Nhận xét của hội đồng về tính khoa học lý thuyết và lập luận của biện pháp...",
  "effectivenessScore": 8.0,
  "effectivenessFeedback": "Nhận xét chênh lệch số liệu thực tế...",
  "feasibilityScore": 8.5,
  "feasibilityFeedback": "Nhận xét mức độ nhân rộng chuyển dịch bộ môn...",
  "overallFeedback": "Biên soạn nhận xét tổng quan toàn bộ sáng kiến, dự đoán xếp loại cuối cùng (A, B hoặc C) cấp trường/sở.",
  "defenseQuestions": [
    {
      "question": "Câu chất vấn hóc búa 1 giáo viên cần phòng bị",
      "answer": "Gợi ý trả lời sư phạm tự chủ, đầy lý lẽ lập luận để gạt bỏ chất vấn thuyết phục"
    },
    {
      "question": "Câu chất vấn hóc búa 2",
      "answer": "Gợi ý trả lời"
    }
  ],
  "typos": [
    "Khuyến cáo chữa chính tả/đoạn văn 1",
    "Khuyến cáo 2"
  ]
}
    `;

    const systemInstruction = `Bạn là Chủ tịch Hội đồng Thẩm định Sáng kiến Kinh nghiệm cấp Sở GD&ĐT Việt Nam, công tâm, am tường luật giáo dục phổ thông. Phản hồi HOÀN TOÀN bằng khối định dạng JSON duy nhất. Không thêm văn bản chào hỏi.`;

    try {
      const text = await generateCompletion(prompt, systemInstruction, 0.75);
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

      const parsedEval: ProjectEvaluation = JSON.parse(cleanText);
      onUpdateProject({ evaluation: parsedEval });
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Đã xảy ra ngoại lệ khi chạy mô phỏng thẩm định hội đồng.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 9) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (score >= 8) return "text-blue-600 bg-blue-50 border-blue-200";
    if (score >= 6.5) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  return (
    <div className="space-y-6" id="council_review_container">
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-sans">Giai đoạn 4: Thẩm định Thử & Bản Biện hộ Hội đồng</h2>
          <p className="text-xs text-slate-500 mt-1">Mô phỏng chấm thi nghiêm ngặt, rà soát văn tự và chủ động chuẩn bị kịch bản chất vấn thực tế</p>
        </div>
        <button
          onClick={handleSimulateAssessment}
          disabled={loading}
          className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white font-semibold text-xs px-5 py-3 rounded-lg transition-all cursor-pointer shadow-md"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" /> Thẩm định viên AI đang soi chiếu...
            </>
          ) : (
            <>
              <Scale className="w-4 h-4 text-emerald-400" /> Triển khai Hội Đồng Thẩm Định Thí Điểm
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="flex bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700 gap-2.5 items-start">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <div>{error}</div>
        </div>
      )}

      {loading && (
        <div className="bg-white border border-slate-150 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
          <div className="flex space-x-2.5 mb-5 items-center justify-center">
            <span className="w-4 h-4 bg-emerald-600 rounded-full animate-bounce delay-75" />
            <span className="w-4 h-4 bg-emerald-500 rounded-full animate-bounce delay-150" />
            <span className="w-4 h-4 bg-emerald-400 rounded-full animate-bounce delay-300" />
          </div>
          <h4 className="font-semibold text-slate-800 text-sm">Bộ ba Ban Giám khảo Đang rà soát bản thảo của bạn...</h4>
          <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">Đang đối chiếu chéo số liệu thực nghiệm, đánh giá tính logic của các biện pháp và tiên liệu những luận điểm bẻ gãy từ hội đồng bên ngoài.</p>
        </div>
      )}

      {!evaluation && !loading && (
        <div className="border border-dashed border-slate-200 bg-white rounded-xl p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[300px]">
          <Scale className="w-12 h-12 text-slate-300 mb-3 animate-pulse" />
          <h4 className="font-semibold text-sm text-slate-700">Chưa tiến hành Thẩm định hội đồng</h4>
          <p className="text-xs max-w-sm mt-1.5 mb-4">AI sẽ đóng vai trò ban giám khảo để chấm điểm chi tiết 4 tiêu chí cốt lõi, tìm ra điểm yếu và bồi đắp câu trả lời chất vấn miệng.</p>
          <button
            onClick={handleSimulateAssessment}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shadow"
          >
            Chấm điểm Thử ngay
          </button>
        </div>
      )}

      {evaluation && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* Criterion score layout */}
          <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2 mb-4">
              CHỈ SỐ THẨM ĐỊNH SỞ GIAO DỤC
            </h3>

            {/* Novelty */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 relative">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-800">1. Tính mới & Đổi mới</span>
                <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded border ${getScoreColor(evaluation.noveltyScore)}`}>
                  {evaluation.noveltyScore}/10
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal">{evaluation.noveltyFeedback}</p>
            </div>

            {/* Scientific Rigour */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 relative">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-800">2. Tính khoa học lý lý</span>
                <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded border ${getScoreColor(evaluation.scientificScore)}`}>
                  {evaluation.scientificScore}/10
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal">{evaluation.scientificFeedback}</p>
            </div>

            {/* Effectiveness */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 relative">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-800">3. Tính hiệu quả sư phạm</span>
                <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded border ${getScoreColor(evaluation.effectivenessScore)}`}>
                  {evaluation.effectivenessScore}/10
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal">{evaluation.effectivenessFeedback}</p>
            </div>

            {/* Feasibility */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 relative">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-slate-800">4. Tính khả thi, nhân rộng</span>
                <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded border ${getScoreColor(evaluation.feasibilityScore)}`}>
                  {evaluation.feasibilityScore}/10
                </span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal">{evaluation.feasibilityFeedback}</p>
            </div>

            {/* Overall summary */}
            <div className="bg-emerald-50/20 border border-emerald-100 rounded-lg p-3">
              <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-1">Dự đoán kết án chung</span>
              <p className="text-[11px] leading-relaxed text-slate-700 italic font-serif">"{evaluation.overallFeedback}"</p>
            </div>
          </div>

          {/* Defense Questions & Corrective Typos Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Predicted Defense questions and standard response cards */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2.5 mb-4 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                DỰ BÁO CÂU HỎI KHÓ HÓC & BẬC THẦY BIỆN BẠC (ORAL DEFENSE)
              </h3>

              <div className="space-y-4">
                {evaluation.defenseQuestions.map((dq, i) => (
                  <div key={i} className="border border-slate-100 rounded-lg overflow-hidden">
                    <div className="bg-red-50/40 p-3.5 border-b border-slate-100">
                      <h4 className="text-xs font-bold text-slate-800 flex gap-2">
                        <span className="bg-red-100 text-red-800 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-tight">Hỏi hóc</span>
                        "{dq.question}"
                      </h4>
                    </div>
                    <div className="p-3.5 bg-slate-50 text-xs text-slate-700 border-t border-slate-100/50">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-1">Đáp án thuyết phục chuẩn sư phạm:</span>
                      <p className="italic leading-relaxed text-slate-700 whitespace-pre-wrap font-serif">"{dq.answer}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Checklist items of errors to repair */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2.5 mb-4 flex items-center gap-1.5">
                <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                KHUYẾN CÁO SỬA ĐỔI CHỮ NGHĨA & TIÊU CHUẨN ĐẠO VĂN
              </h3>

              <ul className="space-y-2.5">
                {evaluation.typos.map((ty, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600">
                    <span className="w-5 h-5 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{ty}</span>
                  </li>
                ))}
                {evaluation.typos.length === 0 && (
                  <li className="text-xs text-slate-400 italic text-center py-4">
                    Tuyệt vời! Hội đồng không phát hiện lỗi chính tả, sai phông lề hay câu chữ ngôn từ quá đà.
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
