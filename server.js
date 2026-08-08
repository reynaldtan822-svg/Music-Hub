import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import {fileURLToPath} from 'url';
dotenv.config();
const app=express(),PORT=process.env.PORT||3000,KEY=process.env.YOUTUBE_API_KEY=AIzaSyCL24kjOEM35bBHTk-H-6R7uRV4iFvHd18;
const dir=path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.join(dir,'../frontend')));
app.get('/api/search',async(req,res)=>{
 try{
  if(!KEY)return res.status(500).json({error:'YOUTUBE_API_KEY is not configured.'});
  const q=String(req.query.q||'').trim();if(!q)return res.status(400).json({error:'Missing query.'});
  const u=new URL('https://www.googleapis.com/youtube/v3/search');
  u.searchParams.set('part','snippet');u.searchParams.set('q',q);u.searchParams.set('type','video');u.searchParams.set('maxResults','12');u.searchParams.set('key',KEY);
  const rr=await fetch(u),d=await rr.json();if(!rr.ok)return res.status(rr.status).json({error:d?.error?.message||'YouTube API error'});
  const ids=d.items.map(x=>x.id.videoId).filter(Boolean).join(','),dur={};
  if(ids){const v=new URL('https://www.googleapis.com/youtube/v3/videos');v.searchParams.set('part','contentDetails');v.searchParams.set('id',ids);v.searchParams.set('key',KEY);const vd=await(await fetch(v)).json();for(const x of vd.items||[])dur[x.id]=parseISO(x.contentDetails.duration)}
  res.json({items:d.items.map(x=>({videoId:x.id.videoId,title:x.snippet.title,channelTitle:x.snippet.channelTitle,thumbnail:x.snippet.thumbnails?.high?.url||x.snippet.thumbnails?.medium?.url||x.snippet.thumbnails?.default?.url||'',duration:dur[x.id.videoId]||0}))});
 }catch(e){res.status(500).json({error:e.message})}
});
function parseISO(s){const m=s.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0}
app.listen(PORT,()=>console.log(`MusicHub: http://localhost:${PORT}`));
