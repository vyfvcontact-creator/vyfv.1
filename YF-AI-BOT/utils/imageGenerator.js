import Jimp from 'jimp';
import fs from 'fs';
import path from 'path';
import config from '../config.js';

class ImageGenerator {
  constructor() {
    this.outputDir = './generated_files';
    this.ensureOutputDir();
  }

  ensureOutputDir() {
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async generateSimpleImage(text, style = 'minimal') {
    try {
      const width = 800;
      const height = 400;
      
      // Create a new image with white background
      let image = new Jimp({ width, height, color: 0xffffffff });
      
      // Get font (use default)
      const font = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
      
      // Add text to image
      image.print({
        font,
        x: 50,
        y: height / 2 - 50,
        text: text,
        maxWidth: width - 100
      });
      
      // Add signature
      const smallFont = await Jimp.loadFont(Jimp.FONT_SANS_16_BLACK);
      image.print({
        font: smallFont,
        x: width - 200,
        y: height - 40,
        text: config.botSignature
      });
      
      // Save
      const fileName = `IMG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`;
      const filePath = path.join(this.outputDir, fileName);
      
      await image.write(filePath);
      return filePath;
    } catch (error) {
      console.error('Image Generation Error:', error);
      throw error;
    }
  }

  async generateBannerImage(text, subtext = '', style = 'professional') {
    try {
      const width = 1200;
      const height = 400;
      
      // Create image
      let image = new Jimp({ width, height, color: 0x2e86abff }); // Blue background
      
      const font = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
      const smallFont = await Jimp.loadFont(Jimp.FONT_SANS_16_BLACK);
      
      // Add main text (white)
      image.print({
        font,
        x: 100,
        y: height / 2 - 50,
        text: text
      });
      
      // Add subtext
      if (subtext) {
        image.print({
          font: smallFont,
          x: 100,
          y: height / 2 + 50,
          text: subtext
        });
      }
      
      // Save
      const fileName = `BANNER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`;
      const filePath = path.join(this.outputDir, fileName);
      
      await image.write(filePath);
      return filePath;
    } catch (error) {
      console.error('Banner Generation Error:', error);
      throw error;
    }
  }

  async generateCardImage(title, content, backgroundColor = '#2E86AB') {
    try {
      const width = 600;
      const height = 400;
      
      let image = new Jimp({ width, height, color: 0x2e86abff });
      
      const font = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
      const smallFont = await Jimp.loadFont(Jimp.FONT_SANS_16_BLACK);
      
      // Add title
      image.print({
        font,
        x: 50,
        y: 50,
        text: title
      });
      
      // Add content
      image.print({
        font: smallFont,
        x: 50,
        y: 150,
        text: content,
        maxWidth: width - 100
      });
      
      // Save
      const fileName = `CARD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.png`;
      const filePath = path.join(this.outputDir, fileName);
      
      await image.write(filePath);
      return filePath;
    } catch (error) {
      console.error('Card Generation Error:', error);
      throw error;
    }
  }

  async getAllGeneratedFiles() {
    try {
      const files = fs.readdirSync(this.outputDir);
      return files
        .filter((f) => f.endsWith('.png') || f.endsWith('.jpg'))
        .map((file) => ({
          name: file,
          path: path.join(this.outputDir, file),
          size: fs.statSync(path.join(this.outputDir, file)).size,
        }));
    } catch (error) {
      console.error('Error reading image files:', error);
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
          console.log(`Deleted old image: ${file}`);
        }
      });
    } catch (error) {
      console.error('Error clearing old files:', error);
    }
  }
}

export default new ImageGenerator();
