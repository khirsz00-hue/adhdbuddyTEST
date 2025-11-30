# Real-Time Collaboration - Quick Start Checklist

## ✅ Co Jest Gotowe

- [x] TypeScript types (`src/types/collaboration.ts`)
- [x] Hook `useCollaboration` (`src/hooks/use-collaboration.ts`)
- [x] Component `CollaboratorManagement`
- [x] Component `ActivityFeed`
- [x] Component `CollaborativeComments`
- [x] Component `PresenceIndicator`
- [x] Full documentation (COLLABORATION_GUIDE.md)
- [x] Integration examples (COLLABORATION_INTEGRATION_EXAMPLE.tsx)
- [x] Summary document (COLLABORATION_SUMMARY.md)

## 🚀 Następne Kroki - Integracja

### Krok 1: TaskDetailsModal (15 min)

**Plik**: `src/components/assistant/TaskDetailsModal.tsx`

**Co zrobić:**
1. Import collaboration components:
```tsx
import { 
  CollaboratorManagement, 
  ActivityFeed, 
  CollaborativeComments,
  PresenceIndicator 
} from '@/components/collaboration'
import { useCollaboration } from '@/hooks/use-collaboration'
```

2. Dodaj hook i state:
```tsx
const [showCollaborators, setShowCollaborators] = useState(false)
const { addActivity, activeCollaborators } = useCollaboration(task?.id)
```

3. Dodaj button "Współpraca" w header modal
4. Dodaj `<PresenceIndicator>` w header
5. Dodaj 2 nowe zakładki w Tabs: "Aktywność" i "Komentarze"
6. Dodaj `<CollaboratorManagement>` modal
7. W każdym `handleUpdateField` dodaj `addActivity(...)` call

**Rezultat**: Pełna współpraca w szczegółach zadania

---

### Krok 2: SevenDaysBoardView (10 min)

**Plik**: `src/components/assistant/SevenDaysBoardView.tsx`

**Co zrobić:**
1. Import `PresenceIndicator`
2. W renderowaniu task card dodaj:
```tsx
<PresenceIndicator 
  taskId={task.id}
  size="sm"
  maxAvatars={3}
/>
```

**Rezultat**: Widoczność kto pracuje nad zadaniami w widoku 7 dni

---

### Krok 3: Header Notifications (20 min)

**Plik**: `src/components/layout/Header.tsx`

**Co zrobić:**
1. Import `useCollaboration` i notification components
2. Dodaj hook: `const { notifications, markNotificationAsRead } = useCollaboration()`
3. Dodaj button z `<Bell>` icon
4. Dodaj badge z licznikiem nieprzeczytanych
5. Stwórz `Popover` z listą powiadomień
6. Kliknięcie w powiadomienie → `markAsRead` + navigate

**Rezultat**: Centralny system powiadomień

---

### Krok 4: ThirtyDaysBoardView (5 min)

**Plik**: `src/components/assistant/ThirtyDaysBoardView.tsx`

**Co zrobić:**
1. Dodaj `PresenceIndicator` podobnie jak w SevenDaysBoardView

**Rezultat**: Presence indicators w kalendarzu 30 dni

---

### Krok 5: TasksAssistant - Activity Logging (10 min)

**Plik**: `src/components/assistant/TasksAssistant.tsx`

**Co zrobić:**
1. Import `useCollaboration`
2. W funkcjach `handleCompleteTask`, `handleDeleteTask`, `handleUpdateTask`:
```tsx
const { addActivity } = useCollaboration(taskId)

addActivity({
  taskId,
  userId: currentUser.id,
  userName: currentUser.name,
  type: 'status_change',
  action: 'oznaczył zadanie jako ukończone'
})
```

**Rezultat**: Automatyczne logowanie wszystkich zmian

---

## 🎯 Priority Order (Szybkie Winy)

### Must Have (30 min total)
1. ✅ TaskDetailsModal - zakładka Komentarze (10 min)
2. ✅ TaskDetailsModal - zakładka Aktywność (5 min)
3. ✅ TaskDetailsModal - button Współpraca (5 min)
4. ✅ SevenDaysBoardView - PresenceIndicator (10 min)

### Should Have (30 min total)
5. ✅ Header - Notifications system (20 min)
6. ✅ TasksAssistant - Activity logging (10 min)

