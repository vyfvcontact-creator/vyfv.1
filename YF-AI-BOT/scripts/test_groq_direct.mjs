import Groq from 'groq-sdk';
import dotenv from 'dotenv';
dotenv.config();

async function main() {
  try {
    const key = process.env.GROQ_API_KEY;
    console.log('GROQ_API_KEY present?', !!key);
    if (!key) {
      console.error('Missing GROQ_API_KEY in environment.');
      process.exit(1);
    }

    const client = new Groq({ apiKey: key });
    console.log('Client created, fetching available models...');
    const list = await client.models.list();
    console.log('Models list received. Showing first 20 entries:');
    if (list && list.data) {
      list.data.slice(0, 20).forEach((m, i) => console.log(i + 1, m.id || m));
    } else {
      console.log(JSON.stringify(list, null, 2));
    }

    console.log('\nAttempting a chat completion with model groq/compound...');
    const res = await client.chat.completions.create({
      model: 'groq/compound',
      max_tokens: 200,
      messages: [{ role: 'user', content: 'قدم ملخصًا من سطر واحد عن الذكاء الاصطناعي.' }],
    });

    console.log('\nCompletion result:');
    console.log(JSON.stringify(res, null, 2));
  } catch (err) {
    console.error('Groq SDK error:', err && err.message ? err.message : err);
    if (err && err.response) console.error('Response data:', err.response.data || err.response);
    process.exit(1);
  }
}

main();
