# EFU v5.1 - TELJES GLOSSZARIUM

## Nookratikus Keretrendszer - Fogalomtar

- Verzió: 2026-03-18 v2.2 (vegleges)
- Nyelv: Magyar
- Felvaltja: HUN v1.0 (2026-02-17)
- Valtozasok v2.2: CII/CivI szetvalasztas | Gemini NOS Kernel kiegeszitesek | UCAIF, CFI-B, PRI skala, PP, Phi_future, SC-Tier 1/2/3 uj bejegyzesek

---

## Egy

### A-ertek (Atrocitas-potencial Index / API)
Definicio: Egy tarsadalom atrocitas-potencialjanak szamszerusitett meroszama.

Keplet:

A = B x P x S x E x I x (1/D) x T x Phi(EFU)

Komponensek:
- B (Biofizikai stressz)
- P (Politikai fragmentacio)
- S (Strukturalis egyenlotlenseg)
- E (Etnikai festulet)
- I (Ideologiai polarizacio)
- D (Demokratikus intezmenyek ereje)
- T (Tortenelmi trauma)
- Phi(EFU) (Biofizikai fluxus hiany)

Ertelmezes:
- A < 1,5: Alacsony kockazat (Stabil)
- 1,5 <= A < 2,5: Kozepes kockazat (Figyelem)
- A >= 2,5: Magas kockazat (Kritikus)

Kapcsolodo dokumentum: 650.0-650.4
Angolul: Atrocity Potential Index (API)

### ABC (Auditalt Biofizikai Hitel / Audited Biophysical Credit)
Definicio: Forgalomkepes egyseg, amely auditalt IoT-eszkozokkel mert, ellenorzott biofizikai fluxus-csokkentest vagy szenhitel-csokkentest kepvisel.

Alapelv: Nem csak a koltsegek csokkentese, hanem bevetel generalasa az allampolgar szamara.

Kapcsolodo dokumentumok: 400.1, 205.4

### AC (Amplifikacios Csomopont)
Definicio: Modul, ahol F_hier > 1.50 ES cascade_flag = TRUE, ezert a kaszkad erositetten terjed.

Azonositasi kriterium:
- F_hier_ij > 1,50
- cascade_flag(j) = TRUE

SCS hatas:
- P_cascade x 1,25

Kapcsolodo dokumentum: 212.4 §3

### Adossagcsapda
Definicio: BDRP allapot, ahol R_szukseges > R_fenntarthato.

Keplet:
- Adossagcsapda = R_szukseges > R_fenntarthato

Kovetkezmenyek:
- E3 kilepesi strategia kotelezo
- B palya szukseges
- parhuzamos rendszer epites aktivalhato

HU Pilot (2026): AKTIV
- R_szukseges = 19 614
- R_fenntarthato = 7 473

Kapcsolodo dokumentumok: 900.4.5, 104.60 v2.0

### Addiktiv csatornak
Definicio: Olyan tarsadalmi es digitalis mechanizmusok, amelyek a dopamin-rendszert manipulalva fuggoseget generalnak.

Kategoriak:
- Digitalis platformok
- Kemiai fuggosegek
- Szerencsejatekok
- Ultra-feldolgozott elelmiszerek

Kapcsolodo dokumentum: 305

### A_autonomia (Autonomia komponens)
Valasztasi es cselekvesi szabadsag erzete; SDT alapu meres.
SR kompozit komponens (a4 = 0,15).
HU Pilot: ~5,5
Kapcsolodo: 900.5 3. §

### AICS (AI Hozzajarulasi Szabvany)
Definicio: Szabvanyositott protokoll AI hozzajarulasok dokumentalasara az EFU keretrendszerben.

Kotelezo elemek:
- AI azonositas
- Dokumentumok beviteli listaja
- AI szerep vs. emberi szerep
- CAP pontszam
- Vegso felelosseg megjelolese

Kapcsolodo dokumentum: 000.5.5

