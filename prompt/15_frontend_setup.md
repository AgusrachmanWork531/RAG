# Role

Act as a Senior Frontend Engineer and UI/UX Designer specializing in modern AI applications, Retrieval-Augmented Generation (RAG), document management, and conversational interfaces.

# Objective

Build a complete frontend user interface for a **Retrieval-Augmented Generation (RAG) application**.

The interface must be:

* Simple and easy to understand.
* Modern, clean, and visually aesthetic.
* User-friendly for both technical and non-technical users.
* Responsive on desktop, tablet, and mobile.
* Optimized for document upload, knowledge-base management, and AI chat.
* Designed as a frontend-only application using mock data and reusable API service abstractions.

Do not implement the actual RAG backend, embedding process, vector database, authentication server, or LLM integration.

# Recommended Technology Stack

Use:

* Next.js 15 or newer.
* TypeScript.
* Tailwind CSS.
* shadcn/ui.
* Lucide React icons.
* React Hook Form.
* Zod for form validation.
* Zustand or React Context for lightweight state management.
* Sonner for toast notifications.

Use the Next.js App Router.

Keep the code modular, scalable, typed, and production-ready.

# Application Name

Use the temporary product name:

**RAG Workspace**

Add the product name through a configurable constant so it can be changed easily later.

# Visual Style

Use a modern AI SaaS visual style.

Design characteristics:

* Minimalist layout.
* Spacious whitespace.
* Rounded cards with subtle borders.
* Soft shadows only where necessary.
* Neutral light background.
* Dark slate text.
* One primary accent color such as indigo, blue, or violet.
* Subtle gradient only on primary actions or empty states.
* Avoid excessive decoration.
* Avoid overly colorful dashboards.
* Avoid heavy glassmorphism.
* Avoid dense enterprise-style layouts.

Create both light mode and dark mode.

## Suggested Color Tokens

Use semantic CSS variables instead of hardcoded colors.

Suggested palette:

* Background: soft neutral white.
* Surface: white or subtle gray.
* Primary: indigo or violet.
* Secondary: muted slate.
* Border: light neutral gray.
* Success: green.
* Warning: amber.
* Error: red.
* Info: blue.

All colors must maintain accessible contrast.

# Typography

Use a modern sans-serif font such as Inter or Geist.

Typography hierarchy:

* Page title: large and semibold.
* Section title: medium and semibold.
* Body text: readable with comfortable line height.
* Metadata: smaller and muted.
* Avoid overly small text.
* Avoid using too many font weights.

# Main Application Structure

Create the following main routes:

1. `/`

   * Main chat workspace.

2. `/knowledge`

   * Knowledge-base and document management.

3. `/knowledge/[id]`

   * Knowledge-base detail page.

4. `/settings`

   * RAG configuration and interface settings.

5. `/history`

   * Chat history.

# Desktop Layout

Use a three-part workspace:

1. Left sidebar.
2. Main content area.
3. Optional right context panel.

The right panel should be collapsible and only appear when the user opens source references or chat details.

