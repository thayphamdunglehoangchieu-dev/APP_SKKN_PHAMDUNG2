/**
 * Service quản lý tích hợp API Gemini phía client-side
 * Hỗ trợ Model Fallback và cơ chế tự động thử lại khi gặp lỗi
 */

const FALLBACK_MODELS = [
  "gemini-3-flash-preview",
  "gemini-3-pro-preview",
  "gemini-2.5-flash"
];

interface GeminiError {
  message: string;
  status?: string;
  code?: number;
}

/**
 * Thực hiện gọi trực tiếp REST API của Gemini
 */
async function callGeminiApi(
  model: string,
  prompt: string,
  systemInstruction: string,
  temperature: number,
  apiKey: string
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  
  const payload: any = {
    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: temperature
    }
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [
        {
          text: systemInstruction
        }
      ]
    };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    let errMessage = `Lỗi hệ thống AI (${response.status} ${response.statusText})`;
    try {
      const errData = await response.json();
      if (errData?.error?.message) {
        errMessage = `${errData.error.message} (${errData.error.status || response.status})`;
      } else if (errData?.error) {
        errMessage = JSON.stringify(errData.error);
      }
    } catch (_) {}
    throw new Error(errMessage);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Không nhận được câu trả lời từ mô hình AI.");
  }
  return text;
}

/**
 * Hàm trung tâm thực hiện sinh nội dung với cơ chế fallback tự động
 */
export async function generateCompletion(
  prompt: string,
  systemInstruction: string,
  temperature: number = 0.7
): Promise<string> {
  const apiKey = localStorage.getItem("gemini_api_key");
  if (!apiKey) {
    throw new Error("API_KEY_MISSING: Vui lòng cấu hình Gemini API Key trong phần Cài đặt.");
  }

  const selectedModel = localStorage.getItem("gemini_selected_model") || "gemini-3-flash-preview";

  // Sắp xếp thứ tự thử nghiệm: Model được chọn trước, sau đó tới danh sách fallback
  const modelsToTry = [
    selectedModel,
    ...FALLBACK_MODELS.filter(m => m !== selectedModel)
  ];

  let lastError: Error | null = null;
  const attemptedModels: string[] = [];

  for (const model of modelsToTry) {
    try {
      attemptedModels.push(model);
      console.log(`[AI Service] Đang thử kết nối qua model: ${model}...`);
      const result = await callGeminiApi(model, prompt, systemInstruction, temperature, apiKey);
      console.log(`[AI Service] Kết nối thành công bằng model: ${model}`);
      return result;
    } catch (error: any) {
      console.warn(`[AI Service] Lỗi với model ${model}:`, error.message);
      lastError = error;
      // Tiếp tục vòng lặp để thử model fallback tiếp theo
    }
  }

  // Nếu toàn bộ các model đều gặp lỗi
  const attemptedList = attemptedModels.join(" -> ");
  const rawErrorMessage = lastError?.message || "Không rõ nguyên nhân";
  throw new Error(`Đã thử các model (${attemptedList}) nhưng đều thất bại. Chi tiết lỗi: ${rawErrorMessage}`);
}
