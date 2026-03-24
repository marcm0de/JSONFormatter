# Contributing to JSONFormatter

Thanks for your interest in contributing! Here's how to get started.

## Development Setup

```bash
git clone https://github.com/yourusername/JSONFormatter.git
cd JSONFormatter
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript 5**
- **Tailwind CSS v4**
- **Zustand** (state management)
- **Lucide React** (icons)

## Project Structure

```
src/
├── app/             # Next.js app router pages
├── components/      # UI components (InputPanel, OutputPanel, TreeView, Header)
├── lib/             # JSON utilities (syntax highlight, diff, TypeScript gen, CSV)
└── store/           # Zustand store
```

## Guidelines

### Code Style
- TypeScript strict mode — no `any` types
- Functional components with hooks
- All JSON processing in `src/lib/jsonUtils.ts`
- Tailwind CSS for all styling
- Memoize expensive computations with `useMemo`

### Commits
- Clear, descriptive commit messages
- One feature/fix per commit
- Run `npm run build` before pushing

### Adding a New Tab/Feature
1. Add the tab key to the `Tab` type in `src/store/useStore.ts`
2. Add the tab button in `src/components/Header.tsx`
3. Add the rendering logic in `src/components/OutputPanel.tsx`
4. Add any utility functions in `src/lib/jsonUtils.ts`

### Key Design Decisions
- 100% client-side — no data sent to any server
- Real-time validation on every keystroke
- Tabs for different output modes (format, tree, diff, TypeScript, CSV)
- History stored in Zustand state (not localStorage)

## Areas for Contribution

- JSON Schema validation
- YAML ↔ JSON conversion
- JSON path query evaluation
- Syntax error auto-fix suggestions
- Keyboard shortcuts
- Large file performance optimization

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
