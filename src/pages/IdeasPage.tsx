import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IdeaCard } from '@/components/ideas/IdeaCard';
import { Idea, IdeaCategory } from '@/types';
import { ideasAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const categories: { value: IdeaCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All Categories' },
  { value: 'waste', label: 'Waste Management' },
  { value: 'potholes', label: 'Road Repairs' },
  { value: 'health', label: 'Public Health' },
  { value: 'transport', label: 'Transportation' },
  { value: 'parks', label: 'Parks & Recreation' },
  { value: 'safety', label: 'Public Safety' },
  { value: 'environment', label: 'Environment' },
  { value: 'infrastructure', label: 'Infrastructure' },
];

export const IdeasPage = () => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<IdeaCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'votes'>('newest');
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    loadIdeas();
  }, []);

  const loadIdeas = async () => {
    try {
      setLoading(true);
      const data = await ideasAPI.getIdeas(0, 50);
      setIdeas(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to load ideas",
        description: "Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedIdeas = ideas
    .filter((idea) => {
      const matchesSearch = idea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           idea.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || idea.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'votes':
          return b.vote_score - a.vote_score;
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Community Ideas</h1>
            <p className="text-muted-foreground">
              Discover and vote on civic improvement ideas from your community
            </p>
          </div>
          
          {user && (
            <Link to="/submit">
              <Button className="bg-gradient-accent hover:bg-accent-hover text-accent-foreground mt-4 md:mt-0">
                <Plus className="h-4 w-4 mr-2" />
                Submit Idea
              </Button>
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="bg-card rounded-lg p-6 mb-8 shadow-civic-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search ideas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as IdeaCategory | 'all')}>
              <SelectTrigger>
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border shadow-civic-md">
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as 'newest' | 'oldest' | 'votes')}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border shadow-civic-md">
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="votes">Most Votes</SelectItem>
              </SelectContent>
            </Select>

            <div className="text-sm text-muted-foreground flex items-center">
              {filteredAndSortedIdeas.length} of {ideas.length} ideas
            </div>
          </div>
        </div>

        {/* Ideas Grid */}
        {filteredAndSortedIdeas.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedIdeas.map((idea, index) => (
              <div 
                key={idea.id} 
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <IdeaCard 
                  idea={idea} 
                  onVoteUpdate={loadIdeas}
                  onDelete={loadIdeas}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">💡</div>
            <h3 className="text-xl font-semibold mb-2">No ideas found</h3>
            <p className="text-muted-foreground mb-6">
              {searchTerm || selectedCategory !== 'all' 
                ? 'Try adjusting your filters or search terms'
                : 'Be the first to share an idea with the community!'
              }
            </p>
            {user && (
              <Link to="/submit">
                <Button className="bg-gradient-accent hover:bg-accent-hover text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Submit Your Idea
                </Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};