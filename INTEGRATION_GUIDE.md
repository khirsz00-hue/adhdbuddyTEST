# 🔄 Przewodnik Integracji ProductivityAI

## Spis treści
1. [Przegląd integracji](#przegląd-integracji)
2. [Todoist - Integracja API](#todoist---integracja-api)
3. [Google Calendar - Integracja](#google-calendar---integracja)
4. [OpenAI - Konfiguracja](#openai---konfiguracja)
5. [Synchronizacja dwukierunkowa](#synchronizacja-dwukierunkowa)
6. [Implementacja krok po kroku](#implementacja-krok-po-kroku)
7. [Testowanie integracji](#testowanie-integracji)
8. [Troubleshooting](#troubleshooting)

---

## Przegląd integracji

### Co będziemy integrować?

1. **Todoist API v9** - Dwukierunkowa synchronizacja zadań
2. **Google Calendar API v3** - Synchronizacja kalendarza i eventów
3. **OpenAI API** - Asystent AI (GPT-4)

### Architektura

```
ProductivityAI (Frontend)
    ↕️ (Dwukierunkowa sync)
Todoist API ← Webhook Notifications
    ↕️
Google Calendar API ← Push Notifications
    ↕️
OpenAI API (Analiza i sugestie)
```

---

## Todoist - Integracja API

### 1. Rejestracja aplikacji w Todoist

#### Krok 1: Załóż konto deweloperskie
1. Wejdź na: https://developer.todoist.com/appconsole.html
2. Zaloguj się swoim kontem Todoist
3. Kliknij **"Create a new app"**

#### Krok 2: Skonfiguruj aplikację
```
App name: ProductivityAI
App description: ADHD-focused productivity assistant with AI
OAuth redirect URL: http://localhost:5173/auth/todoist/callback
                     (produkcyjnie: https://twoja-domena.com/auth/todoist/callback)
```

#### Krok 3: Zapisz dane uwierzytelniające
Po utworzeniu aplikacji otrzymasz:
- **Client ID** (np. `abc123def456`)
- **Client Secret** (np. `xyz789uvw012`)
- **Test Token** (do developmentu)

### 2. Czego będziemy synchronizować?

#### Z Todoist → ProductivityAI:
- ✅ **Zadania** (tasks)
  - ID, nazwa, opis
  - Data wykonania (due date)
  - Priorytet (1-4)
  - Etykiety (labels)
  - Projekty
  - Sekcje
  - Komentarze
  - Status (completed/active)
  
- ✅ **Projekty** (projects)
  - ID, nazwa, kolor
  - Hierarchia (parent/child)
  
- ✅ **Subtaski** (sub-tasks via parent_id)
  
- ✅ **Komentarze** (comments)

#### Z ProductivityAI → Todoist:
- ✅ Wszystkie zmiany zadań
- ✅ Nowe zadania utworzone w aplikacji
- ✅ Zmiany statusu (completed/reopened)
- ✅ Nowe komentarze i notatki AI
- ✅ Zmiany priorytetów, dat, etykiet

### 3. Todoist API - Endpointy

```typescript
// Podstawowy URL
const TODOIST_API_URL = 'https://api.todoist.com/rest/v2'

// Główne endpointy:
GET    /projects              // Lista projektów
POST   /projects              // Nowy projekt
GET    /projects/{id}         // Szczegóły projektu
POST   /projects/{id}         // Aktualizacja
DELETE /projects/{id}         // Usunięcie

GET    /tasks                 // Lista zadań (z filtrami)
POST   /tasks                 // Nowe zadanie
GET    /tasks/{id}            // Szczegóły zadania
POST   /tasks/{id}            // Aktualizacja
POST   /tasks/{id}/close      // Zamknięcie zadania
POST   /tasks/{id}/reopen     // Ponowne otwarcie
DELETE /tasks/{id}            // Usunięcie

GET    /comments              // Komentarze (z filtrem task_id)
POST   /comments              // Nowy komentarz
GET    /comments/{id}         // Szczegóły
POST   /comments/{id}         // Aktualizacja
DELETE /comments/{id}         // Usunięcie

GET    /labels                // Lista etykiet
POST   /labels                // Nowa etykieta
```

### 4. Format danych Todoist

```typescript
// Zadanie w Todoist
interface TodoistTask {
  id: string
  project_id: string
  section_id?: string
  content: string              // Nazwa zadania
  description: string          // Opis
  is_completed: boolean
  labels: string[]             // Nazwy etykiet
  parent_id?: string           // ID rodzica (subtask)
  order: number
  priority: 1 | 2 | 3 | 4      // 1=najniższy, 4=najwyższy (!)
  due?: {
    date: string               // Format: YYYY-MM-DD
    is_recurring: boolean
    datetime?: string          // Z czasem: YYYY-MM-DDTHH:mm:ss
    string: string             // "tomorrow", "every monday"
    timezone?: string
  }
  url: string                  // Link do zadania w Todoist
  comment_count: number
  created_at: string           // ISO 8601
  creator_id: string
  assignee_id?: string
  assigner_id?: string
  duration?: {
    amount: number
    unit: 'minute' | 'day'
  }
}

// Projekt w Todoist
interface TodoistProject {
  id: string
  name: string
  color: string                // np. "berry_red", "blue"
  parent_id?: string
  order: number
  comment_count: number
  is_shared: boolean
  is_favorite: boolean
  is_inbox_project: boolean
  is_team_inbox: boolean
  view_style: 'list' | 'board'
  url: string
}

// Komentarz w Todoist
interface TodoistComment {
  id: string
  task_id?: string
  project_id?: string
  content: string              // Markdown supported
  posted_at: string            // ISO 8601
  attachment?: {
    file_name: string
    file_type: string
    file_url: string
    resource_type: string
  }
}
```

### 5. Mapowanie priorytetów (WAŻNE!)

**Todoist używa odwrotnej skali!**

```typescript
// Todoist → ProductivityAI
const mapTodoistPriorityToApp = (todoistPriority: number): 1 | 2 | 3 | 4 => {
  // Todoist: 4=najwyższy, 1=najniższy
  // App:     1=najwyższy, 4=najniższy
  return (5 - todoistPriority) as 1 | 2 | 3 | 4
}

// ProductivityAI → Todoist
const mapAppPriorityToTodoist = (appPriority: 1 | 2 | 3 | 4): 1 | 2 | 3 | 4 => {
  return (5 - appPriority) as 1 | 2 | 3 | 4
}
```

---

## Google Calendar - Integracja

### 1. Rejestracja w Google Cloud Console

#### Krok 1: Utwórz projekt
1. Wejdź na: https://console.cloud.google.com
2. Kliknij **"Select a project"** → **"New Project"**
3. Nazwa: `ProductivityAI`
4. Kliknij **"Create"**

#### Krok 2: Włącz Google Calendar API
1. W menu bocznym: **"APIs & Services"** → **"Library"**
2. Wyszukaj: `Google Calendar API`
3. Kliknij na API i naciśnij **"Enable"**

#### Krok 3: Utwórz OAuth 2.0 Credentials
1. **"APIs & Services"** → **"Credentials"**
2. Kliknij **"Create Credentials"** → **"OAuth client ID"**
3. Jeśli pojawi się komunikat o ekranie zgody:
   - Kliknij **"Configure Consent Screen"**
   - Wybierz **"External"**
   - Wypełnij:
     - App name: `ProductivityAI`
     - User support email: twój email
     - Developer contact: twój email
   - Zapisz
4. Wróć do tworzenia OAuth client ID:
   - Application type: **"Web application"**
   - Name: `ProductivityAI Web Client`
   - Authorized JavaScript origins:
     - `http://localhost:5173` (dev)
     - `https://twoja-domena.com` (prod)
   - Authorized redirect URIs:
     - `http://localhost:5173/auth/google/callback` (dev)
     - `https://twoja-domena.com/auth/google/callback` (prod)

#### Krok 4: Zapisz credentials
Po utworzeniu pobierz:
- **Client ID** (np. `123456789-abc.apps.googleusercontent.com`)
- **Client Secret** (np. `GOCSPX-xyz123`)

### 2. Scopes (uprawnienia) Google Calendar

```typescript
const GOOGLE_CALENDAR_SCOPES = [
  'https://www.googleapis.com/auth/calendar',           // Pełny dostęp
  'https://www.googleapis.com/auth/calendar.events',    // Tylko eventy
]
```

### 3. Google Calendar API - Endpointy

```typescript
const CALENDAR_API_URL = 'https://www.googleapis.com/calendar/v3'

// Główne endpointy:
GET    /calendars                          // Lista kalendarzy
GET    /calendars/{calendarId}            // Szczegóły kalendarza
POST   /calendars                          // Nowy kalendarz

GET    /calendars/{calendarId}/events     // Lista eventów
POST   /calendars/{calendarId}/events     // Nowy event
GET    /calendars/{calendarId}/events/{eventId}  // Szczegóły
PUT    /calendars/{calendarId}/events/{eventId}  // Aktualizacja
DELETE /calendars/{calendarId}/events/{eventId}  // Usunięcie
```

### 4. Format danych Google Calendar

```typescript
interface GoogleCalendarEvent {
  id: string
  summary: string              // Tytuł eventu
  description?: string         // Opis (HTML lub plain text)
  location?: string
  start: {
    dateTime?: string          // RFC3339: 2024-01-15T10:00:00+01:00
    date?: string              // Cały dzień: 2024-01-15
    timeZone?: string          // np. "Europe/Warsaw"
  }
  end: {
    dateTime?: string
    date?: string
    timeZone?: string
  }
  recurrence?: string[]        // RRULE format
  attendees?: Array<{
    email: string
    displayName?: string
    responseStatus: 'needsAction' | 'declined' | 'tentative' | 'accepted'
  }>
  reminders?: {
    useDefault: boolean
    overrides?: Array<{
      method: 'email' | 'popup'
      minutes: number          // Np. 30 = 30 min przed
    }>
  }
  colorId?: string             // 1-11
  status: 'confirmed' | 'tentative' | 'cancelled'
  created: string              // RFC3339
  updated: string              // RFC3339
  extendedProperties?: {
    private?: Record<string, string>  // Tutaj przechowamy taskId!
    shared?: Record<string, string>
  }
}
```

### 5. Synchronizacja zadań z kalendarzem

```typescript
// Strategia: Każde zadanie z due date może mieć event w kalendarzu
// Event będzie miał w extendedProperties.private.taskId = task.id

// Utworzenie eventu dla zadania
{
  summary: task.content,
  description: `📝 ${task.description}\n\n🔗 Linked task from ProductivityAI`,
  start: {
    dateTime: task.dueDate + 'T09:00:00',  // Domyślnie 9:00
    timeZone: 'Europe/Warsaw'
  },
  end: {
    dateTime: /* start + estimation lub 1h */,
    timeZone: 'Europe/Warsaw'
  },
  extendedProperties: {
    private: {
      taskId: task.id,
      source: 'productivityai',
      priority: task.priority.toString()
    }
  },
  colorId: /* mapuj na podstawie priorytetu */
}
```

---

## OpenAI - Konfiguracja

### 1. Uzyskanie API Key

#### Krok 1: Załóż konto OpenAI
1. Wejdź na: https://platform.openai.com
2. Zarejestruj się lub zaloguj

#### Krok 2: Dodaj metodę płatności
1. **"Settings"** → **"Billing"**
2. Dodaj kartę kredytową
3. Ustaw limit wydatków (np. $10/miesiąc dla bezpieczeństwa)

#### Krok 3: Wygeneruj API Key
1. **"API Keys"** w menu
2. Kliknij **"Create new secret key"**
3. Nazwa: `ProductivityAI`
4. Skopiuj klucz (zaczyna się od `sk-proj-...`)
5. **WAŻNE:** Zapisz go bezpiecznie, nie będzie dostępny ponownie!

### 2. Modele i ceny (2024)

```
GPT-4 Turbo:
- Input:  $10.00 / 1M tokens
- Output: $30.00 / 1M tokens
- Kontekst: 128K tokens

GPT-4:
- Input:  $30.00 / 1M tokens
- Output: $60.00 / 1M tokens
- Kontekst: 8K tokens

GPT-3.5 Turbo:
- Input:  $0.50 / 1M tokens
- Output: $1.50 / 1M tokens
- Kontekst: 16K tokens
```

**Rekomendacja:** Zacznij od GPT-3.5 Turbo (tańszy), przejdź na GPT-4 Turbo jak będzie potrzeba.

### 3. Użycie w aplikacji

Aplikacja już wykorzystuje `spark.llm()` - po prostu podpinamy klucz:

```typescript
// Używamy wbudowanej funkcji spark.llm
const prompt = spark.llmPrompt`
  Przeanalizuj zadanie: ${task.content}
  Opis: ${task.description}
  
  Zasugeruj:
  1. Szacowany czas wykonania (w minutach)
  2. Najlepszy moment dnia (rano/popołudnie/wieczór)
  3. Etykiety które pomogą w kategoryzacji
`

const response = await spark.llm(prompt, 'gpt-4o-mini')
```

---

## Synchronizacja dwukierunkowa

### Strategia synchronizacji

```typescript
// 1. Conflict Resolution Strategy
type SyncStrategy = 
  | 'todoist-wins'          // Todoist ma priorytet
  | 'app-wins'              // Aplikacja ma priorytet
  | 'last-modified-wins'    // Ostatnia modyfikacja wygrywa
  | 'merge'                 // Próba scalenia (jeśli możliwe)

// 2. Sync State dla każdego zadania
interface SyncState {
  lastSyncedAt: string      // ISO timestamp ostatniej sync
  todoistVersion: string    // Hash lub timestamp z Todoist
  appVersion: string        // Hash lub timestamp z aplikacji
  conflictState?: 'pending' | 'resolved'
  conflictLog?: ConflictLog[]
}

// 3. Pole w Task
interface Task {
  // ... existing fields
  syncState?: SyncState
  lastModifiedAt: string    // Zawsze aktualizuj przy zmianach!
}
```

### Implementacja sync (pseudo-kod)

```typescript
class TodoistSync {
  // 1. Pełna synchronizacja (uruchamiana co X minut)
  async fullSync() {
    // Pobierz wszystkie zadania z Todoist
    const todoistTasks = await this.getTodoistTasks()
    
    // Pobierz wszystkie zadania z aplikacji
    const appTasks = await this.getAppTasks()
    
    // Porównaj i zsynchronizuj
    for (const todoistTask of todoistTasks) {
      const appTask = appTasks.find(t => t.todoistId === todoistTask.id)
      
      if (!appTask) {
        // Zadanie tylko w Todoist → utwórz w aplikacji
        await this.createAppTask(todoistTask)
      } else {
        // Zadanie w obu → sprawdź konflikty
        await this.resolveConflicts(appTask, todoistTask)
      }
    }
    
    // Znajdź zadania tylko w aplikacji
    for (const appTask of appTasks) {
      if (appTask.todoistSync && !appTask.todoistId) {
        // Zadanie czeka na wysłanie do Todoist
        await this.createTodoistTask(appTask)
      }
    }
  }
  
  // 2. Wykrywanie konfliktów
  async resolveConflicts(appTask: Task, todoistTask: TodoistTask) {
    const appModified = new Date(appTask.lastModifiedAt)
    const todoistModified = new Date(todoistTask.updated_at || todoistTask.created_at)
    const lastSync = new Date(appTask.syncState?.lastSyncedAt || 0)
    
    const appChanged = appModified > lastSync
    const todoistChanged = todoistModified > lastSync
    
    if (!appChanged && !todoistChanged) {
      // Brak zmian
      return
    }
    
    if (appChanged && !todoistChanged) {
      // Tylko aplikacja zmieniła → wyślij do Todoist
      await this.updateTodoistTask(appTask)
      return
    }
    
    if (!appChanged && todoistChanged) {
      // Tylko Todoist zmienił → aktualizuj aplikację
      await this.updateAppTask(todoistTask)
      return
    }
    
    // Obie strony zmieniły → KONFLIKT!
    await this.handleConflict(appTask, todoistTask, 'last-modified-wins')
  }
  
  // 3. Obsługa konfliktu
  async handleConflict(
    appTask: Task, 
    todoistTask: TodoistTask, 
    strategy: SyncStrategy
  ) {
    switch (strategy) {
      case 'last-modified-wins':
        const appModified = new Date(appTask.lastModifiedAt)
        const todoistModified = new Date(todoistTask.updated_at)
        
        if (appModified > todoistModified) {
          await this.updateTodoistTask(appTask)
        } else {
          await this.updateAppTask(todoistTask)
        }
        break
        
      case 'todoist-wins':
        await this.updateAppTask(todoistTask)
        break
        
      case 'app-wins':
        await this.updateTodoistTask(appTask)
        break
        
      case 'merge':
        // Spróbuj scalić (np. połącz komentarze, zachowaj oba opisy)
        const merged = this.mergeTasks(appTask, todoistTask)
        await this.updateBoth(merged)
        break
    }
    
    // Zapisz log konfliktu
    await this.logConflict(appTask, todoistTask, strategy)
  }
}
```

### Webhooks Todoist (real-time sync)

```typescript
// Todoist nie ma oficjalnych webhooków, ale możemy użyć polling + sync token

class TodoistRealtimeSync {
  private syncToken: string = '*'  // '*' = pełna sync przy pierwszym razie
  
  async incrementalSync() {
    // Sync API - zwraca tylko zmiany od ostatniej sync
    const response = await fetch('https://api.todoist.com/sync/v9/sync', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TODOIST_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sync_token: this.syncToken,
        resource_types: ['items', 'projects', 'labels', 'notes']
      })
    })
    
    const data = await response.json()
    
    // Przetwórz zmiany
    for (const item of data.items) {
      if (item.is_deleted) {
        await this.deleteAppTask(item.id)
      } else {
        await this.updateOrCreateAppTask(item)
      }
    }
    
    // Zapisz nowy sync_token dla następnej iteracji
    this.syncToken = data.sync_token
  }
  
  // Uruchamiaj co 30 sekund w tle
  startPolling() {
    setInterval(() => this.incrementalSync(), 30000)
  }
}
```

---

## Implementacja krok po kroku

### ETAP 1: Przygotowanie środowiska (NIE ROBIMY JESZCZE!)

#### 1.1. Zainstaluj dodatkowe paczki

```bash
npm install @googleapis/calendar
npm install date-fns-tz  # Do zarządzania strefami czasowymi
```

#### 1.2. Utwórz plik `.env.local`

```bash
# W głównym katalogu projektu
touch .env.local
```

Zawartość `.env.local`:
```
# Todoist
VITE_TODOIST_CLIENT_ID=twój_client_id
VITE_TODOIST_CLIENT_SECRET=twój_client_secret
VITE_TODOIST_API_TOKEN=twój_test_token

# Google Calendar
VITE_GOOGLE_CLIENT_ID=twój_google_client_id.apps.googleusercontent.com
VITE_GOOGLE_CLIENT_SECRET=twój_google_client_secret

# OpenAI (opcjonalnie, jeśli chcesz własny klucz zamiast spark.llm)
VITE_OPENAI_API_KEY=sk-proj-...

# Konfiguracja
VITE_SYNC_INTERVAL_MS=30000  # Sync co 30 sekund
VITE_SYNC_STRATEGY=last-modified-wins
```

**WAŻNE:** Dodaj `.env.local` do `.gitignore`!

```bash
echo ".env.local" >> .gitignore
```

### ETAP 2: Struktura plików (TWORZYMY TERAZ!)

Struktura którą tworzymy:

```
src/
├── services/
│   ├── todoist/
│   │   ├── TodoistClient.ts         # Główny klient API
│   │   ├── TodoistAuth.ts           # OAuth flow
│   │   ├── TodoistSync.ts           # Logika synchronizacji
│   │   ├── TodoistMapper.ts         # Mapowanie typów
│   │   └── types.ts                 # Typy Todoist
│   ├── calendar/
│   │   ├── GoogleCalendarClient.ts  # Główny klient API
│   │   ├── GoogleCalendarAuth.ts    # OAuth flow
│   │   ├── GoogleCalendarSync.ts    # Logika synchronizacji
│   │   └── types.ts                 # Typy Google Calendar
│   └── sync/
│       ├── SyncManager.ts           # Zarządza wszystkimi syncami
│       ├── ConflictResolver.ts      # Rozwiązuje konflikty
│       └── SyncState.ts             # Stan synchronizacji
├── hooks/
│   ├── use-todoist.ts               # Hook do Todoist
│   ├── use-calendar.ts              # Hook do Calendar
│   └── use-sync.ts                  # Hook do sync managera
└── components/
    ├── settings/
    │   ├── IntegrationSettings.tsx  # Panel ustawień integracji
    │   ├── TodoistConnect.tsx       # Przycisk połączenia z Todoist
    │   └── CalendarConnect.tsx      # Przycisk połączenia z Calendar
    └── sync/
        ├── SyncStatus.tsx           # Wskaźnik statusu sync
        └── ConflictDialog.tsx       # Dialog rozwiązywania konfliktów
```

### ETAP 3: Implementacja OAuth flows

#### 3.1. Todoist OAuth

Proces:
1. Użytkownik klika "Połącz z Todoist"
2. Przekierowanie do Todoist z parametrami OAuth
3. Użytkownik autoryzuje
4. Todoist przekierowuje z kodem
5. Wymieniamy kod na access token
6. Zapisujemy token w KV

#### 3.2. Google OAuth

Podobny proces:
1. "Połącz z Google Calendar"
2. Przekierowanie do Google OAuth
3. Autoryzacja
4. Callback z kodem
5. Wymiana na access token + refresh token
6. Zapisujemy w KV

### ETAP 4: Testowanie (po implementacji)

#### Test 1: Połączenie
```typescript
// Sprawdź czy tokeny działają
const todoistClient = new TodoistClient(token)
const projects = await todoistClient.getProjects()
console.log('Projekty z Todoist:', projects.length)
```

#### Test 2: Sync zadania
```typescript
// Utwórz zadanie w aplikacji
const task = await createTask({
  content: 'Test sync',
  priority: 1,
  todoistSync: true
})

// Poczekaj 30 sekund (jeden cykl sync)
// Sprawdź w Todoist czy zadanie się pojawiło
```

#### Test 3: Dwukierunkowa sync
```typescript
// Zmień zadanie w Todoist (przez web UI)
// Poczekaj 30 sekund
// Sprawdź czy zmiana pojawiła się w aplikacji
```

---

## Troubleshooting

### Problem: "Invalid token"
**Rozwiązanie:** Token wygasł lub jest nieprawidłowy. Dla Google sprawdź czy refresh token działa. Dla Todoist może być potrzebna ponowna autoryzacja.

### Problem: "Rate limit exceeded"
**Rozwiązanie:** 
- Todoist: Max 450 requestów na 15 minut
- Google: 1,000,000 requestów dziennie (praktycznie nielimitowane)
- Dodaj exponential backoff przy retry

### Problem: Konflikty nie są rozwiązywane
**Rozwiązanie:** Sprawdź czy `lastModifiedAt` jest aktualizowane przy każdej zmianie zadania.

### Problem: Subtaski się nie synchronizują
**Rozwiązanie:** Todoist wymaga `parent_id`. Upewnij się że mapujesz poprawnie hierarchię.

### Problem: Komentarze AI znikają
**Rozwiązanie:** Komentarze AI możesz oznaczać prefixem `[AI]` i nie synchronizować ich do Todoist, lub synchronizować jako osobne komentarze.

---

## Podsumowanie kroków implementacji

### TERAZ (przygotowanie):
1. ✅ Przeczytaj całą dokumentację
2. ✅ Załóż konta deweloperskie (Todoist, Google, OpenAI)
3. ✅ Zapisz wszystkie klucze API w bezpiecznym miejscu
4. ✅ Przejrzyj utworzone pliki w `src/services/`

### PÓŹNIEJ (implementacja):
1. Wypełnij `.env.local` prawdziwymi kluczami
2. Zaimplementuj TodoistClient używając szkieletów
3. Zaimplementuj GoogleCalendarClient
4. Zaimplementuj SyncManager
5. Dodaj UI dla połączeń (IntegrationSettings)
6. Testuj po kolei każdą integrację
7. Włącz pełną synchronizację

### Kolejność implementacji (rekomendowana):
1. **Todoist OAuth + podstawowe API** (1-2 dni)
2. **Jednokierunkowa sync Todoist → App** (1 dzień)
3. **Dwukierunkowa sync Todoist ↔ App** (2-3 dni)
4. **Google Calendar OAuth + API** (1 dzień)
5. **Sync Calendar ↔ App** (1-2 dni)
6. **Konflikt resolution + UI** (1-2 dni)
7. **Testowanie i bugfixy** (2-3 dni)

**Razem:** ~2 tygodnie robocze

---

## Dodatkowe zasoby

- [Todoist API Docs](https://developer.todoist.com/rest/v2/)
- [Todoist Sync API](https://developer.todoist.com/sync/v9/)
- [Google Calendar API Docs](https://developers.google.com/calendar/api/guides/overview)
- [OpenAI API Docs](https://platform.openai.com/docs)
- [OAuth 2.0 Explained](https://www.oauth.com/)

---

## Potrzebujesz pomocy?

Jeśli coś jest niejasne:
1. Sprawdź FAQ w dokumentacji API
2. Sprawdź przykłady w `src/services/todoist/examples/`
3. Debuguj kroki po kolei
4. Loguj wszystkie requesty i response'y

**Powodzenia! 🚀**
