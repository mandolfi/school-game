# Guida di avvio: provare School Game in ~20 minuti

Servono: un account **GitHub** (già c'è), uno **Neon** (gratis) e uno **Vercel** (gratis). Non serve installare nulla sul computer.

> I nomi dei pulsanti di Neon e Vercel cambiano ogni tanto: se una voce non coincide, cerca quella più simile.

## 1. Database Neon (con Neon Auth)

1. Vai su <https://neon.tech> → **Sign up** (anche con GitHub).
2. **Create project**: nome `school-game`, **Region: un'area UE** (es. *AWS Europe (Frankfurt)*): i dati dei bambini restano in Europa.
3. Nella pagina del progetto, in **Connect** (o *Connection details*), scegli il database `neondb` e copia la **connection string** che inizia con `postgresql://…`. È il tuo **`DATABASE_URL`**.
4. Nel menu del progetto apri **Auth** e premi **Enable Neon Auth** (Better Auth).
   - In **Configuration** copia l'**Auth URL / Base URL** (es. `https://ep-…neonauth….neon.tech/…`): è **`NEON_AUTH_BASE_URL`**.
   - **Email e password** è attivo di default. Per **Google**: nelle impostazioni Auth, sezione *OAuth providers*, attiva **Google** (Neon fornisce credenziali di prova, sufficienti per testare).
   - In **Domains / Trusted origins** aggiungerai l'indirizzo Vercel al punto 3.

## 2. Due segreti da generare

Servono due stringhe casuali di almeno 32 caratteri. Il modo più semplice, senza installare nulla: apri <https://www.uuidgenerator.net/> due volte e incolla due UUID uno dopo l'altro (ottieni 72 caratteri) per ciascun segreto. Oppure, se hai un terminale: `openssl rand -base64 48`.

- Primo segreto → **`NEON_AUTH_COOKIE_SECRET`**
- Secondo segreto → **`SESSION_SECRET`** (firma le sessioni dei bambini)

Non riutilizzarli altrove e non metterli mai nel repository.

## 3. Pubblicare su Vercel

1. <https://vercel.com> → **Sign up with GitHub**.
2. **Add New… → Project** → scegli il repo **`mandolfi/school-game`** → **Import**.
   - Branch da pubblicare: finché la PR non è unita, usa il branch `claude/project-thread-ziwt5u` (in **Settings → Git → Production Branch**, oppure usa l'anteprima *Preview* che Vercel crea per la PR).
3. Prima di premere **Deploy**, apri **Environment Variables** e inserisci (Production **e** Preview):

   | Nome | Valore |
   |---|---|
   | `DATABASE_URL` | stringa del punto 1.3 |
   | `NEON_AUTH_BASE_URL` | URL del punto 1.4 |
   | `NEON_AUTH_COOKIE_SECRET` | primo segreto |
   | `SESSION_SECRET` | secondo segreto |

4. **Deploy**. Alla fine ottieni un indirizzo tipo `https://school-game-xxxx.vercel.app`.
5. Torna su Neon → Auth → **Trusted origins / Domains** e aggiungi quell'indirizzo (altrimenti login e registrazione danno errore). Se usi Google, aggiungilo anche tra gli URL di redirect consentiti.

**Schema del database: nessun comando da lanciare.** Le tabelle `mt_*` vengono create automaticamente alla prima richiesta (sono idempotenti, si possono ripetere senza danni). Per controllarle: Neon → **Tables**.

Alternativa locale (solo se hai Node 20+): `npm install`, copia `.env.example` in `.env.local` con gli stessi 4 valori, `npm run dev`, apri <http://localhost:3200>. In locale aggiungi `http://localhost:3200` tra i Trusted origins di Neon.

## 4. Primo giro di prova

1. Apri l'indirizzo Vercel → **Sono un genitore** → **Crea un account**, email e password (min. 8 caratteri). Se arriva un'email di verifica, apri il link e poi **Accedi**.
2. Su `/genitore`: **Crea la tua famiglia** (nome a piacere).
3. **Aggiungi un bambino**: soprannome, avatar, classe (5), PIN a 4 cifre, spunta il consenso → *Aggiungi*.
4. **Autorizza questo dispositivo** (riquadro «Dispositivo dei bambini»): serve una volta per ogni browser/tablet che userà il bambino.
5. (Facoltativo) **Nuovo obiettivo**: es. «20 XP» → «Un gelato». Controlla la **Regola giornaliera** (default: 15 XP → 45 min di gioco).
6. Apri `/bambino` (stesso browser): scegli il profilo, digita il PIN.
7. Su `/bambino/studia` rispondi a qualche esercizio. Attenzione: risposte sotto 1,5 secondi non danno XP (anti-abuso), e ogni esercizio dà circa 0,4–1 XP, quindi per i 15 XP servono 15–30 esercizi corretti.
8. Torna su `/genitore` (aggiorna la pagina): vedi XP di oggi, minuti di gioco sbloccati, tempo di studio, % corrette, argomenti deboli e avanzamento degli obiettivi. Quando un obiettivo è raggiunto compare **Segna come consegnato**.

Per provare come «bambino sul tablet» usa un secondo browser/profilo: ripeti il passo 4 da lì, dopo aver fatto login come genitore.

## 5. Se qualcosa non va

| Sintomo | Causa probabile |
|---|---|
| «Servizio non ancora configurato» | manca una delle 4 variabili: aggiungila su Vercel e fai **Redeploy** |
| Login/registrazione danno errore | l'indirizzo Vercel non è tra i *Trusted origins* di Neon Auth |
| `/bambino` dice «Dispositivo non autorizzato» | premi «Autorizza questo dispositivo» su `/genitore`, nello stesso browser |
| «Troppi tentativi» sul PIN | blocco di 5 minuti dopo 5 PIN sbagliati |
| Nessun XP dopo una risposta giusta | risposta troppo veloce, esercizio già fatto, o tetto giornaliero (60 XP) raggiunto |

Le soglie (15 XP, 45 min, proporzionale sotto soglia, scadenza serale del credito) sono **provvisorie** e si cambiano dalla Regola giornaliera.