# Global Desktop Mockup

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ RAG Workspace                         Search      Theme      User Avatar      │
├───────────────────┬──────────────────────────────────────┬───────────────────┤
│                   │                                      │                   │
│  + New Chat       │                                      │  Context Panel    │
│                   │                                      │                   │
│  MAIN MENU        │         Main Workspace               │  Sources          │
│  ○ Chat           │                                      │  Documents        │
│  ○ Knowledge      │                                      │  Metadata         │
│  ○ History        │                                      │                   │
│                   │                                      │  [Collapse]       │
│  WORKSPACES       │                                      │                   │
│  ▾ General        │                                      │                   │
│  ▾ Product Docs   │                                      │                   │
│  ▾ Engineering    │                                      │                   │
│                   │                                      │                   │
│  Settings         │                                      │                   │
│  Help             │                                      │                   │
└───────────────────┴──────────────────────────────────────┴───────────────────┘
```

The sidebar must be collapsible.

When collapsed, display icons with tooltips.

On mobile, the sidebar must become a slide-over drawer.

# Page 1: Main Chat Workspace

The main page is the primary RAG conversational interface.

## Chat Header

Display:

* Current conversation title.
* Selected knowledge base.
* Model name.
* Button to start a new chat.
* Button to open chat settings.
* Button to open the source panel.

Example:

```text
Ask Product Knowledge
Knowledge Base: Product Documentation
Model: Local LLM
```

## Empty Chat State

Before the first message, display a friendly centered empty state.

Include:

* Simple product icon.
* Heading: “What would you like to know?”
* Short explanation.
* Suggested question cards.
* Knowledge-base selector.
* Chat input.

## Empty State Mockup

```text
┌──────────────────────────────────────────────────────────────┐
│                                                              │
│                         ◇                                    │
│                                                              │
│              What would you like to know?                    │
│                                                              │
│     Ask questions based on your uploaded knowledge base.     │
│                                                              │
│  ┌────────────────────┐  ┌────────────────────────────────┐  │
│  │ Summarize a file   │  │ Find information about...      │  │
│  └────────────────────┘  └────────────────────────────────┘  │
│                                                              │
│  ┌────────────────────┐  ┌────────────────────────────────┐  │
│  │ Compare documents  │  │ Explain a technical concept    │  │
│  └────────────────────┘  └────────────────────────────────┘  │
│                                                              │
│  Knowledge Base: [Product Documentation             ▾]       │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Ask anything about your documents...                   │  │
│  │                                                        │  │
│  │ Attach file     Web search     Settings         Send →  │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## Chat Message Design

User message:

* Right-aligned or visually differentiated.
* Compact background card.
* Display timestamp only when hovered or selected.
* Include edit and copy actions.

AI message:

* Left-aligned.
* Do not place the entire AI response inside a heavy chat bubble.
* Use clean readable typography.
* Support Markdown.
* Support headings, lists, tables, code blocks, and inline citations.
* Show generation status when loading.
* Include copy, regenerate, like, dislike, and source buttons.

## AI Answer with Citations Mockup

```text
┌──────────────────────────────────────────────────────────────┐
│ You                                                          │
│ What are the main authentication requirements?               │
└──────────────────────────────────────────────────────────────┘

◇ RAG Assistant

The authentication system uses JWT access tokens and refresh tokens.
User sessions are stored in Redis to support token revocation and
session expiration.

The main requirements are:

1. Validate user credentials.
2. Generate access and refresh tokens.
3. Store session metadata in Redis.
4. Revoke the session during logout.

Sources:
[1] authentication-spec.pdf · Page 4
[2] backend-architecture.md · Authentication Section

[Copy] [Regenerate] [Helpful] [View 2 sources]
```

## Chat Input Composer

The composer must remain sticky at the bottom of the main workspace.

Features:

* Auto-resizing textarea.
* Send button.
* Stop-generation button.
* File attachment button.
* Knowledge-base selector.
* Optional advanced-settings button.
* Keyboard shortcut hint.
* Enter to send.
* Shift+Enter for a new line.

Disable the send button when the input is empty.

Display uploaded attachment previews above the textarea.

## Composer Mockup

```text
┌────────────────────────────────────────────────────────────────┐
│ Attached: product-specification.pdf                     ×      │
├────────────────────────────────────────────────────────────────┤
│ Ask a question about your knowledge base...                    │
│                                                                │
│ + Attach    Knowledge: Product Docs ▾    RAG Settings ⚙        │
│                                                     Send  →    │
└────────────────────────────────────────────────────────────────┘
```

# Source Reference Panel

When the user clicks a citation or “View Sources”, open a right-side panel.

The panel must show:

* Source document name.
* File type.
* Relevant page or section.
* Similarity or relevance score.
* Retrieved text chunk.
* Button to preview the full document.
* Button to copy the excerpt.

## Source Panel Mockup

