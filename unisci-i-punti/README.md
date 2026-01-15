# Unisci i Punti 🎮

Un gioco Connect Four (Forza 4) elegante e moderno con AI intelligente, costruito con React e TypeScript.

![Game Screenshot](https://img.shields.io/badge/React-18.2-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-3.3-blue)

## ✨ Caratteristiche

- 🎯 **4 Livelli di Difficoltà**: Facile, Medio, Difficile, Storia
- 🤖 **AI Locale**: Intelligenza artificiale completamente client-side con algoritmi euristici avanzati
- 🎨 **UI Moderna**: Design dark premium con effetti glassmorphism e animazioni fluide
- 💭 **Pannello Pensieri AI**: Visualizza in tempo reale il ragionamento dell'IA
- 📊 **Statistiche**: Traccia le tue partite e le prestazioni
- 🎭 **Modalità Storia**: L'IA impara le tue preferenze di gioco e le usa contro di te!

## 🚀 Avvio Rapido

### Prerequisiti

- Node.js 18+
- npm o yarn

### Installazione

```bash
# Clona o scarica il progetto
cd unisci-i-punti

# Installa le dipendenze
npm install
```

### Sviluppo

```bash
# Avvia il server di sviluppo
npm run dev
```

Il gioco sarà disponibile su `http://localhost:5173`

### Build per Produzione

```bash
# Crea la build ottimizzata
npm run build

# Anteprima della build
npm run preview
```

I file ottimizzati saranno nella cartella `dist/`

## 📦 Pubblicazione

### Opzione 1: Netlify (Consigliato)

1. Crea un account su [Netlify](https://www.netlify.com/)
2. Trascina la cartella `dist/` sul dashboard di Netlify
3. Il tuo gioco sarà live in pochi secondi!

**Oppure usa Netlify CLI:**

```bash
# Installa Netlify CLI
npm install -g netlify-cli

# Build del progetto
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Opzione 2: Vercel

1. Crea un account su [Vercel](https://vercel.com/)
2. Installa Vercel CLI: `npm install -g vercel`
3. Esegui: `vercel --prod`

### Opzione 3: GitHub Pages

1. Modifica `vite.config.ts` e imposta `base: '/nome-repository/'`
2. Build: `npm run build`
3. Pubblica la cartella `dist/` su GitHub Pages

```bash
# Installa gh-pages
npm install -D gh-pages

# Aggiungi al package.json:
# "deploy": "gh-pages -d dist"

# Deploy
npm run deploy
```

### Opzione 4: Cloudflare Pages

1. Vai su [Cloudflare Pages](https://pages.cloudflare.com/)
2. Connetti il repository GitHub
3. Imposta build command: `npm run build`
4. Directory di output: `dist`

## 🎮 Come Giocare

1. **Scegli la difficoltà** dal menu principale
2. **Clicca su una colonna** per far cadere il tuo disco (rosso)
3. **Obiettivo**: Connetti 4 dischi in fila (orizzontale, verticale o diagonale)
4. **Modalità Storia**: L'IA osserva le tue mosse preferite e adatta la strategia

### Livelli di Difficoltà

- **Facile**: L'IA commette errori occasionali e gioca in modo casuale
- **Medio**: Strategia bilanciata con piccole variazioni
- **Difficile**: AI avanzata con look-ahead e guardrail anti-suicidio
- **Storia**: L'IA impara dalle tue preferenze (centro vs lati) e le sfrutta

## 🛠️ Tecnologie Utilizzate

- **React 18** - Framework UI
- **TypeScript** - Type safety
- **Vite** - Build tool velocissimo
- **Tailwind CSS** - Styling utility-first
- **Lucide React** - Icone moderne

## 📝 Struttura del Progetto

```
unisci-i-punti/
├── src/
│   ├── Game.tsx       # Componente principale del gioco
│   ├── App.tsx        # App wrapper
│   ├── main.tsx       # Entry point
│   └── index.css      # Stili globali
├── public/            # Asset statici
├── index.html         # HTML template
├── vite.config.ts     # Configurazione Vite
├── tailwind.config.js # Configurazione Tailwind
└── package.json       # Dipendenze
```

## 🎯 Algoritmo AI

L'IA utilizza un sistema di scoring euristico che considera:

- **Vittorie immediate** (priorità massima)
- **Blocco delle vittorie avversarie**
- **Creazione di minacce** (fork e doppie minacce)
- **Controllo del centro** (posizione strategica)
- **Look-ahead a 2 livelli** (su Difficile/Storia)
- **Guardrail anti-blunder** (evita mosse suicide)

## 🤝 Contributi

Questo è un progetto personale, ma suggerimenti e miglioramenti sono sempre benvenuti!

## 📄 Licenza

MIT - Sentiti libero di usare questo codice per i tuoi progetti!

## 🎨 Personalizzazione

Vuoi modificare i colori o lo stile? Tutto è in:
- `src/Game.tsx` - Logica e UI del gioco
- `tailwind.config.js` - Tema e colori
- `src/index.css` - Stili globali

---

Divertiti e che vinca il migliore! 🎉
