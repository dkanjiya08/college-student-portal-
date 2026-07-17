import React, { useState } from 'react';
import { ForumPost, StudyGroup } from '../types';
import { Users, MessageSquare, Heart, Plus, Tag, Share2, CornerDownRight, Play, ExternalLink, HelpCircle, Video } from 'lucide-react';
import { motion } from 'motion/react';

interface CollabTabProps {
  posts: ForumPost[];
  groups: StudyGroup[];
  userEmail: string;
  onAddPost: (title: string, content: string, tags: string[]) => Promise<void>;
  onReplyPost: (postId: string, content: string) => Promise<void>;
  onLikePost: (postId: string) => Promise<void>;
}

export default function CollabTab({
  posts,
  groups,
  userEmail,
  onAddPost,
  onReplyPost,
  onLikePost
}: CollabTabProps) {
  // Adding state controllers
  const [isOpenAddPost, setIsOpenAddPost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTagsStr, setNewPostTagsStr] = useState('');

  // Active expanded thread for replies
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Filtering forum posts by tag
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const allForumTags = Array.from(new Set(posts.flatMap(p => p.tags)));

  const filteredPosts = posts.filter(post => {
    return selectedTag === 'all' || post.tags.includes(selectedTag);
  });

  const handleCreatePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const parsedTags = newPostTagsStr
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    await onAddPost(newPostTitle, newPostContent, parsedTags);
    
    setNewPostTitle('');
    setNewPostContent('');
    setNewPostTagsStr('');
    setIsOpenAddPost(false);
  };

  const handleReplySubmit = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    await onReplyPost(postId, replyText);
    setReplyText('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      
      {/* LEFT 2/3: COLLABORATION DISCUSSION FORUM */}
      <div className="space-y-6 lg:col-span-2">
        {/* Forum Header with Tag Filter list */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-md font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-500" />
                Peer Discussion Forum
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Share syllabus notes, collaborate on exercises, and get homework questions answered.</p>
            </div>

            <button
              onClick={() => setIsOpenAddPost(!isOpenAddPost)}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              Start New Thread
            </button>
          </div>

          {/* Tags list */}
          <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-gray-50 dark:border-gray-850/60">
            <button
              onClick={() => setSelectedTag('all')}
              className={`text-[10px] px-2.5 py-1 rounded-full font-bold transition-colors uppercase font-mono ${
                selectedTag === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-150 dark:bg-gray-800 text-gray-500 dark:text-gray-300 hover:bg-gray-250'
              }`}
            >
              All Threads
            </button>
            {allForumTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`text-[10px] px-2.5 py-1 rounded-full font-bold transition-colors uppercase font-mono ${
                  selectedTag === tag 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-300 hover:bg-gray-200'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Start New Post Drawer */}
        {isOpenAddPost && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-blue-100 dark:border-blue-900/40 shadow-sm space-y-4"
          >
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
              <h4 className="font-display font-bold text-sm text-gray-900 dark:text-white">Create New Discussion Thread</h4>
              <button onClick={() => setIsOpenAddPost(false)} className="text-xs text-gray-400 hover:text-gray-600 font-semibold">Cancel</button>
            </div>

            <form onSubmit={handleCreatePostSubmit} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Thread Subject Title</label>
                <input
                  type="text"
                  required
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  placeholder="e.g., Struggling with eigenvectors character equation calculations..."
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Your Question / Collaborative Context</label>
                <textarea
                  required
                  rows={4}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Draft your thoughts, explain what questions are tripping you up, or share class notes resources links..."
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-500">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={newPostTagsStr}
                  onChange={(e) => setNewPostTagsStr(e.target.value)}
                  placeholder="e.g., linear-algebra, homework1, finals-revision"
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 text-center text-white bg-blue-600 hover:bg-blue-700 font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Publish Conversation Thread
              </button>
            </form>
          </motion.div>
        )}

        {/* Forum thread cards list */}
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {filteredPosts.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-16 text-center rounded-2xl text-gray-400 text-xs">
              <MessageSquare className="w-10 h-10 mx-auto mb-2 text-gray-300 dark:text-gray-700" />
              No conversation threads on this topic yet.<br />Be the first to start a discussion!
            </div>
          ) : (
            filteredPosts.map(post => {
              const isExpanded = expandedPostId === post.id;
              const hasLiked = post.likedBy.includes(userEmail);

              return (
                <div
                  key={post.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4 hover:border-gray-200 transition-colors"
                >
                  {/* Card author header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={post.authorAvatar} alt="Avatar" className="w-8 h-8 rounded-full border border-gray-100 dark:border-gray-800" />
                      <div>
                        <div className="text-xs font-bold text-gray-850 dark:text-gray-200">{post.authorName}</div>
                        <span className="text-[9px] text-gray-400 font-mono">
                          {new Date(post.timestamp).toLocaleDateString()} @ {new Date(post.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      {post.tags.map(t => (
                        <span key={t} className="text-[9px] font-mono font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-950/40 px-2 py-0.5 rounded-md">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Body text */}
                  <div className="space-y-1.5">
                    <h4 className="text-sm font-bold text-gray-950 dark:text-white leading-snug">
                      {post.title}
                    </h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line font-sans">
                      {post.content}
                    </p>
                  </div>

                  {/* Interactive likes & replies stats */}
                  <div className="flex items-center gap-4 text-[10px] font-mono font-bold text-gray-400 pt-3 border-t border-gray-50 dark:border-gray-850/65">
                    {/* Likes */}
                    <button
                      onClick={() => onLikePost(post.id)}
                      className={`flex items-center gap-1 transition-colors hover:text-red-500 cursor-pointer ${hasLiked ? 'text-red-500' : 'text-gray-400'}`}
                    >
                      <Heart className={`w-4 h-4 ${hasLiked ? 'fill-red-500 text-red-500' : ''}`} />
                      <span>{post.likes} Endorsements</span>
                    </button>

                    {/* Replies button */}
                    <button
                      onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                      className="flex items-center gap-1 hover:text-blue-500 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.replies.length} Replies</span>
                    </button>
                  </div>

                  {/* Expanded comments replies */}
                  {isExpanded && (
                    <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-850 pl-3">
                      <div className="space-y-3">
                        {post.replies.map(rep => (
                          <div key={rep.id} className="flex gap-3 text-xs leading-relaxed">
                            <img src={rep.authorAvatar} alt="Author" className="w-6 h-6 rounded-full border shrink-0 mt-0.5" />
                            <div className="space-y-0.5 bg-gray-50 dark:bg-gray-950/30 p-2.5 rounded-2xl flex-1 border border-gray-100/50 dark:border-gray-850">
                              <div className="flex justify-between items-center text-[10px] text-gray-400">
                                <span className="font-bold text-gray-850 dark:text-gray-200">{rep.authorName}</span>
                                <span className="font-mono">{new Date(rep.timestamp).toLocaleDateString()}</span>
                              </div>
                              <p className="text-gray-600 dark:text-gray-300 font-sans mt-0.5">{rep.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add Reply Form */}
                      <form onSubmit={(e) => handleReplySubmit(e, post.id)} className="flex gap-2 text-xs pt-1">
                        <input
                          type="text"
                          required
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Draft a peer reply response..."
                          className="flex-1 p-2 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-white"
                        />
                        <button
                          type="submit"
                          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                          Comment
                        </button>
                      </form>
                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT 1/3: ACTIVE STUDY ROOMS */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-5">
        <div>
          <h3 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-5.5 h-5.5 text-blue-500" />
            Group Study Rooms
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Jump into active audio & video discussion tables with peer classmates.</p>
        </div>

        <div className="space-y-3.5">
          {groups.map(grp => (
            <div
              key={grp.id}
              className="p-4 bg-gray-50 dark:bg-gray-950 border border-gray-100 dark:border-gray-850 rounded-2xl space-y-3 relative overflow-hidden"
            >
              {/* Green indicator glow */}
              {grp.activeVideoCall && (
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full translate-x-12 -translate-y-12 animate-pulse" />
              )}

              <div className="space-y-1.5 z-10 relative">
                <div className="flex justify-between items-start gap-4">
                  <h4 className="text-sm font-bold text-gray-950 dark:text-white leading-tight">{grp.name}</h4>
                  {grp.activeVideoCall && (
                    <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wide">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      Live Table
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-normal font-sans">{grp.description}</p>
              </div>

              <div className="flex justify-between items-center pt-2.5 border-t border-gray-100 dark:border-gray-900 z-10 relative">
                <span className="text-[10px] font-mono font-bold text-blue-500 uppercase">{grp.subject}</span>
                
                <button
                  onClick={() => alert(`Simulating joint connection to "${grp.name}". Enjoy collaboration!`)}
                  className={`text-[10px] font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer ${
                    grp.activeVideoCall 
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700' 
                      : 'bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-300'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  {grp.activeVideoCall ? 'Join Call' : 'Enter Room'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
