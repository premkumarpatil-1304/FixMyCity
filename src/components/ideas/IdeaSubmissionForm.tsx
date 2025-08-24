import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { IdeaCategory } from '@/types';
import { ideasAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const categories: { value: IdeaCategory; label: string; description: string }[] = [
  { value: 'waste', label: 'Waste Management', description: 'Garbage collection, recycling, cleanup' },
  { value: 'potholes', label: 'Road Repairs', description: 'Potholes, road conditions, pavement' },
  { value: 'health', label: 'Public Health', description: 'Healthcare access, wellness programs' },
  { value: 'transport', label: 'Transportation', description: 'Public transit, traffic, accessibility' },
  { value: 'parks', label: 'Parks & Recreation', description: 'Green spaces, playgrounds, facilities' },
  { value: 'safety', label: 'Public Safety', description: 'Security, lighting, emergency services' },
  { value: 'environment', label: 'Environment', description: 'Air quality, sustainability, conservation' },
  { value: 'infrastructure', label: 'Infrastructure', description: 'Utilities, buildings, public works' },
];

export const IdeaSubmissionForm = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<IdeaCategory | ''>('');
  const [location, setLocation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) return;

    setIsLoading(true);
    try {
      await ideasAPI.createIdea({
        title,
        description,
        category,
        location: location || undefined,
      });
      
      toast({
        title: "Idea submitted!",
        description: "Your civic improvement idea has been shared with the community.",
      });
      
      navigate('/ideas');
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: "Please check your information and try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4">
      <div className="container mx-auto max-w-2xl pt-8">
        <Card className="shadow-civic-lg bg-gradient-card">
          <CardHeader>
            <CardTitle className="text-2xl">Submit a Civic Idea</CardTitle>
            <CardDescription>
              Share your ideas for improving our community. Your voice matters in making our city better.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Idea Title *</Label>
                <Input
                  id="title"
                  placeholder="Brief, descriptive title for your idea"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  minLength={5}
                  maxLength={200}
                />
                <p className="text-xs text-muted-foreground">
                  {title.length}/200 characters
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={category} onValueChange={(value) => setCategory(value as IdeaCategory)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border shadow-civic-md">
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        <div>
                          <div className="font-medium">{cat.label}</div>
                          <div className="text-xs text-muted-foreground">{cat.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location (Optional)</Label>
                <Input
                  id="location"
                  placeholder="Specific location or area (e.g., Main Street, Central Park)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  maxLength={200}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your idea in detail. What problem does it solve? How would it benefit the community?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={6}
                />
                <p className="text-xs text-muted-foreground">
                  {description.length}/2000 characters
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/ideas')}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="flex-1 bg-gradient-accent hover:bg-accent-hover"
                  disabled={isLoading || !title || !description || !category}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Idea
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};