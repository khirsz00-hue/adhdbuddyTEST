# 📋 Kroki Implementacji Integracji - Krok po Kroku

Ten dokument zawiera **szczegółową instrukcję** jak podpiąć integracje gdy będziesz gotowy.

---

## 🎯 Przed rozpoczęciem

### Zainstaluj wymagane paczki:

```bash
npm install date-fns-tz
```

---

## KROK 1: Rejestracja aplikacji (30 minut)

### 1.1. Todoist App Console

1. Wejdź na: https://developer.todoist.com/appconsole.html
2. Zaloguj się swoim kontem Todoist
3. Kliknij **"Create a new app"**
4. Wypełnij formularz:
   ```
   App name: ProductivityAI
   App description: AI-powered productivity assistant for ADHD
   OAuth redirect URL: http://localhost:5173/auth/todoist/callback
   ```
5. Kliknij **"Create app"**
6. **ZAPISZ** dane (będą potrzebne):
   - Client ID
   - Client Secret
   - Test Token (do testów bez OAuth)

### 1.2. Google Cloud Console

1. Wejdź na: https://console.cloud.google.com
2. Utwórz nowy projekt:
   - Kliknij **"Select a project"** (u góry)
   - **"New Project"**
   - Name: `ProductivityAI`
   - Kliknij **"Create"**
3. Poczekaj aż projekt się utworzy (kilka sekund)
4. Upewnij się że projekt jest wybrany (sprawdź u góry)

### 1.3. Włącz Google Calendar API

1. W menu bocznym: **"APIs & Services"** → **"Library"**
2. Wyszukaj: `Google Calendar API`
3. Kliknij na pierwszy wynik
4. Kliknij **"Enable"**
5. Poczekaj na aktywację

### 1.4. Skonfiguruj OAuth Consent Screen

1. **"APIs & Services"** → **"OAuth consent screen"**
2. Wybierz **"External"** (chyba że masz Google Workspace)
3. Kliknij **"Create"**
4. Wypełnij **"OAuth consent screen"**:
   ```
   App name: ProductivityAI
   User support email: [twój email]
   Developer contact information: [twój email]
   ```
5. Kliknij **"Save and Continue"**
6. **Scopes** - kliknij **"Add or Remove Scopes"**:
   - Zaznacz: `https://www.googleapis.com/auth/calendar`
   - Kliknij **"Update"**
   - Kliknij **"Save and Continue"**
7. **Test users** (opcjonalne w dev):
   - Dodaj swój email
   - Kliknij **"Save and Continue"**
8. **Summary** - kliknij **"Back to Dashboard"**

### 1.5. Utwórz OAuth 2.0 Credentials

1. **"APIs & Services"** → **"Credentials"**
2. Kliknij **"Create Credentials"** → **"OAuth client ID"**
3. Application type: **"Web application"**
4. Name: `ProductivityAI Web Client`
5. **Authorized JavaScript origins**:
   - Kliknij **"Add URI"**
   - Wpisz: `http://localhost:5173`
6. **Authorized redirect URIs**:
   - Kliknij **"Add URI"**
   - Wpisz: `http://localhost:5173/auth/google/callback`
7. Kliknij **"Create"**
8. **ZAPISZ** dane:
   - Client ID (kończy się na `.apps.googleusercontent.com`)
   - Client Secret

### 1.6. OpenAI API Key

1. Wejdź na: https://platform.openai.com
2. Zaloguj się lub zarejestruj
3. **"Settings"** → **"Billing"**:
   - Dodaj kartę kredytową
   - Ustaw limit (np. $10/miesiąc)
4. W menu bocznym: **"API Keys"**
5. Kliknij **"Create new secret key"**
6. Name: `ProductivityAI`
7. Kliknij **"Create secret key"**
8. **SKOPIUJ KLUCZ TERAZ** (nie będzie dostępny ponownie!)
9. Klucz zaczyna się od `sk-proj-...`

---

## KROK 2: Konfiguracja środowiska (5 minut)

### 2.1. Utwórz plik .env.local

```bash
# W głównym katalogu projektu
cp .env.example .env.local
```

### 2.2. Wypełnij .env.local

Otwórz plik `.env.local` i wypełnij zapisanymi danymi:

