import Groq from '../ai/groq.js';
import Gemini from '../ai/gemini.js';
import config from '../config.js';

class AIManager {
  constructor(preferredProvider = 'groq') {
    this.preferredProvider = preferredProvider;
  }

  async generateResponse(question, context = '', provider = null) {
    const useProvider = provider || this.preferredProvider;

    try {
      if (useProvider === 'gemini') {
        return await Gemini.generateResponse(question, context);
      } else {
        return await Groq.generateResponse(question, context);
      }
    } catch (error) {
      console.error('AI Response Error:', error);
      return '❌ حدث خطأ أثناء معالجة الطلب.';
    }
  }

  async askQuestion(question) {
    return await this.generateResponse(question);
  }

  setPreferredProvider(provider) {
    if (['groq', 'gemini'].includes(provider)) {
      this.preferredProvider = provider;
      return true;
    }
    return false;
  }

  getPreferredProvider() {
    return this.preferredProvider;
  }
}

export default new AIManager('groq');
