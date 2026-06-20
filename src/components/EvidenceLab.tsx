import { useState } from "react";
import { Plus, Trash2, ChartBar, Sparkles, RefreshCw, AlertCircle, Copy, HelpCircle, Save } from "lucide-react";
import { SKKNProject, SurveyRow } from "../types";
import { generateCompletion } from "../services/aiService";

interface EvidenceLabProps {
  project: SKKNProject;
  onUpdateProject: (updates: Partial<SKKNProject>) => void;
}

export default function EvidenceLab({ project, onUpdateProject }: EvidenceLabProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const survey = project.surveyData;

  const handleTitleChange = (val: string) => {
    onUpdateProject({
      surveyData: { ...survey, title: val }
    });
  };

  const handleMetricLabelChange = (val: string) => {
    onUpdateProject({
      surveyData: { ...survey, metricLabel: val }
    });
  };

  const updateRow = (index: number, field: keyof SurveyRow, val: any) => {
    const updatedRows = [...survey.rows];
    if (field === "before" || field === "after") {
      const numVal = Math.max(0, Math.min(100, parseFloat(val) || 0));
      updatedRows[index] = { ...updatedRows[index], [field]: numVal };
    } else {
      updatedRows[index] = { ...updatedRows[index], [field]: val };
    }
    onUpdateProject({
      surveyData: { ...survey, rows: updatedRows }
    });
  };

  const addRow = () => {
    const updatedRows = [...survey.rows, { label: "Tiêu chí mới", before: 10, after: 80 }];
    onUpdateProject({
      surveyData: { ...survey, rows: updatedRows }
    });
  };

  const deleteRow = (index: number) => {
    const updatedRows = survey.rows.filter((_, i) => i !== index);
    onUpdateProject({
      surveyData: { ...survey, rows: updatedRows }
    });
  };

  const handleGenerateNarrative = async () => {
    setLoading(true);
    setError(null);

    // Turn rows into highly descriptive string
    const statsStr = survey.rows
      .map(
        (r) =>
          `- ${r.label}: Trước kiểm tra/thực nghiệm đạt: ${r.before}%, Sau kiểm tra/thực nghiệm đạt: ${r.after}%`
      )
      .join("\n");

    const prompt = `
Hãy viết ĐOẠN VĂN PHÂN TÍCH DIỄN GIẢI SỐ LIỆU ĐỐI CHỨNG cho sáng kiến kinh nghiệm giáo dục Việt Nam:
Đề tài: "${project.title}"
Nhóm môn học/khối lớp: "${project.subject} ${project.grade}"
Tên bảng số liệu: "${survey.title}" (Đơn vị đo lường: %)
Tiêu chuẩn đơn vị: "${survey.metricLabel}"

Số liệu thu thập trước - sau khi áp dụng biện pháp:
${statsStr}

Nhiệm vụ:
Hãy viết một bài văn nghị luận diễn giải mô tả ý nghĩa số liệu khoa học sư phạm của biểu đồ so sánh trên.

Yêu cầu cụ thể:
1. Viết theo văn phong khoa học sư phạm, hàn lâm cao, trang trọng (tránh ngôn ngữ cảm tính thông thường).
2. Phân tích cụ thể chênh lệch phần trăm tuyệt đối và phần trăm tương đối tăng/giảm của từng chỉ tiêu hạng mục cụ thể (Ví dụ: tăng bao nhiêu % tuyệt đối, tỉ lệ tích cực dịch chuyển thế nào, tỷ lệ trung bình yếu sụt giảm tích cực ra sao).
3. Biên giải tác động về chất của sự thay đổi đó đối với năng lực tự chủ / tư duy học tập của học sinh.
4. Đảm bảo tính khoa học chân thực để đưa trực tiếp vào "PHẦN III: HIỆU QUẢ CỦA SÁNG KIẾN KINH NGHIỆM" của văn bản báo cáo chính thức.
5. Viết trong khoảng 300 - 450 từ gọn gàng, súc tích.
    `;

    const systemInstruction = `Bạn là Chuyên gia Đánh giá Thống kê Giáo dục Việt Nam. Hãy soạn thảo đoạn phân tích số liệu đối chứng sư phạm sâu sắc bậc nhất, khách quan khoa học, không hoa mỹ rỗng tuếch.`;

    try {
      const text = await generateCompletion(prompt, systemInstruction, 0.75);
      onUpdateProject({
        surveyData: { ...survey, interpretation: text || "" }
      });
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Đã xảy ra lỗi khi tạo phân tích số liệu. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const applyInterpretationToSection3 = () => {
    if (survey.interpretation) {
      const updatedSections = { ...project.sections, "3_hieu_qua": survey.interpretation };
      onUpdateProject({ sections: updatedSections });
      alert("Đã đồng bộ bài diễn giải số liệu trực tiếp vào 'Mục 3: Hiệu quả thực tế' của Sáng kiến!");
    }
  };

  // Pre-calculate scales for the custom SVG bar chart
  const hasRows = survey.rows.length > 0;
  const maxVal = 100; // survey percentages cap at 100%

  return (
    <div className="space-y-6" id="evidence_lab_container">
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-sans">Giai đoạn 3: Đối chứng Số liệu & Biểu đồ Minh chứng</h2>
          <p className="text-xs text-slate-500 mt-1">Xây dựng dữ liệu đo lường định lượng và tự động biểu đạt ý nghĩa thống kê của giải pháp đổi mới</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editor for statistics */}
        <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between" id="survey_data_manager">
          <div>
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4">
              1. BẢNG KHẢO SÁT THỰC NGHIỆM (TRƯỚC - SAU)
            </h3>

            <div className="space-y-3.5 mb-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Tên Bảng Số Liệu</label>
                <input
                  type="text"
                  value={survey.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Ví dụ: Đánh giá kĩ năng và mức độ tự học môn Sử lớp 10"
                  className="w-full text-xs font-medium border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nhãn Đo Lường (Hạng mục tiêu chí)</label>
                <input
                  type="text"
                  value={survey.metricLabel}
                  onChange={(e) => handleMetricLabelChange(e.target.value)}
                  placeholder="Ví dụ: Phân ranh mức độ học"
                  className="w-full text-xs font-medium border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>

            {/* Editable Spreadsheet Table */}
            <div className="border border-slate-200 rounded-xl overflow-hidden mb-4">
              <table className="w-full text-center border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px]/normal uppercase font-bold text-slate-500">
                    <th className="px-3 py-2 text-left w-1/2">Tiêu chí hạng mục</th>
                    <th className="px-1 py-2 w-1/5 text-slate-700">Trước (%)</th>
                    <th className="px-1 py-2 w-1/5 text-emerald-700">Sau (%)</th>
                    <th className="px-2 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                  {survey.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/55">
                      <td className="px-3 py-1.5 text-left">
                        <input
                          type="text"
                          value={row.label}
                          onChange={(e) => updateRow(idx, "label", e.target.value)}
                          className="w-full border border-slate-200 hover:border-slate-300 focus:border-emerald-500 rounded p-1 font-medium bg-transparent outline-none transition-colors"
                        />
                      </td>
                      <td className="px-1 py-1.5">
                        <input
                          type="number"
                          value={row.before}
                          onChange={(e) => updateRow(idx, "before", e.target.value)}
                          className="w-16 text-center border border-slate-200 hover:border-slate-100 rounded p-1 outline-none text-slate-800"
                        />
                      </td>
                      <td className="px-1 py-1.5">
                        <input
                          type="number"
                          value={row.after}
                          onChange={(e) => updateRow(idx, "after", e.target.value)}
                          className="w-16 text-center border border-slate-200 hover:border-slate-100 rounded p-1 outline-none font-bold text-emerald-700"
                        />
                      </td>
                      <td className="px-2 py-1.5 text-right">
                        <button
                          onClick={() => deleteRow(idx)}
                          className="p-1 hover:text-red-600 rounded-md transition-all text-slate-400"
                          title="Xóa dòng"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!hasRows && (
                <div className="p-6 text-center text-xs text-slate-400">
                  Mời bạn thêm dòng dữ liệu so sánh phần trăm để biểu thị số liệu đối chứng trước và sau.
                </div>
              )}
            </div>

            <button
              onClick={addRow}
              className="w-full inline-flex items-center gap-1.5 justify-center border border-dashed border-emerald-300 text-emerald-700 hover:bg-emerald-50 text-xs font-semibold py-2 rounded-xl transition-colors cursor-pointer mb-5"
            >
              <Plus className="w-4 h-4" /> Thêm Tiêu Chí Đánh Giá
            </button>
          </div>

          <button
            onClick={handleGenerateNarrative}
            disabled={loading || !hasRows}
            className="w-full inline-flex items-center gap-2 justify-center bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Vừa phân tích vừa làm báo cáo chất lượng...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 animate-bounce" /> Vẽ Biểu Đồ & Tạo Phân Tích Diễn Giải AI
              </>
            )}
          </button>
        </div>

        {/* Chart Visualization & AI Interpretation */}
        <div className="lg:col-span-7 space-y-6">
          {/* Custom SVG Double Bar Chart (Stunning design without recharts weight) */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6" id="svg_interactive_chart">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-1.5">
              <ChartBar className="w-4 h-4 text-emerald-600" />
              MINH HỌA TRỰC QUAN: {survey.title || "Biểu đồ so sánh chất lượng thực trạng"}
            </h3>

            {hasRows ? (
              <div className="w-full flex justify-center bg-slate-50 border border-slate-100 p-4 rounded-xl">
                {/* SVG Design layout */}
                <svg viewBox="0 0 540 320" className="w-full h-auto max-w-[500px] select-none">
                  {/* Background grid lines */}
                  {[0, 25, 50, 75, 100].map((tick) => {
                    const y = 250 - (tick * 200) / 100;
                    return (
                      <g key={tick} className="opacity-40">
                        <line x1="50" y1={y} x2="490" y2={y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3,3" />
                        <text x="40" y={y + 4} textAnchor="end" className="text-[10px] font-mono fill-slate-500">
                          {tick}%
                        </text>
                      </g>
                    );
                  })}

                  {/* Axis line */}
                  <line x1="50" y1="250" x2="490" y2="250" stroke="#94a3b8" strokeWidth="1.5" />

                  {/* Double bars rendering */}
                  {survey.rows.map((row, idx) => {
                    const barGroupWidth = 380 / survey.rows.length;
                    const xCenter = 50 + idx * barGroupWidth + barGroupWidth / 2;
                    const barWidth = Math.min(22, barGroupWidth / 3);

                    // Calculations
                    const beforeHeight = (row.before * 200) / 100;
                    const afterHeight = (row.after * 200) / 100;

                    const beforeY = 250 - beforeHeight;
                    const afterY = 250 - afterHeight;

                    return (
                      <g key={idx}>
                        {/* Before apply bar (Charcoal/slate) */}
                        <rect
                          x={xCenter - barWidth - 2}
                          y={beforeY}
                          width={barWidth}
                          height={beforeHeight}
                          rx="3"
                          className="fill-slate-400 hover:fill-slate-500 transition-colors"
                        />
                        <text
                          x={xCenter - barWidth / 2 - 2}
                          y={beforeY - 6}
                          textAnchor="middle"
                          className="text-[10px] font-bold font-mono fill-slate-500"
                        >
                          {row.before}%
                        </text>

                        {/* After apply bar (Emerald emerald) */}
                        <rect
                          x={xCenter + 2}
                          y={afterY}
                          width={barWidth}
                          height={afterHeight}
                          rx="3"
                          className="fill-emerald-600 hover:fill-emerald-700 transition-colors"
                        />
                        <text
                          x={xCenter + barWidth / 2 + 2}
                          y={afterY - 6}
                          textAnchor="middle"
                          className="text-[10px] font-bold font-mono fill-emerald-700"
                        >
                          {row.after}%
                        </text>

                        {/* Label beneath */}
                        <text
                          x={xCenter}
                          y="270"
                          textAnchor="middle"
                          className="text-[10px]/snug font-semibold text-slate-800"
                          transform={`rotate(-12, ${xCenter}, 270)`}
                        >
                          {row.label.substring(0, 16)}
                          {row.label.length > 16 ? ".." : ""}
                        </text>
                      </g>
                    );
                  })}

                  {/* Chart Legend */}
                  <g transform="translate(180, 10)">
                    <rect x="0" y="0" width="12" height="12" rx="2" className="fill-slate-400" />
                    <text x="18" y="10" className="text-[10px] font-semibold fill-slate-600">Trước áp dụng</text>

                    <rect x="110" y="0" width="12" height="12" rx="2" className="fill-emerald-600" />
                    <text x="128" y="10" className="text-[10px] font-semibold fill-slate-600">Sau áp dụng</text>
                  </g>
                </svg>
              </div>
            ) : (
              <div className="border border-slate-100 rounded-xl bg-slate-50 p-10 text-center text-slate-400 text-xs">
                Không thể vẽ biểu đồ do bảng số liệu đang để trống. Hãy khởi tạo các thông số ở mâm trái.
              </div>
            )}
          </div>

          {/* Statistical Narrative Explanation */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600 animate-spin" />
                2. BIÊN DUYỆT Ý NGHĨA SỐ LIỆU ĐỐI CHỨNG (DÀNH CHO BÁO CÁO)
              </h3>
              {survey.interpretation && (
                <button
                  onClick={applyInterpretationToSection3}
                  className="bg-emerald-600 hover:bg-emerald-700 hover:scale-103 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Đồng bộ vào Sáng kiến
                </button>
              )}
            </div>

            {error && (
              <div className="flex bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700 gap-2 items-start mb-4">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <div>{error}</div>
              </div>
            )}

            {survey.interpretation ? (
              <div className="space-y-3.5">
                <div className="font-serif text-sm leading-relaxed text-slate-700 bg-emerald-50/10 border border-emerald-100 rounded-xl p-5 shadow-inner">
                  {survey.interpretation}
                </div>
                <p className="text-[11px] text-slate-400 italic">
                  * Hướng dẫn: Bấm nút "Đồng bộ vào Sáng kiến" để kết nối văn bản nghị luận này làm bằng chứng định lượng chính quy trong chương III.
                </p>
              </div>
            ) : (
              <div className="border border-dashed border-slate-200 rounded-xl py-12 px-6 text-center text-slate-400 flex flex-col items-center justify-center">
                <HelpCircle className="w-10 h-10 text-slate-300 mb-2" />
                <h5 className="text-xs font-semibold text-slate-600">Chưa có bản diễn giải định lượng</h5>
                <p className="text-[10px] text-slate-500 max-w-xs leading-relaxed mt-1">AI sẽ phân tích chi tiết toán học, tỷ lệ tăng trưởng chênh lệch để soạn thảo đoạn văn cực kì khoa học dành cho bài viết của bạn.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
