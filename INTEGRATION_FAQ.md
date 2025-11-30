# ❓ Często Zadawane Pytania - Integracje

## Ogólne

### Czy mogę używać tylko Todoist bez Calendar?
Tak! Integracje są niezależne. Możesz połączyć tylko Todoist, tylko Calendar, lub oba.

### Czy muszę płacić za API?
- **Todoist**: Darmowe (w ramach limitów: 450 req/15min)
- **Google Calendar**: Darmowe (limit: 1M req/dzień)
- **OpenAI**: Płatne (około $0.10-0.50 za 1000 requestów w zależności od modelu)

### Jak często synchronizuje się aplikacja?
Domyślnie co 30 sekund. Możesz zmienić w `.env.local`:
```env
VITE_SYNC_INTERVAL_MS=60000  # 60 sekund
```

### Co się stanie gdy zmienię zadanie w dwóch miejscach jednocześnie?
Nastąpi konflikt. Aplikacja użyje strategii zdefiniowanej w `VITE_SYNC_STRATEGY`:
- `last-modified-wins` (domyślnie) - wygrywa ostatnia zmiana
- `todoist-wins` - zawsze Todoist ma rację
- `app-wins` - zawsze aplikacja ma rację
- `merge` - próba scalenia zmian

---

## Todoist

### Czy mogę synchronizować tylko wybrane projekty?
Tak, ale wymaga modyfikacji kodu. W `TodoistClient.getTasks()` dodaj filtr:
```typescript
const tasks = await client.getTasks({ project_id: 'ID_PROJEKTU' })
```

### Co z zadaniami cyklicznymi?
Todoist zwraca cykliczne zadania jako jedno zadanie z polem `due.is_recurring = true`. Aplikacja zachowa to pole.

### Czy komentarze AI są synchronizowane?
Domyślnie **NIE**. Komentarze z aplikacji oznaczone jako AI nie są wysyłane do Todoist. Możesz to zmienić usuwając filtr.

### Jak synchronizować subtaski?
Subtaski w Todoist to zwykłe zadania z `parent_id`. TodoistMapper automatycznie je mapuje.

### Priorytet 4 w Todoist to priorytet 1 w aplikacji?
**TAK!** Todoist używa odwrotnej skali:
- Todoist: 1=najniższy, 4=najwyższy
- Aplikacja: 1=najwyższy, 4=najniższy

TodoistMapper automatycznie to konwertuje.

### Jak usunąć zadanie z Todoist przez aplikację?
```typescript
const client = new TodoistClient(token)
await client.deleteTask(todoistId)
```

Aplikacja nie usuwa automatycznie - musisz to zaimplementować w logice sync.

### Token wygasł - co teraz?
Todoist token **nie wygasa** automatycznie. Jeśli przestał działać:
1. Użytkownik mógł odwołać dostęp
2. Token został usunięty
3. Trzeba ponownie autoryzować

---

## Google Calendar

### Czy mogę wybrać konkretny kalendarz zamiast primary?
Tak! W `.env.local`:
```env
VITE_GOOGLE_CALENDAR_ID=id_kalendarza@group.calendar.google.com
```

ID kalendarza znajdziesz w ustawieniach kalendarza w Google Calendar.

### Token wygasa co godzinę - co robić?
Używamy `refresh_token` do automatycznego odnawiania. Hook `useSync` powinien to obsługiwać:

```typescript
const expiresAt = await spark.kv.get<number>('google-token-expires')

if (Date.now() > expiresAt!) {
  const refreshToken = await spark.kv.get<string>('google-refresh-token')
  const newTokens = await auth.refreshAccessToken(refreshToken!)
  
  await spark.kv.set('google-access-token', newTokens.access_token)
  await spark.kv.set('google-token-expires', Date.now() + newTokens.expires_in * 1000)
}
```

### Jak rozpoznać eventy utworzone przez aplikację?
Każdy event ma `extendedProperties.private.taskId`. To ID zadania z aplikacji.

### Czy zadania bez daty są synchronizowane?
**NIE**. Tylko zadania z `dueDate` trafiają do kalendarza.

### O której godzinie tworzone są eventy?
Domyślnie 9:00. Możesz to zmienić w `GoogleCalendarSync.getEventStartTime()`.

### Jak długo trwa event w kalendarzu?
Czas bazuje na `task.estimationMinutes`. Jeśli nie ma - domyślnie 1 godzina.

### Kolory eventów - jak działają?
Google ma 11 kolorów (ID 1-11). Mapowanie w aplikacji:
```typescript
Priority 1 → colorId 11 (czerwony)
Priority 2 → colorId 5 (żółty)
Priority 3 → colorId 6 (pomarańczowy)
Priority 4 → colorId 8 (szary)
```

### Czy mogę synchronizować w drugą stronę (Calendar → App)?
Obecnie implementacja jest **jedenkierunkowa** (App → Calendar). 

Dla pełnej dwukierunkowości trzeba:
1. Dodać polling eventów z Calendar
2. Wykrywać zmiany (zmiana czasu, tytułu)
3. Aktualizować zadania w aplikacji

### Jak usunąć event z kalendarza?
```typescript
await calendarSync.removeTaskFromCalendar(taskId)
```

To usuwa WSZYSTKIE eventy powiązane z zadaniem.

---

## Synchronizacja

