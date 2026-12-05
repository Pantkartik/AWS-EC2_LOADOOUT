# AWS-EC2_LOADOOUT

A minimal Express 5 + TypeScript server deployed to an AWS EC2 instance (Amazon Linux 2023), run with PM2 and exposed through an nginx reverse proxy.

## Architecture

```
Browser --> :80 nginx --> 127.0.0.1:3000 Express (managed by PM2)
```

- Only ports 22 (SSH, your IP only) and 80 (HTTP) are open in the security group.
- Port 3000 is **not** exposed publicly; nginx proxies to it locally.

## Endpoints

| Method | Path    | Response                        |
| ------ | ------- | ------------------------------- |
| GET    | `/home` | `Hello this is instance of EC2` |

## Tech stack

- Node.js 18+ (Express 5 requires 18 or higher)
- TypeScript, compiled with `tsc` (ES modules, `NodeNext`)
- PM2 for process management
- nginx as reverse proxy

## Project structure

```
.
├── server.ts        # Express app
├── tsconfig.json    # TypeScript config (outputs to dist/)
├── package.json
└── .gitignore       # node_modules, dist, .env, *.pem
```

## Run locally

```bash
npm install
npm run dev          # tsx watch, auto-restarts on changes
```

Production-style run:

```bash
npm run build        # compiles server.ts to dist/server.js
npm start            # node dist/server.js
```

Open `http://localhost:3000/home`.

## Scripts

| Script          | What it does                          |
| --------------- | ------------------------------------- |
| `npm run dev`   | Development server with file watching |
| `npm run build` | Compile TypeScript to `dist/`         |
| `npm start`     | Run the compiled server with Node     |

## Deploy to EC2

### 1. Launch the instance (AWS console)

- AMI: Amazon Linux 2023 (SSH user: `ec2-user`)
- Create a key pair and keep the `.pem` on your own machine only
- Security group inbound rules:
  - SSH (22) from **My IP**
  - HTTP (80) from anywhere
  - Add HTTPS (443) only when you have a domain
- Optional: attach an Elastic IP so the public IP survives stop/start

### 2. Connect

```bash
chmod 400 ~/Downloads/YOUR-KEY.pem
ssh -i ~/Downloads/YOUR-KEY.pem ec2-user@YOUR_EC2_PUBLIC_IP
```

### 3. One-time server setup

```bash
sudo dnf update -y
sudo dnf install -y nginx git nodejs npm
sudo npm install -g pm2
node -v    # should print v18 or higher
```

### 4. Deploy the app

```bash
git clone https://github.com/Pantkartik/AWS-EC2_LOADOOUT.git ~/app
cd ~/app
npm install
npm run build
pm2 start dist/server.js --name ec2-app
curl localhost:3000/home
```

### 5. Start on reboot

```bash
pm2 startup      # run the sudo command it prints
pm2 save
```

### 6. Configure nginx

Create `/etc/nginx/conf.d/app.conf`:

```nginx
server {
    listen 80 default_server;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Then:

```bash
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl restart nginx
curl localhost/home
```

If `nginx -t` reports a duplicate `default_server`, comment out the default `server { }` block inside `http { }` in `/etc/nginx/nginx.conf`.

Test from your browser: `http://YOUR_EC2_PUBLIC_IP/home` (use `http://`, not `https://`).

## Updating the deployment

On your machine: edit, build, test, commit, `git push`. Then on the server:

```bash
cd ~/app
git pull
npm install
npm run build



```

## Troubleshooting

Work from the inside out and stop at the first failure:

1. `pm2 logs --lines 30` - is the app crashing?
2. `curl localhost:3000/home` - does Node respond?
3. `curl localhost/home` - does nginx proxy it?
4. Browser times out but step 3 works - check the security group (port 80).

| Symptom                                | Likely cause                                                   |
| -------------------------------------- | -------------------------------------------------------------- |
| `Permission denied (publickey)`        | Wrong SSH user (`ec2-user` vs `ubuntu`) or wrong key pair      |
| `Connection timed out` on SSH          | Your IP changed; set the SSH rule source to **My IP** again    |
| `Script not found` in PM2              | Running `pm2 start` outside `~/app`, or `npm run build` not run |
| `Cannot GET /`                         | Expected; only `/home` is defined                              |
| `parse error near '\n'` in zsh         | A `<placeholder>` was pasted literally; replace it fully       |

## Security notes

- Never commit or share `.pem` files, `.env` files, or tokens (they are in `.gitignore`).
- Keep SSH restricted to your IP; never open port 22 to `0.0.0.0/0`.
- Do not expose port 3000 or any database port publicly.
- Node 18 is past end-of-life; plan an upgrade for anything beyond learning use.
- If a private key is ever exposed, create a new key pair and replace the old one on the server.

## Roadmap

- [ ] Add a `/health` endpoint
- [ ] Add a `deploy.sh` script for one-command updates
- [ ] Domain name and HTTPS with certbot
- [ ] Upgrade Node to a supported LTS
- [ ] Remove unused dependency `cookie-parser` (or use it)
- [ ] CI/CD with GitHub Actions

## License

ISC





interview clear -> 
1. javascipt 
2. nodejs
3. expressjs 
4. docker 
5. github 
6. typescipt
7. ngnix 
8. config of ec2 

local developemtn -> deploy site ye use 
1. vscode 
2. node 
3. express 
4. mongodb 