```text
┌───────────────────────────────────────┐
│ Sources                          ×    │
├───────────────────────────────────────┤
│ 2 references found                    │
│                                       │
│ ┌───────────────────────────────────┐ │
│ │ authentication-spec.pdf          │ │
│ │ Page 4 · Relevance 94%            │ │
│ │                                   │ │
│ │ “The authentication service...”  │ │
│ │                                   │ │
│ │ [Open document] [Copy excerpt]    │ │
│ └───────────────────────────────────┘ │
│                                       │
│ ┌───────────────────────────────────┐ │
│ │ backend-architecture.md           │ │
│ │ Section: Authentication           │ │
│ │ Relevance 88%                     │ │
│ │                                   │ │
│ │ “Redis is used to store...”       │ │
│ │                                   │ │
│ │ [Open document] [Copy excerpt]    │ │
│ └───────────────────────────────────┘ │
└───────────────────────────────────────┘
```

# Page 2: Knowledge Base

Create a page to manage knowledge bases and uploaded documents.

## Knowledge Base Header

Display:

* Page title.
* Short description.
* Search input.
* Filter button.
* Create knowledge base button.
* Upload document button.

## Knowledge Base Summary Cards

Display compact cards for:

* Total knowledge bases.
* Total documents.
* Documents processing.
* Storage usage.

Do not make these cards excessively large.

## Knowledge Base List

Each knowledge-base card must display:

* Name.
* Description.
* Number of documents.
* Total file size.
* Last updated date.
* Processing status.
* Team or visibility.
* Open button.
* Overflow action menu.

Actions:

* Open.
* Rename.
* Duplicate.
* Export metadata.
* Delete.