```env
# TODOIST (z kroku 1.1)
VITE_TODOIST_CLIENT_ID=twój_client_id
VITE_TODOIST_CLIENT_SECRET=twój_client_secret
VITE_TODOIST_API_TOKEN=twój_test_token

# GOOGLE CALENDAR (z kroku 1.5)
VITE_GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
VITE_GOOGLE_CLIENT_SECRET=GOCSPX-xyz123

# OPENAI (z kroku 1.6)
VITE_OPENAI_API_KEY=sk-proj-your_key_here

# Pozostaw domyślne wartości
VITE_SYNC_INTERVAL_MS=30000
VITE_SYNC_STRATEGY=last-modified-wins
VITE_TODOIST_REDIRECT_URI=http://localhost:5173/auth/todoist/callback
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173/auth/google/callback
```

### 2.3. Zrestartuj serwer deweloperski

```bash
# Zatrzymaj (Ctrl+C) i uruchom ponownie
npm run dev
```

---

## KROK 3: Utwórz hook use-sync (15 minut)

### 3.1. Utwórz plik /src/hooks/use-sync.ts

```typescript
import { useState, useEffect, useCallback } from 'react'
import { useKV } from '@github/spark/hooks'
import { SyncManager, type SyncStatus } from '@/services/sync/SyncManager'
import type { Task } from '@/types'

export function useSync() {
  const [todoistToken] = useKV<string>('todoist-token', '')
  const [googleToken] = useKV<string>('google-access-token', '')
  const [syncManager, setSyncManager] = useState<SyncManager | null>(null)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    lastSync: null,
    nextSync: null,
    isSyncing: false,
    todoistConnected: false,
    calendarConnected: false,
    errors: [],
  })

  useEffect(() => {
    if (todoistToken || googleToken) {
      const manager = new SyncManager({
        todoistToken: todoistToken || undefined,
        googleAccessToken: googleToken || undefined,
        syncInterval: Number(import.meta.env.VITE_SYNC_INTERVAL_MS) || 30000,
        syncStrategy: import.meta.env.VITE_SYNC_STRATEGY as any || 'last-modified-wins',
        calendarId: import.meta.env.VITE_GOOGLE_CALENDAR_ID || 'primary',
      })
      
      setSyncManager(manager)
      
      const interval = setInterval(() => {
        setSyncStatus(manager.getStatus())
      }, 1000)
      
      return () => clearInterval(interval)
    }
  }, [todoistToken, googleToken])

  const startSync = useCallback(async (
    getTasks: () => Promise<Task[]>,
    onTaskCreated: (task: Task) => Promise<void>,
    onTaskUpdated: (task: Task) => Promise<void>,
    onTaskDeleted: (taskId: string) => Promise<void>
  ) => {
    if (!syncManager) return
    
    await syncManager.startAutoSync(
      getTasks,
      onTaskCreated,
      onTaskUpdated,
      onTaskDeleted
    )
  }, [syncManager])

  const stopSync = useCallback(() => {
    if (!syncManager) return
    syncManager.stopAutoSync()
  }, [syncManager])

  const manualSync = useCallback(async (
    getTasks: () => Promise<Task[]>,
    onTaskCreated: (task: Task) => Promise<void>,
    onTaskUpdated: (task: Task) => Promise<void>,
    onTaskDeleted: (taskId: string) => Promise<void>
  ) => {
    if (!syncManager) return
    
    await syncManager.sync(
      getTasks,
      onTaskCreated,
      onTaskUpdated,
      onTaskDeleted
    )
  }, [syncManager])

  return {
    syncManager,
    syncStatus,
    startSync,
    stopSync,
    manualSync,
    isConnected: syncStatus.todoistConnected || syncStatus.calendarConnected,
  }
}
```

---

## KROK 4: Utwórz komponenty autoryzacji (30 minut)

### 4.1. Utwórz /src/components/settings/TodoistConnect.tsx

