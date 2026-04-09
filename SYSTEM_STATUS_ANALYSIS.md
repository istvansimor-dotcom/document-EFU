# EFU System Prototype - Működési Elemzés & Hiányosságok

**Dátum:** 2026. április 6.  
**Verzió:** 0.2 (Italian Case Study)  
**Státusz:** Prototípus - Működő alapok, hiányosságok azonosítva

---

## 1. MŰKÖDÉSI EREDMÉNYEK (Amit már működik)

### 1.1 Matematikai Motor ✅
- **EFU Konverziós Konstansok:** 876 kWh/év = 1 EFU-E (emberi életenergia)
- **Biofizikai Normalizáció:** Víz (m³), Energia (kWh), Élelmiszer (kcal) → EFU
- **UME Kalkuláció:** (EFU_delivered / EFU_total) × 100
- **FLR Kalkuláció:** 1 - UME
- **MROI Kalkuláció:** ΔEFU_useful / EFU-E_invested
- **Metabolikus Szűrő (L1-L3):** Domain compliance, temporal debt, sovereignty assessment

**Teszt Eredmény (Olasz esettanulmány):**
- Baseline: UME 43.7%, FLR 56.3%, MROI 0.3 ✅
- Projekció: UME 66.8%, FLR 33.2%, MROI 3,238,000 ✅
- Osztályozás: PARASITIC → REGENERATIVE ✅

### 1.2 Adatbázis Séma ✅
- **7 tábla:** projects, audits, biophysical_data, audit_results, metabolic_filters, cews_alerts, users
- **Audit Ciklus:** baseline, intervention, remeasurement, completed fázisok
- **Metabolikus Szűrő:** L1, L2, L3 szintek tárolása
- **CEWS Riasztások:** UME_LOW, FLR_HIGH, MROI_NEGATIVE küszöbértékek

### 1.3 Backend API (tRPC) ✅
- **EFU Kalkulátor:** `efu.calculate` - biofizikai adatok → EFU
- **UME/FLR Számítás:** `efu.calculateMetrics` - hatékonyság metrikák
- **MROI Számítás:** `efu.calculateMROI` - beruházási megtérülés
- **Metabolikus Szűrő:** `efu.assessMetabolicFilter` - L1-L3 értékelés
- **Audit Workflow:** `efu.startBaseline`, `startIntervention`, `startRemeasurement`, `completeAudit`
- **CEWS Riasztások:** `efu.checkCEWSAlerts` - küszöbértékek ellenőrzése

### 1.4 Frontend Felület ✅
- **Landing Page:** Funkcióáttekintés, bejelentkezés
- **Dashboard:** Projekt lista, metrikák áttekintése
- **Projekt Részletoldal:** Audit workflow, fázis-átmenet
- **Olasz Esettanulmány Bemutató:** Nyilvános HTML oldal (bejelentkezés nélkül)
- **PDF Export:** Teljes dokumentáció (20+ oldal)

### 1.5 Olasz Esettanulmány ✅
- **Biofizikai Adatok:** Víz, energia, élelmiszer, kibocsátás
- **Baseline Analízis:** Teljes metabolikus értékelés
- **Metabolikus Szűrő:** L1-L3 assessment (PARASITIC)
- **Intervenciós Terv:** Precíziós agrárium, víztárolás, regeneratív farming
- **Projekciók:** Post-intervention metrikák (REGENERATIVE)

---

## 2. HIÁNYOSSÁGOK & PONTOSÍTÁSI SZÜKSÉGLETEK

### 2.1 KRITIKUS HIÁNYOSSÁGOK (Működés akadályozza)

#### A. Audit Fázis-Átmenet UI Integráció ❌
**Probléma:** Az audit workflow gombok (Start Baseline, Start Intervention, stb.) nincsenek összekapcsolva a tRPC mutációkkal.

**Hatás:** Felhasználó nem tudja ténylegesen elindítani az audit ciklust.

**Megoldás:**
```tsx
// ProjectDetail.tsx-ben szükséges:
const startBaseline = trpc.efu.startBaseline.useMutation();
const handleStartBaseline = async () => {
  await startBaseline.mutateAsync({ auditId });
};
```

