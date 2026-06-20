import { SKKNProject, InnovationCategory } from "./types";

export interface LegalRef {
  code: string;
  name: string;
  desc: string;
  usage: string;
}

export const CATEGORY_LABELS: Record<InnovationCategory, string> = {
  stem: "Giáo dục khoa học & STEM",
  digital_transformation: "Ứng dụng CNTT & Chuyển đổi số",
  active_learning: "Phương pháp dạy học chủ động (Dự án, đảo ngược, giải quyết vấn đề)",
  behavior_psychology: "Tâm lý học đường, hành vi & kỷ luật tích cực",
  special_education: "Giáo dục đặc biệt & hòa nhập",
  other: "Lĩnh vực đổi mới khác",
};

export const LEGAL_REFERENCES: LegalRef[] = [
  {
    code: "Thông tư 32/2018/TT-BGDĐT",
    name: "Chương trình Giáo dục phổ thông (GDPT) 2018",
    desc: "Đổi mới mục tiêu giáo dục từ truyền thụ kiến thức sang hình thành và phát triển phẩm chất, năng lực của người học.",
    usage: "Áp dụng làm cơ sở lý luận cho mọi đề tài đổi mới phương pháp dạy học các bộ môn, kiểm tra đánh giá năng lực.",
  },
  {
    code: "Thông tư 22/2021/TT-BGDĐT",
    name: "Quy định đánh giá học sinh THCS và THPT",
    desc: "Đổi mới phương pháp đánh giá thường xuyên và định kì kết hợp đánh giá nhận xét và điểm số, đánh giá bằng sản phẩm, dự án học tập.",
    usage: "Dùng để chứng minh tính pháp lý khi lập biện pháp cải tiến hoạt động kiểm tra, đánh giá chất lượng học sinh cấp 2 và cấp 3.",
  },
  {
    code: "Thông tư 27/2020/TT-BGDĐT",
    name: "Quy định đánh giá học sinh Tiểu học",
    desc: "Quy chế đánh giá vì sự tiến bộ của học sinh tiểu học, chú trọng khen ngợi động viên, tinh giản áp lực điểm số.",
    usage: "Rất quan trọng cho các sáng kiến cấp Tiểu học liên quan tới tâm lý học sinh, động viên và đánh giá năng lực cơ bản.",
  },
  {
    code: "Nghị quyết 29-NQ/TW",
    name: "Đổi mới căn bản, toàn diện Giáo dục và Đào tạo",
    desc: "Chủ trương đổi mới đồng bộ từ chương trình, phương pháp, kiểm tra đánh giá chất lượng học sinh, nâng cao năng lực sư phạm đội ngũ nhà giáo.",
    usage: "Đặt vào phần Lý do chọn đề tài để khẳng định tính cấp bách, chủ trương đường lối đúng đắn của Đảng và Nhà nước.",
  },
  {
    code: "Quyết định 131/QĐ-TTg",
    name: "Đề án tăng cường ứng dụng CNTT và chuyển đổi số trong GD-ĐT",
    desc: "Chuyển đổi số toàn diện các hoạt động quản lý, dạy học trực tuyến, tổ chức học tập cá nhân hóa thông qua các hệ thống số hóa.",
    usage: "Căn cứ pháp lý then chốt cho các đề tài ứng dụng phần mềm giáo dục, quản lý điểm và lớp học số (Google Classroom, MS Teams, Canva, Quizizz).",
  },
];

export const FORMATTING_RULES = {
  font: "Times New Roman",
  fontSize: "13pt hoặc 14pt (chữ thường, đứng)",
  lineSpacing: "1.5 lines",
  margins: {
    top: "2.0 cm",
    bottom: "2.0 cm",
    left: "3.0 cm",
    right: "1.5 cm",
  },
  alignment: "Justified (Canh lề đều hai bên)",
  indentation: "Chữ đầu dòng lùi vào 1.25 cm",
};

