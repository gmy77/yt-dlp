# 🚀 Guida al Deploy di Unisci i Punti

Questa guida ti mostra come pubblicare il gioco online in modo semplice e gratuito.

## 📋 Prerequisiti

Prima di iniziare, assicurati di aver fatto la build del progetto:

```bash
cd unisci-i-punti
npm install
npm run build
```

Questo creerà la cartella `dist/` con tutti i file ottimizzati pronti per il deploy.

---

## 🎯 Metodo 1: Netlify (CONSIGLIATO - Più facile)

Netlify è la soluzione più semplice per pubblicare il gioco. Tutto gratis!

### Opzione A: Drag & Drop (5 minuti)

1. Vai su [https://app.netlify.com/drop](https://app.netlify.com/drop)
2. Trascina la cartella `dist/` dal tuo computer
3. ✅ Fatto! Il tuo gioco è online

### Opzione B: Netlify CLI (Per deploy automatici)

```bash
# 1. Installa Netlify CLI (solo la prima volta)
npm install -g netlify-cli

# 2. Accedi a Netlify
netlify login

# 3. Deploy
netlify deploy --prod --dir=dist
```

Segui le istruzioni per collegare il progetto. Il gioco sarà online in pochi secondi!

**Vantaggi:**
- ✅ Gratis
- ✅ HTTPS automatico
- ✅ URL personalizzabile
- ✅ Deploy istantanei
- ✅ Rollback facile

---

## 🌟 Metodo 2: Vercel

Vercel è perfetto per progetti React e offre ottime performance.

```bash
# 1. Installa Vercel CLI (solo la prima volta)
npm install -g vercel

# 2. Deploy
vercel --prod
```

Segui le istruzioni nel terminale. Il primo deploy ti chiederà di:
- Collegare il progetto
- Scegliere un nome
- Confermare le impostazioni

**Vantaggi:**
- ✅ Gratis
- ✅ Performance ottimali per React
- ✅ Edge network globale
- ✅ Analytics inclusi

---

## 🐙 Metodo 3: GitHub Pages

Ideale se il progetto è già su GitHub.

### Setup iniziale:

1. Modifica `vite.config.ts`:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/unisci-i-punti/', // ⚠️ Sostituisci con il nome del tuo repo
})
```

2. Installa gh-pages:
```bash
npm install -D gh-pages
```

3. Aggiungi script in `package.json`:
```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  }
}
```

4. Deploy:
```bash
npm run deploy
```

5. Vai su Settings > Pages nel tuo repo GitHub e seleziona `gh-pages` branch

Il gioco sarà disponibile su: `https://tuousername.github.io/unisci-i-punti/`

**Vantaggi:**
- ✅ Gratis
- ✅ Integrato con GitHub
- ✅ Perfetto per portfolio

---

## ☁️ Metodo 4: Cloudflare Pages

Ottimo se vuoi il massimo delle performance e controllo.

### Opzione A: Direct Upload

```bash
# 1. Installa Wrangler
npm install -g wrangler

# 2. Login
wrangler login

# 3. Deploy
wrangler pages deploy dist
```

### Opzione B: Dashboard

1. Vai su [https://dash.cloudflare.com/](https://dash.cloudflare.com/)
2. Pages > Create a project
3. Upload `dist/` folder
4. ✅ Fatto!

**Vantaggi:**
- ✅ Gratis
- ✅ CDN globale ultra-veloce
- ✅ DDoS protection
- ✅ Analytics avanzati

---

## 🎨 Metodo 5: Render

Buon compromesso tra semplicità e funzionalità.

1. Crea account su [https://render.com](https://render.com)
2. New > Static Site
3. Connetti repository o upload manuale
4. Settings:
   - Build Command: `npm run build`
   - Publish Directory: `dist`

**Vantaggi:**
- ✅ Gratis (con limitazioni)
- ✅ Preview automatiche
- ✅ Custom domains

---

## 📊 Confronto Veloce

| Servizio | Difficoltà | Velocità | Gratis | Raccomandato per |
|----------|-----------|----------|--------|------------------|
| **Netlify** | ⭐ | ⚡⚡⚡ | ✅ | Principianti |
| **Vercel** | ⭐⭐ | ⚡⚡⚡ | ✅ | Progetti React |
| **GitHub Pages** | ⭐⭐ | ⚡⚡ | ✅ | Portfolio su GitHub |
| **Cloudflare** | ⭐⭐⭐ | ⚡⚡⚡ | ✅ | Performance massime |
| **Render** | ⭐⭐ | ⚡⚡ | ✅* | Progetti full-stack |

\* Gratis con limitazioni

---

## 🔧 Risoluzione Problemi

### La pagina appare bianca dopo il deploy

**Problema:** Il percorso base non è configurato correttamente.

**Soluzione:** In `vite.config.ts`, assicurati che `base` sia corretto:
- Per Netlify/Vercel/Cloudflare: `base: './'` o `base: '/'`
- Per GitHub Pages: `base: '/nome-repo/'`

### Le icone non appaiono

**Problema:** Le dipendenze non sono installate correttamente.

**Soluzione:**
```bash
npm install
npm run build
```

### Errori durante la build

**Problema:** Errori TypeScript o ESLint.

**Soluzione:**
```bash
# Controlla gli errori
npm run lint

# Build senza errori
npm run build
```

---

## 🎯 Raccomandazione Finale

**Per chi inizia:** Usa **Netlify** con drag & drop. È il metodo più semplice e veloce.

**Per sviluppatori:** Usa **Vercel CLI** per deploy automatici e performance ottimali.

**Per progetti GitHub:** Usa **GitHub Pages** per integrarlo con il tuo portfolio.

---

## 📝 Note Finali

- Tutti questi servizi offrono HTTPS automatico
- Tutti hanno piani gratuiti generosi
- Il gioco è completamente statico, quindi funzionerà su qualsiasi servizio
- Nessun backend necessario - l'IA funziona completamente nel browser

## 🎉 Hai Pubblicato il Gioco!

Condividi il link con i tuoi amici e divertiti! 🎮

Se hai domande o problemi, controlla la documentazione del servizio scelto.

---

**Buon deploy! 🚀**
