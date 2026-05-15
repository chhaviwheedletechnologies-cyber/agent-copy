document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll('.agent-btn');
    const modal = document.getElementById('agentModal');
    const closeBtn = document.querySelector('.close-btn');
    const modalTitle = document.getElementById('modalTitle');
    const formContainer = document.getElementById('formContainer');
    const triggerAgentBtn = document.getElementById('triggerAgentBtn');
    const responseContainer = document.getElementById('responseContainer');
    const responseText = document.getElementById('responseText');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const pdfContentArea = document.getElementById('pdf-content-area');
    const pdfTemplate = document.getElementById('pdf-template');
    const websiteActions = document.getElementById('websiteActions');
    const livePreviewBtn = document.getElementById('livePreviewBtn');
    const downloadHtmlBtn = document.getElementById('downloadHtmlBtn');

    // Pointer to our local custom backend
    const N8N_WEBHOOK_BASE_URL = "http://localhost:3000/webhook";

    let currentAgent = "";

    const agentConfigs = {
        "review_generation": {
            title: "Review Generation Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/review-gen`,
            fields: [
                { id: "customer_name", label: "Customer Name", type: "text", placeholder: "e.g., John Doe" },
                { id: "product", label: "Product/Service", type: "text", placeholder: "e.g., Premium Web Plan" }
            ]
        },
        "review_response": {
            title: "Review Response Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/review-response`,
            fields: [
                { id: "star_rating", label: "Star Rating (1-5)", type: "text", placeholder: "e.g., 4" },
                { id: "review_text", label: "Customer Review Text", type: "textarea", placeholder: "Paste customer review..." }
            ]
        },
        "social_publishing": {
            title: "Social Publishing Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/social-pub`,
            fields: [
                { id: "topic", label: "Post Topic", type: "textarea", placeholder: "e.g., New feature announcement" }
            ]
        },
        "social_engagement": {
            title: "Social Engagement Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/social-engage`,
            fields: [
                { id: "brand_tone", label: "Brand Tone", type: "text", placeholder: "e.g., Friendly & Professional" },
                { id: "user_comment", label: "User Comment to Reply To", type: "textarea", placeholder: "Paste the user comment here..." }
            ]
        },
        "reporting": {
            title: "Reporting Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/reporting`,
            fields: [
                { id: "metrics", label: "Raw Metrics Data", type: "textarea", placeholder: "e.g., 500 visitors, 10 sales, 2% conversion rate" }
            ]
        },
        "listings_optimization": {
            title: "Listings Optimization Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/listings-opt`,
            fields: [
                {
                    id: "business_name",
                    label: "Business Name",
                    type: "text",
                    placeholder: "e.g., Starbucks"
                },
                {
                    id: "business_type",
                    label: "Business Type",
                    type: "text",
                    placeholder: "e.g., Coffee Shop"
                },
                {
                    id: "keywords",
                    label: "Target Keywords (SEO)",
                    type: "textarea",
                    placeholder: "e.g., best coffee, latte, cappuccino"
                },
                {
                    id: "location",
                    label: "Business Location",
                    type: "text",
                    placeholder: "e.g., Delhi"
                },
                {
                    id: "target_audience",
                    label: "Target Audience",
                    type: "text",
                    placeholder: "e.g., Coffee lovers and professionals"
                },
                {
                    id: "additional_info",
                    label: "Additional Information",
                    type: "textarea",
                    placeholder: "e.g., Luxury premium coffee experience"
                }
            ]
        },
        "lead_generation": {
            title: "Lead Generation Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/lead-gen`,
            fields: [
                { id: "industry", label: "Target Industry", type: "text", placeholder: "e.g., Real Estate" },
                { id: "region", label: "Region", type: "text", placeholder: "e.g., New York" }
            ]
        },
        "contact_segmentation": {
            title: "Contact Segmentation Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/segmentation`,
            fields: [
                { id: "customer_data", label: "Customer Data Example", type: "textarea", placeholder: "e.g., Age 25, clicked email 3 times, bought shoes." }
            ]
        },
        "template_design": {
            title: "Template Design Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/template-design`,
            fields: [
                { id: "topic", label: "Website/Template Title or Topic", type: "text", placeholder: "e.g., Luxury Watch Landing Page" }
            ]
        },
        "custom": {
            title: "Custom Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/custom`,
            fields: [
                { id: "instruction", label: "Custom Instruction (System Prompt)", type: "text", placeholder: "e.g., Act as a marketing director..." },
                { id: "input", label: "Input Data", type: "textarea", placeholder: "Enter raw data to process..." }
            ]
        },
        "website_builder": {
            title: "Full Website Architect",
            url: `${N8N_WEBHOOK_BASE_URL}/website-builder`,
            fields: [
                { id: "topic", label: "Business Name / Website Topic", type: "text", placeholder: "e.g., LuxeCuts - A Premium Barber Shop in New York" },
                { id: "pages", label: "Pages to Generate (comma separated)", type: "text", placeholder: "e.g., Home, About, Services, Gallery, Contact" },
                { id: "primaryColor", label: "Primary Brand Color", type: "color", placeholder: "#036cd8" },
                { id: "technology", label: "Choose a Technology", type: "select", options: ["PHP", "React", "WordPress"] },
                { id: "logo", label: "Upload Your Logo (optional)", type: "file", placeholder: "" }
            ]
        }
    };

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentAgent = btn.getAttribute('data-agent');
            const config = agentConfigs[currentAgent] || {
                title: btn.querySelector('span').innerText,
                url: `${N8N_WEBHOOK_BASE_URL}/generic`,
                fields: [{ id: "prompt", label: "AI Prompt", type: "textarea", placeholder: "Enter instruction for AI..." }]
            };

            modalTitle.innerText = config.title;

            // Build Form
            formContainer.innerHTML = "";
            config.fields.forEach(field => {
                const group = document.createElement('div');
                group.className = 'form-group';
                const label = document.createElement('label');
                label.innerText = field.label;
                let input;
                if (field.type === 'textarea') {
                    input = document.createElement('textarea');
                    input.rows = 3;
                } else if (field.type === 'select') {
                    input = document.createElement('select');
                    field.options.forEach(opt => {
                        const option = document.createElement('option');
                        option.value = opt.toLowerCase();
                        option.innerText = opt;
                        input.appendChild(option);
                    });
                } else {
                    input = document.createElement('input');
                    input.type = field.type;
                    if (field.type === 'color') {
                        input.value = '#036cd8'; // default brand color
                    }
                    if (field.type === 'file') {
                        input.accept = 'image/*';
                    }
                }
                input.id = `input_${field.id}`;
                if (field.placeholder) input.placeholder = field.placeholder;

                group.appendChild(label);
                group.appendChild(input);
                formContainer.appendChild(group);
            });

            responseContainer.style.display = 'none';
            responseText.innerText = '';
            downloadPdfBtn.style.display = 'none';
            websiteActions.style.display = 'none';

            // Widen modal for website builder
            const modalContent = document.querySelector('.modal-content');
            if (currentAgent === 'website_builder') {
                modalContent.classList.add('wide');
            } else {
                modalContent.classList.remove('wide');
                // Clean up old iframe when switching away from website builder
                const oldWrapper = document.querySelector('#websiteIframePreview')?.parentElement;
                if (oldWrapper) oldWrapper.remove();
            }

            modal.style.display = 'flex';

            // Update button label based on agent
            if (currentAgent === 'website_builder') {
                triggerAgentBtn.innerText = "✦ Generate Website";
            } else {
                triggerAgentBtn.innerText = "Run Agent Workflow";
            }
        });
    });

    closeBtn.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

    triggerAgentBtn.addEventListener('click', async () => {
        const config = agentConfigs[currentAgent] || { url: `${N8N_WEBHOOK_BASE_URL}/generic` };

        // Collect data from regular, color, & select inputs
        let payload = {};
        const inputs = formContainer.querySelectorAll('input:not([type="file"]), textarea, select');
        inputs.forEach(inp => {
            const key = inp.id.replace('input_', '');
            payload[key] = inp.value;
        });

        if (currentAgent === 'website_builder') {
            triggerAgentBtn.innerText = "⚡ Crafting Your Website with AI...";
        } else {
            triggerAgentBtn.innerText = "Running AI Logic...";
        }
        triggerAgentBtn.disabled = true;

        // Handle logo file input - convert to Base64 data URL
        const fileInput = formContainer.querySelector('input[type="file"]');
        if (fileInput && fileInput.files && fileInput.files[0]) {
            const file = fileInput.files[0];
            payload.logoBase64 = await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.readAsDataURL(file);
            });
            payload.logoFileName = file.name;
        } else {
            payload.logoBase64 = null;
        }

        try {
            console.log("Sending to Custom Backend:", config.url, payload);

            const response = await fetch(config.url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const data = await response.json();
                let output = typeof data === 'object' ? data.aiOutput || JSON.stringify(data, null, 2) : data;

                // Strip markdown backticks if AI returned them
                const cleanHtml = output.replace(/```html/gi, '').replace(/```/g, '').trim();

                if (currentAgent === 'template_design') {
                    // Render HTML for template design agent
                    responseText.style.display = 'none';
                    let previewDiv = document.getElementById('htmlPreview');
                    if (!previewDiv) {
                        previewDiv = document.createElement('div');
                        previewDiv.id = 'htmlPreview';
                        previewDiv.style.background = '#fff';
                        previewDiv.style.padding = '15px';
                        previewDiv.style.borderRadius = '8px';
                        previewDiv.style.border = '1px solid #eee';
                        previewDiv.style.marginTop = '5px';
                        previewDiv.style.maxHeight = '300px';
                        previewDiv.style.overflowY = 'auto';
                        responseText.parentNode.insertBefore(previewDiv, responseText);
                    }
                    previewDiv.innerHTML = cleanHtml;
                    previewDiv.style.display = 'block';
                } else if (currentAgent === 'website_builder') {
                    // For website builder: store raw code in the hidden pre
                    responseText.innerText = cleanHtml;
                    responseText.style.display = 'none';

                    // Remove old iframe if exists
                    const oldIframe = document.getElementById('websiteIframePreview');
                    if (oldIframe) oldIframe.parentElement.remove();

                    // ── Build Preview Wrapper ──
                    const iframeWrapper = document.createElement('div');
                    iframeWrapper.style.cssText = 'margin-top:12px;border-radius:12px;overflow:hidden;border:2px solid #036cd8;box-shadow:0 8px 40px rgba(3,108,216,0.25);background:#0f172a;';

                    // Top bar
                    const bar = document.createElement('div');
                    bar.style.cssText = 'background:#1e293b;color:#94a3b8;padding:10px 16px;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:space-between;';
                    bar.innerHTML = `
                      <span style="display:flex;align-items:center;gap:8px;">
                        <span style="width:10px;height:10px;border-radius:50%;background:#ef4444;display:inline-block;"></span>
                        <span style="width:10px;height:10px;border-radius:50%;background:#f59e0b;display:inline-block;"></span>
                        <span style="width:10px;height:10px;border-radius:50%;background:#22c55e;display:inline-block;"></span>
                        <span style="margin-left:8px;color:#64748b;">localhost — Website Preview</span>
                      </span>
                      <span style="color:#38bdf8;font-size:11px;">⚡ AI Generated</span>`;

                    // Scrollable iframe container with zoom-out
                    const iframeContainer = document.createElement('div');
                    iframeContainer.style.cssText = 'width:100%;height:560px;overflow:hidden;position:relative;background:#fff;';

                    const iframe = document.createElement('iframe');
                    iframe.id = 'websiteIframePreview';
                    // Scale down to show full site layout in the preview
                    iframe.style.cssText = `
                        width: 166.67%;
                        height: 166.67%;
                        border: none;
                        display: block;
                        transform: scale(0.6);
                        transform-origin: top left;
                        pointer-events: none;`;

                    iframeContainer.appendChild(iframe);
                    iframeWrapper.appendChild(bar);
                    iframeWrapper.appendChild(iframeContainer);
                    responseText.parentNode.insertBefore(iframeWrapper, responseText);

                    // Write the full HTML into iframe using srcdoc for better CDN support
                    iframe.srcdoc = cleanHtml;

                } else {
                    const parsed = typeof output === "string"
                        ? JSON.parse(output)
                        : output;

                    responseText.innerText = `
━━━━━━━━━━━━━━━━━━
SEO HEADLINE
━━━━━━━━━━━━━━━━━━

${parsed.SEO_Headline}

━━━━━━━━━━━━━━━━━━
BUSINESS DESCRIPTION
━━━━━━━━━━━━━━━━━━

${parsed.SEO_Business_Description}

━━━━━━━━━━━━━━━━━━
SHORT DESCRIPTION
━━━━━━━━━━━━━━━━━━

${parsed.Short_Description}

━━━━━━━━━━━━━━━━━━
SERVICES
━━━━━━━━━━━━━━━━━━

${parsed.Services_List.join('\n')}

━━━━━━━━━━━━━━━━━━
CTA
━━━━━━━━━━━━━━━━━━

${parsed.CTA_Line}

━━━━━━━━━━━━━━━━━━
META TITLE
━━━━━━━━━━━━━━━━━━

${parsed.Meta_Title}

━━━━━━━━━━━━━━━━━━
META DESCRIPTION
━━━━━━━━━━━━━━━━━━

${parsed.Meta_Description}

━━━━━━━━━━━━━━━━━━
TOP SEO KEYWORDS
━━━━━━━━━━━━━━━━━━

${parsed.Top_SEO_Keywords.join('\n')}

━━━━━━━━━━━━━━━━━━
HASHTAGS
━━━━━━━━━━━━━━━━━━

${parsed.Hashtags.join(' ')}

━━━━━━━━━━━━━━━━━━
SOCIAL MEDIA CAPTION
━━━━━━━━━━━━━━━━━━

${parsed.Social_Media_Caption}

━━━━━━━━━━━━━━━━━━
GOOGLE BUSINESS PROFILE
━━━━━━━━━━━━━━━━━━

${parsed.Google_Business_Profile_Content}

━━━━━━━━━━━━━━━━━━
LOCAL SEO CONTENT
━━━━━━━━━━━━━━━━━━

${parsed.Local_SEO_Content}
`;

                    responseText.style.display = 'block';
                    responseText.style.whiteSpace = 'pre-wrap';
                    responseText.style.lineHeight = '1.8';
                    responseText.style.fontFamily = 'Inter, sans-serif';
                    responseText.style.fontSize = '15px';
                    responseText.style.color = '#e5e7eb';
                    responseText.style.background = '#0f172a';
                    responseText.style.padding = '20px';
                    responseText.style.borderRadius = '12px';
                    responseText.style.border = '1px solid rgba(255,255,255,0.1)';
                    const previewDiv = document.getElementById('htmlPreview');
                    if (previewDiv) previewDiv.style.display = 'none';
                    // Remove old website iframe if switching agents
                    const oldIframe = document.getElementById('websiteIframePreview');
                    if (oldIframe) oldIframe.parentElement.remove();
                }

                // Show PDF button for Template Design and Website Builder
                if (currentAgent === 'template_design' || currentAgent === 'website_builder') {
                    downloadPdfBtn.style.display = 'flex';
                }

                // Show Website Actions (Live Preview / Download HTML) for Website Builder
                if (currentAgent === 'website_builder') {
                    websiteActions.style.display = 'flex';
                }
            } else {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            responseContainer.style.display = 'block';
        } catch (error) {
            responseText.innerText = `Error: Cannot reach local backend. Is 'node server.js' running?\nDetails: ${error.message}`;
            responseContainer.style.display = 'block';
        } finally {
            if (currentAgent === 'website_builder') {
                triggerAgentBtn.innerText = "✦ Generate Website";
            } else {
                triggerAgentBtn.innerText = "Run Agent Workflow";
            }
            triggerAgentBtn.disabled = false;
        }
    });

    // PDF Download Logic
    downloadPdfBtn.addEventListener('click', async () => {
        let output = "";

        if (currentAgent === 'template_design') {
            output = document.getElementById('htmlPreview').innerHTML;
        } else if (currentAgent === 'website_builder') {
            const rawCode = responseText.innerText;
            // For full websites, we want to extract what's inside the body if possible, 
            // or at least clean up the HTML for the PDF snapshot
            if (rawCode.includes('<body')) {
                const bodyMatch = rawCode.match(/<body[^>]*>([\s\S]*)<\/body>/i);
                output = bodyMatch ? bodyMatch[1] : rawCode;
            } else {
                output = rawCode;
            }
        } else {
            output = responseText.innerText;
        }

        pdfContentArea.innerHTML = output;

        // Brief delay to ensure any layout calculations or styles are ready
        triggerAgentBtn.disabled = true;
        const originalText = downloadPdfBtn.innerHTML;
        downloadPdfBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Preparing PDF...';

        const opt = {
            margin: 10,
            filename: `Wheedle_${currentAgent}_Project.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                logging: false,
                letterRendering: true
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        try {
            // Generate PDF from the hidden template
            await html2pdf().from(pdfContentArea).set(opt).save();
        } catch (err) {
            console.error("PDF Generation Error:", err);
            alert("Could not generate PDF. You can try 'Live Preview' and use your browser's print option.");
        } finally {
            downloadPdfBtn.innerHTML = originalText;
            triggerAgentBtn.disabled = false;
        }
    });

    // Website Builder Specific Logic
    livePreviewBtn.addEventListener('click', () => {
        const code = responseText.innerText;
        const blob = new Blob([code], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
    });

    downloadHtmlBtn.addEventListener('click', () => {
        const code = responseText.innerText;
        const blob = new Blob([code], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `BirdAI_${currentAgent}_Project.html`;
        a.click();
        URL.revokeObjectURL(url);
    });
});