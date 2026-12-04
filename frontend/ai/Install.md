# Install.md — Ubuntu manual install for KudaDalje

Run these commands yourself on your Ubuntu laptop, in order, in a terminal.

## 0. Check what you already have

```
node -v
npm -v
git --version
```

You need Node 20.3 or newer. If it already shows v22, skip to section 2.

## 1. Ubuntu prerequisites and Node 22 LTS (Optional)

```
sudo apt update
sudo apt install -y curl git build-essential
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v
npm -v
```

Expected: node v22.x, npm v10.x. If apt asks about a config file, keep your current version unless you know you changed it.

Alternative, only if you already use nvm: install Node 22 with nvm, then run nvm use 22 in every new terminal. Do not mix nvm Node and apt Node in the same project.

## 2. Go to the project folder and initialise npm

```
git clone https://github.com/IUStudents/kudadalje.git
cd kudadalje/frontend
npm install
```

## 3. Verify the install

Then start the dev server once, to prove it runs. Stop it with Ctrl+C.

```
npm run dev
```

Do not edit package.json by hand!!!

## 4. Config Fable will create after install — for reference only

