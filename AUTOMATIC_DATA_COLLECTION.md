# Automatikus Adatgyűjtés Rendszer (Automatic Data Collection System)

## 1. Áttekintés (Overview)

Az EFU System pilot fázisához szükséges egy **automatikus adatgyűjtési rendszer**, amely:

1. **Valós idejű adatok** gyűjtése a biofizikai mérésekből
2. **API integrációk** a közüzemi szolgáltatóktól (energia, víz, hulladék)
3. **Ütemezett feladatok** (scheduled jobs) az audit ciklus kezeléséhez
4. **Adatvalidáció** és normalizáció EFU egységekre
5. **Automatikus riasztások** a CEWS küszöbértékek alapján

---

## 2. Adatforrások (Data Sources)

### 2.1 Közüzemi API-k

| Forrás | Adattípus | Frissítés | Egység | EFU Konverzió |
| :--- | :--- | :--- | :--- | :--- |
| **Energia** | Fogyasztás | Napi/Óránként | kWh | × 1/876 |
| **Víz** | Fogyasztás | Napi/Heti | m³ | × 2.5 |
| **Hulladék** | Mennyiség | Heti/Havi | kg | × 0.05 |
| **Élelmiszer** | Termelés/Behozatal | Havi | kcal | × 0.00116 |
| **Munkaóra** | Emberi munka | Napi | óra | × 0.1 |

### 2.2 Manuális Adatbevitel

- **Biofizikai mérések:** Talaj, vízkészlet, biodiverzitás
- **Audit adatok:** Baseline, intervention, re-measurement fázisok
- **Projekt metaadatok:** Terület, népesség, célok

---

## 3. Adatgyűjtési Architektura

```
┌─────────────────────────────────────────────────────────────┐
│                   EXTERNAL DATA SOURCES                      │
│  (Utility APIs, IoT Devices, Manual Entry, Public Datasets) │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              DATA INGESTION LAYER (Node.js)                  │
│  - API Connectors (energy, water, waste utilities)           │
│  - IoT Device Handlers (sensors, meters)                     │
│  - File Upload Processors (CSV, JSON)                        │
│  - Scheduled Jobs (cron: hourly, daily, weekly)              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│           DATA VALIDATION & NORMALIZATION                    │
│  - Unit conversion (all → EFU)                               │
│  - Data quality checks (DQI 040.2)                           │
│  - Outlier detection & handling                              │
│  - Timestamp alignment & aggregation                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              DATABASE STORAGE (MySQL/TiDB)                   │
│  - biophysical_data table (raw measurements)                 │
│  - audit_results table (calculated metrics)                  │
│  - cews_alerts table (triggered alerts)                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│           EFU CALCULATION ENGINE                             │
│  - UME, FLR, MROI calculations                               │
│  - Metabolic filter assessment (L1-L3)                       │
│  - CEWS stress index (σ_sys)                                 │
│  - Alert triggering & notifications                          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│           FRONTEND DASHBOARD (React)                         │
│  - Real-time metrics display                                 │
│  - Metabolic filter visualization                            │
│  - CEWS alert dashboard                                      │
│  - Historical trends & comparisons                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Implementáció (Implementation)

### 4.1 Backend: Adatgyűjtési Modul

**Fájl:** `server/data-collection.ts`

```typescript
// Scheduled data collection jobs
import { schedule } from 'node-cron';
import { getDb } from './db';
import { calculateMetabolicMetrics } from './efu-engine';

// Hourly energy data collection
schedule('0 * * * *', async () => {
  const db = await getDb();
  // Fetch from utility API
  const energyData = await fetchEnergyData();
  // Normalize to EFU
  const efuValue = energyData.kwh / 876;
  // Store in database
  await db.insert(biophysical_data).values({
    auditId: currentAuditId,
    dataType: 'energy',
    rawValue: energyData.kwh,
    efuValue,
    timestamp: new Date(),
  });
  // Recalculate metrics
  await recalculateAuditMetrics(currentAuditId);
});

// Daily water data collection
schedule('0 2 * * *', async () => {
  const waterData = await fetchWaterData();
  const efuValue = waterData.m3 * 2.5;
  // ... store and calculate
});

