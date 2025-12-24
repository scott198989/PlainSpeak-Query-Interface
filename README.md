# PlainSpeak - Manufacturing Query Interface

A natural language interface for querying manufacturing production data. Ask questions in plain English and get SQL-backed answers from 30 days of simulated production metrics.

![PlainSpeak Interface](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4.0-blue) ![Vercel](https://img.shields.io/badge/Vercel-Ready-black)

## Features

- **Natural Language Queries**: Ask questions like "What was the scrap rate on Line 2 last week?"
- **Smart SQL Translation**: Built-in pattern matching translates questions to precise SQL (no API key required!)
- **In-Browser Database**: SQLite runs entirely in your browser via sql.js
- **Realistic Manufacturing Data**: 30 days of production runs, downtime events, quality defects
- **Query Caching**: Common queries are cached for instant responses
- **Zero Configuration**: Works out of the box - no API keys needed

## Sample Queries

- "What was the scrap rate on Line 2 last week?"
- "Show me downtime by shift"
- "Which operator had the highest OEE yesterday?"
- "What are the top defect types this month?"
- "Compare production across all lines today"
- "Show machine status"
- "List operators by performance"

## Database Schema

| Table | Description |
|-------|-------------|
| `production_runs` | Production metrics, OEE, part counts |
| `downtime_events` | Downtime tracking with reasons and categories |
| `quality_defects` | Defect types, root causes, corrective actions |
| `operators` | Operator info, certifications, shift assignments |
| `machines` | Machine details, types, maintenance status |

## Quick Start

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/scott198989/PlainSpeak-Query-Interface.git
cd PlainSpeak-Query-Interface

# Install dependencies
npm install
```

### Development

```bash
# Start the development server
npm run dev

# The app will be available at http://localhost:5173
```

### Production Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

### Option 1: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/scott198989/PlainSpeak-Query-Interface)

### Option 2: Manual Deploy

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Vercel auto-detects Vite - just click Deploy!

No environment variables needed - the app works completely client-side.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser (React)                      │
├─────────────────────────────────────────────────────────┤
│                                                          │
│   User Input  →  NL Query  →  Pattern Matcher           │
│                      ↓                                   │
│              SQL Generation (client-side)                │
│                      ↓                                   │
│              sql.js (SQLite in WebAssembly)             │
│                      ↓                                   │
│              Format Results  →  Display                  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## How It Works

1. **Natural Language Input**: You type a question in plain English
2. **Pattern Matching**: Smart regex-based patterns identify query intent (scrap rates, downtime, OEE, etc.)
3. **SQL Generation**: The translator builds a SQLite query based on detected patterns and parameters
4. **Local Execution**: sql.js executes the query entirely in your browser
5. **Results Display**: Data is formatted in sortable tables with the generated SQL shown

## Privacy

- **100% Client-Side**: Everything runs in your browser
- **No Data Sent**: Nothing leaves your machine - ever
- **No API Keys**: Works offline after initial load

## Tech Stack

- **Frontend**: React 19, TypeScript 5.9, Tailwind CSS 4
- **State Management**: Zustand
- **Database**: sql.js (SQLite compiled to WebAssembly)
- **NL Translation**: Pattern-based query translator
- **Deployment**: Vercel
- **Icons**: Lucide React

## Extending the Query Translator

The pattern-based translator in `src/lib/demoTranslator.ts` can be extended to handle more query types:

```typescript
// Add new patterns to QUERY_PATTERNS array
{
  keywords: ['your', 'keywords'],
  generator: (query, matches) => ({
    sql: 'SELECT ... FROM ...',
    explanation: 'Description of what the query does',
    confidence: 'high',
  }),
}
```

## License

MIT
