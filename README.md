# Hemma hos Shabo

Familjens hemapp: översikt, gemensam kalender med månadsvy, inköpslistor (mat och övriga butiker), att göra hemma och veckans matschema med inköpslista som räknas fram från recepten.

- **Adress:** https://marioshabo.github.io/hemma/ (när GitHub Pages är påslaget)
- **Data:** Firebase Firestore, gratisplanen (Spark). Bara de Google-konton som står i `firestore.rules` kan läsa och skriva.
- **Koden:** vanlig HTML och JavaScript utan byggsteg. `index.html` är appen, `firebase.js` kopplar till Firebase och `config.js` har projektets uppgifter.

## Så sätter du upp Firebase (en gång)

1. Gå till https://console.firebase.google.com och välj **Skapa ett projekt**. Döp det till `hemma`. Google Analytics behövs inte.
2. **Inloggning:** Välj *Build → Authentication → Sign-in method*. Slå på **Google** och **E-post/lösenord** (för konton som inte är Google, till exempel Hotmail) och spara. Under *Settings → Authorized domains* lägger du till `marioshabo.github.io`.
3. **Databas:** Välj *Build → Firestore Database → Skapa databas*. Välj en plats i Europa, till exempel `eur3`, och *produktionsläge*.
4. **Regler:** Öppna fliken *Regler*, klistra in innehållet i `firestore.rules` med era riktiga e-postadresser och tryck **Publicera**. Skriv inte in de riktiga adresserna i filen här i repot, eftersom repot är publikt.
5. **Appens uppgifter:** Gå till kugghjulet → *Projektinställningar → Dina appar*, tryck på webbikonen `</>` och registrera appen `hemma`. Firebase Hosting behövs inte. Kopiera värdena i `firebaseConfig` till `config.js`.

## Så slår du på GitHub Pages

Gå till repots *Settings → Pages*. Under *Build and deployment* väljer du *Deploy from a branch*, branch `main` och mappen `/ (root)`. Tryck sedan **Save**. Efter någon minut finns appen på adressen ovan.

## På mobilen

Öppna adressen i Safari eller Chrome och välj **Lägg till på hemskärmen**. Då startar appen som en egen app med ikon.

## Recepten

Receptbanken har 37 enkla vardagsrätter från ICA och Köket.se med betyg över 4,0 och minst 50 betyg, hämtade 5 december 2026. Appen länkar till källan för instruktionerna. Ingredienserna används bara för att räkna fram inköpslistan och gäller 4 portioner.
