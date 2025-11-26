import { GoogleGenerativeAI } from '@google/generative-ai';
import config from '../config.js';

class GeminiAI {
  constructor() {
    this.genAI = new GoogleGenerativeAI(config.geminiApiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  async generateResponse(question, context = '') {
    try {
      if (!config.geminiApiKey) {
        return '❌ مفتاح Gemini API غير مكون.';
      }

      const prompt = `السياق: ${context}\n\nالسؤال: ${question}\n\nالرجاء الإجابة بشكل قصير ومفيد.`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API Error:', error);
      return '❌ حدث خطأ أثناء الحصول على الرد من Gemini.';
    }
  }

  async answerQuestion(question) {
    return await this.generateResponse(question);
  }

  async generateStory(prompt) {
    try {
      const result = await this.model.generateContent(`اكتب قصة قصيرة عن: ${prompt}`);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini Story Generation Error:', error);
      return '❌ فشل إنشاء القصة.';
    }
  }

  async summarizeText(text) {
    try {
      const result = await this.model.generateContent(
        `لخص النص التالي بشكل مختصر:\n\n${text}`
      );
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini Summarize Error:', error);
      return '❌ فشل تلخيص النص.';
    }
  }

  async checkSpelling(text) {
    try {
      const result = await this.model.generateContent(
        `تحقق من الأخطاء الإملائية في النص التالي وصححه:\n\n${text}`
      );
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini Spelling Check Error:', error);
      return '❌ فشل التحقق من الإملاء.';
    }
  }

  async translate(text, fromLang = 'ar', toLang = 'en') {
    try {
      const result = await this.model.generateContent(
        `ترجم النص التالي من ${fromLang} إلى ${toLang}:\n\n${text}`
      );
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini Translation Error:', error);
      return '❌ فشلت الترجمة.';
    }
  }

  async describeImage(imageUrl) {
    try {
      const result = await this.model.generateContent([
        `صف الصورة التالية بالعربية بشكل مفصل:\n${imageUrl}`,
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageUrl,
          },
        },
      ]);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini Image Description Error:', error);
      return '❌ فشل وصف الصورة.';
    }
  }

  async generateCreativeContent(type, prompt) {
    try {
      let instruction = '';

      switch (type) {
        case 'poem':
          instruction = `اكتب قصيدة عن: ${prompt}`;
          break;
        case 'joke':
          instruction = `اكتب نكتة عن: ${prompt}`;
          break;
        case 'quote':
          instruction = `اكتب اقتباس حكيم عن: ${prompt}`;
          break;
        case 'advice':
          instruction = `أعطني نصيحة عن: ${prompt}`;
          break;
        default:
          instruction = prompt;
      }

      const result = await this.model.generateContent(instruction);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini Creative Content Error:', error);
      return '❌ فشل إنشاء المحتوى.';
    }
  }
}

export default new GeminiAI();
