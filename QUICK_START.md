# 🚀 Quick Start - Integracje

Ten dokument to **skrócona wersja** przewodnika. Jeśli chcesz szczegóły, zobacz `IMPLEMENTATION_STEPS.md`.

---

## 1️⃣ Zarejestruj aplikacje (15 min)

### Todoist
1. https://developer.todoist.com/appconsole.html
2. Create app → zapisz **Client ID** i **Client Secret**

### Google Calendar
1. https://console.cloud.google.com
2. New Project → Enable "Google Calendar API"
3. OAuth consent screen → External
4. Credentials → OAuth 2.0 → zapisz **Client ID** i **Client Secret**

### OpenAI (opcjonalne)
1. https://platform.openai.com/api-keys
2. Create new key → zapisz **API Key**

---

## 2️⃣ Konfiguracja (2 min)

```bash
# Skopiuj przykładowy plik
cp .env.example .env.local

# Edytuj .env.local i wpisz swoje klucze
```

---

## 3️⃣ Zainstaluj paczkę (1 min)

```bash
npm install date-fns-tz
```

---

## 4️⃣ Struktura plików (gotowe!)

Wszystkie potrzebne pliki już są w projekcie:

```
src/
├── services/
│   ├── todoist/          ✅ Gotowe
│   ├── calendar/         ✅ Gotowe
│   └── sync/             ✅ Gotowe
```

---

## 5️⃣ Co musisz zaimplementować

### A. Hook useSync
Utwórz `/src/hooks/use-sync.ts` - zobacz `IMPLEMENTATION_STEPS.md` krok 3

### B. Komponenty połączenia
- `/src/components/settings/TodoistConnect.tsx`
- `/src/components/settings/CalendarConnect.tsx`
- `/src/components/settings/IntegrationSettings.tsx`

Zobacz `IMPLEMENTATION_STEPS.md` krok 4

### C. Callback routes
- `/src/components/auth/TodoistCallback.tsx`
- `/src/components/auth/GoogleCallback.tsx`

Zobacz `IMPLEMENTATION_STEPS.md` krok 5

### D. Routing
Dodaj sprawdzanie URL w `App.tsx` - krok 6

---

## 6️⃣ Test

```typescript
// 1. Dodaj IntegrationSettings do UI
import { IntegrationSettings } from '@/components/settings/IntegrationSettings'

// 2. Kliknij "Połącz z Todoist"
// 3. Kliknij "Połącz z Google"

// 4. Test sync
import { useSync } from '@/hooks/use-sync'

const { startSync, syncStatus } = useSync()

useEffect(() => {
  if (syncStatus.todoistConnected) {
    startSync(
      getTasks,
      onTaskCreated,
      onTaskUpdated,
      onTaskDeleted
    )
  }
}, [syncStatus])
```

---

## 📚 Dokumentacja

- **Szczegółowy przewodnik**: `INTEGRATION_GUIDE.md`
- **Krok po kroku**: `IMPLEMENTATION_STEPS.md`
- **FAQ**: `INTEGRATION_FAQ.md`
- **Todoist API**: `src/services/todoist/README.md`
- **Google Calendar API**: `src/services/calendar/README.md`

---

## ⚡ Najczęstsze problemy

### "Invalid redirect URI"
→ Sprawdź czy URL w `.env.local` = URL w console deweloperskim

### "Token expired"
→ Google: odśwież token używając `refresh_token`
→ Todoist: token nie wygasa, ponowna autoryzacja

### "Rate limit exceeded"
→ Zwiększ `VITE_SYNC_INTERVAL_MS` do 60000

### Sync nie działa
→ Sprawdź console
→ Włącz `VITE_DEBUG_SYNC=true`
→ Sprawdź czy tokeny są w KV: `await spark.kv.keys()`

---

## 🎯 Roadmap implementacji

1. ✅ Pliki i struktura (już gotowe)
2. ⏳ Hook useSync (15 min)
3. ⏳ Komponenty UI (30 min)
4. ⏳ Routing (10 min)
5. ⏳ Testowanie (30 min)
6. ⏳ Integracja z istniejącą logiką zadań (1-2 dni)

**Razem: ~2 dni pracy**

---

Powodzenia! 🚀
