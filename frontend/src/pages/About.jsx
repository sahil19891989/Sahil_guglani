import { User, Target, Zap } from 'lucide-react';

export default function About() {
  return (
    <div className="min-h-screen px-6 py-12" data-testid="about-page">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight" data-testid="about-title">
            About FinOption Pro
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Empowering traders with professional-grade options analytics and education
          </p>
        </div>

        {/* Founder Section */}
        <div className="glassmorphism rounded-xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
            <div className="aspect-square md:aspect-auto">
              <img
                src="https://customer-assets.emergentagent.com/job_tradesimple/artifacts/tetqkhqd_WhatsApp%20Image%202026-02-07%20at%2011.57.25%20AM.jpeg"
                alt="Sahil Guglani - Founder"
                className="w-full h-full object-cover"
                data-testid="founder-image"
              />
            </div>
            <div className="p-8 md:p-12 flex flex-col justify-center space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-3xl font-bold" data-testid="founder-name">Sahil Guglani</h2>
              </div>
              <p className="text-xl text-muted-foreground">Founder & CEO</p>
              <p className="text-foreground/90 leading-relaxed" data-testid="founder-bio">
                With over a decade of experience in derivatives trading and fintech innovation,
                Sahil founded FinOption Pro to democratize access to professional-grade options
                analytics. His vision is to empower retail traders with the same tools and insights
                that institutional traders use.
              </p>
            </div>
          </div>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glassmorphism rounded-xl p-8 space-y-4" data-testid="vision-card">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-3 rounded-lg">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold">Our Vision</h3>
            </div>
            <p className="text-foreground/90 leading-relaxed">
              To become the world's most trusted platform for options trading education and analytics,
              making complex derivatives accessible to traders at all levels through intuitive technology
              and comprehensive education.
            </p>
          </div>

          <div className="glassmorphism rounded-xl p-8 space-y-4" data-testid="mission-card">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-3 rounded-lg">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold">Our Mission</h3>
            </div>
            <p className="text-foreground/90 leading-relaxed">
              Simplify derivative trading using technology and education. We provide real-time data,
              powerful analytics, and educational resources that help traders make informed decisions
              and manage risk effectively.
            </p>
          </div>
        </div>

        {/* Platform Features */}
        <div className="glassmorphism rounded-xl p-8 md:p-12">
          <h2 className="text-3xl font-bold mb-8 text-center" data-testid="platform-features-title">
            Why Choose FinOption Pro?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3" data-testid="feature-realtime">
              <div className="text-4xl font-bold text-primary">01</div>
              <h3 className="text-xl font-bold">Real-Time Data</h3>
              <p className="text-muted-foreground">
                Live option chain, Greeks, and market data updated in real-time for informed trading decisions.
              </p>
            </div>
            <div className="space-y-3" data-testid="feature-strategies">
              <div className="text-4xl font-bold text-primary">02</div>
              <h3 className="text-xl font-bold">Strategy Builder</h3>
              <p className="text-muted-foreground">
                Visualize risk-reward profiles with interactive payoff diagrams for 7+ popular strategies.
              </p>
            </div>
            <div className="space-y-3" data-testid="feature-education">
              <div className="text-4xl font-bold text-primary">03</div>
              <h3 className="text-xl font-bold">Education First</h3>
              <p className="text-muted-foreground">
                Comprehensive guides covering options basics to advanced strategies and risk management.
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center p-6 glassmorphism rounded-xl" data-testid="stat-users">
            <div className="text-4xl font-black text-primary mb-2">10K+</div>
            <div className="text-sm text-muted-foreground">Active Users</div>
          </div>
          <div className="text-center p-6 glassmorphism rounded-xl" data-testid="stat-strategies">
            <div className="text-4xl font-black text-primary mb-2">7+</div>
            <div className="text-sm text-muted-foreground">Strategies</div>
          </div>
          <div className="text-center p-6 glassmorphism rounded-xl" data-testid="stat-markets">
            <div className="text-4xl font-black text-primary mb-2">3</div>
            <div className="text-sm text-muted-foreground">Markets</div>
          </div>
          <div className="text-center p-6 glassmorphism rounded-xl" data-testid="stat-uptime">
            <div className="text-4xl font-black text-primary mb-2">99.9%</div>
            <div className="text-sm text-muted-foreground">Uptime</div>
          </div>
        </div>
      </div>
    </div>
  );
}
