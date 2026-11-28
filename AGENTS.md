# AGENTS.md
# CMS Diseminasi KKN & AI Diseminasi Studio

**Project:** CMS Diseminasi KKN  
**Version:** 1.0  
**Purpose:** Digital documentation, publication, and automatic presentation generation for KKN activities.

---

## 1. PROJECT OBJECTIVE

Build a web-based CMS that allows administrators to manage and publish KKN documentation, including:

- KKN reports
- Activity photos
- Activity videos
- PowerPoint presentations
- PDF documents
- Village and group information
- Program work documentation

The system must also provide an AI-powered presentation generator that transforms KKN reports and documentation into editable presentations.

The platform must support:

1. Public website for visitors.
2. Admin dashboard for content management.
3. AI-assisted report analysis.
4. Automatic slide generation.
5. Editable presentation preview.
6. PPTX and PDF export.
7. Animated web presentation.

The final product must be usable, maintainable, responsive, and suitable for real-world academic documentation.

---

## 2. IMPORTANT CODING RULES

You are working as an AI coding assistant inside an existing development environment.

### Mandatory rules

1. Inspect the existing project before modifying anything.
2. Do not recreate the project from scratch.
3. Do not replace the existing framework without explicit approval.
4. Do not delete existing features or components unless explicitly requested.
5. Do not modify unrelated modules.
6. Do not overwrite existing configuration files without inspecting them.
7. Do not generate duplicate components or duplicate database tables.
8. Do not create mock functionality and present it as a completed feature.
9. Do not use placeholder buttons that have no working functionality.
10. Do not hardcode API keys, credentials, or secrets.
11. Do not install unnecessary dependencies.
12. Do not change the existing UI design system without approval.

### Before coding

Always inspect:

- Project directory structure
- Existing package configuration
- Backend framework
- Frontend framework
- Database configuration
- Existing routes
- Existing authentication
- Existing components
- Existing CSS and design system
- Existing environment variables

If the project already has a working implementation, extend it instead of replacing it.

---

## 3. TECHNOLOGY STACK

Use the existing project stack whenever it is already established.

For a new project, the recommended stack is:

### Frontend

- React
- Vite
- JavaScript or TypeScript
- React Router
- CSS Modules or existing CSS architecture
- Framer Motion for UI animation

Do not use Tailwind CSS unless explicitly requested.

Use reusable React components and maintain a consistent design system.

### Backend

- Laravel
- REST API
- Laravel validation
- Laravel authentication
- Laravel queues

### Database

- MySQL

Use migrations for database changes.

Never create database tables manually without corresponding migration files.

### Presentation generation

- PptxGenJS for PowerPoint generation
- Reveal.js or React-based presentation renderer for web slides
- PDF export using an appropriate rendering engine

### File storage

Start with local storage or the storage system already configured in the project.

Keep file metadata in the database and actual file contents in storage.

### AI integration

Use a configurable AI provider.

The application must not depend on a single hardcoded AI model or API key.

---

## 4. PROJECT ARCHITECTURE

Use a modular architecture.

Suggested modules:

```text
CMS
├── Authentication
├── Dashboard
├── KKN Groups
├── Villages
├── Reports
├── Programs
├── Media Gallery
├── Videos
├── Presentations
├── Categories
├── Search
└── Settings

AI DISSEMINATION STUDIO
├── Document Processing
├── Report Analysis
├── Content Extraction
├── Photo Selection
├── Slide Generation
├── Presentation Editor
├── PPTX Export
├── PDF Export
└── Web Presentation
```

Keep business logic outside controllers whenever possible.

Use services for complex operations.

Example:

```text
app/
├── Http/
│   ├── Controllers/
│   └── Requests/
├── Models/
├── Services/
│   ├── ReportService.php
│   ├── MediaService.php
│   ├── PresentationService.php
│   └── AIService.php
├── Jobs/
├── Policies/
└── Enums/
```

Adapt this structure to the existing project instead of forcing a new structure unnecessarily.

---

## 5. DATABASE DESIGN

Create database migrations for the following entities.

### Users

Stores administrator and editor accounts.

Fields:

- id
- name
- email
- password
- role
- timestamps

Roles:

- admin
- editor

### KKN Groups

Stores KKN group information.

Fields:

- id
- group_name
- academic_year
- period
- village_id
- description
- leader_name
- status
- timestamps

### Villages

Fields:

- id
- village_name
- district
- regency
- province
- description
- timestamps

### Reports

Fields:

- id
- group_id
- title
- slug
- abstract
- report_file
- content
- publication_status
- published_at
- timestamps

### Programs

Fields:

- id
- group_id
- title
- description
- objectives
- implementation_date
- results
- impact
- timestamps

### Media

Fields:

- id
- group_id
- program_id
- file_path
- file_type
- title
- description
- taken_at
- metadata
- timestamps

### Presentations

Fields:

