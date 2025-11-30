# Ulepszenia Instrukcji AI dla Asystenta Planowania

## Przegląd zmian

Doprecyzowano i znacząco rozszerzono instrukcje AI w prompcie generującym insights dla widoku dziennego i tygodniowego. Zmiany skupiają się na lepszym dopasowaniu do specyficznych potrzeb osób z ADHD, wykrywaniu potencjalnych problemów i generowaniu bardziej actionable rekomendacji.

## Kluczowe ulepszenia

### 1. Rozszerzony Kontekst ADHD

#### Widok dzienny (`handleGenerateDayInsights`)

**Przed:**
- Podstawowe informacje o przerwach co 60-90 min
- Ogólne wzmianki o energii poranka
- Proste bufory między zadaniami

**Po:**
- **Tryb survival przed spotkaniami**: Szczegółowy opis stanu psychologicznego osoby z ADHD przed ważnymi spotkaniami - skupienie na punktualności, materiałach, nie zapomnieniu zamiast na produktywnej pracy
- **Złota zasada przygotowań**: Jasne wymaganie aby zadania przygotowawcze były wykonywane 1-2 dni PRZED spotkaniem, nie tego samego dnia
- **Timing zadań według typu energii**: Dokładniejszy podział na zadania wymagające głębokiego skupienia (rano), rutynowe (popołudnie), z uwzględnieniem chronotypu użytkownika
- **Context switching jako koszt**: Podkreślenie że przełączanie kontekstu jest BARDZO kosztowne dla ADHD, wymaga grupowania podobnych zadań
- **Bufory jako obowiązkowe**: 15-30 min między zadaniami/spotkaniami nie jako "nice to have" ale OBOWIĄZEK
- **Bufor spokoju w dniu ze spotkaniem**: Explicite wymaganie aby w dniu z ważnym spotkaniem planować tylko lekkie zadania

#### Widok tygodniowy (`handleGenerateWeekInsights`)

**Przed:**
- Cykl energii Pon/Wt/Śr/Czw/Pt
- Efekt przeciążenia na kolejne dni
- Ogólna wzmianke o elastyczności

**Po:**
- **Efekt domina z konkretnymi liczbami**: Przeciążenie JEDNEGO dnia wpływa na KOLEJNE 2 DNI (recovery time)
- **Szczegółowy cykl energii**: Pon/Wt (wysoka), Śr (średnia), Czw/Pt (niska + wypalenie kognitywne)
- **Context batching między dniami**: Sugestia grupowania podobnych zadań w dni tematyczne (np. "dzień programowania", "dzień dokumentacji")
- **Bloki głębokiej pracy**: Explicite wymaganie bloków 2-3h bez przerywania
- **Dni z wieloma spotkaniami (3+)**: Ostrzeżenie o wyczerpaniu mentalnym + wymóg TYLKO lekkich zadań

### 2. Nowa sekcja priorytetowa: "Alerty przed spotkaniami"