```typescript
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useKV } from '@github/spark/hooks'
import { TodoistAuth } from '@/services/todoist/TodoistAuth'
import { CheckCircle, Link as LinkIcon } from '@phosphor-icons/react'

export function TodoistConnect() {
  const [todoistToken, setTodoistToken] = useKV<string>('todoist-token', '')

  const handleConnect = () => {
    const auth = new TodoistAuth(
      import.meta.env.VITE_TODOIST_CLIENT_ID,
      import.meta.env.VITE_TODOIST_CLIENT_SECRET,
      import.meta.env.VITE_TODOIST_REDIRECT_URI
    )

    const authUrl = auth.getAuthUrl()
    window.location.href = authUrl
  }

  const handleDisconnect = async () => {
    if (confirm('Czy na pewno chcesz rozłączyć Todoist?')) {
      await setTodoistToken(() => '')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {todoistToken ? (
            <CheckCircle className="text-green-500" weight="fill" />
          ) : (
            <LinkIcon />
          )}
          Todoist
        </CardTitle>
        <CardDescription>
          Synchronizuj zadania z Todoist
        </CardDescription>
      </CardHeader>
      <CardContent>
        {todoistToken ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              ✅ Połączono z Todoist
            </p>
            <Button onClick={handleDisconnect} variant="outline">
              Rozłącz
            </Button>
          </div>
        ) : (
          <Button onClick={handleConnect}>
            Połącz z Todoist
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
```

### 4.2. Utwórz /src/components/settings/CalendarConnect.tsx

```typescript
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useKV } from '@github/spark/hooks'
import { GoogleCalendarAuth } from '@/services/calendar/GoogleCalendarAuth'
import { CheckCircle, Calendar } from '@phosphor-icons/react'

export function CalendarConnect() {
  const [googleToken, setGoogleToken] = useKV<string>('google-access-token', '')

  const handleConnect = () => {
    const auth = new GoogleCalendarAuth(
      import.meta.env.VITE_GOOGLE_CLIENT_ID,
      import.meta.env.VITE_GOOGLE_CLIENT_SECRET,
      import.meta.env.VITE_GOOGLE_REDIRECT_URI,
      ['https://www.googleapis.com/auth/calendar']
    )

    const authUrl = auth.getAuthUrl()
    window.location.href = authUrl
  }

  const handleDisconnect = async () => {
    if (confirm('Czy na pewno chcesz rozłączyć Google Calendar?')) {
      await setGoogleToken(() => '')
      await spark.kv.delete('google-refresh-token')
      await spark.kv.delete('google-token-expires')
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {googleToken ? (
            <CheckCircle className="text-green-500" weight="fill" />
          ) : (
            <Calendar />
          )}
          Google Calendar
        </CardTitle>
        <CardDescription>
          Synchronizuj zadania z kalendarzem
        </CardDescription>
      </CardHeader>
      <CardContent>
        {googleToken ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              ✅ Połączono z Google Calendar
            </p>
            <Button onClick={handleDisconnect} variant="outline">
              Rozłącz
            </Button>
          </div>
        ) : (
          <Button onClick={handleConnect}>
            Połącz z Google
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
```

### 4.3. Utwórz /src/components/settings/IntegrationSettings.tsx

```typescript
import { TodoistConnect } from './TodoistConnect'
import { CalendarConnect } from './CalendarConnect'

export function IntegrationSettings() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Integracje</h2>
        <p className="text-muted-foreground">
          Połącz aplikację z zewnętrznymi usługami
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <TodoistConnect />
        <CalendarConnect />
      </div>
    </div>
  )
}
```

---

## KROK 5: Utwórz route'y callback (20 minut)

### 5.1. Utwórz /src/components/auth/TodoistCallback.tsx

```typescript
import { useEffect, useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { TodoistAuth } from '@/services/todoist/TodoistAuth'
import { toast } from 'sonner'

export function TodoistCallback() {
  const [, setTodoistToken] = useKV<string>('todoist-token', '')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search)
      const code = urlParams.get('code')
      const error = urlParams.get('error')

      if (error) {
        setStatus('error')
        toast.error('Błąd autoryzacji Todoist')
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
        return
      }

      if (!code) {
        setStatus('error')
        toast.error('Brak kodu autoryzacji')
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
        return
      }

      try {
        const auth = new TodoistAuth(
          import.meta.env.VITE_TODOIST_CLIENT_ID,
          import.meta.env.VITE_TODOIST_CLIENT_SECRET,
          import.meta.env.VITE_TODOIST_REDIRECT_URI
        )

        const { access_token } = await auth.exchangeCodeForToken(code)
        await setTodoistToken(() => access_token)

        setStatus('success')
        toast.success('Połączono z Todoist!')
        
        setTimeout(() => {
          window.location.href = '/'
        }, 1500)
      } catch (error) {
        console.error('Todoist auth error:', error)
        setStatus('error')
        toast.error('Nie udało się połączyć z Todoist')
        
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
      }
    }

    handleCallback()
  }, [setTodoistToken])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        {status === 'loading' && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
            <p>Łączenie z Todoist...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="text-green-500 text-5xl">✓</div>
            <p>Połączono! Przekierowywanie...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="text-destructive text-5xl">✗</div>
            <p>Wystąpił błąd. Przekierowywanie...</p>
          </>
        )}
      </div>
    </div>
  )
}
```