### AMA (Alkalmazott Metabolikus Auditok)
Definicio: A 400-as sorozat osszefoglalo neve.
Fo teruletek:
- Varosi anyagcsere (401)
- Szuveren Sejt pilot (402)
- EFU vs ESG benchmark (403)

### Antiflux-cella
Definicio: Olyan fizikai vagy tarsadalmi egyseg, amelyet kulso rendszerhibak eseten metabolikus stabilitasra terveztek.
Meroszam: metabolikus tehetetlenseg (orak/napok autonóm tuleles).
Kapcsolodo: 402, 104.57

---

## B

### Alapvonal (Baseline)
Definicio: Egy rendszer kiindulasi allapota, amelyhez valtozasokat merunk.
Pelda (HU 2026):
- CII: 6.52
- MRI: 1,62
- VKI: 7.31
- A-ertek: 1.95

### BDRP (Biofizikai Adossagtorlesztesi Protokoll)
Definicio: Az EFU szamszerusitett regeneracios utemterve.

Kepletek:
- D_bio(t) = SUM [W_irrev_i x MCI_i x Delta_t_i x phi_k_i]
- R_szukseges = D_bio / T_target
- T_target = max(T_tip, 5) ev
- R_fenntarthato = CivI x R_max_biofizikai

Allapotkategoriak:
- AKTIV
- STAGNALO
- ADOSSAGCSAPDA
- TELJESITETT

Celparameter:
- CivI >= 0,70 (fenntarto >= 3 ev)

Kapcsolodo dokumentum: 900.4.5

### Biofizikai adossag
Definicio: Kumulativ kornyezeti es entropikus kar, amit biofizikai restitucio nem egyenlit ki.

Keplet:
- Adossag_bio = SUM(Fluxus_ki x W_irrev) - SUM(Restitucio_bio)

Kapcsolodo: 400.1, 400.2

### Biofizikai fluxus
Definicio: Az elo rendszereken ataramlo anyag es energia mennyisege idoegyseg alatt.
Emberi minimum (Phi_alap): 20 kg/nap
- levego ~15 kg/nap
- viz ~2-3 kg/nap
- elelem ~2-3 kg/nap

Kapcsolodo: 101-103

### Biofizikai inflacio
Definicio: Az utem, amellyel ugyanazon biofizikai fluxus eloallitasa egyre tobb eroforrast igenyel.

Keplet:
- i_bio = (C_t - C_t-1) / C_t-1

Kapcsolodo: 302

---

## C

### CAP Score
Definicio: AI-kimenet EFU-kompatibilitasat mero 0-5 skala.
Kuszobok:
- 4,5-5,0: JOVAHAGYVA
- 3,5-4,4: FELTETELES
- 2,0-3,4: INSPIRACIO
- 0,0-1,9: ELVETVE

Kapcsolodo: 000.5.1

### CD (Kaszkad-melyseg)
Definicio: A kaszkad terjedes iterativ lepeseinek szama.
Max: CD=3
- CD=1: 0-90 nap
- CD=2: 91-180 nap
- CD=3: feltetelesen

Kapcsolodo: 212.4 §3

### CDS (Kontrollalt Bevezetesi Strategia)
Szakaszok:
1. Pilota (50-500 fo)
2. Klaszter (500-5 000 fo)
3. Korzet (5 000-50 000 fo)
4. Varos (50 000-500 000 fo)
5. Nemzeti (>500 000 fo)

Kapcsolodo: 900.1

### CE (Kaszkad esemeny)
Definicio: Olyan trigger MCI-valtozas, amely legalabb egy cascade_partner indikatorban szignifikans valtozast okoz.
Kapcsolodo: 212.4 §3

### CEWS
Definicio: Civilizacios korai elorejelzo rendszer.
Kulcsmetrikak:
- dCivI/dt
- d2CivI/dt2
- T_tip
Track A / Track B
Kapcsolodo: 104.60 v2.0