### Nice to Have (20 min total)
7. ✅ ThirtyDaysBoardView - PresenceIndicator (5 min)
8. ✅ CreateTaskModal - Auto-assign option (10 min)
9. ✅ Quick assign button w task cards (5 min)

---

## 📝 Testing Checklist

Po integracji, przetestuj:

### Zarządzanie Współpracownikami
- [ ] Zaproszenie przez email działa
- [ ] Zmiana roli działa
- [ ] Usunięcie współpracownika działa
- [ ] Status online/offline się aktualizuje
- [ ] Licznik pokazuje poprawną liczbę

### Aktywność
- [ ] Zmiany w zadaniu generują activity entries
- [ ] Feed jest chronologiczny
- [ ] Można oznaczyć jako przeczytane
- [ ] Nieprzeczytane są highlighted
- [ ] Filtrowanie po taskId działa

### Komentarze
- [ ] Dodawanie komentarza działa
- [ ] @mentions są wykrywane
- [ ] Powiadomienia o @mentions działają
- [ ] Emoji reakcje działają
- [ ] Edycja komentarza działa
- [ ] Usuwanie komentarza działa
- [ ] Tooltips pokazują szczegóły

### Presence
- [ ] Avatary pokazują się poprawnie
- [ ] Status online aktualizuje się
- [ ] "Active on task" działa
- [ ] Tooltips pokazują informacje
- [ ] Overflow (+N) działa

### Powiadomienia
- [ ] Licznik w Header jest poprawny
- [ ] Lista powiadomień renderuje się
- [ ] Kliknięcie oznacza jako przeczytane
- [ ] Typy powiadomień mają odpowiednie ikony
- [ ] Timestamps są relative

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot find name 'spark'"
**Solution**: Użyj `window.spark.user()` zamiast `spark.user()`

### Issue: Hook re-renders zbyt często
**Solution**: Dodaj `useCallback` dla handlers, sprawdź dependencies

### Issue: Presence nie aktualizuje się
**Solution**: `updatePresence` działa co 30s, możesz zmienić interval

### Issue: Comments nie pokazują taskId
**Solution**: Dodaj taskId do Comment type lub używaj taskId z parametru

### Issue: Avatary nie ładują się
**Solution**: Sprawdź czy user ma avatarUrl, użyj fallback na inicjały

---

## 💡 Pro Tips

1. **Start Small**: Zacznij od TaskDetailsModal, potem reszta
2. **Test Locally**: Dodaj mock data dla testowania
3. **Console.log**: Debuguj `activities`, `comments`, `collaborators`
4. **Check Types**: TypeScript Ci pomoże - słuchaj błędów
5. **Read Examples**: `COLLABORATION_INTEGRATION_EXAMPLE.tsx` ma wszystko
6. **Mobile First**: Testuj na małych ekranach
7. **Dark Mode**: Sprawdź czy wygląda dobrze w obu motywach
8. **Animations**: Framer Motion jest już skonfigurowane
9. **Toasts**: Używaj sonner dla feedback
10. **Accessibility**: Komponenty są accessible out-of-the-box

---

## 📚 Documentation Reference

- **Full Guide**: `COLLABORATION_GUIDE.md` - Szczegółowa dokumentacja
- **Summary**: `COLLABORATION_SUMMARY.md` - Co zostało zrobione
- **Examples**: `COLLABORATION_INTEGRATION_EXAMPLE.tsx` - Kod examples
- **Context**: `CONTEXT.md` - Zaktualizowana mapa projektu

---

## 🎉 Po Zakończeniu

Gdy wszystko działa:
1. Commit changes z message "feat: add real-time task collaboration"
2. Test na różnych devices
3. Zbierz feedback od użytkowników ADHD
4. Plan next iteration (WebSocket, file uploads, etc.)

---

## 🚨 Need Help?

Sprawdź w tej kolejności:
1. `COLLABORATION_INTEGRATION_EXAMPLE.tsx` - Przykłady kodu
2. `COLLABORATION_GUIDE.md` - Użytkowanie API
3. `COLLABORATION_SUMMARY.md` - Szczegóły implementacji
4. Inline comments w komponentach
5. TypeScript errors - często wskazują problem

---

**Szacowany czas implementacji**: 1-2 godziny  
**Trudność**: Medium  
**Impact**: High - znacząco poprawia współpracę zespołową

**Good luck! 🚀**