### 5.2. Utwórz /src/components/auth/GoogleCallback.tsx

```typescript
import { useEffect, useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { GoogleCalendarAuth } from '@/services/calendar/GoogleCalendarAuth'
import { toast } from 'sonner'

export function GoogleCallback() {
  const [, setGoogleToken] = useKV<string>('google-access-token', '')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search)
      const code = urlParams.get('code')
      const error = urlParams.get('error')

      if (error) {
        setStatus('error')
        toast.error('Błąd autoryzacji Google')
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
        return
      }

      if (!code) {
        setStatus('error')
        toast.error('Brak kodu autoryzacji')
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
        return
      }

      try {
        const auth = new GoogleCalendarAuth(
          import.meta.env.VITE_GOOGLE_CLIENT_ID,
          import.meta.env.VITE_GOOGLE_CLIENT_SECRET,
          import.meta.env.VITE_GOOGLE_REDIRECT_URI,
          ['https://www.googleapis.com/auth/calendar']
        )

        const tokens = await auth.exchangeCodeForToken(code)
        
        await setGoogleToken(() => tokens.access_token)
        
        if (tokens.refresh_token) {
          await spark.kv.set('google-refresh-token', tokens.refresh_token)
        }
        
        await spark.kv.set(
          'google-token-expires',
          Date.now() + tokens.expires_in * 1000
        )

        setStatus('success')
        toast.success('Połączono z Google Calendar!')
        
        setTimeout(() => {
          window.location.href = '/'
        }, 1500)
      } catch (error) {
        console.error('Google auth error:', error)
        setStatus('error')
        toast.error('Nie udało się połączyć z Google')
        
        setTimeout(() => {
          window.location.href = '/'
        }, 2000)
      }
    }

    handleCallback()
  }, [setGoogleToken])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        {status === 'loading' && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
            <p>Łączenie z Google Calendar...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div className="text-green-500 text-5xl">✓</div>
            <p>Połączono! Przekierowywanie...</p>
          </>
        )}
        {status === 'error' && (
          <>
            <div className="text-destructive text-5xl">✗</div>
            <p>Wystąpił błąd. Przekierowywanie...</p>
          </>
        )}
      </div>
    </div>
  )
}
```

---

## KROK 6: Dodaj routing (10 minut)

### 6.1. Zainstaluj react-router-dom (jeśli nie masz)

```bash
npm install react-router-dom
```

### 6.2. Zmodyfikuj App.tsx

Dodaj routing dla callback'ów:

```typescript
// Na początku pliku dodaj import
import { TodoistCallback } from '@/components/auth/TodoistCallback'
import { GoogleCallback } from '@/components/auth/GoogleCallback'

// W komponencie App sprawdź URL
function App() {
  // ... existing code
  
  // Sprawdź czy to callback
  const path = window.location.pathname
  
  if (path === '/auth/todoist/callback') {
    return <TodoistCallback />
  }
  
  if (path === '/auth/google/callback') {
    return <GoogleCallback />
  }
  
  // ... rest of existing code
}
```

---

## KROK 7: Testowanie (30 minut)

### 7.1. Test połączenia z Todoist

1. Uruchom aplikację: `npm run dev`
2. Dodaj komponent IntegrationSettings gdzieś w UI (np. w menu)
3. Kliknij "Połącz z Todoist"
4. Zaloguj się do Todoist
5. Zatwierdź uprawnienia
6. Powinieneś zostać przekierowany z powrotem
7. Sprawdź czy widzisz "✅ Połączono z Todoist"

### 7.2. Test połączenia z Google

1. Kliknij "Połącz z Google"
2. Wybierz konto Google
3. Zatwierdź dostęp do kalendarza
4. Sprawdź czy widzisz "✅ Połączono z Google Calendar"

