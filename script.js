document.addEventListener("DOMContentLoaded", () => {
    const buttons = document.querySelectorAll('.agent-btn');
    const modal = document.getElementById('agentModal');
    const closeBtn = document.querySelector('.close-btn');
    const modalTitle = document.getElementById('modalTitle');
    const formContainer = document.getElementById('formContainer');
    const triggerAgentBtn = document.getElementById('triggerAgentBtn');
    const responseContainer = document.getElementById('responseContainer');
    const responseText = document.getElementById('responseText');

    // Pointer to our local custom backend
    const N8N_WEBHOOK_BASE_URL = "http://localhost:3080/webhook";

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
                { id: "business_name", label: "Business Name", type: "text", placeholder: "e.g., Joe's Coffee" },
                { id: "keywords", label: "Target Keywords (SEO)", type: "textarea", placeholder: "e.g., best coffee, organic espresso, downtown cafe" }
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
                { id: "industry", label: "Industry", type: "text", placeholder: "e.g., Dental Clinic" },
                { id: "goal", label: "Campaign Goal", type: "text", placeholder: "e.g., Newsletter subscription" }
            ]
        },
        "custom": {
            title: "Custom Agent",
            url: `${N8N_WEBHOOK_BASE_URL}/custom`,
            fields: [
                { id: "instruction", label: "Custom Instruction (System Prompt)", type: "text", placeholder: "e.g., Act as a marketing director..." },
                { id: "input", label: "Input Data", type: "textarea", placeholder: "Enter raw data to process..." }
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
                } else {
                    input = document.createElement('input');
                    input.type = field.type;
                }
                input.id = `input_${field.id}`;
                input.placeholder = field.placeholder;

                group.appendChild(label);
                group.appendChild(input);
                formContainer.appendChild(group);
            });

            responseContainer.style.display = 'none';
            responseText.innerText = '';
            modal.style.display = 'flex';
        });
    });

    closeBtn.onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

    triggerAgentBtn.addEventListener('click', async () => {
        const config = agentConfigs[currentAgent] || { url: `${N8N_WEBHOOK_BASE_URL}/generic` };

        // Collect data
        let payload = {};
        const inputs = formContainer.querySelectorAll('input, textarea');
        inputs.forEach(inp => {
            const key = inp.id.replace('input_', '');
            payload[key] = inp.value;
        });

        triggerAgentBtn.innerText = "Running AI Logic...";
        triggerAgentBtn.disabled = true;

        try {
            console.log("Sending to Custom Backend:", config.url, payload);

            const response = await fetch(config.url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const data = await response.json();
                responseText.innerText = typeof data === 'object' ? data.aiOutput || JSON.stringify(data, null, 2) : data;
            } else {
                throw new Error(`HTTP Error: ${response.status}`);
            }

            responseContainer.style.display = 'block';
        } catch (error) {
            responseText.innerText = `Error: Cannot reach local backend. Is 'node server.js' running?\nDetails: ${error.message}`;
            responseContainer.style.display = 'block';
        } finally {
            triggerAgentBtn.innerText = "Run Agent Workflow";
            triggerAgentBtn.disabled = false;
        }
    });
});
