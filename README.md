# JSONFormatter ⚡

A fast, client-side JSON viewer, formatter, and validator. Paste JSON → instantly format, validate, and explore.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![License](https://img.shields.io/badge/License-MIT-green)

## Features

- **Pretty Print** — Syntax-highlighted JSON with beautify/minify toggle
- **Tree View** — Collapsible tree with type indicators (string, number, boolean, null, array, object)
- **JSON Path Finder** — Click any value to see its JSON path (`$.data.users[0].name`)
- **JSON Diff** — Compare two JSON objects with highlighted differences
- **TypeScript Generator** — Convert JSON to TypeScript interfaces
- **CSV Converter** — Convert array-of-objects JSON to CSV
- **File Upload** — Drag & drop or upload `.json` files
- **URL Fetch** — Paste a URL that returns JSON
- **Dark/Light Mode** — Toggle between dark and light themes
- **History** — Last 10 inputs saved for quick access
- **Auto-Validation** — Real-time error messages with position info

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Zustand](https://github.com/pmndrs/zustand) (state management)
- [Lucide React](https://lucide.dev/) (icons)

## Getting Started

```bash
# Clone
git clone https://github.com/yourusername/JSONFormatter.git
cd JSONFormatter

# Install
npm install

# Dev
npm run dev

# Build
npm run build

# Start
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## 100% Client-Side

All processing happens in the browser. No data is sent to any server. Your JSON stays on your machine.

## License

[MIT](LICENSE)