## Knowledge Base Page Mockup

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ Knowledge Base                                                           │
│ Manage documents used by your RAG assistant.                             │
│                                                                           │
│ [Search knowledge bases...] [Filter] [+ New Knowledge Base] [Upload]      │
│                                                                           │
│ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐  │
│ │ 4             │ │ 128           │ │ 3             │ │ 2.8 GB        │  │
│ │ Knowledge     │ │ Documents     │ │ Processing    │ │ Storage       │  │
│ └───────────────┘ └───────────────┘ └───────────────┘ └───────────────┘  │
│                                                                           │
│ ┌───────────────────────────────────────────────────────────────────────┐ │
│ │ Product Documentation                                      Active    │ │
│ │ Product specifications, user guides, and technical documentation.    │ │
│ │                                                                       │ │
│ │ 42 documents · 840 MB · Updated 2 hours ago              [Open] [⋯] │ │
│ └───────────────────────────────────────────────────────────────────────┘ │
│                                                                           │
│ ┌───────────────────────────────────────────────────────────────────────┐ │
│ │ Engineering Knowledge                                      Active    │ │
│ │ Architecture documents, APIs, and engineering guidelines.            │ │
│ │                                                                       │ │
│ │ 58 documents · 1.3 GB · Updated yesterday                [Open] [⋯] │ │
│ └───────────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────────┘
```

# Create Knowledge Base Dialog

Create a modal or dialog containing:

* Knowledge-base name.
* Description.
* Embedding model selection.
* Chunk-size configuration.
* Chunk-overlap configuration.
* Visibility.
* Save button.
* Cancel button.

Place advanced settings inside a collapsible section.

Default values:

* Chunk size: 800.
* Chunk overlap: 120.
* Visibility: Private.

Validate all fields using Zod.

# Upload Document Flow

Support drag-and-drop document upload.

Supported mock file types:

* PDF.
* DOCX.
* TXT.
* Markdown.
* CSV.
* JSON.
* HTML.

The upload UI must show:

* Drag-and-drop zone.
* Browse button.
* Supported formats.
* Maximum file-size information.
* Upload queue.
* Progress bar.
* Processing status.
* Retry action.
* Remove action.

## Upload Dialog Mockup

```text
┌─────────────────────────────────────────────────────────────┐
│ Upload Documents                                      ×     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                                                       │  │
│  │             Drop your files here                      │  │
│  │        or click to browse from your device            │  │
│  │                                                       │  │
│  │       PDF, DOCX, TXT, MD, CSV, JSON, HTML             │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  product-spec.pdf                                           │
│  Uploading                           68%                     │
│  ███████████████████░░░░░░░░░                              │
│                                                             │
│  user-guide.docx                                            │
│  Waiting                                                    │
│                                                             │
│                         [Cancel] [Upload 2 files]            │
└─────────────────────────────────────────────────────────────┘
```

# Page 3: Knowledge Base Detail

Display:

* Knowledge-base name.
* Description.
* Status.
* Number of documents.
* Last synchronized date.
* Ask-this-knowledge-base button.
* Upload button.
* Settings button.

Add tab navigation:

1. Documents.
2. Retrieval Test.
3. Configuration.
4. Activity.

# Documents Tab

Use a clean data table.

Columns:

* Document.
* Type.
* Size.
* Number of chunks.
* Status.
* Uploaded date.
* Actions.

Statuses:

* Ready.
* Uploading.
* Processing.
* Failed.
* Archived.

Add:

* Search.
* Status filter.
* File-type filter.
* Sort.
* Bulk selection.
* Bulk delete.
* Reprocess selected documents.

# Document Table Mockup

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ Product Documentation                                                   │
│ 42 documents · Updated 2 hours ago                                      │
│                                                                          │
│ [Ask this knowledge base] [Upload documents] [Settings]                  │
│                                                                          │
│ Documents | Retrieval Test | Configuration | Activity                    │
│                                                                          │
│ [Search documents...] [Status ▾] [File type ▾]                           │
│                                                                          │
│ □ Document                 Type   Chunks   Status       Uploaded     ⋯    │
│ ──────────────────────────────────────────────────────────────────────── │
│ □ product-spec.pdf         PDF    128      ● Ready      Today        ⋯    │
│ □ user-guide.docx          DOCX   84       ● Ready      Yesterday    ⋯    │
│ □ api-reference.md         MD     56       ◌ Processing 2 min ago    ⋯    │
│ □ outdated-policy.pdf      PDF    —        ● Failed     Jun 20       ⋯    │
└──────────────────────────────────────────────────────────────────────────┘
```

# Retrieval Test Tab

Create a playground for testing document retrieval without generating a final AI answer.

Inputs:

* Query.
* Number of results or Top K.
* Similarity threshold.
* Metadata filters.
* Search type: semantic, keyword, or hybrid.

Results must show:

* Rank.
* Document name.
* Retrieved chunk.
* Relevance score.
* Metadata.
* Page number.
* Copy action.

## Retrieval Test Mockup

```text
┌───────────────────────────────────────────────────────────────────────┐
│ Retrieval Test                                                        │
│ Test how the system retrieves context before sending it to the LLM.   │
│                                                                       │
│ Query                                                                 │
│ ┌───────────────────────────────────────────────────────────────────┐ │
│ │ How does the authentication flow work?                            │ │
│ └───────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│ Search type [Hybrid ▾]   Top K [5]   Threshold [0.70]   [Run Test]  │
│                                                                       │
│ Results                                                               │
│                                                                       │
│ #1 authentication-spec.pdf                         Score: 0.94        │
│ Page 4 · Authentication                                               │
│ “The authentication service validates credentials before...”         │
│                                                                       │
│ #2 backend-architecture.md                         Score: 0.88        │
│ Section: Security                                                     │
│ “JWT access tokens are used for short-lived authentication...”        │
└───────────────────────────────────────────────────────────────────────┘
```

# Page 4: Chat History

Display previous conversations grouped by date:

* Today.
* Yesterday.
* Previous 7 days.
* Previous 30 days.
* Older.

Features:

* Search conversations.
* Filter by knowledge base.
* Rename conversation.
* Pin conversation.
* Delete conversation.
* Export conversation.
* Open conversation.

