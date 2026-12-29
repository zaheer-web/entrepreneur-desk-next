# Entrepreneur Desk (Next.js)

Local: `npm install`, then `npm run dev` (http://localhost:5173). Production: `npm run build && npm start` (port 5080).

## Deploy
1. GitHub secrets: HOST, USERNAME, PASSWORD, ENV_FILE (poori production .env).
2. VPS: `git clone <repo> /var/www/entrepreneur-desk-next` (Node 22 + pm2).
3. Purana backend band karein: `pm2 delete entrepreneur-desk-backend` (wo bhi port 5080 use karta hai).
4. Nginx: entrepreneurdesk.co AUR api.entrepreneurdesk.co dono isi app par proxy karein (purane image URLs chalte rahenge):

```
location / {
  proxy_pass http://127.0.0.1:5080;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-Proto $scheme;
  client_max_body_size 12m;
}
```
5. Google Search Console: /sitemap.xml aur /news-sitemap.xml submit karein.
