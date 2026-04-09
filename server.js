const http = require('http');
const https = require('https');

const PORT = 3080;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const callOpenAI = (prompt, res) => {
    const data = JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }]
    });

    const options = {
        hostname: 'api.openai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Length': Buffer.byteLength(data)
        }
    };

    const req = https.request(options, (apiRes) => {
        let responseData = '';
        apiRes.on('data', (chunk) => { responseData += chunk; });
        apiRes.on('end', () => {
            try {
                const parsed = JSON.parse(responseData);
                const answer = parsed.choices ? parsed.choices[0].message.content : "OpenAI Error: " + JSON.stringify(parsed);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ aiOutput: answer }));
            } catch (e) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: "Failed to parse OpenAI response: " + e.message }));
            }
        });
    });

    req.on('error', (e) => {
        res.writeHead(500);
        res.end(JSON.stringify({ error: e.message }));
    });

    req.write(data);
    req.end();
};

const server = http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'OPTIONS, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            let parsedBody = {};
            try { parsedBody = JSON.parse(body); } catch (e) { }

            let prompt = "";

            // Mapping all 10 agents to their core instruction sets
            if (req.url === '/webhook/review-gen') {
                prompt = `Draft a professional review request email for customer ${parsedBody.customer_name} who recently purchased ${parsedBody.product}. Keep it brief!`;
            } else if (req.url === '/webhook/review-response') {
                prompt = `Draft a professional response to this ${parsedBody.star_rating}-star customer review. The review says: "${parsedBody.review_text}". Make it empathetic and professional.`;
            } else if (req.url === '/webhook/social-pub') {
                prompt = `Act as a Social Media expert. Create an engaging LinkedIn & Twitter post for the following topic: '${parsedBody.topic}'. Include emojis and hashtags.`;
            } else if (req.url === '/webhook/social-engage') {
                prompt = `Draft a reply to the following social media user comment. Follow a '${parsedBody.brand_tone}' brand tone. Comment: "${parsedBody.user_comment}".`;
            } else if (req.url === '/webhook/reporting') {
                prompt = `You are a Reporting AI. Analyze the following raw metrics data and summarize it into 3 clear bullet points of actionable insights: ${parsedBody.metrics}`;
            } else if (req.url === '/webhook/listings-opt') {
                prompt = `Act as an SEO Listings Expert for a business named '${parsedBody.business_name}'. Write an optimized Google Business Profile description utilizing these keywords: ${parsedBody.keywords}.`;
            } else if (req.url === '/webhook/lead-gen') {
                prompt = `Analyze the target industry '${parsedBody.industry}' in the region '${parsedBody.region}'. Formulate a quick lead generation strategy and provide 2 example mock leads in JSON format.`;
            } else if (req.url === '/webhook/segmentation') {
                prompt = `You are a Data Segmentation AI. Given this customer interaction footprint, categorize them into a specific marketing segment (e.g. VIP, At-Risk) and explain why: ${parsedBody.customer_data}`;
            } else if (req.url === '/webhook/template-design') {
                prompt = `Suggest an email layout structure (Header, Body format, Call-to-action) for a campaign in the '${parsedBody.industry}' industry with the goal: '${parsedBody.goal}'. Provide a text-based wireframe.`;
            } else if (req.url === '/webhook/custom') {
                prompt = `${parsedBody.instruction}\n\nHere is the data: ${parsedBody.input}`;
            } else {
                prompt = parsedBody.prompt || "Hello, I am a generic AI agent.";
            }

            console.log(`[REQUEST] ${req.url} -> Sending to OpenAI`);
            callOpenAI(prompt, res);
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(PORT, () => {
    console.log(`✅ Custom AI Backend Server running at http://localhost:${PORT}`);
    console.log(`Your all 10 AI Agents are now fully connected with OpenAI API!`);
});
