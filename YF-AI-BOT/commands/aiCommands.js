import AIManager from '../ai/aiManager.js';
import config from '../config.js';

export async function handleAsk(args, msg, from) {
  const question = args.join(' ');

  if (!question) {
    return '❌ يرجى إدخال سؤالك. مثال: /ask ما هو الذكاء الاصطناعي؟';
  }

  let provider = 'groq';

  // Check for provider flag
  if (question.includes('--provider')) {
    const parts = question.split('--provider');
    const providerName = parts[1].trim().split(' ')[0].toLowerCase();

    if (['groq', 'gemini'].includes(providerName)) {
      provider = providerName;
      const questionText = question.replace(`--provider ${providerName}`, '').trim();
      return await AIManager.generateResponse(questionText, '', provider);
    }
  }

  return await AIManager.generateResponse(question, '', provider);
}

export async function handleTranslate(args, msg, from) {
  const text = args.join(' ');

  if (!text) {
    return '❌ يرجى إدخال النص المراد ترجمته. مثال: /translate hello';
  }

  // Detect if input is English or Arabic
  const isArabic = /[\u0600-\u06FF]/.test(text);
  const fromLang = isArabic ? 'ar' : 'en';
  const toLang = isArabic ? 'en' : 'ar';

  try {
    const response = await AIManager.generateResponse(
      `ترجم النص من ${fromLang} إلى ${toLang}: ${text}`,
      '',
      'groq'
    );
    return response;
  } catch (error) {
    return '❌ حدث خطأ أثناء الترجمة.';
  }
}

export async function handlePoem(args, msg, from) {
  const topic = args.join(' ') || 'الحب والعطف';

  try {
    const response = await AIManager.generateResponse(
      `اكتب قصيدة جميلة عن: ${topic}`,
      '',
      'gemini'
    );
    return `📝 *قصيدة*\n\n${response}`;
  } catch (error) {
    return '❌ فشل إنشاء القصيدة.';
  }
}

export async function handleJoke(args, msg, from) {
  const topic = args.join(' ') || 'عام';

  try {
    const response = await AIManager.generateResponse(
      `اكتب نكتة مضحكة عن: ${topic}`,
      '',
      'gemini'
    );
    return `😂 *نكتة*\n\n${response}`;
  } catch (error) {
    return '❌ فشل إنشاء النكتة.';
  }
}

export async function handleQuote(args, msg, from) {
  try {
    const response = await AIManager.generateResponse(
      'أعطني اقتباس حكيم جميل بالعربية',
      '',
      'gemini'
    );
    return `💡 *اقتباس حكيم*\n\n${response}`;
  } catch (error) {
    return '❌ فشل الحصول على الاقتباس.';
  }
}

export async function handleAdvice(args, msg, from) {
  const topic = args.join(' ') || 'الحياة';

  try {
    const response = await AIManager.generateResponse(
      `أعطني نصيحة حكيمة عن: ${topic}`,
      '',
      'gemini'
    );
    return `💬 *نصيحة*\n\n${response}`;
  } catch (error) {
    return '❌ فشل الحصول على النصيحة.';
  }
}

export async function handleSummarize(args, msg, from) {
  const text = args.join(' ');

  if (!text || text.length < 10) {
    return '❌ يرجى إدخال نص لتلخيصه. مثال: /summarize النص الطويل هنا...';
  }

  try {
    const response = await AIManager.generateResponse(
      `لخص النص التالي بشكل مختصر:\n\n${text}`,
      '',
      'groq'
    );
    return `📋 *الملخص*\n\n${response}`;
  } catch (error) {
    return '❌ فشل تلخيص النص.';
  }
}

export async function handleSpelling(args, msg, from) {
  const text = args.join(' ');

  if (!text) {
    return '❌ يرجى إدخال النص للتحقق منه. مثال: /spelling النص هنا';
  }

  try {
    const response = await AIManager.generateResponse(
      `تحقق من الأخطاء الإملائية وصحح النص:\n\n${text}`,
      '',
      'groq'
    );
    return `✏️ *التصحيح*\n\n${response}`;
  } catch (error) {
    return '❌ فشل التحقق من الإملاء.';
  }
}