Each conversation item should display:

* Title.
* Short preview.
* Knowledge-base name.
* Last activity.
* Message count.

# Page 5: Settings

Create settings with left-side tab navigation.

Sections:

1. General.
2. Model.
3. Retrieval.
4. Appearance.
5. Data and Privacy.

## General Settings

Include:

* Workspace name.
* Default knowledge base.
* Default language.
* Auto-save chat.
* Citation display preference.

## Model Settings

Use mock configuration fields:

* Provider.
* Model.
* Base URL.
* Temperature.
* Maximum output tokens.
* Streaming toggle.

Possible providers:

* Local Model.
* Ollama.
* OpenAI-compatible API.
* Custom endpoint.

Do not expose real secrets.

Create a masked API-key field using placeholder data.

## Retrieval Settings

Include:

* Search strategy.
* Top K.
* Similarity threshold.
* Reranker toggle.
* Maximum context chunks.
* Citation requirement.
* Include source metadata.
* Hybrid-search weights.

## Appearance Settings

Include:

* Light mode.
* Dark mode.
* System mode.
* Compact mode.
* Sidebar behavior.
* Response font size.

# Shared Components

Create reusable components for:

* App sidebar.
* Mobile navigation.
* Top navigation.
* Page header.
* Chat message.
* Chat composer.
* Source citation.
* Source side panel.
* Knowledge-base selector.
* Upload dropzone.
* Upload progress item.
* Document status badge.
* Empty state.
* Loading skeleton.
* Confirmation dialog.
* Search input.
* Filter popover.
* Settings section.
* Markdown response renderer.
* Code block.
* Toast notification.
* Error state.
* Pagination.
* Command palette.

# Command Palette

Add a command palette opened using:

* `Ctrl + K` on Windows/Linux.
* `Cmd + K` on macOS.

Commands:

* New chat.
* Search chat history.
* Open knowledge base.
* Upload document.
* Open settings.
* Toggle theme.

# Required Interaction States

Every interactive component must support:

* Default.
* Hover.
* Focus.
* Active.
* Disabled.
* Loading.
* Success.
* Error.
* Empty state.

Do not leave buttons without interactions.

Use realistic mock state changes.

Examples:

* Uploading a file updates its progress.
* Clicking send adds a user message.
* The assistant displays a loading state.
* A mock response appears after loading.
* Clicking a citation opens the source panel.
* Deleting a document requires confirmation.
* Changing settings displays a success toast.

# Loading State

For AI generation, use a subtle status indicator.

Example statuses:

* Understanding your question.
* Searching the knowledge base.
* Reviewing relevant documents.
* Generating the answer.

Do not use distracting animations.

# Error Handling

Create friendly error states for:

* Upload failure.
* Unsupported file format.
* File too large.
* Document processing failure.
* No retrieval results.
* AI response failure.
* Network failure.
* Empty knowledge base.

Each error state must include a useful next action.

# Responsive Behavior

## Desktop

* Full sidebar.
* Main chat area.
* Optional source panel.
* Sticky composer.

## Tablet

* Collapsed sidebar by default.
* Source panel displayed as an overlay.
* Maintain comfortable content width.

## Mobile

* Navigation becomes a drawer.
* Source panel becomes a bottom sheet or full-screen dialog.
* Chat composer remains sticky.
* Hide non-essential metadata.
* Stack all form fields vertically.
* Buttons must have sufficient touch targets.
* Knowledge-base table becomes a card list.

# Accessibility Requirements

Follow WCAG-friendly practices.

Include:

* Semantic HTML.
* Keyboard navigation.
* Visible focus states.
* ARIA labels for icon-only buttons.
* Proper dialog focus trapping.
* Sufficient color contrast.
* Screen-reader-friendly loading status.
* Do not rely only on color to communicate status.
* Respect reduced-motion preferences.

# Mock Data

Create realistic typed mock data for:

