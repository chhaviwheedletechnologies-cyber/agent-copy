require('dotenv').config();
const http = require('http');
const https = require('https');

const PORT = 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const callOpenAI = (prompt, res, model = 'gpt-3.5-turbo', maxTokens = 1500) => {
    const data = JSON.stringify({
        model: model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: maxTokens,
        temperature: 0.7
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

                if (parsed.error) {
                    console.error("[OpenAI API Error returned]:", parsed.error);
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: "OpenAI API returned an error: " + parsed.error.message }));
                    return;
                }

                const answer = parsed.choices ? parsed.choices[0].message.content : "OpenAI Error: " + JSON.stringify(parsed);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ aiOutput: answer }));
            } catch (e) {
                console.error("[JSON Parse Error]:", e.message, "\nRaw Response from OpenAI:", responseData.substring(0, 500) + "...");
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: "Failed to parse OpenAI response: " + e.message + "\nRaw: " + responseData.substring(0, 200) }));
            }
        });
    });

    req.on('error', (e) => {
        console.error("[HTTPS Request Error]:", e);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: "HTTPS Request failed: " + (e.message || String(e)) }));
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
                prompt = `You are an elite Senior UI/UX Designer and Web Developer.
Create a COMPLETE, FULLY-DESIGNED, and production-ready single-page website/template for the topic/title: "${parsedBody.topic}".

CRITICAL REQUIREMENTS:
1. OUTPUT FORMAT: Output ONLY raw HTML code starting with <!DOCTYPE html>. ZERO markdown, ZERO backticks (\`\`\`).
2. CSS: Include comprehensive <style> tags with advanced modern CSS (animations, flexbox/grid, CSS gradients, hover effects, beautiful typography).
3. JAVASCRIPT: Include <script> tags for basic interactions if relevant.
4. STRUCTURE: Include Header/Navbar, Hero Section with CTA, Main Content/Features, and Footer. 
5. The design MUST be stunning, premium, and fully responsive across mobile and desktop. Ensure professional placeholders are used where needed.`;
                console.log(`[REQUEST] /webhook/template-design -> Sending to OpenAI GPT-4o`);
                callOpenAI(prompt, res, 'gpt-4o', 4096);
                return;
            } else if (req.url === '/webhook/website-builder') {
                prompt = `You are a World-Class Senior Frontend Developer, Elite UI/UX Designer, and Expert Copywriter.
The user has provided their Business Name / Idea: "${parsedBody.topic}".

Your task is to generate a COMPLETE, HYPER-REALISTIC, production-ready single-page website for this specific business. 

CRITICAL REQUIREMENTS - READ CAREFULLY:

1. OUTPUT FORMAT: Output ONLY raw HTML code. Start with <!DOCTYPE html> and end with </html>. ZERO markdown, ZERO backticks, ZERO explanations.

2. INDUSTRY-SPECIFIC CONTENT (CRUCIAL):
   - Become an expert copywriter for the user's specific industry (e.g., if it's a "Dental Clinic", write about "Painless Root Canals", "Invisalign", "Teeth Whitening", use exact terminology perfectly).
   - Write long, persuasive, hyper-realistic text. NO "Lorem Ipsum". Every heading, paragraph, and button must sound like a real, top-tier business.
   - Use beautiful UI placeholders or abstract colored gradients mixed with high-quality icons.

3. TAILWIND CSS & DESIGN EXCELLENCE (MANDATORY): 
   - Include Tailwind CDN: <script src="https://cdn.tailwindcss.com"></script>
   - Include FontAwesome: <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
   - Import a beautiful Google Font (like 'Outfit' or 'Plus Jakarta Sans') via Google Fonts and apply it to the body.
   - Make it look like an Award-Winning premium website: Use deep shadows (shadow-2xl), subtle borders (border border-white/20 or border border-slate-200), beautiful gradients (e.g., bg-gradient-to-r from-blue-600 to-indigo-700), glassmorphism (backdrop-blur-md bg-white/70 or bg-black/50), and smooth rounded corners (rounded-2xl or rounded-3xl).
   - Generous whitespace: use py-24, gap-12, and leading-relaxed for a breathable, modern layout.

4. SECTIONS TO BUILD:
   a) INCREDIBLE HERO SECTION: Massive, catchy headline tailored specifically to the industry, compelling subheadline, 2 CTA buttons (Primary solid, Secondary outlined), and a visually stunning layout. Add a subtle pattern or gradient background.
   b) EXACT SERVICES/PRODUCTS: 6 specific, highly detailed service cards relevant specifically to the user's prompt. Use correct FontAwesome icons for each. Add hover effects (hover:-translate-y-2 hover:shadow-2xl transition duration-300).
   c) WHY CHOOSE US / ABOUT: Compelling story, realistic stats (e.g. "10,000+ Happy Clients"), and trust elements (badges or checkmarks).
   d) TESTIMONIALS: 3 realistic, emotionally engaging reviews from fictional people praising specific aspects of the business.
   e) PRICING / PLANS (if applicable) or PROCESS: 3 beautiful tiered pricing cards or a step-by-step process. Highlight the middle pricing card.
   f) CONTACT/BOOKING FORM: Complex, realistic form (Name, Email, Phone, Service Dropdown, Message) with gorgeous active/focus states (focus:ring-2 focus:ring-blue-500).
   g) FOOTER: Comprehensive, modern dark footer with columns for Links, Services, Legal, and a beautiful Newsletter signup box.

5. ADVANCED JAVASCRIPT:
   - Add <script> at the bottom.
   - Build a working sticky navbar that changes background color and adds shadow on scroll.
   - Mobile menu toggle (hamburger) that opens a sleek sliding or fading menu.
   - Scroll animations using IntersectionObserver (make sections and cards slide up and fade in as they enter the screen using Tailwind classes like 'opacity-0 translate-y-10' transitioning to 'opacity-100 translate-y-0').
   - Fake form submission alert (e.g., standard JS alert or custom toast component).

Output the complete, single HTML file now. Deliver an absolute masterpiece.`;

                console.log(`[REQUEST] ${req.url} -> Sending to OpenAI GPT-4o for full website generation`);
                callOpenAI(prompt, res, 'gpt-4o', 4096);
                return;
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
