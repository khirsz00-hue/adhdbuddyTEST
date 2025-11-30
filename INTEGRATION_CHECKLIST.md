# ✅ Integration Checklist

Użyj tej checklisty aby śledzić postęp implementacji integracji.

---

## 📋 Przygotowanie (przed implementacją)

- [ ] Przeczytane `INTEGRATION_GUIDE.md`
- [ ] Przeczytane `IMPLEMENTATION_STEPS.md`
- [ ] Przeczytane `QUICK_START.md`

---

## 🔑 Rejestracja Aplikacji

### Todoist
- [ ] Utworzone konto deweloperskie
- [ ] Aplikacja utworzona w App Console
- [ ] Zapisany **Client ID**
- [ ] Zapisany **Client Secret**
- [ ] Zapisany **Test Token**
- [ ] Redirect URI ustawione: `http://localhost:5173/auth/todoist/callback`

### Google Calendar
- [ ] Utworzony projekt w Google Cloud Console
- [ ] Włączone Google Calendar API
- [ ] Skonfigurowany OAuth Consent Screen
- [ ] Utworzone OAuth 2.0 Credentials
- [ ] Zapisany **Client ID**
- [ ] Zapisany **Client Secret**
- [ ] Authorized JavaScript origins: `http://localhost:5173`
- [ ] Authorized redirect URIs: `http://localhost:5173/auth/google/callback`

### OpenAI (opcjonalne)
- [ ] Utworzone konto OpenAI
- [ ] Dodana metoda płatności
- [ ] Ustawiony limit wydatków
- [ ] Wygenerowany **API Key**
- [ ] Klucz bezpiecznie zapisany

---

## ⚙️ Konfiguracja Projektu

- [ ] Zainstalowana paczka `date-fns-tz`: `npm install date-fns-tz`
- [ ] Skopiowany plik `.env.example` do `.env.local`
- [ ] Wypełniony plik `.env.local` wszystkimi kluczami
- [ ] Plik `.env.local` dodany do `.gitignore` (już jest!)
- [ ] Zrestartowany serwer dev po dodaniu `.env.local`

---

## 🔧 Implementacja Kodu

### Hooki
- [ ] Utworzony `/src/hooks/use-sync.ts`
- [ ] Hook testowany i działający

### Komponenty autoryzacji
- [ ] Utworzony `/src/components/settings/TodoistConnect.tsx`
- [ ] Utworzony `/src/components/settings/CalendarConnect.tsx`
- [ ] Utworzony `/src/components/settings/IntegrationSettings.tsx`

### Komponenty callback
- [ ] Utworzony `/src/components/auth/TodoistCallback.tsx`
- [ ] Utworzony `/src/components/auth/GoogleCallback.tsx`

### Routing
- [ ] Dodane sprawdzanie URL w `App.tsx`
- [ ] Route `/auth/todoist/callback` działa
- [ ] Route `/auth/google/callback` działa

### UI integracji
- [ ] Komponent `IntegrationSettings` dodany do aplikacji
- [ ] Przyciski połączenia widoczne w UI
- [ ] Status połączenia wyświetlany

---

## 🧪 Testowanie

### Todoist
- [ ] Połączenie z Todoist działa
- [ ] OAuth flow przebiega pomyślnie
- [ ] Token zapisany w KV
- [ ] Status "Połączono" wyświetlany
- [ ] Test API: pobieranie projektów działa
- [ ] Test API: pobieranie zadań działa
- [ ] Test API: tworzenie zadania działa
- [ ] Test API: aktualizacja zadania działa
- [ ] Test API: dodawanie komentarza działa
- [ ] Rozłączenie działa

### Google Calendar
- [ ] Połączenie z Google działa
- [ ] OAuth flow przebiega pomyślnie
- [ ] Access token zapisany w KV
- [ ] Refresh token zapisany w KV
- [ ] Status "Połączono" wyświetlany
- [ ] Test API: pobieranie kalendarzy działa
- [ ] Test API: pobieranie eventów działa
- [ ] Test API: tworzenie eventu działa
- [ ] Test API: aktualizacja eventu działa
- [ ] Test API: usuwanie eventu działa
- [ ] Odświeżanie tokenu działa
- [ ] Rozłączenie działa