**Widok dzienny:**
Dodano nową sekcję (PRIORYTET #1) która:
- Sprawdza czy dzień zawiera ważne spotkanie
- Wykrywa zadania przygotowawcze (słowa kluczowe: "przygotować", "napisać", "stworzyć")
- Jeśli przygotowanie tego samego dnia co spotkanie → **CZERWONA FLAGA**
- Wyjaśnia problem z perspektywy ADHD (tryb survival, stres, brak bufora)
- Daje konkretną rekomendację przesunięcia z uzasadnieniem

**Przykład wyjścia AI:**
```markdown
### ⚠️ Alerty przed spotkaniami (PRIORYTET #1)
- **CZERWONA FLAGA:** Przygotowanie prezentacji (120 min) zaplanowane dziś, tego samego dnia co spotkanie prezentacja dla klienta (14:00). Problem dla ADHD: Tryb survival przed spotkaniem (stres o punktualność, materiały) blokuje produktywność i kreatywność. ZERO przestrzeni na kontrolę i poprawki.
- **AKCJA:** Przenieś przygotowanie na **poniedziałek** (9:00-11:00, wysoka energia, pusty dzień). Efekt: Spokój mentalny w środę, przestrzeń na ostatnie poprawki we wtorek.
```

### 3. Szczegółowe sekcje z konkretnymi wymaganiami

#### Timeline zadań wysokoenergetycznych
- **Przed**: Ogólne przedziały czasowe 9-12, 12-13, 14-16
- **Po**: Dokładne godziny z uwzględnieniem spotkań, bufory przed/po spotkaniach, konkretne nazwy zadań z estymacjami

#### Grupowanie i minimalizacja przełączeń kontekstu
- **Przed**: "Grupuj podobne zadania"
- **Po**: 
  - Batching z konkretnymi grupami (wszystko w IDE, wszystkie maile, wszystkie dokumenty)
  - Proponowana sekwencja z numerami
  - Context-similar groups z blokami czasowymi (np. "Blok: Dokumentacja (90 min): Zadanie A → Zadanie B")

#### Red flags i bottlenecki
- **Przed**: Ogólne ostrzeżenia
- **Po**:
  - Konkretne % przekroczenia estymacji + uzasadnienie dlaczego
  - Dokładne godziny gdzie brakuje buforów
  - Liczba przełączeń kontekstu (ostrzeżenie przy >5)
  - Analiza dni z wieloma spotkaniami (2+)

#### ADHD Power-ups
- **Przed**: Ogólne wzmianki o przerwach i batching
- **Po**:
  - Dokładne godziny przerw (np. 10:45, 13:30, 15:45) + typ przerwy
  - Body doubling z konkretnymi zadaniami
  - Batching z konkretnymi blokami czasowymi
  - Environment setup przed każdym zadaniem
  - **Timebox dla rabbit holes**: Max czas na research/analizę (zapobiega zgłębianiu się w szczegóły)

#### Praktyczne akcje
- **Przed**: 3-5 kroków do wykonania
- **Po**: 
  - Priorytet: Najpierw akcje związane z przesunięciem zadań przygotowawczych
  - Format: ✓ [Akcja] z dokładnym czasem/szczegółami
  - Konkretne przykłady zastosowania

#### Plan B (awaryjny scenariusz)
- **Przed**: Ogólne "co można przełożyć"
- **Po**:
  - **Priorytet minimalistyczny**: 1-3 zadania ABSOLUTNIE konieczne
  - Konkretne zadania do przesunięcia z uzasadnieniem
  - Recovery plan: co zrobić jeśli dzień idzie nie po planie (konkretne kroki)

### 4. Rozbudowane sekcje tygodniowe

#### Charakter tygodnia
- **Przed**: Ogólny opis
- **Po**: Jedno zdanie + główne wyzwanie z perspektywy ADHD + strategia ogólna

#### Ocena planowania tygodnia
- **Przed**: DOBRZE/WYMAGA POPRAWEK/ŹLE
- **Po**:
  - Wybór JEDNEJ oceny (wymusza jednoznaczność)
  - 2-4 konkretne punkty uzasadnienia z danymi
  - Średnie obłożenie + równomierność
  - Zgodność z preferencjami użytkownika (konkretne instrukcje)
  - Dystrybucja P1 vs energia

#### Ostrzeżenia dotyczące obłożenia i planowania
- **Przed**: Lista dni przeciążonych/wolnych
- **Po**:
  - Konkretne % + nadmiarowe godziny
  - TOP 2-3 zadania do przesunięcia (konkretne nazwy + dokąd)
  - Wzory dystrybucji (np. "Pon-Śr: 95% avg, Czw-Pt: 35% avg")
  - Zagrożenia (np. "Risk: Burnout po środzie")
  - **KRYTYCZNE sekcja**: Przygotowania vs spotkania jako najważniejsze ostrzeżenie

#### Top priorytety tygodnia
- **Przed**: Lista P1 z przypisaniem do dni
- **Po**:
  - TOP 5 z formatem: #N Nazwa (P1, dzień, estymacja) - dlaczego ten dzień
  - **⚠️ SUPER KRYTYCZNE**: Dla każdego P1 sprawdzenie czy przygotowanie do spotkania:
    - Tego samego dnia → CZERWONA FLAGA + problem + rekomendacja
    - 1-2 dni przed → ZIELONA FLAGA + pochwała
    - Nie dotyczy → OK
  - Analiza czasowa: suma estymacji vs dostępne godziny
  - Buffer check: min. 1 dzień między przygotowaniem a spotkaniem

#### Strategia energetyczna i dystrybucja zadań
- **Przed**: Ogólne wytyczne dla Pon/Wt/Śr/Czw/Pt
- **Po**:
  - Konkretne zadania z nazw z estymacjami dla każdego typu dnia
  - Lista dni z liczbą i czasem spotkań
  - Ostrzeżenia o trudnych zadaniach w dniach ze spotkaniami
  - MIN 3-5 konkretnych rekomendacji przesunięć (z X na Y + uzasadnienie)

#### Rekomendacje optymalizacji
- **Przed**: Max 5 zmian
- **Po**:
  - **ABSOLUTNY PRIORYTET (#1-#2)**: Przygotowania vs spotkania
  - Pozostałe w kolejności ważności (przesunięcia, batching, bufory, energia, długie zadania)
  - Format: ✓ [Akcja konkretna] → [Problem ADHD] → [Oczekiwany efekt]
  - Każda rekomendacja MUSI mieć: zadanie/dzień, plan, uzasadnienie, efekt

#### Alternatywne scenariusze
**Nowa sekcja:**
- Plan A (idealny)
- Plan B (jeśli coś pójdzie nie tak): TOP 3 zadania do przesunięcia, zadania do skrócenia (timeboxing), spotkania do skrócenia/przełożenia
- Plan minimalistyczny: 3-5 zadań które MUSZĄ zostać zrobione bez względu na okoliczności

### 5. Konkretne zasady i przykłady

#### Zasady generowania (rozszerzone)
- **Pogrubienie**: Godziny w interwałach 15 min, %, liczby, nazwy zadań
- **Nazwy zadań**: Pełne lub skrócone, NIE "zadanie 1", "zadanie 2"
- **Długość**: 2-4 punkty (dzień) lub 2-5 punktów (tydzień) na sekcję
- **Zero platytudów**: Tylko actionable advice z konkretnymi krokami
- **Metryki wszędzie**: X minut, Y%, Z zadań, N przełączeń kontekstu
- **Instrukcje użytkownika jako NAJWYŻSZY priorytet**
- **Kontekst czasowy**: "dziś", "jutro", konkretne dni tygodnia
- **Wyjaśnianie DLACZEGO**: Aspekt ADHD lub wzorce użytkownika przy każdej rekomendacji

#### Przykłady (znacząco rozszerzone)

**Świetne punkty (NOWE):**
```markdown
✅ "**CZERWONA FLAGA:** Przygotowanie prezentacji (P1, 120 min) zaplanowane na **środę** tego samego dnia co spotkanie (14:00). Problem: Tryb survival blokuje produktywność. AKCJA: Przenieś na **poniedziałek** (9:00-11:00). Efekt: Spokój, bufor na poprawki."

✅ "Dzień ma **3 spotkania** (2.5h, 73% czasu pracy) - mentalnie wyczerpujący przez constant context switching. Przenieś **Refactoring** (180 min) + **Testy** (120 min) na **wtorek**. Zostaw TYLKO: maile (30 min), Slack (20 min), review (45 min)."

✅ "Batching: **Blok komunikacja 14:00-15:00** (wszystkie maile → Slack responses → review komentarzy) = 1 przełączenie kontekstu zamiast 8"

✅ "Ustaw timer **45 min MAX** na research - ADHD łatwo wpada w rabbit holes. Po 45 min: decision time, nie więcej czytania"
```

**Złe przykłady (NOWE):**
```markdown
❌ "To zadanie może zająć więcej czasu" - bez liczb i uzasadnienia
❌ "Rozważ przesunięcie zadań" - jakich? kiedy? dlaczego?
```

### 6. Algorytmy wykrywania problemów ADHD

**Zaimplementowane w prompcie (opisane w PRD):**

1. **Detekcja trybu survival**: Wykrywanie zadań przygotowawczych (regex na słowa kluczowe) + sprawdzenie czy tego samego dnia co spotkanie
2. **Analiza context switching**: Zliczanie przełączeń kontekstu (>5 = ostrzeżenie)
3. **Cykl energii tygodniowy**: Automatyczna ocena czy trudne zadania są w Pon/Wt
4. **Dni z wieloma spotkaniami**: Wykrywanie 3+ spotkań = ostrzeżenie + wymóg lekkich zadań
5. **Bufory obowiązkowe**: Sprawdzanie 15-30 min między każdym zadaniem/spotkaniem
6. **Długie zadania (>90 min)**: Automatyczna sugestia podziału na bloki
7. **Timebox dla rabbit holes**: Rozpoznawanie zadań research/analiza + sugestia max czasu
8. **Body doubling**: Sugestie które zadania robić z kimś (zwiększa focus)
9. **Plan B**: Zawsze generowany awaryjny scenariusz

## Wpływ na UX

### Przed
- Insights były ogólne i mało actionable
- Brak wykrywania kluczowych problemów ADHD (przygotowania przed spotkaniami)
- Użytkownik musiał sam interpretować co zrobić
- Brak priorytetyzacji rekomendacji

### Po
- Insights są konkretne z nazwami zadań, godzinami, procentami
- Automatyczne wykrywanie CZERWONYCH FLAG (przygotowania + spotkania)
- Jasne akcje do wykonania z priorytetami
- Wyjaśnienie DLACZEGO przy każdej rekomendacji (aspekt ADHD)
- Plan A/B/minimalistyczny dla elastyczności
- Algorytmy ADHD (timebox, batching, bufory) wbudowane w sugestie

## Zgodność z instrukcjami użytkownika

AI prompt teraz explicite wymaga:
- **NAJWYŻSZY priorytet** dla instrukcji użytkownika z konfiguracji
- Sekcja "Ocena planowania" MUSI zawierać zgodność z preferencjami użytkownika
- Konkretne wymienienie których instrukcji są/nie są uwzględnione
- Uzasadnienia rekomendacji mogą odwoływać się do wzorców użytkownika

Przykład:
```markdown
### ✅ Ocena planowania tygodnia
- **DOBRZE rozplanowany** - średnie obłożenie 72%, równomierny rozkład (max różnica 15%), P1 w dniach wysokiej energii (pon/wt), **zgodny z instrukcjami użytkownika o preferencji porannej pracy 9-12 i 15-min przerwach co 90 min**.
```

## Metryki jakości AI insights

Po zmianach, AI insights powinny zawierać:
- ✅ Min. 15-20 konkretnych punktów (dzień) lub 12-18 punktów (tydzień)
- ✅ Wszystkie liczby z jednostkami (%, min, h, liczba zadań)
- ✅ Wszystkie nazwy zadań konkretne (nie "zadanie 1")
- ✅ Wszystkie godziny w interwałach 15 min
- ✅ Min. 1 CZERWONA FLAGA jeśli jest problem z przygotowaniami/spotkaniami
- ✅ Min. 3-5 konkretnych akcji do wykonania TERAZ
- ✅ Wyjaśnienie DLACZEGO przy każdej rekomendacji
- ✅ Plan B z 3-5 zadaniami do przesunięcia

## Następne kroki

1. **Monitoring jakości**: Zbieranie feedbacku użytkowników na temat trafności rekomendacji AI
2. **A/B testing**: Porównanie starej vs nowej wersji promptów na metryki engagement
3. **Fine-tuning**: Dostosowanie wag algorytmów ADHD na podstawie rzeczywistych wzorców użytkowników
4. **Rozszerzenie**: Dodanie podobnych ulepszeń do innych asystentów (Journal, Tasks, Decisions)

## Podsumowanie

Ulepszenia w instrukcjach AI znacząco zwiększają wartość insights dla osób z ADHD poprzez:
- **Wykrywanie kluczowych problemów** (przygotowania + spotkania = CZERWONA FLAGA)
- **Konkretne, actionable rekomendacje** (nie ogólniki)
- **Priorytetyzację** (co NAJWAŻNIEJSZE do zrobienia)
- **Wyjaśnienia** (dlaczego dana rekomendacja z perspektywy ADHD)
- **Elastyczność** (Plan A/B/minimalistyczny)
- **Zgodność z użytkownikiem** (instrukcje jako najwyższy priorytet)

Te zmiany przekształcają AI z "ogólnego doradcy" w "spersonalizowanego coacha ADHD" który:
- Rozumie specyficzne wyzwania
- Wykrywa problemy zanim staną się krytyczne
- Daje konkretne kroki do działania
- Wyjaśnia dlaczego coś jest ważne
- Dostosowuje się do preferencji użytkownika