- id
- group_id
- report_id
- title
- presentation_data
- pptx_path
- pdf_path
- status
- timestamps

### Categories

Fields:

- id
- name
- slug
- description
- timestamps

Create relationships between reports, groups, programs, media, and presentations.

Use foreign keys and appropriate indexes.

Do not store large binary files directly inside MySQL.

---

## 6. CMS FUNCTIONAL REQUIREMENTS

### Dashboard

Display:

- Total KKN groups
- Total reports
- Total programs
- Total photos
- Total videos
- Total presentations
- Recent activities

Statistics must come from actual database records.

### Report management

Administrators must be able to:

- Create reports
- Edit reports
- Upload PDF or DOCX
- Add report descriptions
- Assign reports to KKN groups
- Assign categories
- Preview documents
- Publish and unpublish reports
- Delete reports with confirmation

### Media management

Administrators must be able to:

- Upload multiple images
- Upload videos or add video URLs
- Edit media descriptions
- Assign media to programs
- Generate thumbnails
- Preview media
- Delete media

Validate file types and file sizes on the backend.

Never trust file extensions alone.

### Presentation management

Administrators must be able to:

- Upload existing PPTX files
- Upload existing PDF presentations
- Generate presentations from reports
- Preview presentations
- Edit presentation content
- Export PPTX
- Export PDF
- Publish web presentations

---

## 7. AI DISSEMINATION STUDIO

This is the main differentiating feature of the platform.

### Input

The system must support:

- PDF reports
- DOCX reports
- Text-based reports
- Activity photos
- Program descriptions
- Group information

### Processing workflow

```text
Upload Report
     |
     v
Validate File
     |
     v
Extract Text
     |
     v
Analyze Report
     |
     v
Generate Structured Content
     |
     v
Select Relevant Photos
     |
     v
Generate Slide Structure
     |
     v
Admin Review
     |
     v
Generate Presentation
```

### Report analysis

AI should identify:

- Report title
- Background
- Problems
- Objectives
- Programs
- Implementation
- Results
- Impact
- Conclusion

AI must not invent facts, statistics, dates, achievements, or outcomes.

If information is missing, return a warning instead of generating fabricated content.

### AI output format

AI must generate structured JSON.

Example:

```json
{
  "title": "KKN Desa Digital",
  "summary": "Summary based on the source report.",
  "slides": [
    {
      "type": "cover",
      "title": "KKN Desa Digital",
      "subtitle": "Community Development Program",
      "source": []
    },
    {
      "type": "background",
      "title": "Background",
      "content": [
        "Problem identified in the report"
      ],
      "source": [
        {
          "section": "Background",
          "page": 2
        }
      ]
    },
    {
      "type": "activity",
      "title": "Digital Literacy Program",
      "content": [
        "Activity description extracted from the report"
      ],
      "media_ids": [],
      "source": []
    }
  ]
}
```

Validate AI output before saving it.

If JSON is invalid, retry or return a clear error.

Never render arbitrary AI-generated HTML or JavaScript.

---

## 8. AUTOMATIC PRESENTATION GENERATOR

The system must generate presentations from structured report data.

### Slide types

Create reusable slide templates:

- Cover
- Background
- Objectives
- Problem statement
- Program overview
- Timeline
- Activity documentation
- Results
- Impact
- Statistics
- Conclusion
- Closing

Each slide must use a predefined layout.

### Presentation generation

The system should:

1. Read structured report data.
2. Select an appropriate slide template.
3. Insert relevant text.
4. Select suitable photos.
5. Generate slide order.
6. Save presentation data.
7. Render a preview.
8. Export the presentation.

### Photo selection

AI may recommend photos based on:

- Program name
- Photo description
- Report context
- Date
- Existing metadata

The administrator must be able to replace the selected photo manually.

Do not automatically use unrelated photos.

### Editable presentation

The presentation must remain editable after generation.

Administrators must be able to:

- Edit titles
- Edit text
- Replace photos
- Change slide layouts
- Reorder slides
- Add slides
- Delete slides

---

## 9. PRESENTATION RENDERING

The platform must support two presentation modes.

### Mode A: PowerPoint

Generate an editable PPTX file.

Use PptxGenJS or the existing presentation generation library.

Requirements:

- Correct slide dimensions
- Consistent typography
- Proper image placement
- No overflowing text
- No broken images
- Editable text and images
- Consistent theme

Do not assume every web animation can be converted into native PowerPoint animation.

### Mode B: Animated Web Presentation

Create a browser-based slideshow.

Features:

- Fullscreen presentation
- Keyboard navigation
- Previous and next controls
- Slide progress
- Smooth transitions
- Animated text
- Image transitions
- Timeline animation
- Responsive layout

Use Reveal.js or an existing React presentation renderer.

Animations must be smooth but not excessive.

Respect reduced-motion accessibility preferences.

### Optional video export

