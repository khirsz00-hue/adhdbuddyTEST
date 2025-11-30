# Real-Time Task Collaboration - Implementation Guide

## Przegląd

Moduł współpracy w czasie rzeczywistym umożliwia zespołom wspólną pracę nad zadaniami z następującymi funkcjami:

### 🎯 Kluczowe Funkcje

1. **Zarządzanie Współpracownikami**
   - Zapraszanie członków zespołu przez email
   - Przypisywanie ról (właściciel, edytor, przeglądający)
   - Usuwanie i zmiana uprawnień współpracowników

2. **Przypisywanie Zadań**
   - Przypisywanie zadań do konkretnych osób
   - Automatyczne powiadomienia o przypisaniu
   - Widoczność przypisanych zadań

3. **Komentarze z Reakcjami**
   - Dodawanie komentarzy do zadań
   - Wspominanie współpracowników (@email)
   - Emoji reakcje na komentarze
   - Edycja i usuwanie własnych komentarzy

4. **Śledzenie Aktywności**
   - Live feed wszystkich zmian w zadaniu
   - Historia: komentarze, zmiany statusu, przypisania
   - Oznaczanie aktywności jako przeczytane

5. **Presence Indicators**
   - Pokazywanie kto jest online
   - Widoczność kto pracuje nad konkretnym zadaniem
   - Status: aktywny / bezczynny / nieaktywny

6. **Powiadomienia**
   - Powiadomienia o wspomnieniach
   - Powiadomienia o przypisaniach
   - Powiadomienia o nowych komentarzach
   - Centralne zarządzanie powiadomieniami

## 📁 Struktura Plików

```
src/
├── types/
│   └── collaboration.ts          # TypeScript types dla współpracy
├── hooks/
│   └── use-collaboration.ts      # Hook zarządzający stanem współpracy
└── components/
    └── collaboration/
        ├── index.ts                       # Export barrel
        ├── CollaboratorManagement.tsx     # Modal zarządzania współpracownikami
        ├── ActivityFeed.tsx               # Feed aktywności zadania
        ├── CollaborativeComments.tsx      # System komentarzy z reakcjami
        └── PresenceIndicator.tsx          # Wskaźniki obecności użytkowników
```

## 🔧 Jak Używać

### 1. Dodaj Collaboration do Task Details

W `TaskDetailsModal.tsx` dodaj sekcję współpracy:

```tsx
import { 
  CollaboratorManagement, 
  ActivityFeed, 
  CollaborativeComments,
  PresenceIndicator 
} from '@/components/collaboration'
import { useCollaboration } from '@/hooks/use-collaboration'

// W komponencie:
const { 
  addActivity, 
  assignTask,
  activeCollaborators 
} = useCollaboration(task.id)

// Dodaj przyciski w header:
<Button onClick={() => setShowCollaborators(true)}>
  <Users size={18} />
  Współpraca ({activeCollaborators.length})
</Button>

// Dodaj sekcje w modal:
<Tabs>
  <TabsList>
    <TabsTrigger value="details">Szczegóły</TabsTrigger>
    <TabsTrigger value="activity">Aktywność</TabsTrigger>
    <TabsTrigger value="comments">Komentarze</TabsTrigger>
  </TabsList>
  
  <TabsContent value="activity">
    <ActivityFeed taskId={task.id} />
  </TabsContent>
  
  <TabsContent value="comments">
    <CollaborativeComments taskId={task.id} />
  </TabsContent>
</Tabs>
```

### 2. Dodaj Presence Indicators do Task Cards

W kartach zadań (np. `SevenDaysBoardView.tsx`):

```tsx
import { PresenceIndicator } from '@/components/collaboration'

// W karcie zadania:
<PresenceIndicator 
  taskId={task.id} 
  showAssignButton 
  onAssignClick={() => handleAssignTask(task)}
  size="sm"
  maxAvatars={3}
/>
```

### 3. Dodaj Activity Logging

Przy każdej zmianie zadania dodaj aktywność:

```tsx
const { addActivity } = useCollaboration(task.id)

// Po zaktualizowaniu zadania:
addActivity({
  taskId: task.id,
  userId: currentUser.id,
  userName: currentUser.name,
  userAvatar: currentUser.avatarUrl,
  type: 'status_change',
  action: 'zmienił status zadania na "Ukończone"'
})
```

