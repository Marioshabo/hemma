// Kopplar appen till Firebase: Google-inloggning + Firestore.
// Appen (index.html) pratar med ett litet gränssnitt: db.doc(path) och db.collection(path).
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, useDeviceLanguage }
  from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc, addDoc }
  from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

const ui = window.hemUI;
if (!firebaseConfig || !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("FYLL")) {
  ui.setup();
} else {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const fs = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

  const wrapDoc = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: s.metadata });
  const docApi = path => {
    const ref = doc(fs, path);
    return {
      id: ref.id, path,
      set: d => setDoc(ref, d),
      update: d => updateDoc(ref, d),
      delete: () => deleteDoc(ref),
      onSnapshot: (next, err) => onSnapshot(ref, s => next(wrapDoc(s)), e => err && err({ code: e.code, message: e.message }))
    };
  };
  const colApi = path => {
    const ref = collection(fs, path);
    return {
      path,
      doc: id => docApi(path + "/" + (id || doc(ref).id)),
      add: d => addDoc(ref, d),
      onSnapshot: (next, err) => onSnapshot(ref, s => next({ docs: s.docs.map(wrapDoc), size: s.size, empty: s.empty, metadata: s.metadata }),
        e => err && err({ code: e.code, message: e.message }))
    };
  };
  const db = { doc: docApi, collection: colApi };

  useDeviceLanguage(auth);
  const FEL = {
    "auth/invalid-credential": "Fel e-post eller lösenord.",
    "auth/wrong-password": "Fel e-post eller lösenord.",
    "auth/user-not-found": "Det finns inget konto med den e-posten. Tryck Skapa konto.",
    "auth/email-already-in-use": "Det finns redan ett konto med den e-posten. Tryck Logga in.",
    "auth/weak-password": "Lösenordet måste vara minst 6 tecken.",
    "auth/invalid-email": "E-postadressen ser inte rätt ut.",
    "auth/too-many-requests": "För många försök. Vänta en stund och försök igen.",
    "auth/operation-not-allowed": "Inloggning med e-post är inte påslagen i Firebase ännu."
  };
  const fel = e => ui.error(FEL[e.code] || ("Något gick fel (" + e.code + ")."));
  ui.onEmail(async (mode, email, pw) => {
    try {
      if (mode === "new") { const c = await createUserWithEmailAndPassword(auth, email, pw); await sendEmailVerification(c.user); ui.verify(email); }
      else await signInWithEmailAndPassword(auth, email, pw);
    } catch (e) { fel(e); }
  });
  ui.onForgot(async email => { try { await sendPasswordResetEmail(auth, email); ui.error("Vi har skickat en länk för nytt lösenord till " + email + "."); } catch (e) { fel(e); } });
  ui.onResend(async () => { try { await sendEmailVerification(auth.currentUser); ui.error("Mejlet är skickat igen."); } catch (e) { fel(e); } });
  ui.onVerified(async () => {
    await auth.currentUser.reload(); await auth.currentUser.getIdToken(true);
    if (auth.currentUser.emailVerified) go(auth.currentUser); else ui.error("E-posten är inte bekräftad än. Klicka på länken i mejlet först.");
  });

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  ui.onLogin(async () => {
    try { await signInWithPopup(auth, provider); }
    catch (e) {
      if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") await signInWithRedirect(auth, provider);
      else if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") ui.error("Inloggningen misslyckades (" + e.code + ").");
    }
  });
  ui.onLogout(() => signOut(auth).then(() => location.reload()));

  let started = false;
  const go = user => {
    if (started) return;
    started = true;
    ui.start({ db, uid: user.uid, name: user.displayName || "", email: user.email || "" });
  };
  onAuthStateChanged(auth, user => {
    if (!user) { ui.login(); return; }
    if (!user.emailVerified) { ui.verify(user.email); return; }
    go(user);
  });
}
