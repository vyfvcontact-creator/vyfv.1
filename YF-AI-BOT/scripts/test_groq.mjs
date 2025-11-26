import Groq from '../ai/groq.js';

async function main() {
  try {
    console.log('Testing Groq.answerQuestion...');
    const res = await Groq.answerQuestion('ما هو الذكاء الاصطناعي باختصار؟');
    console.log('Groq response:', res);
  } catch (err) {
    console.error('Test script error:', err);
  }
}

main();
