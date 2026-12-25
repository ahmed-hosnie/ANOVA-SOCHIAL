import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, TextInput, Pressable, FlatList, StyleSheet, StatusBar } from 'react-native';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = url && key ? createClient(url, key) : null;

export default function App() {
  const [posts, setPosts] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [body, setBody] = useState('');
  const [user, setUser] = useState<any>(null);
  const [notice, setNotice] = useState('Your world, connected.');

  async function load() {
    if (!supabase) return;
    const { data, error } = await supabase.from('posts').select('id,body,created_at,profiles(username,display_name),likes(user_id)').order('created_at', { ascending: false }).limit(30);
    if (error) setNotice(error.message); else setPosts(data || []);
  }
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    load();
  }, []);
  async function signIn() {
    if (!supabase) return;
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setNotice(error.message); else { setUser(data.user); setNotice('Welcome to NOVA'); }
  }
  async function publish() {
    if (!supabase || !user || !body.trim()) return;
    const { error } = await supabase.from('posts').insert({ author_id: user.id, body: body.trim() });
    if (error) setNotice(error.message); else { setBody(''); load(); }
  }
  return <SafeAreaView style={s.screen}><StatusBar barStyle="light-content"/><View style={s.header}><View><Text style={s.brand}>NOVA</Text><Text style={s.tag}>SOCIAL UNIVERSE</Text></View><Text style={s.notice}>{notice}</Text></View>
    {!supabase ? <Text style={s.muted}>Configure your Supabase environment variables.</Text> : <>
      {!user && <View style={s.card}><Text style={s.heading}>Sign in</Text><TextInput placeholder="Email" placeholderTextColor="#777" autoCapitalize="none" value={email} onChangeText={setEmail} style={s.input}/><TextInput placeholder="Password" placeholderTextColor="#777" secureTextEntry value={password} onChangeText={setPassword} style={s.input}/><Pressable onPress={signIn} style={s.button}><Text style={s.buttonText}>Sign in</Text></Pressable></View>}
      {user && <View style={s.card}><Text style={s.heading}>Create a post</Text><TextInput placeholder="What's happening?" placeholderTextColor="#777" multiline value={body} onChangeText={setBody} style={[s.input,{height:90}]}/><Pressable onPress={publish} style={s.button}><Text style={s.buttonText}>Publish</Text></Pressable></View>}
      <Text style={s.heading}>Community feed</Text><FlatList data={posts} keyExtractor={p=>p.id} onRefresh={load} refreshing={false} renderItem={({item})=><View style={s.post}><Text style={s.author}>{item.profiles?.display_name || 'NOVA member'} · @{item.profiles?.username || 'member'}</Text><Text style={s.postBody}>{item.body}</Text><Text style={s.muted}>{item.likes?.length || 0} likes</Text></View>}/>
    </>}
  </SafeAreaView>;
}
const s = StyleSheet.create({screen:{flex:1,backgroundColor:'#09090f',padding:18,paddingTop:26},header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:26},brand:{color:'#fff',fontSize:28,fontWeight:'900',letterSpacing:2},tag:{color:'#a78bfa',fontSize:9,letterSpacing:3},notice:{color:'#9ca3af',fontSize:11,maxWidth:150,textAlign:'right'},card:{backgroundColor:'#151522',borderColor:'#29293b',borderWidth:1,borderRadius:18,padding:16,marginBottom:22},heading:{color:'#fff',fontSize:18,fontWeight:'800',marginBottom:12},input:{color:'#fff',backgroundColor:'#0d0d16',borderWidth:1,borderColor:'#303044',borderRadius:12,padding:12,marginBottom:10},button:{backgroundColor:'#7c3aed',padding:13,borderRadius:12,alignItems:'center'},buttonText:{color:'#fff',fontWeight:'800'},post:{backgroundColor:'#151522',borderWidth:1,borderColor:'#29293b',padding:16,borderRadius:16,marginBottom:12},author:{color:'#c4b5fd',fontWeight:'700',marginBottom:10},postBody:{color:'#f3f4f6',fontSize:15,lineHeight:23,marginBottom:12},muted:{color:'#888',fontSize:12}});