**Prioritás:** 🔴 KRITIKUS

---

#### B. Adatbázis Betöltés (Olasz Esettanulmány) ❌
**Probléma:** Az olasz esettanulmány csak JSON és HTML formátumban létezik, nem az adatbázisban.

**Hatás:** Dashboard-on nem jelenik meg az olasz projekt, nem lehet interaktívan szerkeszteni.

**Megoldás:**
- Seed script futtatása: `node server/seed-italy-case-study.mjs`
- Projekt, audit, biofizikai adatok betöltése az adatbázisba

**Prioritás:** 🔴 KRITIKUS

---

#### C. Bejelentkezés Nélküli Hozzáférés ❌
**Probléma:** A Dashboard és Project Detail oldalak bejelentkezést igényelnek, de az olasz bemutató oldal nem.

**Hatás:** Inkonzisztens felhasználói élmény.

**Megoldás:**
- Nyilvános útvonalak definiálása (pl. `/case-studies/italy`)
- Bejelentkezés nélküli adatok megtekintésének engedélyezése

**Prioritás:** 🟡 MAGAS

---

### 2.2 FUNKCIONÁLIS HIÁNYOSSÁGOK (Pontosság & Teljesség)

#### A. Metabolikus Szűrő Vizualizáció ❌
**Probléma:** Az L1-L3 szintek értékelése kiszámítódik, de nem jelenik meg vizuálisan a Dashboard-on.

**Hatás:** Felhasználó nem látja a "PARASITIC vs REGENERATIVE" osztályozást.

**Megoldás:**
- Metabolikus szűrő komponens létrehozása
- L1, L2, L3 szintek vizualizációja (progress bar, checkmark/X)
- Osztályozás megjelenítése (🔴 PARASITIC / 🟢 REGENERATIVE)

**Prioritás:** 🟡 MAGAS

---

#### B. CEWS Riasztások Teljes Implementációja ❌
**Probléma:** Az algoritmus létezik, de az értesítések nem kerülnek elküldésre.

**Hatás:** Felhasználó nem kap figyelmeztetést, ha kritikus küszöbértékeket lépnek túl.

**Megoldás:**
- Email/in-app értesítések integrálása
- Riasztás előzmények tárolása
- Riasztás konfigurálhatósága (küszöbértékek szerkesztése)

**Prioritás:** 🟡 MAGAS

---

#### C. Audit Ciklus Időzítés ❌
**Probléma:** Az audit fázisok (baseline 30 nap, intervention 60 nap, remeasurement 30 nap) nem vannak automatizálva.

**Hatás:** Felhasználó manuálisan kell hogy váltson fázisok között, nincs automatikus delta kalkuláció.

**Megoldás:**
- Timestamp-alapú fázis-kezelés
- Automatikus delta kalkuláció, amikor a remeasurement fázis teljesül
- Ütemezés/emlékeztetők

**Prioritás:** 🟡 MAGAS

---

#### D. Adatbeviteli Formák Teljes Integrációja ❌
**Probléma:** A DataEntryForm komponens létezik, de nincs összekapcsolva az audit workflow-val.

**Hatás:** Felhasználó nem tudja ténylegesen biofizikai adatokat rögzíteni.

**Megoldás:**
- Form → tRPC `efu.recordBiophysicalData` mutáció
- Validáció (EFU-kompatibilis egységek)
- Automatikus kalkuláció (biofizikai adatok → EFU)

**Prioritás:** 🟡 MAGAS

---

### 2.3 PONTOSÍTÁSI SZÜKSÉGLETEK (Matematikai Pontosság)

#### A. EFU Konverziós Tényezők Finomhangolása ⚠️
**Jelenlegi Értékek:**
- Víz: 1 m³ = 2.5 kWh (pumping, treatment, distribution)
- Élelmiszer: 1 kcal = 0.001162 kWh
- Energia: 1 kWh = 1 kWh