### 4. Obsługa Powiadomień

W Header.tsx dodaj licznik powiadomień:

```tsx
import { useCollaboration } from '@/hooks/use-collaboration'

const { notifications } = useCollaboration()
const unreadCount = notifications.filter(n => !n.isRead).length

<Button variant="ghost" className="relative">
  <Bell size={20} />
  {unreadCount > 0 && (
    <Badge className="absolute -top-1 -right-1">{unreadCount}</Badge>
  )}
</Button>
```

## 🎨 Przykłady Użycia

### Dodawanie Komentarza z Wspomnieniem

```tsx
// Automatycznie wykrywa @email w tekście
await addComment(
  taskId, 
  'Świetna robota @john@example.com! Możemy to scalić.',
  ['john@example.com']
)
```

### Przypisywanie Zadania

```tsx
const collaboratorIds = activeCollaborators
  .filter(c => selectedEmails.includes(c.email))
  .map(c => c.id)

await assignTask(task.id, collaboratorIds)
```

### Śledzenie Zmian

```tsx
// Każda zmiana automatycznie zapisywana w activity feed
handleUpdateField({ 
  priority: 1 
}, 'Zmieniono priorytet', 'priority')

// To automatycznie stworzy wpis w activity feed
```

## 🔐 Uprawnienia

### Role Współpracowników

- **owner**: Pełna kontrola, może usuwać zadanie i zarządzać współpracownikami
- **editor**: Może edytować zadanie, dodawać komentarze, przypisywać
- **viewer**: Tylko odczyt, może dodawać komentarze

### Sprawdzanie Uprawnień

```tsx
const canEdit = activeCollaborators.find(c => 
  c.id === currentUser.id && ['owner', 'editor'].includes(c.role)
)

{canEdit && (
  <Button onClick={() => handleEdit()}>Edytuj</Button>
)}
```

## 🎯 Best Practices

1. **Zawsze loguj aktywność** przy istotnych zmianach
2. **Używaj mentions** aby powiadomić konkretne osoby
3. **Pokazuj presence indicators** dla lepszej świadomości zespołu
4. **Grupuj powiadomienia** aby nie przytłoczyć użytkownika
5. **Oznaczaj jako przeczytane** aby utrzymać porządek

## 🚀 Kolejne Kroki

### Możliwe Rozszerzenia

1. **Real-time Sync** - WebSocket connection dla live updates
2. **File Attachments** - Możliwość dodawania plików do komentarzy
3. **Task Templates** - Tworzenie szablonów z przypisaniami
4. **Workflow Automation** - Automatyczne przypisywanie na podstawie reguł
5. **Team Analytics** - Statystyki współpracy zespołu
6. **@mentions w Descriptions** - Nie tylko w komentarzach
7. **Thread Replies** - Wątki odpowiedzi w komentarzach
8. **Rich Text Comments** - Formatowanie w komentarzach

## 📊 Integracja z Todoist/Calendar

Gdy podłączysz Todoist:
- Synchronizuj przypisania jako "shared with" w Todoist
- Importuj komentarze z Todoist jako collaborative comments
- Dwukierunkowa synchronizacja aktywności

## 💡 Tips dla ADHD Users

- **Grouped Notifications**: Nie bombarduj, grupuj powiadomienia
- **Visual Indicators**: Używaj kolorów i ikon dla szybkiego rozpoznania
- **Quick Actions**: Dodaj quick actions dla typowych odpowiedzi
- **Focus Mode**: Możliwość wyłączenia powiadomień podczas pracy
- **Summary Digests**: Podsumowania zamiast pojedynczych powiadomień

## 🐛 Known Limitations

1. **Offline Mode**: Activity logowany tylko gdy online
2. **Conflict Resolution**: Last-write-wins strategy
3. **Storage**: useKV może mieć limity dla dużych zespołów
4. **Search**: Brak wyszukiwania w komentarzach (do dodania)

## 📝 Migration Notes

Jeśli dodajesz do istniejącej aplikacji:
1. Existing tasks automatycznie dostaną pustą listę collaborators
2. Current user automatycznie stanie się owner
3. Stare komentarze mogą być migrowane do nowego formatu

---

**Status**: ✅ Wdrożone  
**Last Updated**: 2025  
**Version**: 1.0.0
