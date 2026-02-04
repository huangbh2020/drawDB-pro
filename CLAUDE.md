# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Preview production build
npm run preview
```

## Architecture Overview

DrawDB is a browser-based database schema editor and SQL generator built with React and Vite. The application allows users to visually design database diagrams and export them as SQL scripts or various formats (DBML, Mermaid, documentation).

### Tech Stack

- **Frontend**: React 18 with Vite 6
- **UI Library**: Semi UI (@douyinfe/semi-ui)
- **Canvas/Drag**: @dnd-kit for drag-and-drop, custom SVG canvas
- **State Management**: React Context API (no Redux)
- **Database**: IndexedDB via Dexie for local diagram storage
- **Code Editor**: Monaco Editor (@monaco-editor/react)
- **Rich Text**: Lexical editor for notes
- **Routing**: React Router v6
- **i18n**: i18next with 50+ language support
- **Styling**: Tailwind CSS v4

### Supported Database Types

Defined in `src/data/constants.js` (`DB` enum):
- Generic (database-agnostic)
- MySQL
- PostgreSQL
- SQLite
- MariaDB
- MSSQL (transactsql)
- Oracle SQL (oraclesql) - beta

### Data Type System

Each database has its own type definitions in `src/data/datatypes.js`:
- `defaultTypes` - Generic types
- `mysqlTypes` - MySQL-specific types
- `postgresTypes` - PostgreSQL-specific types (includes arrays, custom types)
- `sqliteTypes` - SQLite types
- `mssqlTypes` - MSSQL types
- `oraclesqlTypes` - Oracle SQL types
- `mariadbTypes` - Extends MySQL types

Type properties include: `type`, `color`, `checkDefault`, `hasCheck`, `isSized`, `hasPrecision`, `canIncrement`, `hasQuotes`, `defaultSize`, `noDefault`, `signed`, `compatibleWith`

### Core Context Architecture

The app uses React Context for state management. Key contexts in `src/context/`:

1. **DiagramContext** - Central diagram state
   - Tables, relationships, database selection
   - CRUD operations for tables and relationships
   - Undo/redo integration

2. **CanvasContext** - Canvas viewport and coordinate system
   - `toDiagramSpace()` / `toScreenSpace()` coordinate transforms
   - Pan/zoom state via `TransformContext`
   - Pointer position tracking

3. **UndoRedoContext** - Undo/redo stacks for all operations

4. **Other Contexts**: AreasContext, EnumsContext, NotesContext, TypesContext, SelectContext, SettingsContext, LayoutContext, SaveStateContext, TasksContext, TransformContext

### Component Structure

- **Pages** (`src/pages/`): Editor, LandingPage, Templates, BugReport, NotFound
- **EditorCanvas** (`src/components/EditorCanvas/`): Canvas, Table, Relationship, Area, Note components
- **EditorHeader** (`src/components/EditorHeader/`): Control panel, modals, sidesheets (Timeline, Versions, Todo, Migration)
- **EditorSidePanel** (`src/components/EditorSidePanel/`): Tabbed panel for editing Tables, Relationships, Areas, Notes, Types, Enums
- **LexicalEditor** (`src/components/LexicalEditor/`): Rich text editor with plugins

### Import/Export System

- **Import from**: JSON, DBML (`src/utils/importFrom/`)
- **Import SQL**: Parse SQL and convert to diagram (`src/utils/importSQL/`)
- **Export as**: DBML, Mermaid, Documentation (`src/utils/exportAs/`)
- **Export SQL**: Generate SQL for each database type (`src/utils/exportSQL/`)

### Data Persistence

- **IndexedDB** (`src/data/db.js`): Local diagram storage using Dexie
  - Version 6 schema: `diagrams` (id, lastModified, loadedFromGistId), `templates`
  - Template seeds populated on init

### Key Utilities

- **diff.js**: Deep diff algorithm for comparing diagram versions
- **calcPath.js**: Calculate relationship path routing between tables
- **arrangeTables.js**: Auto-layout tables on canvas
- **validateSchema.js**: Schema validation
- **issues.js**: Detect and report diagram issues

### Constants

`src/data/constants.js` defines core enums:
- `Cardinality`: ONE_TO_ONE, ONE_TO_MANY, MANY_TO_ONE
- `Constraint`: NONE, RESTRICT, CASCADE, SET_NULL, SET_DEFAULT
- `Tab`: UI tabs (TABLES, RELATIONSHIPS, AREAS, NOTES, TYPES, ENUMS)
- `ObjectType`: NONE, TABLE, AREA, NOTE, RELATIONSHIP, TYPE, ENUM
- `Action`: ADD, MOVE, DELETE, EDIT
- `State`: NONE, SAVING, SAVED, LOADING, ERROR, FAILED_TO_LOAD
- `MODAL`: Various modal types
- `SIDESHEET`: NONE, TODO, TIMELINE, VERSIONS

### i18n

`src/i18n/i18n.js` - 50+ languages supported. When adding new UI strings, add translations to locale files in `src/i18n/locales/`.

### DBML Integration

Uses `@dbml/core` for DBML parsing/generation. `src/components/CodeEditor/setUpDBML.js` configures Monaco Editor for DBML syntax highlighting.

### Diagram Schema

Tables structure:
```javascript
{
  id: string,
  name: string,
  x: number,
  y: number,
  locked: boolean,
  fields: [{
    id: string,
    name: string,
    type: string,
    default: string,
    check: string,
    primary: boolean,
    unique: boolean,
    notNull: boolean,
    increment: boolean,
    comment: string,
    size?: number,
    precision?: number,
    scale?: number,
    values?: string[], // for ENUM/SET
  }],
  comment: string,
  indices: [{
    id: string,
    name: string,
    unique: boolean,
    fields: string[],
  }],
  color: string,
}
```

Relationships structure:
```javascript
{
  id: string,
  name: string,
  startTableId: string,
  startFieldId: string,
  endTableId: string,
  endFieldId: string,
  cardinality: string, // Cardinality enum
  onUpdate: string, // Constraint enum
  onDelete: string, // Constraint enum
}
```

### Areas, Notes, Types, Enums

- **Areas**: Grouped regions on canvas (name, x, y, width, height, color)
- **Notes**: Rich text notes using Lexical (x, y, width, height, content)
- **Types** (PostgreSQL): Custom data types (id, name, baseType, array)
- **Enums** (PostgreSQL/MySQL): Enum definitions (id, name, values[])
