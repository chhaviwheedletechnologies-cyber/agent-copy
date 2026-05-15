require('dotenv').config();
const http = require('http');
const https = require('https');

const PORT = 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
if (!OPENAI_API_KEY) {
    console.error("Missing OPENAI_API_KEY in environment variables.");
    process.exit(1);
}

const callOpenAI = (userPrompt, res, model = 'gpt-3.5-turbo', maxTokens = 1500, transform = null, systemPrompt = null) => {
    const messages = [];
    if (systemPrompt) {
        messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: userPrompt });

    const data = JSON.stringify({
        model: model,
        messages: messages,
        max_tokens: maxTokens,
        temperature: systemPrompt ? 0.3 : 0.7
    });

    const options = {
        hostname: 'api.openai.com',
        path: '/v1/chat/completions',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Length': Buffer.byteLength(data)
        },
        timeout: 300000 // 5 minutes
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

                let answer = parsed.choices ? parsed.choices[0].message.content : "OpenAI Error: " + JSON.stringify(parsed);
                
                if (transform && typeof transform === 'function') {
                    answer = transform(answer);
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ aiOutput: answer }));
            } catch (e) {
                console.error("[JSON Parse Error]:", e.message, "\nRaw Response from OpenAI:", responseData.substring(0, 500) + "...");
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: "Failed to parse OpenAI response: " + e.message + "\nRaw: " + responseData.substring(0, 200) }));
            }
        });
    });

    req.on('timeout', () => {
        console.error("[TIMEOUT]: OpenAI request timed out after 5 minutes.");
        req.destroy();
        res.writeHead(504, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: "Request timed out. Please try a simpler prompt or fewer pages." }));
    });

    req.on('error', (e) => {
        console.error("[HTTPS Request Error]:", e);
        if (!res.headersSent) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: "HTTPS Request failed: " + (e.message || String(e)) }));
        }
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
            console.log(req.url)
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
                const pages = parsedBody.pages
                    ? parsedBody.pages.split(',').map(p => p.trim()).filter(Boolean)
                    : ['Home', 'About', 'Services', 'Contact'];
                const pagesStr = pages.join(', ');
                const primaryColor = parsedBody.primaryColor || '#036cd8';
                const hasLogo = !!parsedBody.logoBase64;
                
                // We use a placeholder in the prompt to avoid sending giant Base64 strings to OpenAI
                const promptLogoTag = "[COMPANY_LOGO_IMAGE_TAG]";
                const realLogoTag = hasLogo
                    ? `<img src="${parsedBody.logoBase64}" alt="Logo" style="height:48px; object-fit:contain;" />`
                    : `<span class="brand-name" style="font-size:1.5rem;font-weight:800;color:${primaryColor};">${parsedBody.topic || 'Brand'}</span>`;

                const systemPrompt = `You are the World's #1 Senior Frontend Architect and Premium UI/UX Designer. You write complete, production-grade Single Page Applications (SPAs) in one HTML file.

YOUR ABSOLUTE RULES:
1. OUTPUT: Only raw HTML. Start with <!DOCTYPE html> and end with </html>. ZERO markdown, ZERO code fences.
2. NEVER TRUNCATE. Write 100% of every page. If the output is long, continue until complete.
3. ALL PAGES: Build every single page from the required list. No placeholders, no "coming soon".
4. REAL CONTENT: Write expert, industry-specific long-form copy. Never use Lorem Ipsum.
5. DESIGN: Use Tailwind CSS CDN + FontAwesome CDN + Google Fonts (Plus Jakarta Sans). Configure primary color via tailwind.config.
6. SPA LOGIC: showPage(slug) function. Each <section> has id="section-{slug}" and class="page-section". Nav links call showPage('{slug}'). First page visible by default.
7. FOOTER: Always include a 4-column footer: (1) Logo+socials, (2) Quick links for all pages, (3) Contact info, (4) Newsletter signup.`;

                const userPrompt = `Build a complete multi-page premium website SPA.

Business: "${parsedBody.topic}"
Brand Primary Color: "${primaryColor}"
Pages (ALL must be fully built): ${pagesStr}

For EACH page, create <section id="section-SLUG" class="page-section"> with 3-5 rich sub-sections:
- HOME: Hero (headline + 2 CTAs) → Stats row (4 numbers) → Why Choose Us (3 cards) → Our Process (3 steps) → FAQ (4 Qs) → CTA banner
- ABOUT: Story section → Mission & Vision → Team grid (6 people with names/titles) → Milestones timeline
- SERVICES: Page title → 8 service cards (icon + title + 3-line description + button) → Comparison table → CTA
- CONTACT: Split layout (form left, contact info+map right) → FAQ → Social links
- ANY OTHER PAGE: 4 unique, content-rich sections relevant to the page title

Design requirements:
- tailwind.config primary: "${primaryColor}"
- Glassmorphism cards (bg-white/80 backdrop-blur-md)
- Hover animations (hover:-translate-y-2 transition-all duration-300)
- Sticky navbar with blur on scroll
- Hamburger menu for mobile
- Scroll-to-top button
- Logo placeholder in NAV and FOOTER: [COMPANY_LOGO_IMAGE_TAG]
- Footer: 4 columns, dark background, brand accent color

Generate the COMPLETE HTML now. Do not stop until </html>.`;

                console.log(`[REQUEST] ${req.url} -> Sending to OpenAI GPT-4o (system+user split, 16k tokens)`);
                
                const transform = (answer) => {
                    // Strip any accidental markdown fences
                    let html = answer.replace(/^```html\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
                    // Inject real logo
                    html = html.replace(/\[COMPANY_LOGO_IMAGE_TAG\]/g, () => realLogoTag);
                    return html;
                };

                callOpenAI(userPrompt, res, 'gpt-4o', 16384, transform, systemPrompt);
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
