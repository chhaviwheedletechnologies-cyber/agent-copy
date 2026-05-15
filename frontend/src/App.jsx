import { useState } from "react";

function App() {
  const generateWebsite = async () => {
   console.log("Generating website with the following details:");
    const payload = {
      technology: selectedTech,
      businessName,
      pages,
      brandColor,
    };

    console.log(payload);

    try {

      const response = await fetch(
        "https://compny.app.n8n.cloud/webhook-test/template-design",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      setAiResponse(data.aiOutput);

      alert("Website request sent successfully!");

    } catch (error) {

      console.error(error);

      alert("Error connecting to n8n");

    }

  };

  const [selectedTech, setSelectedTech] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [pages, setPages] = useState("");
  const [brandColor, setBrandColor] = useState("#7c3aed");

  const [aiResponse, setAiResponse] = useState("");

  const technologies = [
    {
      title: "WordPress",
      description: "Best for CMS & Blogs",
    },
    {
      title: "PHP",
      description: "Traditional Backend Website",
    },
    {
      title: "React",
      description: "Modern Dynamic Frontend",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white p-10">

      <h1 className="text-4xl font-bold text-center mb-10">
        AI Website Architect
      </h1>

      <h2 className="text-2xl mb-6 text-center">
        Choose Your Technology
      </h2>

      <div className="grid md:grid-cols-3 gap-6">

        {technologies.map((tech) => (

          <div
            key={tech.title}
            onClick={() => setSelectedTech(tech.title)}
            className={`
              border rounded-2xl p-6 cursor-pointer transition-all
              ${selectedTech === tech.title
                ? "border-purple-500 bg-purple-500/20"
                : "border-gray-700 hover:border-purple-500"
              }
            `}
          >

            <h3 className="text-2xl font-semibold mb-3">
              {tech.title}
            </h3>

            <p className="text-gray-400">
              {tech.description}
            </p>

          </div>

        ))}

      </div>

      {selectedTech && (

        <div className="mt-12 max-w-3xl mx-auto bg-zinc-900 p-8 rounded-2xl border border-zinc-700">

          <h2 className="text-3xl font-bold mb-6 text-center">
            Website Details
          </h2>

          <div className="space-y-6">

            {/* Business Name */}
            <div>
              <label className="block mb-2 text-lg">
                Business Name / Website Topic
              </label>
              <input
                type="text"
                placeholder="e.g. LuxeCuts - Premium Barber Shop"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full p-4 rounded-xl bg-black border border-zinc-700 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Pages */}
            <div>
              <label className="block mb-2 text-lg">
                Pages to Generate
              </label>

              <input
                type="text"
                placeholder="Home, About, Services, Contact"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="w-full p-4 rounded-xl bg-black border border-zinc-700 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Brand Color */}
            <div>
              <label className="block mb-2 text-lg">
                Primary Brand Color
              </label>

              <input
                type="color"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                className="w-24 h-14 rounded-lg border border-zinc-700 bg-black"
              />
            </div>

            {/* Logo Upload */}
            <div>
              <label className="block mb-2 text-lg">
                Upload Your Logo
              </label>

              <input
                type="file"
                className="w-full p-3 rounded-xl bg-black border border-zinc-700"
              />
            </div>

            {/* AI Response */}
            {aiResponse && (

              <div className="mt-10 bg-black border border-purple-500 rounded-2xl p-6">

                <h2 className="text-3xl font-bold mb-4">
                  Generated Website Code
                </h2>

                <pre className="whitespace-pre-wrap text-green-400 overflow-auto text-sm">
                  {aiResponse}
                </pre>

              </div>

            )}

            {/* Button */}
            <button
              onClick={generateWebsite}
              className="w-full bg-purple-600 hover:bg-purple-700 transition-all p-4 rounded-xl text-xl font-semibold"
            >
              ✦ Generate Website
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;