**Kérdés:** Ezek az értékek az Ön EFU System dokumentációjában pontosan így vannak-e definiálva?

**Megoldás:**
- Ellenőrzés a 201.1 Glosszárium és 204.1 Kalkulátor modulokkal
- Szükség esetén korrekció

**Prioritás:** 🟡 MAGAS (Pontosság)

---

#### B. Metabolikus Szűrő L1-L3 Küszöbértékek ⚠️
**Jelenlegi Értékek (Olasz esettanulmányból):**
- **L1 Domain Compliance:** Water <30%, Carbon <5%, Soil <10%, Biodiversity >50%
- **L2 Temporal Debt:** Water depletion <30%, Carbon debt <100M tons, Soil <10%, Biodiversity <20%
- **L3 Sovereignty:** External dependency <70%, Local regeneration >20%, Infrastructure resilient, No monopoly

**Kérdés:** Ezek az értékek az Ön 400.1 dokumentációjában pontosan így vannak-e definiálva?

**Megoldás:**
- Ellenőrzés a 400.1 Metabolikus Szűrő modulal
- Szükség esetén korrekció
- Konfigurálható küszöbértékek (domain-specifikus)

**Prioritás:** 🟡 MAGAS (Pontosság)

---

#### C. MROI Kalkuláció Időbeli Dimenziója ⚠️
**Jelenlegi Képlet:**
- MROI = ΔEFU_useful / EFU-E_invested
- MROI_t = MROI × (365 / cycle_days)

**Kérdés:** Az időbeli dimenzió (MROI_t) pontosan így van-e definiálva az Ön rendszerében?

**Megoldás:**
- Ellenőrzés a 400.2 MROI modul dokumentációjával
- Szükség esetén korrekció (pl. diszkontálás, kumulatív MROI)

**Prioritás:** 🟡 MAGAS (Pontosság)

---

#### D. CEWS Küszöbértékek ⚠️
**Jelenlegi Értékek:**
- UME_LOW: < 50%
- FLR_HIGH: > 50%
- MROI_NEGATIVE: < 1.0

**Kérdés:** Ezek az értékek az Ön 700.13.3 CEWS modul szerint pontosan így vannak-e definiálva?

**Megoldás:**
- Ellenőrzés a CEWS dokumentációval
- Szükség esetén korrekció
- Konfigurálható küszöbértékek (projekt-specifikus)

**Prioritás:** 🟡 MAGAS (Pontosság)

---

### 2.4 INTEGRÁCIÓS HIÁNYOSSÁGOK (Kiterjesztés)

#### A. AI-Alapú Ajánlások ❌
**Probléma:** Nincs automatikus javaslat az MROI javítására.

**Megoldás:**
- LLM integráció (már rendelkezésre áll a template-ben)
- Prompt: "Milyen intervenciók javítanák az MROI-t ebben a rendszerben?"
- Ajánlások megjelenítése a Dashboard-on

**Prioritás:** 🟢 ALACSONY (Kiterjesztés)

---

#### B. Google Maps Integráció ❌
**Probléma:** Nincs térbeli vizualizáció az UME/FLR leakage hotspotokról.

**Megoldás:**
- Google Maps komponens (már rendelkezésre áll a template-ben)
- Projektek megjelenítése térképen
- Hőtérkép az UME/FLR értékekről

**Prioritás:** 🟢 ALACSONY (Kiterjesztés)

---

#### C. Report Generálás ❌
**Probléma:** Csak az olasz esettanulmányhoz van PDF export, más projektekhez nincs.

**Megoldás:**
- Dinamikus PDF generálás (manus-md-to-pdf)
- Projekt-specifikus Markdown template
- Audit eredmények exportálása

**Prioritás:** 🟢 ALACSONY (Kiterjesztés)

---

## 3. PRIORITÁSI SORREND (Ajánlott Megvalósítási Sorrend)

### Fázis 1: KRITIKUS (Működés)
1. ✅ Audit fázis-átmenet UI integráció
2. ✅ Adatbázis betöltés (Olasz esettanulmány)
3. ✅ Bejelentkezés nélküli hozzáférés