// Weekly waste data collection
schedule('0 3 * * 1', async () => {
  const wasteData = await fetchWasteData();
  const efuValue = wasteData.kg * 0.05;
  // ... store and calculate
});
```

### 4.2 API Connectors

**Fájl:** `server/connectors/`

```typescript
// Energy API Connector
export async function fetchEnergyData(): Promise<{ kwh: number; timestamp: Date }> {
  // Example: Connect to utility API (e.g., OpenWeather, local grid API)
  const response = await fetch('https://api.utility.com/energy', {
    headers: { Authorization: `Bearer ${process.env.UTILITY_API_KEY}` },
  });
  const data = await response.json();
  return { kwh: data.consumption, timestamp: new Date(data.timestamp) };
}

// Water API Connector
export async function fetchWaterData(): Promise<{ m3: number; timestamp: Date }> {
  // ... similar pattern
}

// Waste API Connector
export async function fetchWasteData(): Promise<{ kg: number; timestamp: Date }> {
  // ... similar pattern
}
```

### 4.3 Frontend: Data Collection UI

**Fájs:** `client/src/pages/DataCollection.tsx`

```tsx
// Manual data entry form for audit phases
export function DataCollectionForm({ auditId }: { auditId: number }) {
  const [energyKwh, setEnergyKwh] = useState('');
  const [waterM3, setWaterM3] = useState('');
  const [wasteKg, setWasteKg] = useState('');
  
  const recordData = trpc.efu.recordBiophysicalData.useMutation();
  
  const handleSubmit = async () => {
    await recordData.mutateAsync({
      auditId,
      measurements: [
        { type: 'energy', value: parseFloat(energyKwh), unit: 'kWh' },
        { type: 'water', value: parseFloat(waterM3), unit: 'm3' },
        { type: 'waste', value: parseFloat(wasteKg), unit: 'kg' },
      ],
    });
  };
  
  return (
    <div className="space-y-4">
      <input
        type="number"
        placeholder="Energy (kWh)"
        value={energyKwh}
        onChange={(e) => setEnergyKwh(e.target.value)}
      />
      <input
        type="number"
        placeholder="Water (m³)"
        value={waterM3}
        onChange={(e) => setWaterM3(e.target.value)}
      />
      <input
        type="number"
        placeholder="Waste (kg)"
        value={wasteKg}
        onChange={(e) => setWasteKg(e.target.value)}
      />
      <button onClick={handleSubmit}>Record Data</button>
    </div>
  );
}
```

---

## 5. Audit Ciklus Automatizálása

### 5.1 Fázis-Kezelés

```typescript
// Automatic phase transitions based on elapsed time
schedule('0 0 * * *', async () => {
  const db = await getDb();
  const audits = await db.select().from(audits_table);
  
  for (const audit of audits) {
    const elapsedDays = Math.floor(
      (Date.now() - audit.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    // Baseline phase: 0-30 days
    if (audit.phase === 'baseline' && elapsedDays > 30) {
      await db.update(audits_table)
        .set({ phase: 'intervention' })
        .where(eq(audits_table.id, audit.id));
    }
    
    // Intervention phase: 30-90 days
    if (audit.phase === 'intervention' && elapsedDays > 90) {
      await db.update(audits_table)
        .set({ phase: 'remeasurement' })
        .where(eq(audits_table.id, audit.id));
    }
    
    // Remeasurement phase: 90-120 days
    if (audit.phase === 'remeasurement' && elapsedDays > 120) {
      // Calculate delta and complete audit
      await calculateDeltaAndComplete(audit.id);
    }
  }
});
```

### 5.2 Delta Kalkuláció

```typescript
async function calculateDeltaAndComplete(auditId: number) {
  const db = await getDb();
  
  // Get baseline and remeasurement data
  const baseline = await db.select()
    .from(biophysical_data)
    .where(and(
      eq(biophysical_data.auditId, auditId),
      eq(biophysical_data.phase, 'baseline')
    ));
  
  const remeasurement = await db.select()
    .from(biophysical_data)
    .where(and(
      eq(biophysical_data.auditId, auditId),
      eq(biophysical_data.phase, 'remeasurement')
    ));
  
  // Calculate deltas
  const deltaEFU = calculateDelta(baseline, remeasurement);
  const mroi = calculateMROI(deltaEFU, investedEFUE);
  
  // Store results
  await db.insert(audit_results).values({
    auditId,
    deltaEFU,
    mroi,
    completedAt: new Date(),
  });
}
```

---

## 6. CEWS Automatikus Riasztások

```typescript
// Automatic alert triggering
schedule('*/15 * * * *', async () => { // Every 15 minutes
  const db = await getDb();
  const audits = await db.select().from(audits_table);
  
  for (const audit of audits) {
    const metrics = await calculateMetabolicMetrics(audit.id);
    const stressIndex = calculateStressIndex(metrics);
    
    // Check CEWS thresholds
    if (stressIndex > CEWS_THRESHOLDS.ZONE_RED) {
      await createAlert({
        auditId: audit.id,
        type: 'METABOLIC_COLLAPSE',
        severity: 'emergency',
        stressIndex,
      });
      // Send notification
      await notifyOwner({
        title: 'VÉSZHELYZET: Metabolikus összeomlás',
        content: `Audit ${audit.id}: σ_sys = ${stressIndex.toFixed(2)}`,
      });
    }
  }
});
```

---

## 7. Adatminőség (Data Quality Index - DQI)

Az 040.2 modul szerint:

| Szint | Kritérium | Megvalósítás |
| :--- | :--- | :--- |
| **DQI-1** | Teljesség | Min. 80% adatpont megléte |
| **DQI-2** | Pontosság | ±5% mérési hiba |
| **DQI-3** | Konzisztencia | Egységek normalizálása |
| **DQI-4** | Időszerűség | Max. 24 óra késés |
| **DQI-5** | Validitás | Outlier detektálás |

---

## 8. Implementációs Lépések

### Fázis 1: Alapinfrastruktúra
- [ ] `server/data-collection.ts` - Ütemezett feladatok
- [ ] `server/connectors/` - API connectorok
- [ ] `server/routers.ts` - tRPC eljárások

### Fázis 2: Frontend
- [ ] `client/src/pages/DataCollection.tsx` - Adatbeviteli forma
- [ ] `client/src/components/DataCollectionDashboard.tsx` - Valós idejű monitorozás

### Fázis 3: Automatizálás
- [ ] Audit fázis-kezelés
- [ ] Delta kalkuláció
- [ ] CEWS riasztások

### Fázis 4: Tesztelés
- [ ] Unit tesztek (vitest)
- [ ] Integrációs tesztek
- [ ] End-to-end tesztek

---

## 9. Konfigurálható Paraméterek

```typescript
export const DATA_COLLECTION_CONFIG = {
  // Scheduling
  ENERGY_COLLECTION_INTERVAL: '0 * * * *',      // Hourly
  WATER_COLLECTION_INTERVAL: '0 2 * * *',       // Daily at 2 AM
  WASTE_COLLECTION_INTERVAL: '0 3 * * 1',       // Weekly Monday 3 AM
  CEWS_CHECK_INTERVAL: '*/15 * * * *',          // Every 15 minutes
  PHASE_TRANSITION_INTERVAL: '0 0 * * *',       // Daily at midnight
  
  // Audit cycle durations
  BASELINE_DURATION_DAYS: 30,
  INTERVENTION_DURATION_DAYS: 60,
  REMEASUREMENT_DURATION_DAYS: 30,
  
  // Data quality thresholds
  MIN_DATA_COMPLETENESS: 0.8,    // 80%
  MAX_MEASUREMENT_ERROR: 0.05,   // 5%
  MAX_DATA_AGE_HOURS: 24,
  
  // CEWS alert thresholds
  CEWS_CHECK_FREQUENCY_MINUTES: 15,
  ALERT_COOLDOWN_MINUTES: 60,    // Avoid alert spam
};
```

---

## 10. Pilot Fázis Aktiválása

**Szükséges lépések:**

1. ✅ Matematikai motor finalizálása (v1.2 FINAL)
2. ⭕ Automatikus adatgyűjtés implementálása
3. ⭕ Funkcionális fejlesztések (UI, vizualizáció)
4. ⭕ Target projekt kiválasztása
5. ⭕ Pilot deployment

---

**Státusz:** READY FOR IMPLEMENTATION  
**Prioritás:** 🔴 KRITIKUS  
**Becsült Idő:** 2-3 nap
