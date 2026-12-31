# paisa-psychology-composio-make-youtube-automation
AI-powered YouTube automation for Paisa Psychology using Claude AI, Composio, Make.com, and the official YouTube Data API v3. Includes bilingual Urdu-English content generation, Shorts video production with FFmpeg, scheduled workflows, analytics, secure integrations, and human approval before publishing.
PAISA PSYCHOLOGY — YouTube Automation

AI-powered YouTube content automation system using Claude AI, Composio, Make.com, and the official YouTube Data API v3.

Build Smarter. Understand Money Better.

Overview

Paisa Psychology focuses on creating original educational content about money psychology, financial behavior, spending habits, saving, decision-making, and wealth-building principles.

The automation system is designed to streamline content creation and video publishing workflows.

Technology Stack

Technology| Purpose
Claude AI| AI scripts and content generation
Composio| AI-to-app integrations
Make.com| Workflow automation
YouTube Data API v3| YouTube integration
FFmpeg| Video processing and rendering
Google Sheets| Content and publishing tracking
Node.js| Backend automation
Firebase| Optional database and application services

Core Features

- Original Urdu and English video scripts.
- YouTube Shorts content generation.
- SEO-friendly titles, descriptions and tags.
- Video production workflow using FFmpeg.
- Composio integration architecture.
- Make.com workflow automation.
- YouTube Data API v3 integration.
- Content tracking and execution logs.
- Error handling and retry strategy.
- Human approval before public publishing.

Publishing Schedule

Target schedule — Pakistan Standard Time (PKT):

Time| Content
07:00 AM| YouTube Short
02:00 PM| YouTube Short
07:00 PM| YouTube Short

These are planned schedule settings, not proof of an active automation.

Project Architecture

PAISA PSYCHOLOGY
       |
       v
    Claude AI
       |
       v
 Script Generation
       |
       v
 Content Validation
       |
       v
 FFmpeg Video Production
       |
       v
 Human Review & Approval
       |
       v
    Composio
       |
       v
    Make.com
       |
       v
 YouTube Data API v3
       |
       v
 YouTube Publishing
       |
       v
 Analytics & Logs

Project Structure

paisa-psychology-composio-make-youtube-automation/
│
├── README.md
├── .gitignore
├── .env.example
│
├── src/
│   ├── ai/
│   │   ├── script-generator.js
│   │   └── content-validator.js
│   │
│   ├── video/
│   │   └── ffmpeg-renderer.js
│   │
│   ├── youtube/
│   │   └── youtube-client.js
│   │
│   └── automation/
│       └── workflow-manager.js
│
├── config/
│   └── schedule.js
│
├── tests/
│
└── docs/
    ├── SETUP.md
    ├── SECURITY.md
    └── ROLLBACK.md

This is the proposed structure; files and integrations must be implemented and verified.

Setup

1. Clone Repository

git clone https://github.com/YOUR_USERNAME/paisa-psychology-composio-make-youtube-automation.git

cd paisa-psychology-composio-make-youtube-automation

2. Install Dependencies

npm install

3. Configure Environment

Create a local ".env" file using ".env.example".

Example configuration:

ANTHROPIC_API_KEY=
COMPOSIO_API_KEY=
YOUTUBE_CLIENT_ID=
YOUTUBE_CLIENT_SECRET=
YOUTUBE_REFRESH_TOKEN=
FIREBASE_PROJECT_ID=

Never commit ".env" or API credentials to GitHub.

4. Install FFmpeg

On Windows, install the standard Winget package (not `Gyan.FFmpeg.Shared`):

```powershell
winget install --id Gyan.FFmpeg --exact
```

Close and reopen PowerShell so it picks up PATH changes. Verify both commands:

```powershell
ffmpeg -version
ffprobe -version
```

If either command is not found, confirm the standard `Gyan.FFmpeg` package is
installed and that its executable directory is on `PATH`. On macOS or Linux,
install FFmpeg with your package manager, then run the same verification commands.

5. Configure Integrations

- Configure Claude AI access.
- Connect supported applications through Composio.
- Configure Make.com scenarios.
- Set up YouTube Data API v3 and OAuth authorization.
- Test integrations using private or draft workflows before public publishing.

Security

- Store credentials in environment variables or a managed secrets service.
- Never expose OAuth tokens or API keys in source code.
- Apply least-privilege permissions.
- Validate generated content and uploaded media.
- Maintain execution logs without recording secrets.
- Require authorized human approval before public publishing.
- Protect the main branch and review code changes.

Testing & Release Policy

A feature is not considered complete until:

1. Implementation is present.
2. Automated tests execute successfully.
3. Security checks pass.
4. Integration behavior is verified.
5. Failure handling is tested.
6. Rollback instructions are documented.

No evidence → No DONE.

Rollback

- Disable the affected Make.com scenario.
- Stop scheduled execution.
- Revoke compromised OAuth credentials if necessary.
- Restore the last verified Git commit.
- Restore database backups where applicable.
- Verify the system before re-enabling workflows.

Roadmap

- [ ] Initialize Node.js project.
- [ ] Implement Claude content generation.
- [ ] Implement Composio integration.
- [ ] Configure Make.com workflows.
- [ ] Implement FFmpeg rendering.
- [ ] Configure YouTube OAuth.
- [ ] Implement content approval workflow.
- [ ] Add analytics tracking.
- [ ] Add automated tests.
- [ ] Verify scheduled execution.
- [ ] Complete security review.

License

License: To be determined.

Project

Paisa Psychology

AI-powered educational content about money, behavior, and financial psychology.

Status: Architecture and implementation planning. No live integration or production deployment is claimed.