### CFI
Definicio: CII komponensek kozotti koherencia merteke.
Keplet (validacio alatt):
- CFI = sigma(E,G,I,K,P) / mu(E,G,I,K,P)

### CFI-B
Definicio: Biofizikai CII fragmentacios alindex.

Kepletek:
- DD = CFI-B^0.6 x (1 - R_psych)^0.4
- eta_heal = eta_max x (1 - 0.4 x CFI-B)

Tartomany:
- <0.3: koherens
- 0.3-0.6: reszleges fragmentacio
- >0.6: sulyos fragmentacio

Kapcsolodo: 500.4, 500.4.1, 212.1

### CII
Definicio: Civilizacios Instabilitasi Index (0-10), magas = rossz.
Keplet:
- CII = (E + G + I + K + P) / 5

### CivI
Definicio: Civilizacios Integritasi Index (0-1), magas = jo.
Keplet:
- CivI = 1 - (MCI_rendszer / 10)

Megjegyzes:
- CivI != CII

### CivI_adj
Definicio: CEWS-korrigalt CivI.
Keplet:
- CivI_adj = CivI x (1 - penalty_CEWS)

### CI (Konvergencia-index)
Keplet:
- CI = (CivI_norm + NIRI + SR_norm) / 3

### CW (Kaszkad-ablak)
- CW_1: 0-90 nap
- CW_2: 91-180 nap

### CSI
Konfliktus sulyossagi index (0-10).
- CSI > 8.5: Fire Chief vetojog aktiv

---

## D

### Dashboard
Definicio: Vizuális interfesz EFU metrikak valos ideju monitorozasara.
Technologia: React + Recharts + Tailwind CSS

### DD (Kettos hianyjelzo)
Keplet:
- DD = CFI-B^0.6 x (1 - R_psych)^0.4
- DD >= 0.50 -> 900.6.1 krizisprotokoll

### D_bio
Definicio: W_irrev-sulyozott biofizikai adossagfelhalmozodas.
Keplet:
- D_bio(t) = SUM_i [W_irrev_i x MCI_i x Delta_t_i x phi_k_i]

### Decoupling
Definicio: Fugges csokkentese ragadozo rendszerektol (Szuveren Sejt logika).

### DQI
Definicio: Adatminoseg index.
Keplet:
- DQI = Mx0.30 + Tx0.10 + TRx0.25 + Rx0.20 + Ax0.15

Kapcsolodo: 212.2

---

## E

### EFU
Definicio: Megtestesult Fluxus Egyseg.
- 1 EFU = 1 kg/nap biofizikai fluxus
- EFU-E minimum = 20 kg/nap

### ENFI
Keplet:
- ENFI = Phi_future / (Phi_alap x K_kockazat)

### Entrópia
Definicio: Rendezetlenseg merteke; izolalt rendszerben no.
Kapcsolodo: 201

### EFM
Definicio: Epigenetikus fluxus memoria index.
Keplet:
- EFM = 0.40xEFM_T + 0.35xEFM_C + 0.25xEFM_F
Tartomany: [0.70, 1.10]

### EPI-adossag
Keplet:
- EPI_debt = integral(EFM_opt - EFM) dt / T_gen

### ESG
Definicio: Kornyezeti, Tarsadalmi, Vallalatiranyitasi keretrendszer.
EFU kritika: stock-centrikus, greenwashing-erzekeny, nincs biofizikai bazis.

### EZ-Lista
Definicio: Publikacios korlatozas alatt allo orszagok listaja.
Kapcsolodo: 000.5.2

---

## F

### F-faktor
Keplet:
- F = F_Q x F_hier
- F in [1.00, 3.50]

### FC-DSS
Track B dontestamogato komponens.
Tartalmazza: trigger matrix, T_tip, ablakstatusz, E1/E2/E3 kilepes.

### FE
Keplet:
- FE = Kaloria_fogyasztas / Kaloria_input x 100%

