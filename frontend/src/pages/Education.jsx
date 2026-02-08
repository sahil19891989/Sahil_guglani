import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { BookOpen, TrendingUp, Shield, GraduationCap } from 'lucide-react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Education() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const response = await axios.get(`${API}/education/articles`);
      setArticles(response.data);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Beginner': <BookOpen className="h-5 w-5" />,
      'Intermediate': <TrendingUp className="h-5 w-5" />,
      'Advanced': <Shield className="h-5 w-5" />
    };
    return icons[category] || <GraduationCap className="h-5 w-5" />;
  };

  return (
    <div className="min-h-screen px-6 py-12" data-testid="education-page">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight" data-testid="education-title">
            Options Trading Education
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Master options trading with our comprehensive guides covering everything from basics to advanced strategies
          </p>
        </div>

        {/* Articles Grid */}
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading articles...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {articles.map((article) => (
              <div
                key={article.id}
                className="glassmorphism rounded-xl p-6 hover:border-primary/50 transition-all space-y-4"
                data-testid={`article-${article.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-primary/10 p-2 rounded-lg text-primary">
                      {getCategoryIcon(article.category)}
                    </div>
                    <span className="text-xs font-medium text-primary px-3 py-1 bg-primary/10 rounded-full">
                      {article.category}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-2xl font-bold mb-2" data-testid={`article-title-${article.id}`}>
                    {article.title}
                  </h3>
                  <p className="text-muted-foreground" data-testid={`article-description-${article.id}`}>
                    {article.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-border">
                  <p className="text-sm text-foreground/80 leading-relaxed" data-testid={`article-content-${article.id}`}>
                    {article.content.substring(0, 200)}...
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="glassmorphism rounded-xl p-12 text-center space-y-4">
          <h2 className="text-3xl font-bold">Ready to Apply What You've Learned?</h2>
          <p className="text-muted-foreground">Start analyzing options with our powerful dashboard</p>
        </div>
      </div>
    </div>
  );
}