### 7.3. Test pobierania zadań z Todoist

Dodaj tymczasowy przycisk testowy:

```typescript
import { TodoistClient } from '@/services/todoist/TodoistClient'

const testTodoist = async () => {
  const token = await spark.kv.get<string>('todoist-token')
  if (!token) {
    alert('Najpierw połącz Todoist')
    return
  }
  
  const client = new TodoistClient(token)
  const tasks = await client.getTasks()
  
  console.log('Zadania z Todoist:', tasks)
  alert(`Pobrano ${tasks.length} zadań!`)
}

<Button onClick={testTodoist}>Test Todoist</Button>
```

### 7.4. Test synchronizacji

Uruchom sync manager w komponencie z zadaniami:

```typescript
const { startSync, syncStatus } = useSync()

useEffect(() => {
  if (syncStatus.todoistConnected || syncStatus.calendarConnected) {
    startSync(
      async () => tasks,  // getTasks
      async (task) => {
        console.log('Nowe zadanie:', task)
        // Dodaj do listy zadań
      },
      async (task) => {
        console.log('Zaktualizowane:', task)
        // Aktualizuj w liście
      },
      async (taskId) => {
        console.log('Usunięte:', taskId)
        // Usuń z listy
      }
    )
  }
}, [syncStatus])
```

---

## KROK 8: Finalne dopracowanie (1-2 dni)

### 8.1. Dodaj UI statusu synchronizacji

Komponent pokazujący czy sync działa:

```typescript
import { useSync } from '@/hooks/use-sync'

export function SyncStatus() {
  const { syncStatus } = useSync()
  
  if (!syncStatus.todoistConnected && !syncStatus.calendarConnected) {
    return null
  }
  
  return (
    <div className="flex items-center gap-2 text-sm">
      {syncStatus.isSyncing ? (
        <>
          <div className="animate-spin h-3 w-3 border-2 border-primary border-t-transparent rounded-full" />
          <span>Synchronizacja...</span>
        </>
      ) : syncStatus.lastSync ? (
        <>
          <div className="h-2 w-2 bg-green-500 rounded-full" />
          <span>Zsynchronizowano {new Date(syncStatus.lastSync).toLocaleTimeString()}</span>
        </>
      ) : null}
      
      {syncStatus.errors.length > 0 && (
        <span className="text-destructive">
          {syncStatus.errors.length} błędów
        </span>
      )}
    </div>
  )
}
```

### 8.2. Dodaj obsługę konfliktów

Gdy sync wykryje konflikt, pokaż dialog:

```typescript
export function ConflictDialog({ conflicts }: { conflicts: any[] }) {
  // UI do wyboru: Todoist wins / App wins / Merge
}
```

### 8.3. Dodaj logi synchronizacji

Zapisuj historię sync w KV:

```typescript
await spark.kv.set('sync-history', [
  { timestamp: new Date(), action: 'sync', status: 'success' },
  ...prevHistory
])
```

---

## 🎉 Gotowe!

Po wykonaniu wszystkich kroków będziesz mieć:

✅ Pełną integrację z Todoist
✅ Pełną integrację z Google Calendar
✅ Dwukierunkową synchronizację
✅ Obsługę konfliktów
✅ OAuth flow dla obu serwisów
✅ Auto-sync co 30 sekund

---

## 🐛 Debugowanie

### Problemy z OAuth:

1. Sprawdź czy redirect URI w .env.local = URI w console deweloperskim
2. Sprawdź czy aplikacja działa na http://localhost:5173
3. Sprawdź console.log w callback komponentach

### Problemy z sync:

1. Włącz debug mode w .env.local:
   ```
   VITE_DEBUG_SYNC=true
   VITE_DEBUG_API_CALLS=true
   ```
2. Sprawdź console dla błędów API
3. Sprawdź czy tokeny są zapisane w KV

### Rate limiting:

Jeśli dostajesz 429 (Too Many Requests):
1. Zwiększ VITE_SYNC_INTERVAL_MS do 60000 (1 minuta)
2. Ogranicz ilość requestów w sync

---

## 📚 Dokumentacja

- `INTEGRATION_GUIDE.md` - Szczegółowy przewodnik API
- `src/services/todoist/README.md` - Todoist API
- `src/services/calendar/README.md` - Google Calendar API

Powodzenia! 🚀