### Fire Chief Protokoll
Definicio: Emberi override jog az AI felett.
Aktivalasi feltetelek (pelda):
- PRI = X
- W_irrev = 1000
- CSI > 8.5
- CivI < 0.20

### Fluxus
Definicio: Aramlas idoegyseg alatt.

### F_hier
Keplet:
- F_hier = F_hier_base x F_hier_T3

### F_Q
Keplet:
- F_Q = 1 + lambda_Q x max(0, (MCI_Px - MCI_WA) / max(MCI_WA, 0.1))

### Phi_future
Keplet:
- Phi_future = Phi_base x (1 - i_bio x t) x (1 - K_risk)

---

## G

### Gap Log v1.1
Definicio: Kotelezo JSON diagnosztikai kimenet minden EFU auditban.
Kotelezo mezok:
- modul_id
- hianyzo_jelzok
- DQI_scores
- shadow_trigger_reason
- timestamp

### Ghost Coupling
Definicio: Késleltetett csatolasi dinamika (latencia + felhalmozodas).
Fazisok:
- Akkumulacios fazis: rho_eff = rho_op x (1 - delta_latency)
- Patologias fazis: rho_eff = rho_op x (1 + delta_accumulation)

Kritikus utvonal:
- 600.52 (PFAS) -> 104.13.3 (korhazi ellatorendszer)

---

## H

### HMI Logisztikus gorbe
Keplet:
- HMI_corr = 1 + K / (1 + e^(-B(|HMI| - H_crit)))
Parameterek:
- K=4.0
- B=1.2
- H_crit=1.9

### Honorable Harvest
Definicio: Oslakos elv vesztesegminimalizalasra.

---

## I

### ICMJE
Definicio: Szerzosegi kriteriumok EFU-adaptacioja.

### Interstitium
Definicio: Aramlasi ter az EFU harom oszlopa kozott.

---

## J

### JFI
Definicio: Jovokepzes/imaginacios kapacitas mutato.

---

## K

### K_kockazat
Definicio: Klima-kitetttsegi szorzo.

### Kognitiv szuverenitas
Definicio: Onallo gondolkodasi es dontesi kepesseg manipulacio nelkul.

---

## L

### Legitimacio (Metabolikus)
Definicio: Rendszer akkor legitim, ha biztositja a napi 20 kg/nap biofizikai minimumot.

---

## M

### MCI
Keplet:
- MCI = MCI_raw x DQI_szorzo x HMI_logisztikus x MROI_override
Zonak:
- ZOLD 0-2.0
- SARGA 2.1-4.0
- NARANCS 4.1-6.0
- PIROS 6.1-8.0
- FEKETE 8.1-10.0

### MCI_WA
Keplet:
- MCI_WA = SUM(MCI_i x W_irrev_i) / SUM(W_irrev_i)

### MCI_klaszter
Pipeline:
- MCI_WA -> F_Q -> F_hier -> MCI_F -> padlo -> MCI_klaszter

### MCI_rendszer
Keplet:
- MCI_rendszer = SUM(MCI_klaszter_k x phi_k) / SUM(phi_k)

### Metabolikus Meltosag Torvenye
Definicio: Minden ember elidegenithetetlen joga a napi minimum 20 kg biofizikai fluxushoz.

### Metabolikus ragadozo
Definicio: Olyan rendszer, amely tobb eletenergiat von el, mint amennyit visszaad.
Kriterium: MRI < 1.0

### MRI
Keplet:
- MRI = Phi_visszateritett / Phi_alap

### MROI
Definicio: Metabolikus megterules.

### MROI Override
Definicio: Fire Chief altal hasznalt felulbiralati szorzo az MCI-ben.
MROI < 0 -> automatikus FEKETE.

### MSF
Meta-szisztemas mezok es spiritualis fluxus (500-as sorozat).

---

## N

### Narrativ disszonancia (ND)
Definicio: Eltérés a hivatalos narrativak es a biofizikailag mert valosag kozott.