### Czy sync działa gdy aplikacja jest zamknięta?
**NIE**. Sync działa tylko gdy aplikacja jest otwarta. To aplikacja frontendowa, nie ma backendu.

### Jak działa wykrywanie konfliktów?
1. Każde zadanie ma `lastModifiedAt`
2. Każdy sync zapisuje `lastSyncedAt`
3. Porównujemy: czy zmiana nastąpiła po ostatniej sync?
4. Jeśli obie strony zmieniły - konflikt!

### Co jeśli internet się urwie podczas sync?
Sync się nie powiedzie, error zostanie zapisany w `syncStatus.errors[]`. Następna próba za 30 sekund.

### Czy mogę wyłączyć sync dla konkretnego zadania?
Tak! Użyj pola `task.todoistSync`:
```typescript
task.todoistSync = false  // To zadanie nie będzie synchronizowane
```

### Jak synchronizować historyczne zadania?
Przy pierwszej pełnej sync (`syncToken = '*'`) pobierane są WSZYSTKIE zadania z Todoist.

### Sync jest zbyt wolny - co robić?
1. Zwiększ `VITE_SYNC_INTERVAL_MS` do 60000 (1 min)
2. Użyj `incrementalSync` zamiast `fullSync` (już zaimplementowane)
3. Ogranicz liczbę projektów do synchronizacji

### Jak wymusić pełną synchronizację?
```typescript
// Reset sync token
await spark.kv.set('todoist-sync-token', '*')

// Następna sync będzie pełna
```

---

## OpenAI

### Czy muszę mieć własny klucz OpenAI?
**NIE**. Aplikacja używa `spark.llm()` który ma wbudowany dostęp do AI. Własny klucz jest opcjonalny.

### Jak zminimalizować koszty OpenAI?
1. Użyj `gpt-4o-mini` zamiast `gpt-4o` (tańszy)
2. Ogranicz długość promptów
3. Cache'uj odpowiedzi AI w KV
4. Ustaw limity w OpenAI dashboard

### Czy mogę użyć innego providera AI?
Tak, ale musisz zmodyfikować kod. `spark.llm()` wspiera tylko OpenAI.

---

## Bezpieczeństwo

### Czy tokeny są bezpieczne?
Tokeny są zapisane w KV (key-value store), który jest prywatny dla użytkownika. Nigdy nie trafiają do kodu ani repozytorium.

### Co z `.env.local`?
Plik `.env.local` jest w `.gitignore` - **NIGDY** nie commituj go do git!

### Czy ktoś może ukraść moje dane?
- Tokeny OAuth mają ograniczony zakres (scope)
- Todoist: dostęp tylko do zadań, nie do płatności
- Google: dostęp tylko do kalendarza
- Możesz odwołać dostęp w każdej chwili w ustawieniach konta

### Jak odwołać dostęp?
**Todoist**: https://todoist.com/app/settings/integrations
**Google**: https://myaccount.google.com/permissions

---

## Produkcja

### Jak wdrożyć na produkcję?
1. Zmień redirect URIs w console deweloperskich na produkcyjne URL
2. Zaktualizuj `.env.local` (lub użyj zmiennych środowiskowych)
3. Zbuduj aplikację: `npm run build`
4. Wdróż na hosting (Vercel, Netlify, etc.)

### Czy redirect URIs muszą być HTTPS?
**TAK** w produkcji! Google wymaga HTTPS. Todoist też rekomenduje.

W development możesz używać `http://localhost`.

### Jak obsługiwać wielu użytkowników?
Każdy użytkownik ma swój własny KV store. Tokeny nie są współdzielone.

### Backup danych - jak?
KV store jest trwały, ale zalecamy:
1. Export zadań do JSON regularnie
2. Backup tokenów (bezpiecznie!)
3. Todoist i Calendar mają własne backupy

---

## Debugowanie

### Włącz szczegółowe logi:
```env
VITE_DEBUG_SYNC=true
VITE_DEBUG_API_CALLS=true
```

### Console tricks:
```typescript
// Sprawdź tokeny
console.log(await spark.kv.get('todoist-token'))
console.log(await spark.kv.get('google-access-token'))

// Sprawdź wszystkie klucze
console.log(await spark.kv.keys())

// Test Todoist
const client = new TodoistClient(await spark.kv.get('todoist-token'))
console.log(await client.getProjects())

// Test Calendar
const cal = new GoogleCalendarClient(await spark.kv.get('google-access-token'))
console.log(await cal.getCalendars())
```

### Resetuj wszystko:
```typescript
// OSTRZEŻENIE: To usuwa wszystkie dane!
await spark.kv.delete('todoist-token')
await spark.kv.delete('google-access-token')
await spark.kv.delete('google-refresh-token')
await spark.kv.delete('google-token-expires')
await spark.kv.delete('todoist-sync-token')
```

---

## Więcej pytań?

Sprawdź:
- `INTEGRATION_GUIDE.md` - Szczegółowy przewodnik
- `IMPLEMENTATION_STEPS.md` - Krok po kroku
- `src/services/todoist/README.md` - Todoist API
- `src/services/calendar/README.md` - Google Calendar API

Lub poszukaj w dokumentacji oficjalnej:
- https://developer.todoist.com/rest/v2/
- https://developers.google.com/calendar/api/guides/overview
