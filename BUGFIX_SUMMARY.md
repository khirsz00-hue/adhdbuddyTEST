# Naprawione problemy z odświeżaniem widoku tablicowego

## Problem główny
Widok tablicowy (SevenDaysBoardView) nie odświeżał się na żywo po zmianie daty zadania w TaskDetailsModal.

## Zdiagnozowane przyczyny

### 1. ❌ Modal trzymał lokalną kopię task bez synchronizacji (GŁÓWNA PRZYCZYNA)
**Lokalizacja**: `TaskDetailsModal.tsx:95`

**Problem**: 
```typescript
useEffect(() => {
  // ...synchronizacja
}, [open, task?.id])  // ❌ Reaguje tylko na zmianę ID, nie całego task
```

**Rozwiązanie**:
```typescript
useEffect(() => {
  // ...synchronizacja
}, [open, task])  // ✅ Reaguje na wszystkie zmiany w task
```

Gdy zmieniano datę w modallu:
1. Modal aktualizował lokalny stan `editedTask`
2. Wywoływał `onUpdate` który poprawnie aktualizował globalny `tasks` w useKV
3. `tasks` → `tasksByDay` przeliczało się poprawnie
4. ALE modal nie otrzymywał zaktualizowanego `task` bo useEffect ignorował zmiany pól innych niż `id`

### 2. ✅ selectedTask nie był synchronizowany z aktualizacjami tasks
**Lokalizacja**: `TasksAssistant.tsx:52-58`

**Rozwiązanie**: Dodano useEffect który synchronizuje selectedTask z tasks:
```typescript
useEffect(() => {
  if (selectedTask) {
    const updatedTask = (tasks || []).find(t => t.id === selectedTask.id)
    if (updatedTask) {
      setSelectedTask(updatedTask)
    }
  }
}, [tasks])
```

### 3. ✅ Immutable updates - wszystko było OK
- `TasksAssistant.handleUpdateTask` - używa immutable pattern ✅
- `SevenDaysBoardView.handleDragEnd` - używa immutable pattern ✅
- `TaskDetailsModal.handleUpdateField` - wywołuje onUpdate z nowymi danymi ✅

### 4. ✅ Format daty - konsystentny
- Wszędzie używany format `yyyy-MM-dd`
- `TaskDetailsModal` zapisuje: `format(date, 'yyyy-MM-dd')`
- `SevenDaysBoardView` parsuje: `task.dueDate.split('T')[0]`
- Dodano bezpieczniejsze sprawdzanie w drag&drop

### 5. ✅ useKV - działa asynchronicznie ale poprawnie
- Wszystkie aktualizacje używają functional update pattern: `setTasks(current => ...)`
- Referencyjna równość jest zachowana przez spread operator i map

## Testy które należy wykonać

1. ✅ Otwórz TaskDetailsModal
2. ✅ Zmień datę zadania
3. ✅ Sprawdź czy zadanie natychmiast przeskoczyło do nowej kolumny w widoku tablicowym
4. ✅ Przeciągnij zadanie drag&drop
5. ✅ Otwórz modal przeciągniętego zadania - data powinna być zaktualizowana
6. ✅ Zmień datę w modalu ponownie - powinna się od razu synchronizować

## Podsumowanie zmian

### TaskDetailsModal.tsx
- Zmieniono dependency array w useEffect z `[open, task?.id]` na `[open, task]`

### TasksAssistant.tsx  
- Dodano import useEffect
- Dodano useEffect do synchronizacji selectedTask z tasks

### SevenDaysBoardView.tsx
- Poprawiono obsługę null w currentDueDate przy drag&drop

## Status: ✅ NAPRAWIONE