### Fázis 2: MAGAS (Pontosság & Teljesség)
4. ✅ Metabolikus szűrő vizualizáció
5. ✅ CEWS riasztások teljes implementációja
6. ✅ Audit ciklus időzítés
7. ✅ Adatbeviteli formák integrációja
8. ✅ EFU konverziós tényezők ellenőrzése
9. ✅ Metabolikus szűrő küszöbértékek ellenőrzése
10. ✅ MROI időbeli dimenziójának ellenőrzése
11. ✅ CEWS küszöbértékek ellenőrzése

### Fázis 3: ALACSONY (Kiterjesztés)
12. ⭕ AI-alapú ajánlások
13. ⭕ Google Maps integráció
14. ⭕ Report generálás

---

## 4. PONTOSÍTÁSI KÉRDÉSEK (Önnek)

Ahhoz, hogy a rendszer **pontosan** működjön az Ön specifikációja szerint, szükségem van a következő információkra:

### 4.1 Matematikai Konstansok
1. **EFU Konverziós Tényezők:** Pontosan milyen értékek vannak a 201.1 és 204.1 modulokban?
2. **Metabolikus Szűrő Küszöbértékek:** Pontosan milyen L1-L3 kritériumok vannak a 400.1-ben?
3. **MROI Képlet:** Az időbeli dimenzió (MROI_t) pontosan hogyan van definiálva?
4. **CEWS Küszöbértékek:** Pontosan milyen értékek vannak a 700.13.3-ban?

### 4.2 Audit Ciklus Logika
1. **Fázis Időtartamok:** Mindig 30-60-90 nap, vagy projekt-specifikus?
2. **Delta Kalkuláció:** Automatikus vagy manuális trigger?
3. **Fázis-Átmenet Feltételek:** Vannak-e előfeltételek (pl. minimum adatpontok)?

### 4.3 Metabolikus Szűrő Logika
1. **L1-L3 Súlyozás:** Vannak-e súlyok az egyes szintek között?
2. **Osztályozási Logika:** Hogyan dől el a PARASITIC vs REGENERATIVE?
3. **Részleges Teljesítés:** Mi történik, ha pl. L1 teljesül, de L2 nem?

### 4.4 Adatmodell Finomhangolás
1. **Biofizikai Adatok:** Vannak-e további mérési egységek (pl. CO₂, biodiverzitás index)?
2. **Audit Metaadatok:** Szükséges-e auditor azonosítása, tanúsítványa?
3. **Verziókezelés:** Szükséges-e az audit eredmények verziókezelése?

---

## 5. KÖVETKEZŐ LÉPÉSEK

### Azonnali (Ma)
1. Audit fázis-átmenet UI integráció
2. Adatbázis betöltés (Olasz esettanulmány)
3. Bejelentkezés nélküli hozzáférés engedélyezése

### Rövid Távú (1-2 nap)
4. Metabolikus szűrő vizualizáció
5. CEWS riasztások teljes implementációja
6. Adatbeviteli formák integrációja

### Közép Távú (3-5 nap)
7. Matematikai konstansok ellenőrzése & korrekció
8. Audit ciklus időzítés
9. Report generálás

### Hosszú Távú (1-2 hét)
10. AI-alapú ajánlások
11. Google Maps integráció
12. Teljes dokumentáció & felhasználói kézikönyv

---

## 6. SZNAPSZÓT JAVASLAT

**Jelenlegi Verzió:** 0.2 (Italian Case Study)  
**Javasolt Sznapszót:** v0.3 (Gap Fixes & Integrations)

**Mit tartalmazzon v0.3:**
- ✅ Audit fázis-átmenet UI integráció
- ✅ Adatbázis betöltés (Olasz esettanulmány)
- ✅ Metabolikus szűrő vizualizáció
- ✅ CEWS riasztások teljes implementációja
- ✅ Adatbeviteli formák integrációja

---

**Szeretnél-e azonnal elkezdeni a Fázis 1 megvalósítását, vagy előbb szeretnél válaszolni a pontosítási kérdésekre?**