Video export may be implemented in a later phase.

Use a suitable rendering pipeline, such as browser automation and FFmpeg.

Do not implement video export before PPTX and web presentation are working correctly.

---

## 10. UI/UX REQUIREMENTS

The interface must be modern, clean, and professional.

### Public website

Pages:

- Home
- About
- KKN Groups
- Reports
- Programs
- Gallery
- Videos
- Presentations
- Search results
- Report detail
- Program detail

### Admin dashboard

Pages:

- Dashboard
- Reports
- Groups
- Programs
- Media
- Presentations
- AI Studio
- Categories
- Settings

### Design rules

- Use consistent spacing.
- Use reusable components.
- Maintain responsive layouts.
- Use accessible colors.
- Provide loading states.
- Provide empty states.
- Provide error states.
- Provide success notifications.
- Use confirmation dialogs for destructive actions.

Do not redesign unrelated pages during feature implementation.

---

## 11. SECURITY REQUIREMENTS

Implement:

- Authentication
- Authorization
- Input validation
- File validation
- Secure file storage
- CSRF protection where applicable
- Rate limiting for AI endpoints
- Protection against unauthorized file access
- Secure environment variables

Never expose API keys to frontend code.

Do not allow uploaded files to execute as server-side code.

Validate file content and MIME type.

Use authorization policies for administrative actions.

---

## 12. CODING WORKFLOW

Follow this workflow for every feature.

### Step 1: Inspect

Read the existing code and identify the files involved.

### Step 2: Plan

Explain briefly:

- What needs to change
- Which files will be modified
- Which files will be created
- Whether database changes are required
- Whether dependencies are required

### Step 3: Implement

Implement only the requested feature.

Do not modify unrelated code.

### Step 4: Validate

Run:

- Relevant tests
- Backend validation
- Frontend build
- Linter if configured

### Step 5: Report

Summarize:

- Features implemented
- Files modified
- Database changes
- Commands executed
- Remaining limitations

Do not claim a feature is complete if it has not been tested.

---

## 13. DEVELOPMENT PHASES

Implement the project incrementally.

### Phase 1: CMS Foundation

- Authentication
- Admin dashboard
- Database migrations
- KKN groups
- Villages
- Reports
- Programs
- Media management

### Phase 2: Public Website

- Homepage
- Report archive
- Group pages
- Program pages
- Gallery
- Video pages
- Search

### Phase 3: Document Processing

- PDF extraction
- DOCX extraction
- File validation
- Report metadata extraction
- Processing status

### Phase 4: AI Presentation Generator

- AI integration
- Structured JSON output
- Slide generation
- Template selection
- Photo recommendations
- Presentation preview

### Phase 5: Presentation Editor

- Slide navigation
- Text editing
- Photo replacement
- Slide reordering
- Layout selection
- Save presentation

### Phase 6: Export

- PPTX export
- PDF export
- Download management

### Phase 7: Animated Presentation

- Web slideshow
- Animation presets
- Transitions
- Fullscreen mode

### Phase 8: Optimization

- Search optimization
- Performance
- Security review
- Accessibility
- Deployment preparation

Do not skip phases unless the project already contains a working implementation.

---

## 14. TESTING REQUIREMENTS

Test the following scenarios:

### CMS

- Admin can log in.
- Admin can create a report.
- Admin can upload a PDF.
- Admin can upload photos.
- Admin can publish content.
- Public visitors can access published content.
- Unpublished content is not publicly accessible.

### AI Studio

- Valid PDF can be processed.
- Valid DOCX can be processed.
- Unsupported files are rejected.
- AI output is validated.
- Missing information is reported.
- Generated slides can be edited.
- Generated presentation can be saved.

### Export

- PPTX file can be downloaded.
- PPTX opens correctly.
- PDF export works.
- Web presentation works.
- Images are not missing.
- Text does not overflow.

### Security

- Unauthorized users cannot access admin functions.
- Invalid files are rejected.
- API keys are not exposed.
- Private files are protected.

---

## 15. DEFINITION OF DONE

A feature is complete only when:

- The implementation works.
- The interface is usable.
- Data is persisted correctly.
- Validation is implemented.
- Error handling exists.
- Relevant tests pass.
- Existing functionality remains intact.
- No unnecessary dependencies are added.
- No unrelated files are modified.

---

## 16. FINAL INSTRUCTION TO AI CODING ASSISTANT

You are not allowed to rebuild the project simply because a new feature is requested.

Always inspect the current implementation first.

Preserve existing architecture, UI, components, routes, database relationships, and working functionality.

When a feature requires architectural changes, explain the reason and propose the smallest safe modification.

Prioritize correctness, maintainability, security, and real functionality over visual complexity.

The objective is to deliver a complete and usable CMS Diseminasi KKN with an AI-powered presentation generation system.

Do not create a collection of disconnected mockup pages.

Build a functional product incrementally.