* Knowledge bases.
* Documents.
* Chat conversations.
* User messages.
* AI messages.
* Source references.
* Retrieval-test results.
* Upload queue.
* RAG settings.

Avoid placeholder labels such as:

* Lorem ipsum.
* Item 1.
* Test data.
* Example text.

Use realistic RAG and software-documentation content.

# Frontend API Abstraction

Create a service layer so mock APIs can later be replaced by real backend endpoints.

Suggested services:

```text
services/
├── chat.service.ts
├── knowledge-base.service.ts
├── document.service.ts
├── retrieval.service.ts
├── upload.service.ts
└── settings.service.ts
```

Suggested future endpoint contracts:

```text
POST   /api/chat
GET    /api/chats
GET    /api/chats/:id
DELETE /api/chats/:id

GET    /api/knowledge-bases
POST   /api/knowledge-bases
GET    /api/knowledge-bases/:id
PATCH  /api/knowledge-bases/:id
DELETE /api/knowledge-bases/:id

POST   /api/knowledge-bases/:id/documents
GET    /api/knowledge-bases/:id/documents
DELETE /api/documents/:id
POST   /api/documents/:id/reprocess

POST   /api/retrieval/test
GET    /api/settings
PATCH  /api/settings
```

Create TypeScript interfaces for request and response structures.

# Suggested Folder Structure

```text
src/
├── app/
│   ├── page.tsx
│   ├── history/
│   │   └── page.tsx
│   ├── knowledge/
│   │   ├── page.tsx
│   │   └── [id]/
│   │       └── page.tsx
│   ├── settings/
│   │   └── page.tsx
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── layout/
│   ├── chat/
│   ├── knowledge/
│   ├── documents/
│   ├── retrieval/
│   ├── settings/
│   ├── shared/
│   └── ui/
│
├── services/
├── stores/
├── hooks/
├── lib/
├── types/
├── constants/
└── mocks/
```

# Code Quality Requirements

* Use strict TypeScript.
* Avoid `any`.
* Keep components small and reusable.
* Separate business logic from presentation.
* Avoid duplicated UI code.
* Use semantic component names.
* Add concise comments only for complex logic.
* Use consistent naming conventions.
* Do not place the entire application inside one large component.
* Avoid unnecessary dependencies.
* Avoid premature overengineering.

# UI Quality Requirements

The final interface must not look like a generic admin template.

It should feel like a polished AI workspace inspired by modern products such as:

* ChatGPT.
* Claude.
* Notion.
* Linear.
* Perplexity.

Do not directly copy their branding, colors, or exact layouts.

Prioritize:

1. Clear information hierarchy.
2. Easy document upload.
3. Easy knowledge-base selection.
4. Readable AI responses.
5. Transparent citations.
6. Fast navigation.
7. Minimal cognitive load.

# Deliverables

Generate:

1. Complete frontend source code.
2. All required routes.
3. Reusable UI components.
4. Responsive layouts.
5. Light and dark themes.
6. Typed mock data.
7. Mock API service layer.
8. Loading, empty, success, and error states.
9. Functional interactions using frontend state.
10. README with setup and run instructions.

# Execution Instructions

Follow these implementation steps:

1. Initialize the Next.js TypeScript project.
2. Configure Tailwind CSS and shadcn/ui.
3. Create design tokens and global styling.
4. Build the application shell and responsive navigation.
5. Build the main RAG chat interface.
6. Build the source-reference panel.
7. Build knowledge-base management.
8. Build document upload and processing states.
9. Build the knowledge-base detail page.
10. Build the retrieval test playground.
11. Build chat history.
12. Build the settings page.
13. Connect all screens using typed mock services.
14. Add validation, accessibility, and responsive behavior.
15. Review the UI for visual consistency.
16. Ensure the project runs without TypeScript, lint, or build errors.

Do not stop after creating only a landing page or static mockup.

The result must be a functional multi-page frontend prototype that can later be integrated with a real RAG backend.
