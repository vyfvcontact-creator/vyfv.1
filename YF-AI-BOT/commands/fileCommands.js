import pdfGenerator from '../utils/pdfGenerator.js';
import imageGenerator from '../utils/imageGenerator.js';
import config from '../config.js';

export async function handleCreatePDF(args, msg, from) {
  const text = args.join(' ');

  if (!text) {
    return '❌ يرجى إدخال النص المراد تحويله لـ PDF. مثال: /createpdf محتوى الملف';
  }

  try {
    const filePath = await pdfGenerator.generatePDF('وثيقة من YF AI BOT', text);
    return {
      type: 'document',
      filePath: filePath,
      message: '✅ تم إنشاء ملف PDF بنجاح! يتم الإرسال الآن...',
    };
  } catch (error) {
    console.error('PDF Generation Error:', error);
    return '❌ فشل إنشاء ملف PDF.';
  }
}

export async function handleCreateImage(args, msg, from) {
  const text = args.join(' ');
  const style = args[0] === '--style' ? args[1] : 'minimal';

  if (!text || text === '--style' || text.includes('--style')) {
    return '❌ يرجى إدخال النص. مثال: /createimg مرحبا بالعالم';
  }

  try {
    const imagePath = await imageGenerator.generateSimpleImage(text, style);
    return {
      type: 'image',
      filePath: imagePath,
      message: '✅ تم إنشاء الصورة بنجاح! يتم الإرسال الآن...',
    };
  } catch (error) {
    console.error('Image Generation Error:', error);
    return '❌ فشل إنشاء الصورة.';
  }
}

export async function handleCreateBanner(args, msg, from) {
  const text = args.join(' ');
  const style = args[0] === '--style' ? args[1] : 'professional';

  if (!text) {
    return '❌ يرجى إدخال النص. مثال: /createbanner مرحبا بالعالم';
  }

  try {
    const imagePath = await imageGenerator.generateBannerImage(text, '', style);
    return {
      type: 'image',
      filePath: imagePath,
      message: '✅ تم إنشاء البانر بنجاح! يتم الإرسال الآن...',
    };
  } catch (error) {
    console.error('Banner Generation Error:', error);
    return '❌ فشل إنشاء البانر.';
  }
}

export async function handleCreateCard(args, msg, from) {
  const text = args.join(' ');

  if (!text) {
    return '❌ يرجى إدخال محتوى البطاقة. مثال: /createcard مرحبا';
  }

  try {
    const imagePath = await imageGenerator.generateCardImage('YF AI BOT', text);
    return {
      type: 'image',
      filePath: imagePath,
      message: '✅ تم إنشاء البطاقة بنجاح! يتم الإرسال الآن...',
    };
  } catch (error) {
    console.error('Card Generation Error:', error);
    return '❌ فشل إنشاء البطاقة.';
  }
}

export async function handleInvoice(args, msg, from) {
  // This is a simplified version - normally would parse invoice data
  return {
    type: 'help',
    message: `
📄 *أمر الفاتورة*

يرجى إرسال بيانات الفاتورة بصيغة JSON:
{
  "invoiceNumber": "001",
  "customerName": "العميل",
  "items": [
    {"name": "المنتج", "quantity": 1, "price": 100}
  ],
  "total": 100
}
    `,
  };
}
