import { createSeoController } from '../controllers/seoController.js';
import { normalPages } from '../seeds/normalPages.js';
export function registerSeoRoutes(app,{db,col,authenticate,admin}) {
 const c=createSeoController({db,col});
 app.get('/api/seo',async(req,res)=>{const p=req.query.path||'/';const doc=await db.collection('seo_pages').findOne({path:p},{projection:{_id:0}});res.json(doc||null)});
 app.get('/api/admin/seo/pages',authenticate,admin,c.list);
 app.put('/api/admin/seo/pages',authenticate,admin,c.save);
 app.delete('/api/admin/seo/pages/:path',authenticate,admin,c.remove);
 app.get('/api/admin/seo/tags',authenticate,admin,c.tags);
 app.put('/api/admin/seo/tags',authenticate,admin,c.saveTags);
 app.get('/api/admin/seo/seed',authenticate,admin,async(_req,res)=>{let count=0;for(const p of normalPages){await db.collection('seo_pages').updateOne({path:p.path},{$setOnInsert:{...p,canonicalUrl:`${(process.env.SITE_URL||'').replace(/\/$/,'')}${p.path}`,created_at:new Date().toISOString()}},{upsert:true});count++}res.json({ok:true,seeded:count})});
}
