import { GoogleGenAI } from "@google/genai";
import { StudentProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeStudentProfile(profile: StudentProfile) {
  const prompt = `
    Dựa trên thông tin hồ sơ học sinh sau đây, hãy thực hiện quy trình 4 bước để định hướng Đại học:

    **Hồ sơ học sinh:**
    1. Năng lực học tập:
       - Điểm số/Môn thế mạnh: ${profile.academic.grades}
       - Khối thi dự kiến: ${profile.academic.examGroup}
       - Chứng chỉ/Giải thưởng: ${profile.academic.awards}
       - Điểm mạnh học tập: ${profile.academic.strengths}

    2. Sở thích và Đam mê:
       - Sở thích cá nhân: ${profile.interests.hobbies}
       - Hoạt động ngoại khóa: ${profile.interests.extracurriculars}
       - Môn học yêu thích nhất: ${profile.interests.favoriteSubjects}
       - Hoạt động lúc rảnh rỗi: ${profile.interests.spareTime}

    3. Tính cách và Giá trị bản thân:
       - Tính cách nổi bật: ${profile.personality.traits}
       - Giá trị nghề nghiệp quan trọng: ${profile.personality.careerValues.join(", ")}

    4. Điều kiện thực tế:
       - Tài chính gia đình: ${profile.practical.finance}
       - Địa điểm mong muốn: ${profile.practical.location}
       - Định hướng gia đình: ${profile.practical.familyOrientation}
       - Sức khỏe: ${profile.practical.health}

    **Yêu cầu đầu ra (Bằng Tiếng Việt, định dạng Markdown):**
    Hãy trình bày báo cáo định hướng chi tiết bao gồm:
    1. **Phân tích ma trận Năng lực - Sở thích**: Tìm điểm giao thoa.
    2. **Phân tích Tính cách - Ngành nghề**: Đối chiếu tính cách với đặc thù công việc.
    3. **Lọc theo ràng buộc**: Đề xuất các nhóm ngành và trường đại học cụ thể phù hợp với tài chính, địa điểm và năng lực.
    4. **Tổng hợp và đề xuất**: Danh sách 2-3 lựa chọn khả thi nhất, giải thích lý do và gợi ý các trường đại học cụ thể tại Việt Nam.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Không thể phân tích hồ sơ lúc này. Vui lòng thử lại sau.");
  }
}
