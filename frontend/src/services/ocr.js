import Tesseract from 'tesseract.js';

/**
 * Recognize English text from a base64 image
 * @param {string} imageBase64 - Base64 encoded image data URL
 * @returns {Promise<string[]>} - Array of unique lowercase English words
 */
export async function recognizeText(imageBase64) {
  const result = await Tesseract.recognize(imageBase64, 'eng', {
    logger: m => {
      if (m.status === 'recognizing text') {
        console.log(`OCR progress: ${Math.round(m.progress * 100)}%`);
      }
    }
  });

  const text = result.data.text;
  console.log('OCR raw text:', text);

  // Extract only English words (a-zA-Z), lowercase, deduplicate
  const words = text.match(/[a-zA-Z]{2,}/g) || [];
  const uniqueWords = [...new Set(words.map(w => w.toLowerCase()))];

  console.log('OCR extracted words:', uniqueWords);
  return uniqueWords.sort();
}
