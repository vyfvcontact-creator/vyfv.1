import Groq from 'groq-sdk';
import config from '../config.js';

class GroqAI {
  constructor() {
    this.client = new Groq({
      apiKey: config.groqApiKey,
    });
  }

  async generateResponse(question, context = '') {
    try {
      if (!config.groqApiKey) {
        return '❌ مفتاح Groq API غير مكون.';
      }

      const res = await this.client.chat.completions.create({
        model: 'groq/compound',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `السياق: ${context}\n\nالسؤال: ${question}\n\nالرجاء الإجابة بشكل قصير ومفيد.`,
          },
        ],
      });

      // Try common response shapes from the Groq SDK
      if (res && res.choices && res.choices[0]) {
        // Newer shape: choices[0].message.content
        const choice = res.choices[0];
        if (choice.message && choice.message.content) return choice.message.content;
        // Fallback: choices[0].text
        if (choice.text) return choice.text;
      }

      return JSON.stringify(res);
    } catch (error) {
      console.error('Groq API Error:', error);
      return '❌ حدث خطأ أثناء الحصول على الرد من Groq.';
    }
  }

  async answerQuestion(question) {
    return await this.generateResponse(question);
  }

  async generateStory(prompt) {
    try {
      const res = await this.client.chat.completions.create({
        model: 'groq/compound',
        max_tokens: 2048,
        messages: [
          {
            role: 'user',
            content: `اكتب قصة قصيرة عن: ${prompt}`,
          },
        ],
      });

      if (res && res.choices && res.choices[0]) {
        const choice = res.choices[0];
        if (choice.message && choice.message.content) return choice.message.content;
        if (choice.text) return choice.text;
      }

      return JSON.stringify(res);
    } catch (error) {
      console.error('Groq Story Generation Error:', error);
      return '❌ فشل إنشاء القصة.';
    }
  }

  async summarizeText(text) {
    try {
      const res = await this.client.chat.completions.create({
        model: 'groq/compound',
        max_tokens: 512,
        messages: [
          {
            role: 'user',
            content: `لخص النص التالي بشكل مختصر:\n\n${text}`,
          },
        ],
      });

      if (res && res.choices && res.choices[0]) {
        const choice = res.choices[0];
        if (choice.message && choice.message.content) return choice.message.content;
        if (choice.text) return choice.text;
      }

      return JSON.stringify(res);
    } catch (error) {
      console.error('Groq Summarize Error:', error);
      return '❌ فشل تلخيص النص.';
    }
  }

  async checkSpelling(text) {
    try {
      const res = await this.client.chat.completions.create({
        model: 'groq/compound',
        max_tokens: 512,
        messages: [
          {
            role: 'user',
            content: `تحقق من الأخطاء الإملائية في النص التالي وصححه:\n\n${text}`,
          },
        ],
      });

      if (res && res.choices && res.choices[0]) {
        const choice = res.choices[0];
        if (choice.message && choice.message.content) return choice.message.content;
        if (choice.text) return choice.text;
      }

      return JSON.stringify(res);
    } catch (error) {
      console.error('Groq Spelling Check Error:', error);
      return '❌ فشل التحقق من الإملاء.';
    }
  }

  async translate(text, fromLang = 'ar', toLang = 'en') {
    try {
      const res = await this.client.chat.completions.create({
        model: 'groq/compound',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `ترجم النص التالي من ${fromLang} إلى ${toLang}:\n\n${text}`,
          },
        ],
      });

      if (res && res.choices && res.choices[0]) {
        const choice = res.choices[0];
        if (choice.message && choice.message.content) return choice.message.content;
        if (choice.text) return choice.text;
      }

      return JSON.stringify(res);
    } catch (error) {
      console.error('Groq Translation Error:', error);
      return '❌ فشلت الترجمة.';
    }
  }
}

export default new GroqAI();
