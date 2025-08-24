import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Idea } from '@/types';
import { ChevronUp, ChevronDown, MapPin, Calendar, Trash2 } from 'lucide-react';
import { ideasAPI } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface IdeaCardProps {
  idea: Idea;
  onVoteUpdate: () => void;
  onDelete?: () => void;
}

const categoryColors = {
  waste: 'bg-orange-100 text-orange-800',
  potholes: 'bg-gray-100 text-gray-800',
  health: 'bg-red-100 text-red-800',
  transport: 'bg-blue-100 text-blue-800',
  parks: 'bg-green-100 text-green-800',
  safety: 'bg-yellow-100 text-yellow-800',
  environment: 'bg-emerald-100 text-emerald-800',
  infrastructure: 'bg-purple-100 text-purple-800',
};

export const IdeaCard = ({ idea, onVoteUpdate, onDelete }: IdeaCardProps) => {
  const [isVoting, setIsVoting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleVote = async (voteType: 'upvote' | 'downvote') => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Please login",
        description: "You need to be logged in to vote on ideas.",
      });
      return;
    }

    setIsVoting(true);
    try {
      await ideasAPI.voteOnIdea(idea.id, voteType);
      onVoteUpdate();
      toast({
        title: "Vote recorded",
        description: `You ${voteType}d this idea.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Vote failed",
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this idea?')) return;
    
    try {
      await ideasAPI.deleteIdea(idea.id);
      onDelete?.();
      toast({
        title: "Idea deleted",
        description: "Your idea has been removed.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: "Could not delete the idea. Please try again.",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const canDelete = user && (user.id === idea.creator_id || user.is_admin);

  return (
    <Card className="bg-gradient-card shadow-civic-md hover:shadow-civic-lg transition-all duration-200 animate-fade-in">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2 line-clamp-2">{idea.title}</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>by {idea.creator_name}</span>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(idea.created_at)}
              </div>
            </div>
          </div>
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Badge className={categoryColors[idea.category] || 'bg-gray-100 text-gray-800'}>
            {idea.category.charAt(0).toUpperCase() + idea.category.slice(1)}
          </Badge>
          {idea.location && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="truncate max-w-32">{idea.location}</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="pb-4">
        <p className="text-foreground leading-relaxed line-clamp-3">
          {idea.description}
        </p>
      </CardContent>

      <CardFooter className="pt-0 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleVote('upvote')}
            disabled={isVoting}
            className="text-civic-vote-up hover:bg-civic-vote-up/10 hover:text-civic-vote-up"
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          
          <span className={`font-semibold text-sm px-2 ${
            idea.vote_score > 0 ? 'text-civic-vote-up' : 
            idea.vote_score < 0 ? 'text-civic-vote-down' : 
            'text-muted-foreground'
          }`}>
            {idea.vote_score}
          </span>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleVote('downvote')}
            disabled={isVoting}
            className="text-civic-vote-down hover:bg-civic-vote-down/10 hover:text-civic-vote-down"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>

        <Badge variant="outline" className="text-civic-status">
          {idea.status}
        </Badge>
      </CardFooter>
    </Card>
  );
};