### NIRI
Keplet:
- NIRI = 0.35xR_reg + 0.30xR_psych_norm + 0.20xCivI_adj + 0.15xSCS_feedback

### Nookratikus Keretrendszer
Definicio: EFU v5.1 atfogo neve.
Harom palya: A (AI), B (Fire Chief), C (akadémiai validacio)

### NOS
L0-L5 retegarhitektura:
- L0 UCAIF/szenzor
- L1 DQI
- L2 MCI
- L3 F-faktor
- L4 CivI/CEWS
- L5 Trajectory Vector

### NS-RFC-400.2 v3.0
Definicio: Nookratikus Charta.

---

## O

### Ontologia
EFU taxonomia: 000-900 sorozatok.

---

## P

### Peer Review (staged)
- Tier 1 belso
- Tier 2 nyilvanos
- Tier 3 folyoirat

### Phi (biofizikai fluxus jele)
Peldak: Phi_alap, Phi_visszateritett, Phi_jovo

### Physical GAAP
Definicio: Biofizikai szamviteli rendszer.

### PP (Ragadozasi nyomas)
Keplet:
- PP = (EFU-E_kivont - EFU-E_visszateritett) / EFU-E_alap

### P_cascade
Keplet (CD=1):
- P_cascade_j = min(1.0, rho_ij x F_hier_ij x Trigger x DQI_buntetes_j x W_irrev_szorzo_ij)

### P-Press
Keplet:
- P-Press = (MCI_trigger / 10) x (W_irrev_trigger / 1000)

### Prioritasi index (CEWS)
Keplet:
- Priority_index = W_irrevx0.50 + |dMCI/dt|x0.30 + (1-DQI)x0.20

### PRI
Definicio: Publikacios kockazati index (0-10), ahol 10 = FC veto.

### Psi
Jelentés-metabolizmus jele (500-as sorozat).

---

## Q

### Qi
Definicio: Vitális energia (integracio tervezes alatt).

---

## R

### Regenerativ vetojog
Definicio: 600-sorozat MCI=10.0 eseten 700-as korrekcio tiltott.

### R_fenntarthato
Keplet:
- R_fenntarthato = CivI_jelenlegi x R_max_biofizikai

### R_szukseges
Keplet:
- R_szukseges = D_bio(t) / T_target

### Restitucio
Definicio: Biofizikai, szimbolikus es spiritualis helyreallitas.

### R_psych
Keplet:
- R_psych = w1xR_ind + w2xR_inst + w3xR_coll

### Rule 212.4-U
Definicio: W_irrev >= 900 eseten TI read-only az SCS ciklusban.

### 900.4.5-IF szabaly
Definicio: Tehetetlensegi padlo a CivI-smoothed szamitasban.

---

## S

### Sankofa Protokoll
Definicio: Tudatos visszateres a mult tanulsagaiert.

### SC-Tier 1
Elelmiszer-szuverenitas.
Cel: helyi elelmiszer >= 30%, FE >= 90%

### SC-Tier 2
Energia- es vizautonomia.
Cel: EE >= 70%, WE >= 90%

### SC-Tier 3
Kognitiv szuverenitas.
Cel: ND minimalizalas, CII E/K stabilitas.

### SCS_feedback
Keplet:
- SCS_feedback = max(epsilon_dyn, 1 - P_cascade_avg_500)

### Shadow Trigger S00
Definicio: Fire Chief mester felulbiralati indikátor.

### SR
Keplet:
- SR = 0.25xF_pozitiv + 0.30xK_kozossegi + 0.20xT_termeszet + 0.15xA_autonomia + 0.10xTR_trauma_inv

### SR_norm
Keplet:
- SR_norm = SR / 10

### STE
Szuperpozicios trigger elv (W_irrev-fuggo triggervaltas dMCI/dt es P-Press kozott).

### Simor-tetel
Keplet:
- A_effective = A_possible x (1 - LH)

