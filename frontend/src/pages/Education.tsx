import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { BookOpen, Search, Bookmark, BookmarkCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const Education = () => {
  const { user } = useAuth();
  const [articles, setArticles] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('education_content').select('*').eq('published', true).order('created_at', { ascending: false }).then(({ data }) => setArticles(data || []));
    if (user) {
      supabase.from('saved_articles').select('education_content_id').eq('profile_id', user.id).then(({ data }) => {
        setSavedIds(new Set((data || []).map(d => d.education_content_id)));
      });
    }
  }, [user]);

  const toggleSave = async (id: string) => {
    if (!user) return;
    if (savedIds.has(id)) {
      await supabase.from('saved_articles').delete().eq('profile_id', user.id).eq('education_content_id', id);
      setSavedIds(prev => { const n = new Set(prev); n.delete(id); return n; });
      toast.success('Removed from saved');
    } else {
      await supabase.from('saved_articles').insert({ profile_id: user.id, education_content_id: id });
      setSavedIds(prev => new Set(prev).add(id));
      toast.success('Article saved!');
    }
  };

  const categories = ['all', ...new Set(articles.map(a => a.category).filter(Boolean))];
  const filtered = articles.filter(a => {
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.summary?.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'all' || a.category === category;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium text-foreground">Education</h1>
        <p className="text-sm text-muted-foreground">Learn about menstrual health, PCOS, and wellness</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles..." className="pl-10" />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={cn("px-3 py-1.5 rounded-full text-xs capitalize wellness-transition",
                category === c ? "bg-primary-foreground text-primary font-medium" : "bg-muted text-muted-foreground")}>
              {c === 'all' ? 'All' : c.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card shadow-card rounded-lg overflow-hidden">
            <div className="p-5 space-y-2 cursor-pointer" onClick={() => setExpanded(expanded === a.id ? null : a.id)}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-md bg-lavender shrink-0"><BookOpen className="h-4 w-4 text-foreground/60" /></div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground">{a.title}</h3>
                    <p className="text-xs text-muted-foreground capitalize mt-0.5">{a.category?.replace('_', ' ')}</p>
                  </div>
                </div>
                <button onClick={e => { e.stopPropagation(); toggleSave(a.id); }} className="text-muted-foreground hover:text-foreground shrink-0">
                  {savedIds.has(a.id) ? <BookmarkCheck className="h-4 w-4 text-primary-foreground" /> : <Bookmark className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-sm text-muted-foreground">{a.summary}</p>
            </div>
            {expanded === a.id && (
              <div className="px-5 pb-5 pt-0">
                <div className="border-t border-border pt-4">
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">{a.content}</p>
                </div>
              </div>
            )}
          </motion.div>
        ))}
        {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No articles found.</p>}
      </div>
    </div>
  );
};

export default Education;
