import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import config from '../config.js';

class PDFGenerator {
  constructor() {
    this.outputDir = './generated_files';
    this.ensureOutputDir();
  }

  ensureOutputDir() {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  generatePDF(title, content, fileName = null) {
    return new Promise((resolve, reject) => {
      try {
        const fileName_final =
          fileName || `YF_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.pdf`;
        const filePath = path.join(this.outputDir, fileName_final);

        const doc = new PDFDocument({
          size: 'A4',
          margin: 50,
        });

        const stream = fs.createWriteStream(filePath);

        doc.on('error', reject);
        stream.on('error', reject);

        // Header
        doc.fontSize(24).font('Helvetica-Bold').text(title, { align: 'center' });
        doc.moveDown();

        // Separator line
        doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
        doc.moveDown();

        // Content
        doc.fontSize(12).font('Helvetica').text(content, {
          align: 'left',
          wordWrap: true,
        });

        doc.moveDown(2);

        // Footer with signature
        doc.fontSize(10).font('Helvetica-Oblique').text(config.botSignature, {
          align: 'right',
        });

        doc.text(new Date().toLocaleString('ar-SA'), {
          align: 'right',
        });

        // Pipe to file
        doc.pipe(stream);
        doc.end();

        stream.on('finish', () => {
          resolve(filePath);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  generateInvoicePDF(invoiceData, fileName = null) {
    return new Promise((resolve, reject) => {
      try {
        const fileName_final =
          fileName || `Invoice_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.pdf`;
        const filePath = path.join(this.outputDir, fileName_final);

        const doc = new PDFDocument({
          size: 'A4',
          margin: 40,
        });

        const stream = fs.createWriteStream(filePath);

        doc.on('error', reject);
        stream.on('error', reject);

        // Header
        doc.fontSize(20).font('Helvetica-Bold').text('الفاتورة', { align: 'center' });
        doc.moveDown(0.5);

        // Invoice Details
        doc.fontSize(10).font('Helvetica');
        doc.text(`الرقم: ${invoiceData.invoiceNumber || 'N/A'}`);
        doc.text(`التاريخ: ${invoiceData.date || new Date().toLocaleDateString('ar-SA')}`);
        doc.text(`العميل: ${invoiceData.customerName || 'N/A'}`);
        doc.moveDown();

        // Table Headers
        const columnX = 50;
        const col1X = 50;
        const col2X = 200;
        const col3X = 350;
        const col4X = 500;

        doc.fontSize(11).font('Helvetica-Bold');
        doc.text('البند', col1X, doc.y);
        doc.text('الكمية', col2X, doc.y - 15);
        doc.text('السعر', col3X, doc.y - 15);
        doc.text('الإجمالي', col4X, doc.y - 15);

        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        // Items
        doc.fontSize(10).font('Helvetica');
        if (invoiceData.items && Array.isArray(invoiceData.items)) {
          invoiceData.items.forEach((item) => {
            const total = (item.quantity || 0) * (item.price || 0);
            doc.text(item.name || '', col1X, doc.y);
            doc.text((item.quantity || 0).toString(), col2X, doc.y - 15);
            doc.text((item.price || 0).toString(), col3X, doc.y - 15);
            doc.text(total.toString(), col4X, doc.y - 15);
            doc.moveDown();
          });
        }

        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        // Total
        const total = invoiceData.total || 0;
        doc
          .fontSize(12)
          .font('Helvetica-Bold')
          .text(`المجموع: ${total}`, { align: 'right' });

        doc.moveDown(2);

        // Footer
        doc.fontSize(9)
          .font('Helvetica-Oblique')
          .text(config.botSignature, { align: 'right' });
        doc.text(new Date().toLocaleString('ar-SA'), { align: 'right' });

        doc.pipe(stream);
        doc.end();

        stream.on('finish', () => {
          resolve(filePath);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  async getAllGeneratedFiles() {
    try {
      const files = fs.readdirSync(this.outputDir);
      return files.map((file) => ({
        name: file,
        path: path.join(this.outputDir, file),
        size: fs.statSync(path.join(this.outputDir, file)).size,
      }));
    } catch (error) {
      console.error('Error reading generated files:', error);
      return [];
    }
  }

  clearOldFiles(ageInHours = 24) {
    try {
      const files = fs.readdirSync(this.outputDir);
      const now = Date.now();

      files.forEach((file) => {
        const filePath = path.join(this.outputDir, file);
        const stats = fs.statSync(filePath);
        const ageInMs = now - stats.mtimeMs;
        const ageInHoursFile = ageInMs / (1000 * 60 * 60);

        if (ageInHoursFile > ageInHours) {
          fs.unlinkSync(filePath);
          console.log(`Deleted old file: ${file}`);
        }
      });
    } catch (error) {
      console.error('Error clearing old files:', error);
    }
  }
}

export default new PDFGenerator();
