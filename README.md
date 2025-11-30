# ProductivityAI - ADHD Productivity Assistant

AI-powered productivity application designed to help people with ADHD manage tasks, plan their day, and stay focused.

## ✨ Features

- 📝 **Task Management** - Smart task organization with priorities, labels, and due dates
- 📅 **Daily Planning** - AI-assisted daily planning with energy levels and motivation tracking
- 📔 **Journal** - Daily reflection and progress tracking
- 🤔 **Decision Support** - AI-powered decision-making assistance
- 💬 **Support Chat** - ADHD-specific coaching and support
- 🔄 **Integrations** - Todoist and Google Calendar sync (ready to configure)

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔗 Integracje (Ready to Configure)

The application has **full integration infrastructure** prepared for:

- **Todoist** - Two-way task synchronization
- **Google Calendar** - Calendar event sync
- **OpenAI** - AI assistant (already integrated via spark.llm)

### 📚 Integration Documentation

All integration code is ready and waiting in `src/services/`:

- **[QUICK_START.md](QUICK_START.md)** - Quick setup guide (15 minutes)
- **[IMPLEMENTATION_STEPS.md](IMPLEMENTATION_STEPS.md)** - Step-by-step integration guide
- **[INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md)** - Complete API reference and architecture
- **[INTEGRATION_FAQ.md](INTEGRATION_FAQ.md)** - Common questions and troubleshooting
- **[src/services/EXAMPLES.md](src/services/EXAMPLES.md)** - Code examples ready to copy

### 🛠️ Integration Structure

```
src/services/
├── todoist/
│   ├── TodoistClient.ts        ✅ Complete
│   ├── TodoistAuth.ts          ✅ Complete
│   ├── TodoistSync.ts          ✅ Complete
│   ├── TodoistMapper.ts        ✅ Complete
│   └── types.ts                ✅ Complete
├── calendar/
│   ├── GoogleCalendarClient.ts ✅ Complete
│   ├── GoogleCalendarAuth.ts   ✅ Complete
│   ├── GoogleCalendarSync.ts   ✅ Complete
│   └── types.ts                ✅ Complete
└── sync/
    ├── SyncManager.ts          ✅ Complete
    ├── ConflictResolver.ts     ✅ Complete
    └── SyncState.ts            ✅ Complete
```

### ⚡ Quick Integration Setup

1. **Register apps** (15 min):
   - [Todoist App Console](https://developer.todoist.com/appconsole.html)
   - [Google Cloud Console](https://console.cloud.google.com)
   - [OpenAI Platform](https://platform.openai.com) (optional)

2. **Configure** (2 min):
   ```bash
   cp .env.example .env.local
   # Fill in your API keys
   ```

3. **Install package** (1 min):
   ```bash
   npm install date-fns-tz
   ```

4. **Implement UI components** (1-2 hours):
   - See `IMPLEMENTATION_STEPS.md` for detailed instructions
   - Copy-paste ready code from `src/services/EXAMPLES.md`

5. **Test and deploy** (30 min)

**Total time: ~2-3 hours for full integration**

### 🎯 What's Already Done

- ✅ Complete API clients for Todoist and Google Calendar
- ✅ OAuth 2.0 authentication flows
- ✅ Two-way synchronization logic
- ✅ Conflict resolution system
- ✅ Type-safe TypeScript interfaces
- ✅ Comprehensive documentation
- ✅ Ready-to-use code examples

### 🔜 What You Need to Do

- Create UI components for connection buttons
- Add OAuth callback routes
- Hook up sync to your task management
- Configure environment variables

**Everything else is ready and waiting!**

## 🏗️ Tech Stack

- **React 19** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui**
- **Framer Motion** - Animations
- **Spark KV** - Data persistence
- **OpenAI API** - AI features (via spark.llm)

## 📖 Documentation

- **[PRD.md](PRD.md)** - Product requirements and design system
- **[CONTEXT.md](CONTEXT.md)** - Application context and architecture
- **[BUGFIX_SUMMARY.md](BUGFIX_SUMMARY.md)** - Bug fixes and improvements

## 🔐 Environment Variables

See `.env.example` for all available configuration options.

## 📝 License

The Spark Template files and resources from GitHub are licensed under the terms of the MIT license, Copyright GitHub, Inc.
