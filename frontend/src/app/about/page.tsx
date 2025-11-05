export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-6">About CyberSec Blog</h1>

        <div className="prose prose-lg dark:prose-invert">
          <p className="text-xl text-muted-foreground mb-8">
            Your premier source for AI-powered cybersecurity intelligence, threat
            analysis, and security research.
          </p>

          <h2>Our Mission</h2>
          <p>
            We leverage cutting-edge artificial intelligence to aggregate, analyze,
            and synthesize cybersecurity information from trusted sources worldwide.
            Our goal is to provide security professionals, researchers, and
            enthusiasts with timely, accurate, and actionable intelligence.
          </p>

          <h2>How It Works</h2>
          <p>
            Our AI-powered platform continuously monitors and analyzes:
          </p>
          <ul>
            <li>Security news from leading publications</li>
            <li>CVE databases for new vulnerabilities</li>
            <li>Academic research papers</li>
            <li>Threat intelligence feeds</li>
          </ul>

          <p>
            Advanced language models process this information to generate:
          </p>
          <ul>
            <li>Concise summaries of complex security topics</li>
            <li>In-depth analysis of threats and vulnerabilities</li>
            <li>Weekly briefings on the threat landscape</li>
            <li>Contextual insights on emerging attack vectors</li>
          </ul>

          <h2>Quality Assurance</h2>
          <p>
            While our content is AI-generated, every article undergoes human review
            before publication to ensure accuracy, relevance, and quality. Our
            human-in-the-loop approach combines the scale of automation with the
            discernment of experienced security professionals.
          </p>

          <h2>Stay Updated</h2>
          <p>
            Browse by category, search for specific topics, or explore our weekly
            briefings to stay informed about the latest developments in
            cybersecurity.
          </p>

          <div className="mt-12 p-6 rounded-xl bg-muted/50 border">
            <h3 className="text-lg font-semibold mb-2">Disclaimer</h3>
            <p className="text-sm text-muted-foreground">
              This blog uses AI to generate content summaries and analysis. While
              we strive for accuracy, always verify critical information with
              original sources. Content is for informational purposes only and
              should not be considered professional security advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
