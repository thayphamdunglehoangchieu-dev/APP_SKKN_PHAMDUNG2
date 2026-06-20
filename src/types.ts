export type InnovationCategory =
  | "stem"
  | "digital_transformation"
  | "active_learning"
  | "behavior_psychology"
  | "special_education"
  | "other";

export interface SurveyRow {
  label: string;
  before: number; // e.g. 25 (%)
  after: number;  // e.g. 85 (%)
}

export interface SurveyData {
  title: string;
  metricLabel: string; // e.g. "Tiêu chí đánh giá" or "Xếp loại lực học"
  rows: SurveyRow[];
  interpretation: string; // Narrative explanation of change
}

export interface DefenseQuestion {
  question: string;
  answer: string;
}

export interface ProjectEvaluation {
  noveltyScore: number;      // 0 to 10
  noveltyFeedback: string;
  scientificScore: number;    // 0 to 10
  scientificFeedback: string;
  effectivenessScore: number; // 0 to 10
  effectivenessFeedback: string;
  feasibilityScore: number;   // 0 to 10
  feasibilityFeedback: string;
  overallFeedback: string;
  defenseQuestions: DefenseQuestion[];
  typos: string[]; // List of spelling/grammar/format issues found
}

export interface SlideItem {
  title: string;
  bullets: string[];
}

export interface SKKNProject {
  id: string;
  title: string;
  teacherName: string;
  subject: string;
  grade: string;
  school: string;
  year: string;
  category: InnovationCategory;
  rawIdea: string;
  outline: string; // Full markdown outline
  sections: {
    "1_1_ly_do": string;
    "1_2_muc_dich": string;
    "1_3_doi_tuong": string;
    "1_4_phuong_phap": string;
    "1_5_gioi_han": string;
    "2_1_co_so_ly_luan": string;
    "2_2_thuc_trang": string;
    "2_3_bien_phap": string;
    "3_hieu_qua": string;
    "4_1_bai_hoc": string;
    "4_2_kien_nghi": string;
  };
  surveyData: SurveyData;
  evaluation: ProjectEvaluation | null;
  slides: SlideItem[] | null;
  officialGuidelines?: string; // Content of guidelines/rubrics uploaded
  guidelineFileName?: string;   // Name of uploaded document file
  officialCriteria?: { title: string; weight?: string; description: string }[]; // Structured grading criteria parsed from the document
  createdAt: string;
}

export const SECTION_LABELS: Record<string, string> = {
  "1_1_ly_do": "1.1 Lý do chọn đề tài",
  "1_2_muc_dich": "1.2 Mục đích nghiên cứu",
  "1_3_doi_tuong": "1.3 Đối tượng nghiên cứu",
  "1_4_phuong_phap": "1.4 Phương pháp nghiên cứu",
  "1_5_gioi_han": "1.5 Giới hạn và phạm vi đề tài",
  "2_1_co_so_ly_luan": "2.1 Cơ sở lý luận của sáng kiến",
  "2_2_thuc_trang": "2.2 Thực trạng vấn đề trước khi áp dụng",
  "2_3_bien_phap": "2.3 Các biện pháp cụ thể đã áp dụng",
  "3_hieu_qua": "3. Hiệu quả áp dụng thực tế (Số liệu đối chứng)",
  "4_1_bai_hoc": "4.1 Bài học kinh nghiệm",
  "4_2_kien_nghi": "4.2 Khuyến nghị, đề xuất",
};

export const SECTION_CHAPTERS: Record<string, string> = {
  "1_1_ly_do": "PHẦN I: ĐẶT VẤN ĐỀ",
  "1_2_muc_dich": "PHẦN I: ĐẶT VẤN ĐỀ",
  "1_3_doi_tuong": "PHẦN I: ĐẶT VẤN ĐỀ",
  "1_4_phuong_phap": "PHẦN I: ĐẶT VẤN ĐỀ",
  "1_5_gioi_han": "PHẦN I: ĐẶT VẤN ĐỀ",
  "2_1_co_so_ly_luan": "PHẦN II: GIẢI QUYẾT VẤN ĐỀ",
  "2_2_thuc_trang": "PHẦN II: GIẢI QUYẾT VẤN ĐỀ",
  "2_3_bien_phap": "PHẦN II: GIẢI QUYẾT VẤN ĐỀ",
  "3_hieu_qua": "PHẦN III: HIỆU QUẢ CỦA SÁNG KIẾN KINH NGHIỆM",
  "4_1_bai_hoc": "PHẦN IV: KẾT LUẬN VÀ KIẾN NGHỊ",
  "4_2_kien_nghi": "PHẦN IV: KẾT LUẬN VÀ KIẾN NGHỊ",
};
