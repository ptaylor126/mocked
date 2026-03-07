const examples = [
  { bg: "#F5F2EB", device: "apple", color: "Natural", darkText: true },
  { bg: "#1ABC9C", device: "apple", color: "White", darkText: false },
  { bg: "#1A1A1A", device: "android", color: "Obsidian", darkText: false },
  { bg: "#A17FFF", device: "android", color: "Pink Quartz", darkText: false },
];

export default function LandingExamples() {
  return (
    <section className="py-24 px-6 bg-neutral-900/50">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4">
          Beautiful output, every time
        </h2>
        <p className="text-neutral-400 text-center mb-16 max-w-lg mx-auto">
          Choose from Apple and Android device frames with multiple color
          variants. Pick any background color.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {examples.map((ex, i) => (
            <div
              key={i}
              className="aspect-[9/16] rounded-xl overflow-hidden flex items-center justify-center"
              style={{ backgroundColor: ex.bg }}
            >
              <div
                className={`w-[70%] aspect-[9/19] rounded-[1.5rem] border-2 ${
                  ex.darkText ? "border-neutral-300" : "border-neutral-600"
                } flex items-center justify-center`}
                style={{
                  backgroundColor:
                    ex.device === "apple" ? "#111" : "#1a1a1a",
                }}
              >
                <span
                  className={`text-xs ${
                    ex.darkText ? "text-neutral-600" : "text-neutral-400"
                  }`}
                >
                  {ex.device === "apple" ? "iPhone" : "Android"} ·{" "}
                  {ex.color}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
