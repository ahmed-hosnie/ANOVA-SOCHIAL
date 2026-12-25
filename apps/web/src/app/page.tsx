'use client';

import { useEffect, useState } from 'react';
import { Heart, Home, Compass, MessageCircle, Bell, Plus, Sun, Moon, LogOut, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Post = { id: string; body: string; created_at: string; author_id: string; profiles?: { username: string; display_name: string } | null; likes?: { user_id: string }[] };

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [user, setUser] = useState<any>(null);
  const [body, setBody] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [mode, setMode] = useState<'login'|'signup'>('login');
  const [light, setLight] = useState(false);
  const [message, setMessage] = useState('');

  async function load() {
    if (!supabase) return;
    const { data } = await supabase.from('posts').select('id,body,created_at,author_id,profiles(username,display_name),likes(user_id)').order('created_at', { ascending: false }).limit(40);
    setPosts((data as any) || []);
  }
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    load();
    const channel = supabase.channel('nova-feed').on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, load).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function authenticate() {
    if (!supabase) return;
    setMessage('');
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email, password, options: { data: { username, display_name: username || 'NOVA User' } } })
      : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) setMessage(result.error.message);
    else { setUser(result.data.user); setMessage(mode === 'signup' ? 'Check your email to confirm your account.' : 'Welcome back.'); }
  }
  async function publish() {
    if (!supabase || !user || !body.trim()) return;
    const { error } = await supabase.from('posts').insert({ author_id: user.id, body: body.trim() });
    if (error) setMessage(error.message); else { setBody(''); load(); }
  }
  async function toggleLike(post: Post) {
    if (!supabase || !user) { setMessage('Sign in to like posts.'); return; }
    const liked = post.likes?.some(x => x.user_id === user.id);
    const query = supabase.from('likes');
    const result = liked ? await query.delete().eq('post_id', post.id).eq('user_id', user.id) : await query.insert({ post_id: post.id, user_id: user.id });
    if (result.error) setMessage(result.error.message); else load();
  }
  const shell = light ? 'bg-slate-100 text-slate-900' : 'bg-[#09090f] text-slate-100';
  const panel = light ? 'bg-white border-slate-200' : 'bg-[#12121c] border-white/10';
  if (!supabase) return <main className="min-h-screen grid place-items-center p-6"><div className="max-w-lg rounded-3xl border border-white/10 bg-[#12121c] p-8"><h1 className="text-3xl font-black">NOVA</h1><p className="mt-3 text-slate-400">Add your Supabase URL and anon key to <code>.env.local</code>, then restart the server.</p></div></main>;

  return <main className={`min-h-screen ${shell} transition-colors`}>
    <header className={`sticky top-0 z-10 border-b backdrop-blur-xl ${light ? 'bg-white/85 border-slate-200' : 'bg-[#09090f]/85 border-white/10'}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 text-xl font-black text-white">N</div><div><div className="text-xl font-black tracking-tight">NOVA</div><div className="text-[10px] uppercase tracking-[.28em] text-violet-400">Social universe</div></div></div>
        <div className="hidden items-center gap-7 text-sm md:flex"><a className="text-violet-400">Home</a><a className="opacity-60">Explore</a><a className="opacity-60">Messages</a></div>
        <div className="flex items-center gap-2"><button onClick={() => setLight(!light)} className="rounded-xl border border-current/10 p-2" aria-label="Toggle theme">{light ? <Moon size={18}/> : <Sun size={18}/>}</button>{user ? <button onClick={async()=>{await supabase.auth.signOut();setUser(null)}} className="rounded-xl border border-current/10 p-2" aria-label="Sign out"><LogOut size={18}/></button> : <span className="text-xs text-slate-400">Guest mode</span>}</div>
      </div>
    </header>
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-7 lg:grid-cols-[220px_minmax(0,1fr)_260px]">
      <aside className="hidden space-y-2 lg:block"><div className={`rounded-2xl border p-4 ${panel}`}><p className="mb-4 text-xs font-bold uppercase tracking-widest opacity-40">Workspace</p>{[[Home,'Home'],[Compass,'Explore'],[MessageCircle,'Messages'],[Bell,'Notifications']].map(([Icon,label]:any)=><div key={label} className="mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm opacity-75"><Icon size={18}/>{label}</div>)}</div><div className="rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 p-4 text-white"><Sparkles/><p className="mt-3 font-bold">Your space. Your people.</p><p className="mt-1 text-xs text-white/70">Share ideas and discover new perspectives.</p></div></aside>
      <section className="min-w-0 space-y-5">
        <div className="rounded-3xl bg-gradient-to-r from-violet-700 via-indigo-600 to-cyan-600 p-[1px]"><div className={`rounded-[23px] p-6 ${light ? 'bg-white' : 'bg-[#11111b]'}`}><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.2em] text-violet-400"><Sparkles size={15}/> Welcome to NOVA</div><h1 className="mt-3 text-3xl font-black md:text-4xl">Your world, <span className="text-violet-400">connected.</span></h1><p className="mt-2 max-w-lg text-sm opacity-60">A fresh space to share what matters, find your community, and stay in the loop.</p></div></div>
        {!user && <div className={`rounded-2xl border p-5 ${panel}`}><div className="mb-4 flex gap-4"><button onClick={()=>setMode('login')} className={mode==='login'?'font-bold text-violet-400':'opacity-50'}>Sign in</button><button onClick={()=>setMode('signup')} className={mode==='signup'?'font-bold text-violet-400':'opacity-50'}>Create account</button></div><div className="grid gap-3 sm:grid-cols-2"><input className="rounded-xl border border-current/10 bg-transparent px-4 py-3 text-sm" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/><input className="rounded-xl border border-current/10 bg-transparent px-4 py-3 text-sm" placeholder="Password (min. 6 characters)" type="password" value={password} onChange={e=>setPassword(e.target.value)}/>{mode==='signup'&&<input className="rounded-xl border border-current/10 bg-transparent px-4 py-3 text-sm sm:col-span-2" placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)}/>}</div><button onClick={authenticate} className="mt-3 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-500">{mode==='signup'?'Create account':'Sign in'}</button>{message&&<p className="mt-3 text-xs text-amber-400">{message}</p>}</div>}
        {user && <div className={`rounded-2xl border p-5 ${panel}`}><div className="mb-3 flex items-center gap-2 text-sm font-bold"><Plus size={17} className="text-violet-400"/> Create a post</div><textarea value={body} onChange={e=>setBody(e.target.value)} maxLength={2000} placeholder="What's happening in your world?" className="min-h-24 w-full resize-y bg-transparent text-sm outline-none placeholder:opacity-40"/><div className="mt-3 flex items-center justify-between"><span className="text-xs opacity-40">{body.length}/2000</span><button onClick={publish} disabled={!body.trim()} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40">Publish</button></div></div>}
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Community feed</h2><span className="text-xs opacity-40">Latest posts</span></div>
        {posts.length===0 && <div className={`rounded-2xl border p-8 text-center ${panel}`}><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet-500/15 text-violet-400"><Sparkles/></div><h3 className="mt-4 font-bold">Your feed starts here</h3><p className="mt-1 text-sm opacity-50">Sign in and publish the first NOVA post.</p></div>}
        {posts.map(post=><article key={post.id} className={`rounded-2xl border p-5 ${panel}`}><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 font-bold text-white">{(post.profiles?.display_name||'N')[0]?.toUpperCase()}</div><div><p className="text-sm font-bold">{post.profiles?.display_name||'NOVA member'}</p><p className="text-xs opacity-40">@{post.profiles?.username||'member'} · {new Date(post.created_at).toLocaleString()}</p></div></div><p className="mt-4 whitespace-pre-wrap text-sm leading-7">{post.body}</p><div className="mt-4 border-t border-current/10 pt-3"><button onClick={()=>toggleLike(post)} className="flex items-center gap-2 text-sm opacity-70 hover:text-pink-400"><Heart size={17} className={post.likes?.some(x=>x.user_id===user?.id)?'fill-pink-500 text-pink-500':''}/>{post.likes?.length||0} Likes</button></div></article>)}
      </section>
      <aside className="hidden space-y-4 lg:block"><div className={`rounded-2xl border p-5 ${panel}`}><p className="text-xs font-bold uppercase tracking-widest opacity-40">About NOVA</p><h3 className="mt-3 font-bold">A better social space.</h3><p className="mt-2 text-sm leading-6 opacity-55">Built around meaningful sharing, safer communities, and thoughtful discovery.</p></div><div className={`rounded-2xl border p-5 ${panel}`}><p className="text-xs font-bold uppercase tracking-widest opacity-40">Coming next</p><ul className="mt-3 space-y-3 text-sm opacity-70"><li>✦ Direct messaging</li><li>✦ Stories & short videos</li><li>✦ Groups and communities</li><li>✦ AI discovery assistant</li></ul></div><p className="px-2 text-xs opacity-30">© 2026 NOVA Social</p></aside>
    </div>
  </main>;
}