### SROI
Keplet:
- SROI = (Delta_Phi_osszesen x T_elettartam) / C_befektetes

### S-LOD
Definicio: Talajterhelesi suruseg, kulcs bemenet agro transzmisszios modellekhez.

### Szuveren Sejt
Definicio: 50-2000 fos fokuszcsoport reszleges fluxusleválasztassal.
Celok: UME >= 85%, MRI >= 1.5, 20 kg/nap garancia.

### sigma_sys
Keplet:
- sigma_sys = 1 - eta(W)_inst

---

## T

### T_tip
Keplet:
- T_tip = (CivI_kritikus - CivI_jelenlegi) / dCivI/dt
- CivI_kritikus = 0.40

### TI (Trigger Indicator)
Aktivalas:
- cascade_flag=TRUE ES (dMCI/dt > 0.5/ev VAGY MCI > 6.1)

### Track A/B/C
Definicio: Haromcsatornas dontesi modell.

### Trajectory Vector
Definicio: Meta-kimenet, amely az evolucios iranyt es sebesseget mutatja.

### TR_trauma_inv
Keplet:
- TR_trauma_inv = 1 - (MCI_500.4 / 10)

### tau_latency
Ghost Coupling kesleltetesi ideje.

---

## U

### UCAIF
Definicio: EFU mester indikátorrendszer.
Jelenlegi verzio: v3.0
Mutatok: 472 + 1 meta (Trajectory Vector)

### UME
Keplet:
- UME = (Phi_hasznos / Phi_input) x 100%

### USG
Keplet:
- USG = 75% - UME_jelenlegi

### Ubuntu
Definicio: Kollektiv MRI filozofiai alapja.

---

## V

### Validacio
Harom szint:
1. AI (CAP)
2. Emberi (Fire Chief)
3. Kozossegi (visszacsatolas)

### VKI
Definicio: Rovid-kozep tavu valsagerzekenyseg index.
Komponensek:
- CII 40%
- Gazdasagi stabilitas 30%
- Klima-kockazat 30%

---

## W

### WE
Keplet:
- WE = (F_hasznalt / F_input) x (1 - L_halo - L_tisztitas) x 100%

### W-Debt
Keplet:
- W_Debt(t) = (1/T_gen) x integral sigma_sys(tau) x (1 + alpha x (1 - i_norm(tau))) dtau

### W_irrev
Definicio: Irreverzibilitasi suly (0-1000).

Referencia:
- CO2: 300
- tulhalaszat: 500
- talajdegradacio: 700
- fajkihalas: 900
- PFAS: 950
- kulturalis nepirtas: 980

### Wu Wei
Definicio: Taoista nem-eroszakos cselekves elv (integracio tervezes alatt).

---

## X

### XML/JSON sema
Pelda:

```json
{
  "country": "HU",
  "civi": 0.381,
  "cii": 6.52,
  "mci_system": 6.195,
  "mri": 1.62,
  "vki": 7.31,
  "a_value": 1.95,
  "timestamp": "2026-03-18T00:00:00"
}
```

---

## Z

### Zenodo
Definicio: Nyilt hozzaferesu tudomanyos adattar DOI-val.
URL: https://zenodo.org/communities/efu-framework

---

## Szamok es szimbolumok

### 20 kg/nap (Biofizikai minimum)
Komponensek:
- ~15 kg levego
- ~2-3 kg viz
- ~2-3 kg elelem

### Phi
Lasd: Phi - Biofizikai Fluxus Jele

### Psi
Lasd: Psi - Jelentes-metabolizmus Jele

---

## 105.VII - Az emberi visszacsatolas elve

Az emberi wellbeing nem celvaltozo, hanem rendszerszintu integritasi szenzor.

Kovetkezmeny:
- EFU-W csokken -> kollektiv dontesi kepesseg csokken

Modul: 105.VII

---

## 050.3.1 Tetel - Epigenetikus mennyezet