### Synchronizacja
- [ ] `SyncManager` inicjalizuje się poprawnie
- [ ] Auto-sync uruchamia się automatycznie
- [ ] Sync co 30 sekund działa
- [ ] Status sync wyświetlany w UI
- [ ] Zadanie utworzone w Todoist pojawia się w aplikacji
- [ ] Zadanie utworzone w aplikacji pojawia się w Todoist
- [ ] Zmiana zadania w Todoist aktualizuje aplikację
- [ ] Zmiana zadania w aplikacji aktualizuje Todoist
- [ ] Zadanie z datą pojawia się w kalendarzu
- [ ] Konflikt jest wykrywany i rozwiązywany
- [ ] Błędy sync są logowane
- [ ] Ręczna sync działa

---

## 🎨 UI/UX Finishes

- [ ] Komponent statusu synchronizacji
- [ ] Wskaźnik postępu sync
- [ ] Komunikaty o błędach
- [ ] Toast notifications dla sync
- [ ] Ikony połączenia (checkmark/x)
- [ ] Loading states dla przycisków
- [ ] Responsywny design
- [ ] Animacje przejść

---

## 📊 Zaawansowane Funkcje (opcjonalne)

- [ ] Wybór projektów do synchronizacji
- [ ] Filtrowanie zadań do sync
- [ ] Wybór konkretnego kalendarza
- [ ] Conflict resolution dialog
- [ ] Historia synchronizacji
- [ ] Logi sync w UI
- [ ] Statystyki sync
- [ ] Export/import zadań
- [ ] Backup przed sync
- [ ] Rollback po błędzie sync

---

## 🐛 Debugging & Troubleshooting

- [ ] Debug panel utworzony
- [ ] Logi w console działają
- [ ] `VITE_DEBUG_SYNC=true` testowane
- [ ] `VITE_DEBUG_API_CALLS=true` testowane
- [ ] Błędy OAuth debugowane
- [ ] Błędy API debugowane
- [ ] Rate limiting testowane
- [ ] Error boundaries dodane
- [ ] Fallback UI dla błędów

---

## 📝 Dokumentacja

- [ ] Kod skomentowany (gdzie potrzebne)
- [ ] README zaktualizowane
- [ ] Instrukcje dla użytkownika
- [ ] Screenshots dodane
- [ ] Video tutorial (opcjonalnie)

---

## 🚀 Wdrożenie (Production)

### Todoist
- [ ] Redirect URI zmienione na produkcyjne
- [ ] Aplikacja zatwierdzona (jeśli potrzebne)
- [ ] Testowane na produkcji

### Google Calendar
- [ ] Redirect URI zmienione na produkcyjne
- [ ] OAuth Consent Screen opublikowany
- [ ] Scope zweryfikowane
- [ ] Testowane na produkcji

### Konfiguracja
- [ ] Zmienne środowiskowe ustawione na serwerze
- [ ] `.env.local` NIE commitnięte do git
- [ ] Secrets zabezpieczone
- [ ] HTTPS włączone
- [ ] CORS skonfigurowany (jeśli potrzebne)

### Monitorowanie
- [ ] Error tracking włączony
- [ ] Logi sync analizowane
- [ ] Performance monitoring
- [ ] Użycie API monitorowane
- [ ] Rate limits sprawdzane

---

## ✨ Post-Launch

- [ ] Użytkownicy testują integracje
- [ ] Feedback zbierany
- [ ] Bugi naprawiane
- [ ] Dokumentacja aktualizowana
- [ ] FAQ rozszerzane

---

## 📈 Metryki Sukcesu

- [ ] > 80% użytkowników łączy Todoist
- [ ] > 60% użytkowników łączy Calendar
- [ ] Sync działa < 5 sekund
- [ ] < 1% failed syncs
- [ ] Zero data loss
- [ ] Pozytywny feedback

---

## 🎉 Gotowe!

Gdy wszystkie checkboxy są zaznaczone - integracja jest **KOMPLETNA**! 🚀

**Szacowany czas:** 2-3 dni robocze
**Rzeczywisty czas:** _________

**Napotkane problemy:**
1. ___________________________________
2. ___________________________________
3. ___________________________________

**Lekcje wyciągnięte:**
1. ___________________________________
2. ___________________________________
3. ___________________________________

**Pomysły na przyszłość:**
1. ___________________________________
2. ___________________________________
3. ___________________________________
