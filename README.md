# HunterNetworkBot — Discord + Minecraft Java

Bot Minecraft Java controlat din Discord, cu reconectare automată.

## Comenzi Discord
- `/bot on` — pornește conectarea la serverul Minecraft.
- `/bot off` — oprește botul.
- `/bot status` — arată starea conexiunii.
- `/bot restart` — repornește conexiunea.

Comenzile sunt permise doar contului setat în `DISCORD_ADMIN_ID`. Dacă este setat `DISCORD_CHANNEL_ID`, comenzile funcționează numai în acel canal.

## Setări necesare
Setează aceste variabile în secțiunea privată **Environment Variables / Secrets** a platformei unde rulează botul:

- `DISCORD_TOKEN` — tokenul NOU al botului Discord; nu îl publica în GitHub și nu îl trimite în chat.
- `DISCORD_CLIENT_ID` — Application ID din Discord Developer Portal.
- `DISCORD_GUILD_ID` — ID-ul serverului Discord.
- `DISCORD_ADMIN_ID` — ID-ul contului care poate controla botul.
- `DISCORD_CHANNEL_ID` — (opțional) canalul unde sunt permise comenzile.
- `MC_HOST` — adresa serverului Minecraft.
- `MC_PORT` — portul serverului Minecraft.
- `MC_USERNAME` — numele botului în Minecraft.
- `MC_AUTH=offline` — numai dacă serverul acceptă conturi offline/cracked.
- `MC_VERSION=false` — cere detectarea automată a protocolului.

Valorile cunoscute pentru serverul actual sunt deja trecute în `.env.example`. Application ID și tokenul nou trebuie completate în setările private ale găzduirii.

## Pornire
Ai nevoie de Node.js 22 sau mai nou. În terminalul platformei rulează:

```bash
npm install
npm start
```

Platforma trebuie să permită un proces Node.js persistent și restart automat. GitHub doar păstrează codul; GitHub Pages nu poate ține botul online 24/7.

## Compatibilitate Minecraft
Detectarea automată nu garantează suport pentru absolut toate versiunile Minecraft. Compatibilitatea depinde de versiunea Mineflayer și de protocolul serverului.

## Siguranță
Nu încărca niciodată tokenul Discord, parola Microsoft sau fișierul `.env` în repository. Dacă un token a fost trimis public sau într-un chat, resetează-l din Discord Developer Portal.