Keplet:
- max(eta(W)_eff) = 1.20 x EFM

### 050.3.2 Tetel - Beavatkozasi kuszob
- Ha EFM < 0.80 -> ROI(700-series) < ROI(600-series)

### 050.3.3 Tetel - Generacios atadas

Keplet:
- EFM_gyerek ~= 0.50xEFM_anya + 0.30xEFM_apa + 0.20x epsilon_korai

Ablak: -0.75 -> +7.0 ev

---

## MI segitseg nyilatkozat

- AI: Claude (Anthropic, Claude Sonnet 4.6)
- Datum: 2026-03-18
- Felugyelo: Simor Istvan
- Vegso felelosseg: Simor Istvan
- CAP Score: 4.9 (JOVAHAGYVA)
- Verzió: v2.2 HUN (2026-03-18)
- Felvaltja: HUN Glosszarium v1.0 (2026-02-17)
- Osszes bejegyzes: ~168 definicio

Frissitendo sor:
- Version: v2.3 (2026-03-21)
- Supersedes: ENG/HUN Glossary v2.2 (2026-03-18)
- New entries v2.3: AC, Adossagcsapda, CE, CD, CW, D_bio, P_cascade, P-Press, R_fenntarthato, R_szukseges, STE, TI
- Modified entries v2.3: BDRP
- Total entries: ~180

Statusz: TELJES

---

## EFU GLOSSZARIUM v5.1 - Kiegeszito jegyzek (201.2)

Státusz: Veglegesitett - implementalasra kesz
Osszefugges: 900.0 es 104.87 szatellit dokumentum

### I. Rendszer-operacios fogalmak
- Aktivacios Motor (Activation Engine)
- Determinisztikus Lefedettseg (Total Coverage Guarantee)
- Kaszkad-aktiválas (Cascade Activation)
- Domain-stop
- MMVC (Measure-Monitor-Verify-Certify)

### II. Bio-kognitiv es jolléti metrikak
- EFU-W (eta(W)_eff)
- W-Debt
- Interstitium-fluxus
- HRV_norm es i_norm

### III. Antifluxus es parazitizmus (600-as szeria)
- HMI
- HMI_INF (-inf)
- Metabolic Arbitrage
- MROI

### IV. Ido- es struktura-faktorok
- M8 (Temporal Path)
- FUT_INV (Future Invisibility)
- CEWS LEAD-TIME
- Flux-Liquidity

Zaro rendelkezes:
A fenti definiciok a 900.9.1 Operacios Matrix futtataskor kotelezo ervenyu.

---

## EFU Rendszer-Glosszarium v5.1 (Osszesitett)

Iktatoszam: 201.2 / 2026-03-29
Statusz: Hivatalos mesterpeldany
Ervenyesseg: DAM alapertelmezett nomenklatura

### 1. Rendszer-operacio es aktivacio
- Aktivacios Motor
- Determinisztikus Lefedettseg
- Kaszkad-aktivacio
- Domain-stop
- MMVC

### 2. Bio-kognitiv es joletei metrikak
- EFU-W
- W-Debt
- Interstitium-fluxus
- HRV_norm es i_norm
- POS_REF

### 3. Antifluxus es parazitizmus
- HMI
- HMI_INF
- Metabolic Arbitrage
- MROI

### 4. Ido- es struktura faktorok
- M8
- FUT_INV
- CEWS LEAD-TIME
- Flux-Liquidity

### 5. Mechanizmus katalogus (M1-M12)
- M1 FLOW
- M2 PROTOKOLL
- M3 IDENTITAS
- M4 KOGNITIV
- M5 ENERGETIK
- M6 JOGI-ONTO
- M7 FEKETE
- M8 IDO
- M9 ANYAGI
- M10 LIKVIDITAS
- M11 BIOL-KOG
- M12 VALSAG

FC zaro megjegyzes:
Ez a glosszarium a Teljes vagy Ervenytelen elv alapjan keszult.
