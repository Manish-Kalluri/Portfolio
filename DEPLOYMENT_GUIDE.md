# Deployment Guide — AWS EC2 (Ubuntu 22.04 Free Tier)

This guide deploys the portfolio as a standalone Next.js app behind Nginx with HTTPS.

---

## Prerequisites

- AWS EC2 `t2.micro` or `t3.micro` (Ubuntu 22.04 LTS, free tier eligible)
- A domain name with an **A record** pointing to the instance's Elastic IP
- SSH access to the server
- Ports **22**, **80**, and **443** open in the EC2 Security Group

---

## 1. UFW Firewall

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
sudo ufw status verbose
```

---

## 2. Install Node.js 20 LTS

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v   # should print v20.x
```

---

## 3. Install PM2 (process manager)

```bash
sudo npm install -g pm2
```

---

## 4. Clone & Configure

```bash
cd /home/ubuntu
git clone https://github.com/YOUR_USERNAME/portfolio.git
cd portfolio

# Create the secret environment file (never committed to git)
nano .env.local
```

Paste the following into `.env.local` (replace values with your real credentials):

```
EMAIL_USER=manishkalluri24@gmail.com
EMAIL_PASS=your-gmail-app-password
RECEIVER_EMAIL=manishkalluri24@gmail.com
GOOGLE_GENERATIVE_AI_API_KEY=your-gemini-api-key
OPENAI_API_KEY=your-openai-api-key
```

> **Gmail App Password:** go to Google Account → Security → 2-Step Verification → App passwords.  
> Do **not** use your Gmail login password — it will not work.

---

## 5. Build (Standalone Output)

```bash
npm install
npm run build
```

The build creates a self-contained server at `.next/standalone/`.  
Copy the static assets into it:

```bash
cp -r .next/static   .next/standalone/.next/static
cp -r public         .next/standalone/public
```

---

## 6. Start with PM2

```bash
cd /home/ubuntu/portfolio
pm2 start .next/standalone/server.js --name portfolio
pm2 startup          # generates & prints a systemd command — run it
pm2 save             # persist the process list across reboots
pm2 status           # verify it's running
```

The app now listens on **localhost:3000**.

---

## 7. Nginx Reverse Proxy

```bash
sudo apt update
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/default
```

Replace the entire file contents with:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass         http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade            $http_upgrade;
        proxy_set_header   Connection         'upgrade';
        proxy_set_header   Host               $host;
        proxy_set_header   X-Real-IP          $remote_addr;
        proxy_set_header   X-Forwarded-For    $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto  $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo nginx -t            # test config
sudo systemctl restart nginx
```

---

## 8. SSL via Let's Encrypt (Certbot)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot automatically:
- Obtains the TLS certificate
- Updates Nginx to listen on **443**
- Adds a **301 redirect** from HTTP → HTTPS

### Verify auto-renewal

```bash
sudo certbot renew --dry-run
```

---

## 9. Final Checks

```bash
sudo ufw status verbose          # ports 22, 80, 443 open
sudo systemctl status nginx      # active (running)
pm2 status                       # portfolio online
curl -I https://yourdomain.com   # HTTP/2 200
```

---

## Updating the App

```bash
cd /home/ubuntu/portfolio
git pull
npm install
npm run build
cp -r .next/static  .next/standalone/.next/static
cp -r public        .next/standalone/public
pm2 restart portfolio
```

---

## Notes

- Replace `yourdomain.com` with your actual domain throughout.
- The `.env.local` file is **gitignored** — recreate it on the server each time you re-clone.
- Free tier EC2 has **1 GB RAM**; the `npm run build` step may need a swap file on very small instances:

```bash
sudo fallocate -l 1G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```
