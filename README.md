# Bot-Minecraft — Discord + Minecraft Java

Bot Minecraft Java controlat prin Discord, cu reconectare automată.

## Funcții
- /bot on — încearcă să conecteze contul Minecraft.
- /bot off — oprește botul și reconectarea.
- /bot status — arată starea conexiunii.
- /bot restart — repornește conexiunea.
- Doar ID-ul Discord setat în DISCORD_ADMIN_ID poate folosi comenzile.
- Detectarea automată a protocolului serverului prin Mineflayer.

## Configurare
1. Instalează Node.js 22 sau mai nou.
2. Descarcă repository-ul și rulează npm install.
3. Copiază .env.example în .env.
4. Completează tokenul botului Discord, Application ID, ID-ul serverului Discord și ID-ul tău Discord.
5. Completează IP-ul, portul și numele contului Minecraft.
6. Rulează npm start.

## Autentificare Minecraft
- MC_AUTH=offline funcționează numai dacă serverul acceptă jucători offline/cracked.
- Pentru un server online-mode, setează MC_AUTH=microsoft și urmează autentificarea Microsoft afișată în logurile găzduirii. Ai nevoie de un cont Minecraft Java valid.
- Nu trimite nimănui tokenul Discord, datele Microsoft sau fișierul .env.

## Versiuni Minecraft
MC_VERSION=false cere Mineflayer să detecteze automat versiunea serverului. Compatibilitatea efectivă depinde de versiunea Mineflayer/minecraft-protocol instalată și de protocolul serverului; nu poate fi garantată pentru absolut toate versiunile.

## 24/7
Botul rulează numai cât timp procesul Node.js este pornit. Pentru 24/7 trebuie găzduit pe un VPS sau pe o platformă care permite procese persistente și restart automat. GitHub Pages nu poate găzdui un bot care rămâne conectat la Minecraft.