export const INITIAL_PROJECT: SKKNProject = {
  id: "sample_project_1",
  title: "Ứng dụng mô hình Dạy học Dự án kết hợp Chuyển đổi số nhằm phát triển năng lực tự chủ, tự học cho học sinh trong dạy học môn Lịch sử lớp 10",
  teacherName: "Nguyễn Văn An",
  subject: "Lịch sử",
  grade: "Lớp 10",
  school: "Trường THPT Chuyên Nguyễn Du",
  year: "2025 - 2026",
  category: "digital_transformation",
  rawIdea: "Muốn học sinh chủ động học Lịch sử 10 tránh học vẹt bằng cách thiết kế dự án thiết kế infographic và video ngắn về danh nhân lịch sử địa phương sử dụng Canva và Capcut, hoạt động nhóm tự làm và báo cáo.",
  outline: `# ĐỀ CƯƠNG CHI TIẾT SÁNG KIẾN KINH NGHIỆM
## PHẦN I: ĐẶT VẤN ĐỀ
1. Lý do chọn đề tài: Sự cần thiết phát triển năng lực tự học theo GDPT 2018, hạn chế của cách học thuộc lòng Lịch sử.
2. Mục đích nghiên cứu: Tìm giải pháp nâng cao hiệu quả học tập thông qua dạy học dự án ứng dụng công cụ số.
3. Đối tượng nghiên cứu: Quy trình thiết kế dự án sáng tạo nội dung số môn Lịch sử lớp 10.
4. Phương pháp nghiên cứu: PP Thực nghiệm sư phạm, PP khảo sát thống kê, so sánh đối chứng.
5. Giới hạn phạm vi đề tài: Thực hiện tại trường THPT Chuyên Nguyễn Du học kì 1, năm học 2025-2026.

## PHẦN II: GIẢI QUYẾT VẤN ĐỀ
1. Cơ sở lý luận: Thuyết kiến tạo, Nghị định về dạy học tích cực, thông tư 32/2018 về phát triển năng lực của GDPT 2018.
2. Thực trạng vấn đề: Học sinh lười đọc SGK, kỹ năng công nghệ còn bộc phát chưa gắn lý thuyết môn học, điểm kiểm tra lý thuyết còn cứng nhắc.
3. Các biện pháp cụ thể:
   - Biện pháp 1: Thành lập mô hình dự án 'Sử ca số' (Thiết kế Timeline Lịch sử).
   - Biện pháp 2: Hướng dẫn kỹ năng phân tích sử liệu và kỹ thuật đóng gói ấn phẩm truyền thống bằng Canva.
   - Biện pháp 3: Xây dựng tiêu chí đánh giá dự án đa chiều trực tuyến (Self-assessment & Peer-assessment bằng Google Forms).

## PHẦN III: HIỆU QUẢ CỦA SÁNG KIẾN KINH NGHIỆM
- Cải thiện điểm số trung bình kiểm tra thường xuyên.
- Học sinh tích cực tương tác, tỉ lệ hứng thú học sử tăng cao rõ rệt so với ban đầu.

## PHẦN IV: KẾT LUẬN VÀ KIẾN NGHỊ
1. Bài học kinh nghiệm: Giáo viên cần đóng vai trò là nhà điều phối, thay vì giảng giải từ đầu đến cuối.
2. Đề xuất kiến nghị: Cung cấp băng thông mạng tốt hơn cho phòng máy và định mức thiết bị dạy học số.`,
  sections: {
    "1_1_ly_do": `Thực tiễn giáo dục phổ thông Việt Nam đang trong giai đoạn chuyển mình căn bản theo tinh thần của Chương trình Giáo dục phổ thông (GDPT) 2018. Thay vì chú trọng truyền thụ kiến thức một cách đơn thuần như trước, chương trình mới định hướng phát triển tối đa phẩm chất và năng lực của người học, trong đó năng lực tự chủ và tự học đóng vai trò cốt lõi. Trong bối cảnh kỷ nguyên số bùng nổ, việc tích hợp công nghệ vào hoạt động sư phạm không còn là tính năng bổ trợ, mà đã trở thành yêu cầu sống còn.

Tuy nhiên, thực tiễn giảng dạy môn Lịch sử lớp 10 hiện nay vẫn ghi nhận hiện tượng học sinh tiếp thu kiến thức một cách thụ động, học vẹt để đối phó với kiểm tra định kỳ. Nhận thức này dẫn tới xu hướng nhàm chán, thiếu tư duy phản biện lịch sử.

Để giải quyết mâu thuẫn giữa yêu cầu phát triển năng lực của thời đại mới và thói quen học tập lối mòn của học sinh, tôi chọn đề tài: "Ứng dụng mô hình Dạy học Dự án kết hợp Chuyển đổi số nhằm phát triển năng lực tự chủ, tự học cho học sinh trong dạy học môn Lịch sử lớp 10" nhằm tạo ra giải pháp giáo dục tích cực, đổi mới toàn diện.`,
    "1_2_muc_dich": `Sáng kiến này được thực hiện nhằm mục đích xây dựng quy trình thiết kế và vận hành các dự án học tập Lịch sử số hiệu quả, qua đó kích thích tính tò mò khoa học, bồi dưỡng kỹ năng tự cứu lịch sử và năng lực ứng dụng CNTT vào đời sống thực tế cho học sinh khối 10, từ đó tối đa hóa chất lượng giáo dục Lịch sử theo chương trình đổi mới.`,
    "1_3_doi_tuong": `Đối tượng nghiên cứu trực tiếp trong sáng kiến kinh nghiệm này là hệ thống biện pháp xây dựng và tổ chức hoạt động dạy học dựa trên dự án ứng dụng công nghệ (Canva, Capcut, Google Workspace) cho học sinh lớp 10, cùng với sự thay đổi về năng lực tự học của học sinh trước và sau khi thực nghiệm.`,
    "1_4_phuong_phap": `Sáng kiến áp dụng đồng bộ các nhóm phương pháp nghiên cứu sau:
1. Phương pháp nghiên cứu lý luận: Nghiên cứu các tài liệu khoa học về Thuyết kiến tạo, Sư phạm tích hợp, và các văn bản chỉ đạo đổi mới của Bộ GD&ĐT.
2. Phương pháp thực nghiệm sư phạm: Tổ chức dạy học dự án đối chứng giữa lớp thực nghiệm (áp dụng sáng kiến) và lớp đối chứng (học theo lối truyền thống).
3. Phương pháp điều tra xã hội học: Sử dụng phiếu khảo sát, bảng đo tự đánh giá tinh thần tự học trước và sau chuỗi hoạt động dự án.
4. Phương pháp thống kê toán học: Xử lý dữ liệu số học sinh đạt điểm giỏi, khá bằng Excel để đánh giá độ chênh lệch hiệu quả.`,
    "1_5_gioi_han": `Đề tài được tiến hành nghiên cứu thí điểm trực tiếp trên 2 lớp học (lớp 10A2 - lớp thực nghiệm và lớp 10A5 - lớp đối chứng) tại trường THPT Chuyên Nguyễn Du trong học kỳ I năm học 2025 - 2026.`,
    "2_1_co_so_ly_luan": `Sáng kiến học thuật này dựa trên nền tảng lý thuyết dạy học hiện đại:
- Thuyết Kiến tạo (Constructivism): Học sinh tự xây dựng kiến thức mới cho bản thân dựa trên quá trình trải nghiệm, tương tác xã hội.
- Mô hình Dạy học Dự án (Project-Based Learning): Kết nối lý thuyết sách giáo khoa với các nhiệm vụ hiện thực ngoài đời sống để kiến tạo sản phẩm học tập cụ thể.
- Đặc biệt tuân thủ định hướng đổi mới phương pháp giáo dục quy định tại Thông tư số 32/2018/TT-BGDĐT, trong đó giáo viên giữ vai trò thiết kế và kiểm soát môi trường tự học linh hoạt cho học sinh.`,
    "2_2_thuc_trang": `Trước khi tiến hành áp dụng giải pháp đổi mới, tôi đã tiến hành khảo sát đánh giá năng lực tự học và tinh thần chủ động sáng tạo của 90 học sinh ở cả hai lớp trường THPT Chuyên Nguyễn Du. Kết quả khảo sát thực trạng bộc lộ nhiều điểm nghẽn:
- Có tới 72% học sinh thừa nhận chỉ bắt đầu mở sách giáo khoa khi có lịch kiểm tra định kì đột ngột.
- Đa số học sinh chưa quen với cách nghiên cứu đề tài độc lập, lúng túng khi xử lý các tư liệu lịch sử số hóa không chính thống trên mạng xã hội.
- Cơ sơ vật chất hạ tầng của trường mặc dù được đầu tư nhưng năng lực khai thác thiết bị dạy học số của giáo viên và học sinh vẫn diễn ra một cách tự phát và lãng phí.`,
    "2_3_bien_phap": `Để tháo gỡ điểm nghẽn thực trạng, tôi đã triển khai ba biện pháp liên kết chặt chẽ:

Biện pháp 1: Thiết kế quy trình nhiệm vụ 'Sử ca số'
Học sinh được chia nhóm và bốc thăm các chuyên mục lịch sử: 'Phong trào Tây Sơn', 'Cách mạng Tháng Tám'. Thay vì nghe giảng, các nhóm chủ động lên lịch tiến độ, nghiên cứu tư liệu thứ cấp tại thư viện để tạo sơ đồ tư duy đa kênh trực quan dạng Timeline bằng công cụ số.

Biện pháp 2: Tập huấn và nâng cao kĩ năng số hóa sản phẩm sư phạm
Tôi tổ chức các buổi tư vấn ngắn (15 phút đầu giờ hoặc qua Zoom ngoài giờ) hướng dẫn cách kiểm định nguồn gốc hình ảnh lịch sử, cách phối màu thiết kế trên Canva, bố cục kể chuyện (storytelling) để biên tập video. Giúp học sinh chuyển hóa tri thức thô thành trực quan thẩm mỹ cao.

Biện pháp 3: Đổi mới đánh giá đa chiều tích hợp công nghệ
Không sử dụng các bài kiểm tra trắc nghiệm khô khan, tôi xây dựng bộ tiêu chí đánh giá (Rubric) chi tiết bao gồm: độ chính xác lịch sử (40%), thẩm mỹ kỹ thuật (30%), phối hợp nhóm (20%), và thuyết trình (10%). Việc chấm điểm diễn ra công tâm, cho phép học sinh tự nhận xét sản phẩm của bạn.`,
    "3_hieu_qua": `Sau một học kỳ áp dụng quyết liệt thực nghiệm sáng kiến của mình, kết quả đối chứng thực tế đã thu về các dữ liệu định lượng vô cùng khả quan. Sáng kiến đã giúp biến môn Lịch sử từ khô khan thành một giờ học sáng tạo, học sinh bộc lộ năng lực số hóa vượt tiến độ mong đợi ban đầu. Đa phần các em đạt tự chủ tự học sâu sắc hơn.`,
    "4_1_bai_hoc": `Qua quá trình chuyển dịch vai trò từ người giảng giải trực tiếp sang người điều phối tự huấn luyện cho các em, tôi rút ra được bài học sư phạm đắt giá:
- Giáo viên phải dũng cảm trao quyền và niềm tin cho học sinh của mình.
- Công nghệ chỉ đóng vai trò là chiếc đòn bẩy; cốt lõi phẩm chất nội dung lịch sử và kỹ năng lập luận phân tách hệ thống sự kiện mới chính là giá trị thực sự làm nên tác phẩm thành công.`,
    "4_2_kien_nghi": `- Đối với Ban Giám hiệu nhà trường: Đề xuất mở rộng quy mô hoạt động học tập dự án này thành hoạt động thường niên, kết nối thành chuyên đề liên môn (Sử - Địa - Giáo dục công dân).
- Đối với Sở Giáo dục và Đào tạo: Cần tổ chức các lớp chuyên đề bồi dưỡng chuyển đổi số thực hành, cung cấp các nền tảng công nghệ bản quyền cho các tổ chuyên môn tham khảo rộng rãi.`
  },
  surveyData: {
    title: "Mức độ hứng thú và tự chủ học tập của học sinh",
    metricLabel: "Mức độ đánh giá tự chủ học Lịch sử",
    rows: [
      { label: "Rất tích cực & Hứng thú tự tìm tòi", before: 15, after: 68 },
      { label: "Chấp hành chuẩn bị bài khi có yêu cầu", before: 45, after: 27 },
      { label: "Chỉ đối phó học vẹt sát giờ thi", before: 32, after: 5 },
      { label: "Thờ ơ, lười biếng, chán nản", before: 8, after: 0 }
    ],
    interpretation: "Phân tích số liệu cho thấy sự thay đổi cực kỳ đột phá về mặt nhận thức của học sinh. Tỷ lệ học sinh tự chủ đạt mức 'Rất tích cực tự tìm tòi và hứng thú học tập' đã nhảy vọt từ 15% lên tới 68% (tăng trưởng 53% tuyệt đối). Đồng thời, hiện tượng tiêu cực như học đối phó hay thụ động thờ ơ đã giảm hẳn về 0%, chứng minh tính đúng đắn và sức hút to lớn của mô hình dạy học dự án số hóa."
  },
  evaluation: {
    noveltyScore: 9.0,
    noveltyFeedback: "Đề tài bám sát việc phát triển năng lực tự chủ, tự học theo Chương trình GDPT 2018 bằng chuỗi dự án Canva/Capcut. Đây là bước đột phá phù hợp xu hướng thời đại số giáo dục học đường hiện nay.",
    scientificScore: 8.5,
    scientificFeedback: "Phương pháp thiết kế và đối chứng thực nghiệm rõ ràng. Có nền tảng thuyết kiến tạo và dạy học dự án sắc sảo. Cần bổ sung cụ thể hơn vai trò trung tâm của học sinh trong các hoạt động.",
    effectivenessScore: 9.0,
    effectivenessFeedback: "Hiệu quả định lượng vượt bậc. Sự dịch chuyển từ học đối phó (32% về 5%) chứng minh sự thay đổi chiều sâu về chất lượng giáo dục thực tế.",
    feasibilityScore: 8.0,
    feasibilityFeedback: "Khả năng ứng dụng nhân rộng cao, dễ dàng áp dụng cho các bộ môn KHXH khác tại các ngôi trường có phòng thực hành máy tính cơ bản.",
    overallFeedback: "Bản nháp sáng kiến đạt cấu trúc hoàn thiện cao, văn phong đậm chất sư phạm, chính tả chuẩn. Thể hiện tư duy đổi mới thực thụ. Tổng điểm sơ tuyển đạt: 8.6/10 (Đủ tiêu chuẩn xếp giải Đặc biệt/Giải A cấp trường).",
    defenseQuestions: [
      {
        question: "Giáo viên xử lý như thế nào nếu trong một nhóm học sinh có sự phân chia công việc không đồng đều, một số học sinh ỷ lại, gánh nặng đổ hết lên vai nhóm trưởng?",
        answer: "Trả lời thuyết phục: Tôi áp dụng biểu chấm Rubric nhóm chéo đa chiều. Mỗi cá nhân tự đánh giá thành viên nhóm kín qua Google Forms từ 1-5 sao đi kèm minh chứng nhiệm vụ cụ thể. Điểm số cuối cùng của cá nhân sẽ bằng 60% điểm sản phẩm tập thể cộng 40% điểm đóng góp cá nhân được đồng thuận. Điều này triệt tiêu hoàn toàn sự ỷ lại sáo rỗng."
      },
      {
        question: "Cơ sở lưu trữ và tính bản quyền của các hình ảnh lịch sử mà học sinh thiết kế trên Canva được giáo viên kiểm soát thế nào để tránh sai lệch nghiêm trọng về kiến thức sử học?",
        answer: "Trả lời: Ở Biện pháp 2 khâu thẩm định tư liệu sử học địa phương, tôi bắt buộc mọi sản phẩm phải đính kèm phần 'Tài liệu tham khảo/Nguồn trích dẫn' của bảo tàng hoặc tài liệu chính sử của Sở GD&ĐT. Ngoài ra tôi trực tiếp tổ chức duyện nháp sơ bộ từng kịch bản (storyboard) của các nhóm trước khi cho các em xuất bản số hóa thành phẩm."
      }
    ],
    typos: [
      "Lưu ý canh lề đoạn văn ở mục 2.3 chưa nhất quán.", 
      "Thay thế từ 'lười biếng' mang sắc thái tiêu cực bằng các từ 'chưa có động lực học tập hoặc năng lực tự thân chưa được kích hoạt lý tưởng' để giữ vững tính chính quy khoa học hơn."
    ]
  },
  slides: [
    {
      title: "Slide 1: Giới thiệu đề tài",
      bullets: [
        "Tên đề tài: Ứng dụng mô hình Dạy học Dự án kết hợp Chuyển đổi số môn Lịch sử 10",
        "Người thực hiện: Nguyễn Văn An - Trường THPT Chuyên Nguyễn Du",
        "Mục tiêu cốt lõi: Nâng cao năng lực tự học và tự chủ thích ứng GDPT 2018"
      ]
    },
    {
      title: "Slide 2: Tính cấp thiết lý do chọn đề tài",
      bullets: [
        "Chỉ đạo thực hiện đổi mới phương thức dạy học theo Thông tư 32/2018/TT-BGDĐT",
        "Khắc phục sự thờ ơ của học sinh với bộ môn Lịch sử truyền thống, tránh thói quen học vẹt",
        "Khai thác kho tàng tài nguyên số hóa và các công cụ cộng tác năng động Canva, Capcut"
      ]
    },
    {
      title: "Slide 3: Các biện pháp cốt lõi đã áp dụng",
      bullets: [
        "Biện pháp 1: Giao quyền hạn và tổ chức nhiệm vụ học tập 'Sử ca số' theo tuyến dòng thời gian",
        "Biện pháp 2: Tập huấn, huấn luyện cách phối ngắt cấu trúc, tìm nguồn tư liệu uy tín không xuyên tạc",
        "Biện pháp 3: Đổi mới đánh giá đa phương diện, bình đẳng trực tuyến bằng công cụ Google Forms"
      ]
    },
    {
      title: "Slide 4: Kết quả thực hành đối chứng",
      bullets: [
        "Tỉ lệ hứng thú, tự chủ học tăng mạnh mẽ lên 68% (so với 15% ban đầu)",
        "Tỉ lệ thờ ơ triệt tiêu hoàn toàn (từ 8% về 0%)",
        "Sản phẩm học sinh có chất lượng thẩm mỹ tốt, được đăng tải trên cổng sinh hoạt câu lạc bộ trường"
      ]
    }
  ],
  createdAt: new Date().toISOString()
};
