## 2026-11-27 · v73 · Corecție logo 03 din referința aprobată

- Înlocuire a recreării tipografice cu imaginea variantei 03, pregătită pe fundal transparent din planșa reatașată de utilizator. Fără alt font sau redesenare prin fonturi.
- Imagine inclusă într-un SVG autonom pentru integrarea existentă în antet, meniul mobil, fișa comenzii și PDF. Nu sunt necesare fonturi externe pentru logo.

## 2026-11-27 · v72 · Logo varianta 03

- Identitatea aprobată: AJ PARIS cu litere serif, linie fină și FASHION, în format SVG cu contururi pentru afișare clară la orice dimensiune. Bodoni Moda, licență SIL OFL inclusă în assets/licenses.
- Înlocuire în antetul catalogului, meniul mobil, fișa comenzii și PDF-ul opțional; eliminarea subtitlului Fashion duplicat. Contrast pentru tema albă și neagră; dimensiuni adaptate la ecrane mici.

## 2026-11-27 · v71 · Fotografii mai mari în fișa comenzii

- Miniaturi mărite de la 62 la 92 px pe telefon (84 px pe ecrane foarte înguste), respectiv de la 76 la 112 px pe desktop. Coloana fotografiei se adaptează pentru a păstra lizibile culorile, mărimile și cantitățile.
- Originalele și mărirea la apăsare se păstrează. Dimensiunile compacte pentru tipărire rămân aceleași.

## 2026-11-27 · v70 · Fișă de comandă partajată

- Pagina linkului de comandă arată un rezumat, produse grupate pe cod, totaluri de bucăți pe model și tabel poză / culoare / mărime / cantitate. Fără prețuri numerice.
- File separate „Produse” și „Date client”; tipărirea include ambele. Fotografiile se pot deschide mari, cu originalele și cadrul corect; închiderea păstrează poziția și focusul.
- Formatul linkurilor existente rămâne v1. Este o solicitare de confirmat, fără stări inventate de plată/livrare sau panou central. Nu se modifică produsele ori selecția din catalog.

## 2026-11-27 · v69 · Galerie din selecția comenzii

- Apăsarea fotografiei mici din „Selecția ta” deschide galeria existentă cu originalele și toate cadrele, inclusiv imaginea variantelor de culoare când există.
- Se păstrează fereastra comenzii, culorile, cantitățile, datele clientului și poziția derulării. Închiderea galeriei readuce focusul pe fotografia apăsată. Zoomul rămâne explicit pe +.

## 2026-11-27 · v68 · Comenzi prin link și culori compacte

- Alegere culori prin butoane; cantitățile apar numai pentru culorile alese. Se păstrează selecțiile existente și imaginile originale.
- Nume și telefon obligatorii; alegere Alina / Anda / Cristina deschide WhatsApp cu un link care conține întreaga comandă. Clientul confirmă trimiterea în WhatsApp. Nu se mai folosește meniul de partajare sau atașarea manuală a PDF-ului.
- `comanda.html` citește local datele comprimate din fragmentul linkului și arată fotografii, coduri, culori, cantități și total. Funcționează fără sesiunea sau stocarea browserului clientului; câmpurile sunt validate și afișate ca text. Datele sunt accesibile oricui primește linkul.
- PDF-ul rămâne opțional. Nu există registru comun / bază de date / autentificare pentru angajați; GitHub Pages servește numai fișiere statice. Linkurile nu reprezintă confirmări de disponibilitate sau facturi.
- Verificare: flux complet la 1440 / 390 / 320 px, deschidere în context separat fără stocare, cele trei contacte, fotografii încărcate, PDF opțional, invalidare după editare, linkuri lipsă / deteriorate / supradimensionate. Fără trimitere de mesaje în teste.

# Catalog angro

### v67 — WhatsApp pe Mac/calculator fără meniul de partajare al sistemului

Meniul Web Share de pe macOS poate accepta PDF-uri fără să ofere WhatsApp ca destinație. De aceea, partajarea nativă este folosită doar pe telefoane/tablete compatibile (inclusiv iPad cu identificare desktop). Pe calculator, alegerea Alinei, Andei sau Cristinei inițiază descărcarea PDF-ului pregătit și deschide direct linkul WhatsApp al numărului ales, în aceeași acțiune explicită. PDF-ul nu este prezentat drept atașat automat: clienta îl atașează în conversație. Aceeași cale este disponibilă pe telefoanele fără partajare de fișiere.

Butonul de descărcare și linkul către conversație rămân vizibile pentru reîncercare dacă browserul blochează deschiderea sau descărcarea. La anularea partajării pe telefon apar aceste alternative fără lansări automate după anulare. Alegerea altei persoane resetează mesajul de anulare și panoul vechi, evitând stările înșelătoare din spatele meniului de partajare. Nu se afirmă succesul expedierii și nu se trimit mesaje în testele automate.

### v66 — cantități direct pe culori și linkuri în întrebările WhatsApp

Contactul este corectat în Alina în toate ferestrele; numerele rămân neschimbate. Întrebările despre preț includ codul, numele și linkul direct ?produs=COD. Același link se adaugă și mesajelor personalizate despre mărimi, fără dublare și fără parametri de verificare/filtrare preluați din adresă. Selecțiile trimise ca text includ linkul fiecărui produs.

Comanda afișează toate culorile existente ale modelului, fiecare lângă un câmp de cantitate. Nu mai există dropdown-uri de culoare, Adaugă variantă sau Elimină variantă. Clienta completează numai culorile dorite; câmpurile goale și zero nu intră în PDF. Fiecare produs selectat trebuie să aibă cel puțin o cantitate pozitivă. Cantitățile negative, fracționare sau prea mari nu generează PDF. Culorile comandate sunt evidențiate discret și selecția rămâne în browser la reîncărcare.

`orderRequestLines()` elimină liniile goale/zero și grupează duplicatele aceleiași culori/mărimi fără pierderea cantităților. Cererile vechi sunt afișate prin totalul pe culoare; mărimile existente sunt păstrate în document până la editarea culorii. Pentru o cantitate veche fără culoare, clienta vede un mesaj și o transferă la culoarea dorită; culoarea nu este ghicită. PDF-ul și alegerea destinatarului continuă să se actualizeze automat și să invalideze fișierele depășite. Datele celor 249 produse și fotografiile rămân neschimbate.

### v65 — culoare/cantitate și alegerea contactului pentru PDF

Selecția nu mai include câmpuri de mărime, fotografie sau date de contact. Se alege culoarea doar când există mai multe variante; culoarea unică este afișată simplu și păstrată în comandă. Cantitățile rămân obligatorii și pozitive, iar culorile multiple trebuie alese. Mărimile și galeriile produselor din catalog nu se modifică; detaliile existente ale cererilor sunt păstrate, fără inventarea unor mărimi noi. Adăugarea altei culori apare doar pentru modele cu mai multe culori.

Trimite comanda deschide o fereastră cu Alin, Anda și Cristina, folosind cele trei numere existente din catalog. Primul contact este redenumit Alin conform cererii, fără schimbarea numărului. Selectarea contactului inițiază partajarea PDF-ului real prin meniul telefonului, cu instrucțiunea de a alege WhatsApp și conversația persoanei selectate. Browserul nu poate impune destinatarul aplicației și interfața nu pretinde că îl poate selecta sau că mesajul s-a trimis automat. Utilizatorul a confirmat utilizarea aplicației WhatsApp obișnuite, fără API.

Fără partajare nativă, alegerea persoanei afișează descărcarea PDF-ului și un link către conversația acelui număr, cu instrucțiune explicită de atașare manuală. Niciun link wa.me nu este prezentat drept atașare automată. Anularea sau eroarea nu raportează succes. Modificarea selecției închide alegerea destinatarului și invalidează fișierul și linkurile pregătite, pentru a preveni trimiterea unei comenzi vechi.

### v64 — comandă simplificată, PDF pregătit automat

În Selecția ta, câmpurile principale sunt culoarea și cantitatea. Mărimile confirmate rămân vizibile; o singură culoare sau mărime confirmată se poate completa implicit pentru o variantă nouă. Nu sunt inventate cantități sau TU pentru produse fără mărimi. Mărimea solicitată neconfirmată și alegerea altei fotografii sunt în Alte detalii (opțional). Numele, telefonul, livrarea și observațiile sunt toate opționale și grupate într-o secțiune închisă. În PDF, datele clientului lipsă nu sunt inventate; identificarea din conversația WhatsApp rămâne în afara documentului.

Fonturile sunt preîncărcate când se deschide selecția. După completarea cantităților valide, PDF-ul se pregătește automat, cu o scurtă întârziere după editare. Butonul principal partajează direct fișierul deja pregătit, păstrând gestul explicit necesar pe telefon. Dacă pregătirea nu s-a terminat, același buton o finalizează și cere apăsarea pentru partajare. Nu se deschide automat nicio aplicație și nu se trimite nimic la editarea cantității. Fără partajare nativă a fișierelor, butonul devine Descarcă comanda PDF, cu instrucțiune de atașare în WhatsApp. Descărcarea și trimiterea doar ca text rămân în Alte opțiuni. Orice schimbare invalidează imediat fișierul anterior și programează refacerea lui; rezultatele depășite sunt ignorate.

### v63 — comandă PDF cu fotografii și coduri

În Selecția ta, clienta poate crea un PDF A4 cu fotografii mici, cod/nume, culoare, mărime, cantitate, căsuțe pentru verificare și totalul bucăților. Sunt necesare numele/firma, telefonul și o cantitate întreagă pozitivă pentru fiecare variantă; adresa și observațiile sunt opționale. Culorile și mărimile nealese rămân De confirmat, fără presupunerea TU. Nu sunt introduse prețuri. Fiecare variantă are un selector opțional al fotografiei, folosind exclusiv imaginile din galeria produsului; implicit este fotografia principală. Imaginile sprite sunt încadrate corect pe jumătatea selectată.

Documentul este generat în browser, prin jsPDF 4.2.1 și fonturi DejaVu locale pentru diacritice, încărcate doar la prima creare. Fotografiile sunt exportate ca miniaturi JPEG, fără a încărca documentul cu originale de mari dimensiuni; paginile suplimentare repetă antetul tabelului, iar subsolul arată numărul paginii. Fiecare comandă are un identificator aleator unic și data din Europe/Bucharest. Datele de contact sunt păstrate în câmpurile paginii, fără transmitere automată sau salvare pe server.

După pregătire, fișierul poate fi descărcat sau partajat prin Web Share cu fișiere, la o apăsare separată care păstrează activarea cerută de Safari/iPhone. Clienta alege aplicația și destinatarul și confirmă trimiterea acolo; interfața nu pretinde că expedierea a fost confirmată. Dacă partajarea fișierelor lipsește, clienta descarcă PDF-ul și îl atașează în WhatsApp. Butonul anterior rămâne explicit Trimite selecția ca text pe WhatsApp; un link wa.me nu atașează automat PDF-uri. Modificarea datelor, selecției, cantităților sau fotografiei invalidează documentul pregătit; un rezultat generat dintr-o selecție depășită este ignorat. Erorile de încărcare împiedică generarea unui PDF incomplet și permit reîncercarea.

### v62 — import cu fotografii originale, 26 noiembrie 2026

Cele patru arhive conțin 152 fotografii, dintre care șase copii binare identice. Toate cadrele sunt inventariate și grupate în 16 modele noi, AJ-FOTO-096–111; variantele pe culori și detaliile aceluiași model nu creează produse distincte. Nu au fost găsite copii binare în sursele și fotografiile existente; modelele au fost comparate vizual cu jachetele existente. Catalogul conține acum 249 modele.

Galeriile noi au 58 imagini: 56 fotografii originale copiate fără modificarea octeților și două izolări AI ale fiecărei jachete din fotografia comună cu două persoane (AJ-FOTO-109 și AJ-FOTO-110), marcate în `aiImages`. Cele două jachete au construcții și materiale vizibil diferite și rămân produse distincte. Originalul comun și toate cadrele suplimentare rămân în auditul privat. Nu sunt regenerate în studio fotografiile deja potrivite; galeriile includ cadre generale, detalii și variante de culoare. Cadrele aproape identice sunt păstrate în arhiva privată, fără a încărca inutil galeria publică.

`sourceHashes` păstrează amprentele surselor fiecărui model pentru importuri ulterioare. Sursa comună cu două produse este asociată explicit ambelor coduri. Mărimile, compozițiile și prețurile neconfirmate nu sunt inventate. Cardiganul cu flori este în Pulovere și cardigane; jachetele și vesta sunt în Veste și jachete. Vesta este singura piesă oferită de AJ-FOTO-106, fără interpretarea celorlalte haine din fotografie drept compleu. Produsele noi au data reală `addedAt` și respectă expirarea NEW după 14 zile. Cele 233 de produse existente, inclusiv galeriile, culorile și datele de adăugare, sunt păstrate integral.

### v61 — fotografii naturale și noutăți pentru 14 zile

Lotul din cele două arhive primite pe 25 noiembrie conține 27 fotografii: două cadre repetate ale acelorași produse au fost excluse din generare, iar două perechi de variante pe culori sunt grupate. Rezultatul este 23 de produse noi (AJ-FOTO-073–095), cu 25 fotografii AI în stilul aprobat: lumină naturală lângă fereastră, poziții relaxate și haine purtate pe corp. Nu se preiau culori din pachete sigilate, mărimi neconfirmate sau prețuri. Variantele Maro taupe/Gri antracit ale hanoracului și bluzei cu Minnie sunt în aceleași galerii. Fotografiile originale și auditul importului rămân în afara site-ului.

`addedAt` este data primei adăugări a produsului în catalog, în ISO 8601 cu fus orar. Pentru produsele existente, data provine din prima apariție a codului în istoricul Git, nu din data schimbării fotografiei. La importuri viitoare se setează o singură dată, fără resetare la retușuri. `isNewProduct()` stabilește consecvent etichetele NEW, prioritatea, secțiunea și filtrul Noutăți: vârsta trebuie să fie mai mică de 14 zile și data să nu fie în viitor. La 14 zile produsul rămâne în categoria sa și pierde automat statutul de noutate. Datele lipsă/invalide nu produc NEW; `isNew:false` poate dezactiva explicit eticheta. Sumele rămân absente; cererile de preț prin WhatsApp sunt păstrate.

Site static, fără dependențe. Din acest director rulează `python3 -m http.server 8000` pentru dezvoltare. Publicarea necesită un serviciu de găzduire statică; fișierele locale nu reprezintă o adresă publică.

Produsele sunt în `catalog.json`. Completează prețul numeric, unitatea explicită `priceUnit`, numele afacerii, numărul WhatsApp în format internațional și comanda minimă. Prețurile necunoscute rămân `null`. Culorile sunt transcrise din fotografii și trebuie confirmate de comerciant. Nu sunt declarate stocuri ori cantități minime pe baza etichetelor furnizorului.

Cele 16 fotografii originale sunt în `assets/`, asociate modelelor după codurile vizibile. Prețul confirmat este 125 lei / compleu. Contact: AJ PARIS FASHION SRL, WhatsApp +40 722 212 459. Comanda minimă nu este încă specificată.

Această versiune nu include autentificare sau administrare online. Modificările se fac în fișiere și necesită republicare; o administrare de pe telefon cu salvare comună necesită un serviciu persistent separat.

Actualizare: catalogul conține 39 de modele. Cele 16 inițiale au preț confirmat de 125 lei; cele 23 noi au `price: null` și afișează „Cere preț” până la primirea prețurilor. Câmpul `images` grupează fotografiile aceluiași produs; `image` este fotografia principală.

Import nou: 74 fotografii primite, 13 copii identice excluse, 16 fotografii ale modelelor existente excluse după verificare vizuală. 45 fotografii grupate în 38 modele noi; total 77 modele. Toate modelele acestui import au preț necompletat. Cinci modele fără cod vizibil folosesc coduri interne AJ-FOTO-001–005, marcate prin `internalCode: true`.

Produsele AJ-FOTO-001–005 folosesc imagini de studio generate cu AI ca fotografii principale, marcate în `aiImages`; fotografiile originale sunt păstrate în galerie. Fotografiile AI sunt ilustrative, pot prezenta diferențe de detaliu față de original.

La cererea comerciantului, produsele AJ-FOTO-001–005 afișează exclusiv imaginile AI, fără fotografii originale în galeriile publice.

Import Archive 2.zip (50 fotografii): 48 modele noi, coduri interne AJ-FOTO-006–053, exclusiv imagini de studio AI în galeriile publice, fără prețuri completate. Total 125 modele. Cealaltă arhivă depășește limita de transfer de 32 MiB și nu a fost procesată.

Imaginile publice folosesc variante WebP responsive: 360/640 px în listă și până la 1200 px în detalii. Originalele rămân pe disc. După adăugarea de fotografii rulează `python3 scripts/optimize_images.py` (necesită Pillow). Lista afișează 12 produse inițial; butonul adaugă următorul lot de 12. Căutarea și categoria operează asupra întregului catalog.

Archive 3.zip (lot de 26 fotografii): o copie identică și o fotografie a modelului A-86913 excluse. Adăugate 24 modele, total 149; prețuri necompletate. Modelele 2991 și 9882 au fotografii de studio AI, fără originalele de pe umeraș în galerie. Toate imaginile noi au variante WebP 360/640/1200 px.

Test foto A86547: fotografia principală prezintă modelul întreg, fără inscripții. Câmpul opțional `colorVariantsImage` afișează fotografia variantelor de culoare sub fotografia principală în detalii; includeți această sursă în `media`. Scriptul de optimizare procesează și aceste imagini. Restul produselor nu sunt transformate de acest test.

Ordinea „Descoperă colecția” amestecă produsele o singură dată la fiecare deschidere sau reîncărcare a paginii. Filtrarea, căutarea, detaliile și încărcarea loturilor păstrează aceeași ordine pe pagina deschisă; „Cod produs A–Z” rămâne disponibil. Fișierul catalog.json nu este reordonat.

2026-11-07: arhiva WhatsApp conține 26 fotografii ale unui palton în crem și camel. Adăugat un singur produs AJ-FOTO-055 (cod intern), categoria Veste și jachete, 220 lei / palton, cu patru prezentări de studio (față/spate pentru fiecare culoare), optimizate WebP. Nu se declară compoziție, mărimi sau stocuri. `isNew: true` afișează eticheta NEW în card și detalii; elimină sau setează false când produsul nu mai trebuie marcat nou. Nu modifică ordinea amestecată.

„Descoperă colecția” afișează întâi produsele `isNew`, apoi restul; ordinea este amestecată în fiecare grup o singură dată pe vizită. Filtrarea pe categorie păstrează prioritatea NEW. Sortarea explicită „Cod produs A–Z” continuă să sorteze alfabetic.

Prezentare pe categorii: la „Toate”, fără căutare, apar „Noutăți” și secțiunile categoriilor, fiecare cu până la șase produse și „Vezi toate”. Produsele NEW nu se repetă în previzualizările categoriilor, dar sunt incluse în lista completă a categoriei. „Vezi toate” deschide lista filtrată, încărcată în loturi de 12, cu revenire la toate categoriile. Căutarea afișează rezultatele în lista obișnuită; ordinea vizitei și sortarea A–Z se păstrează. Imaginile de sub prima zonă rămân lazy-loaded.

Import WhatsApp 18.57.24–28 (30 fotografii): 22 fotografii de produse existente excluse — opt identice cu fișierele publice, una pentru codul QF3201 și 13 cadre ale paltonului AJ-FOTO-055. Adăugate opt modele noi: AJ-FOTO-056, AJ-FOTO-057, B2008, LM6062, MY1007, CR2672, CR2673 și XX9001, toate cu isNew:true și price:null. Șapte fotografii de studio AI curate, cu variante de culoare dedesubt; fotografia vestei AJ-FOTO-057 era deja pe model și a fost păstrată. Total 158 modele. Nicio modificare la cele 150 produse existente. Nu au fost preluate mărimi, stocuri sau cantități din inscripțiile furnizorului.

BWT6220: denumirile culorilor corectate după fotografie în Crem, Bej, Maro, Negru. Nu interpretați denumirea de furnizor KAKI drept o variantă verde; fotografia materialului este referința de culoare.

Mărimile transcrise din sursele originale sunt în `sizes`. TU se afișează „Talie universală (TU)”; combinațiile S/M, M/L, L/XL, XL/XXL și XXL/XXXL se păstrează exact și nu se despart în mărimi individuale. Nu completați mărimi neconfirmate sau cantități de stoc din tabelele de ambalare. Mărimile apar în card și în detalii. BWT6220 folosește retușuri ale fotografiilor originale, fără reconstrucția croielii sau recolorare.

Refacere fotografii 2026-11-07: 93 modele cu prezentări de furnizor au galerii curate cu două cadre. BWT6220 păstrează cele două retușuri ale originalelor; 92 alte galerii sunt actualizate după comparație vizuală cu sursele. Sunt păstrate croiala, nuanțele fotografice și variantele existente; „Khaki” nu autorizează recolorarea în verde. Originalele rămân pe disc. Prețurile, etichetele NEW și categoriile rămân neschimbate.

Pentru galeriile cu două cadre într-un singur fișier, `studioPair` indică sursa, iar `images` folosește fragmentele `#left` și `#right`. `media.frame` selectează jumătatea prin object-fit/object-position, cu dimensiunile logice ale unui cadru. Optimizatorul exportă la lățime dublă, păstrând rezoluția fiecărei jumătăți. `media.frameLabel` poate descrie o vedere specifică. Nu eliminați fragmentele când construiți galeria.

AJ-FOTO-054: fotografia principală arată bluza cu decolteu în V peste rochia plisată; al doilea cadru arată rochia fără bluză, conform celor două vederi originale. Descrierea precizează setul din două piese. Mărimea TU, lizibilă în sursă, a fost adăugată; în total 87 produse au mărimi verificate.

Corecție C6907: prezentarea în care cardiganul era ținut în mâini a fost înlocuită cu două cadre de studio bazate pe fotografia originală cu produsul purtat pe model. Sunt păstrate cele șase variante, buzunarele în formă de inimă, dantela și șnururile, precum și TU.

Import WhatsApp 18.59.39 (32 fotografii): grupate în șase modele, dintre care AJ-FOTO-045 exista deja. Nu au fost găsite fișiere identice, dar cele șapte cadre ale rochiei cu patru fundițe au fost asociate produsului existent; galeria sa primește două cadre de studio și varianta albă verificată în sursă. Adăugate cinci modele AJ-FOTO-058–062, toate în Rochii, cu NEW și price:null (Cere preț). Nu există mărimi lizibile: nu s-a presupus TU. Fiecare dintre cele șase galerii are vedere generală purtată și detaliu, cu variantele fotografice dedesubt. Sursele de pe umeraș/de pe jos și cadrele aglomerate au fost refăcute în studio, păstrând croielile și nuanțele. Total 163 modele, 14 NEW. Celelalte 157 produse sunt neschimbate.

2026-11-08: categoriile rapide apar sub antet pe mobil/tabletă (<1100 px), într-un rând orizontal cu Toate, Noutăți și categoriile existente. Meniul și navigația desktop sunt păstrate. Bifa „Selectează” este separată semantic de butonul care deschide produsul, în card și detalii. Selecția rămâne activă la căutare/filtrare/paginare și este păstrată în sessionStorage numai pentru fila curentă, cu eliminarea codurilor inexistente. Stocarea blocată nu împiedică selecția în pagina deschisă. Bara de jos deschide revizuirea listei, eliminarea modelelor sau golirea selecției. „Cere ofertă pe WhatsApp” păstrează alegerea contactului și pregătește un singur mesaj cu toate codurile distincte, fără cantități ori prețuri inventate. Mesajul nu se trimite automat; solicitările individuale rămân individuale. Butoanele plutitoare se ridică deasupra barei. Datele produselor nu sunt modificate.

2026-11-08: apăsarea fotografiei din detalii sau a butonului Mărește fotografia deschide vizualizatorul pe tot ecranul. Se încarcă sursa originală numai la deschidere; cadrele `#left/#right` păstrează jumătatea corectă. Mărire 1–4× cu butoane, rotiță, gest cu două degete sau tastatură; deplasare prin tragere/săgeți, încadrare/resetare, navigare între cadre și revenire cu Închide/Escape. Rotirea ferestrei reîncadrează fotografia. Codul, culorile și mărimile confirmate sunt prezentate separat în detalii; prețul are un bloc vizibil. TU și combinațiile de mărimi se păstrează exact. Unde mărimea nu este cunoscută, există o întrebare pe WhatsApp pentru acel model. Descrierile existente se păstrează; nu se presupun accesorii incluse, stocuri, compoziții sau prețuri. catalog.json și imaginile nu sunt schimbate.

2026-11-08, v45: filtre compacte după mărimile și culorile exacte din catalog, preț afișat/Cere preț, interval numeric și Doar noutăți. Filtrele se combină cu categoria, căutarea și sortarea; resetarea lor păstrează selecția. Intervalele de preț exclud produsele fără preț, iar intervalele inversate sunt semnalate.

Selecția permite mai multe variante pentru același model: culori/mărimi din fișă, cantitate solicitată opțională (număr întreg pozitiv). Pentru mărimi necunoscute, clientul poate scrie mărimea dorită, fără declararea ei ca disponibilă. Mesajul WhatsApp grupează codul o singură dată și include toate variantele/cantitățile; lipsurile sunt de confirmat/de precizat. Detaliile rămân în fila curentă și sunt compatibile cu selecțiile mai vechi.

Galeria are săgeți pe poză, glisare cu degetul sau mouse-ul și navigare cu săgețile tastaturii, cu miniaturile sincronizate. În vizualizator, glisarea schimbă cadrul la încadrare, iar după zoom deplasează poza. Corecția cerută ulterior înlocuiește gesturile de mărire din v44: poza nu se mai mărește la atingere/dublu clic/pinch/rotiță; vizualizatorul se deschide din + Mărește fotografia, iar mărirea se face doar din +. −, Încadrare și Închide rămân disponibile. Touch-action împiedică zoomul accidental al browserului în vizualizator, care se adaptează la visualViewport inclusiv când browserul era deja mărit; zoomul manual al întregului site nu este dezactivat prin viewport meta.

Tema albă/neagră se alege din butonul de lângă Contactează-ne la desktop larg (>=1240px), respectiv lângă sortare la dimensiuni mai mici. Preferința se salvează local în browser, implicit albă. Fotografiile produselor nu sunt recolorate/inversate; doar logoul primește contrast în tema neagră. catalog.json și activele foto nu sunt modificate.

### v46 — buton temă în antet pe mobil
Pe mobil/tabletă sub 1100 px, tema albă/neagră este imediat după lupă și înaintea meniului. Un singur buton este vizibil. Pe telefoane înguste, titlul catalogului ocupă un rând propriu, păstrând controale de 44 px și logo lizibil. Desktopul și alegerea persistentă a temei rămân.

### v47 — linkuri directe și sugestii de căutare
Fiecare model poate fi deschis din `?produs=COD`, inclusiv după reîncărcare, și are buton de copiere a linkului în detalii, cu variantă de copiere manuală dacă clipboardul este indisponibil. URL-ul și titlul urmează produsul deschis; linkul necunoscut afișează un mesaj util. Căutarea afișează până la șase sugestii cu miniatură, nume, cod și preț, plus acces la toate rezultatele. Se păstrează filtrele/categoria; căutarea recunoaște diacriticele și formele fără diacritice. Navigare prin taste și atingere, compatibilă cu ambele teme. Aspectul cardurilor și datele produselor rămân.

### v48 — eliminare copiere link
La cererea utilizatorului, butonul Copiază linkul produsului și interfața de copiere manuală au fost eliminate. Căutarea cu sugestii și deschiderea produselor prin linkurile existente rămân active.

### v49 — lupă pentru detalii
Butonul de mărire este acum o iconiță discretă suprapusă pe fotografie. Vizualizatorul include lupă circulară 2,5× pe sursa originală, urmărind mouse-ul sau zona atinsă/trasă pe mobil. Pe desktop cu mouse, intrarea prin iconița de lupă activează direct lupa; pe mobil se activează din butonul Lupă. Comenzile sunt grupate și Închide rămâne accesibil; + păstrează zoomul întregii imagini, − și Încadrare îl reduc. Lupa și zoomul întreg sunt moduri separate. Cadrele sprite și object-fit/poziția originale se păstrează; nu se modifică fotografii sau date. Glisarea schimbă cadrul când lupa este oprită și imaginea încadrată; cu lupa activă explorează detaliul. Dublul clic/pinch/rotița nu declanșează mărire.

### v50 — fără lupă circulară
Utilizatorul a respins lupa circulară. Eliminat cercul și modul Lupă; păstrate iconița pe fotografie, comenzile grupate, mărirea întregii fotografii doar din +, deplasarea după zoom și revenirea Încadrare/Închide.

### v51 — claritate la zoom
Vizualizatorul încarcă originalul într-un element img dedicat, fără trecere prin srcset sau miniaturi. Imaginea este redimensionată la dimensiunea finală, fără scale pe un strat raster micșorat. Mărirea maximă este adaptată rezoluției efective a sursei (maximum 4×, fără depășirea dimensiunilor native CSS); sursele sprite folosesc lățimea cadrului. Dimensiunile reale se verifică după încărcare, inclusiv pentru produse fără metadate. La limită apare Rezoluția maximă a fotografiei. Nu sunt regenerate sau alterate produse/culori/texturi.

### v52 — revenire la afișarea v48
La cererea utilizatorului, restaurate punctual funcțiile și stilurile vizualizatorului din v48 (05b845b). Zoom exclusiv +, Încadrare/Închide și protecțiile anti-zoom păstrate. Filtrele, tema, căutarea cu sugestii și restul catalogului păstrate. Fotografii/date nemodificate.

### v53 — iconiță și surse originale în toate detaliile
La cererea utilizatorului, bara Mărește fotografia este înlocuită de o iconiță de lupă pe poză, fără cerc de mărire. Toate fotografiile din detaliile produselor și vizualizator folosesc sursa originală, fără WebP comprimat sau srcset; cardurile/miniaturile păstrează exporturile rapide. În zoom se redimensionează rasterul la dimensiunea finală, iar limita se adaptează cadrului nativ (maximum 4×, fără depășirea dimensiunilor CSS ale sursei). Datele naturale se citesc după încărcare; + este disponibil după încărcarea originalului. Aspectul preferat al vizualizatorului și protecțiile anti-zoom accidental se păstrează. Audit complet: 266 cadre/174 fișiere/163 modele; 184 cadre au 768×1024 px, 79 au 1086×1448 px, trei alte dimensiuni. 265 cadre au fișiere identice cu sursele generate păstrate. Nu au fost modificate/regenerate imagini sau date comerciale; detaliile lipsă necesită surse mai bune.

### v54 — pantaloni maro cu buline, fără vestă
Trei fotografii ale aceleiași ținute: fără copii binare în catalog/surse. Conform clarificării utilizatorului, se importă numai pantalonii. Croiala și buzunarele corespund modelului AJ-FOTO-006 existent: adăugată varianta Maro / Bej, două cadre studio 1024×1536 (general/detaliu), păstrată fotografia Negru / Auriu. Un singur cod și număr de produse neschimbat. Produs marcat NEW pentru varianta nouă, preț necunoscut și mărimi neconfirmate neschimbate. Nicio vestă, piesă de styling, pălărie, geantă sau încălțăminte adăugată în ofertă. Cadrele finale păstrează talia elastică simplă, buzunarele mari și tivurile; panglica etichetei nu este prezentată drept șnur. Originalele și auditul sunt păstrate în afara site-ului.

### v55 — pantaloni numai maro
Utilizatorul confirmă că deține doar maro. AJ-FOTO-006 afișează exclusiv culoarea Maro și cele două cadre studio maro; eliminată din galerie și opțiuni fotografia variantei închise. Prețul, mărimile și NEW păstrate.

## v82 · Culori, fotografii și etichete

- Cardurile ilustrează nuanțele din `colors` prin mostre orientative. Combinațiile separate prin „ / ” sunt afișate într-un singur cerc.
- „Nou” respectă fereastra existentă de 14 zile de la `addedAt` și opțiunea `isNew: false`.
- Pentru o revenire confirmată, completați `restockedAt` cu data și ora reală în format ISO 8601 cu fus orar. Eticheta „Revenit în stoc” are prioritate pentru 14 zile și este ascunsă când `inStock` este `false`. Actualizarea unei fotografii nu indică revenirea în stoc.

## 2026-12-28 · Originale comprimate

- 222 de fotografii originale mari (peste 700 KB) sunt acum WebP la aceeași rezoluție: `assets` a scăzut de la 712 la 298 MB. Fișierele inițiale sunt în ramura `originale-2026-12-28`, care nu se șterge.
- `comanda.js` recunoaște numele vechi `.png` din linkurile de comenzi trimise înainte de această dată.
- Lipsa mărimilor nu este o eroare: comerciantul a precizat că unele modele sunt TU (talie universală).
- De acum, `scripts/optimizeaza-poze.py` comprimă automat originalele PNG/JPG de peste 700 KB la fiecare actualizare a `catalog.json` pe `main` și schimbă numele în catalog. Fișierul inițial rămâne în istoricul Git. Pozele cu transparență sau cele care nu scad cu cel puțin 20% rămân neschimbate.

## 2026-12-29 · Programul magazinului

- `program.js` arată tot anul dacă magazinul este deschis: luni–sâmbătă 07:00–14:00, duminica închis (confirmat de comerciant). Până pe 4 ianuarie 2027 inclusiv se vede programul de sărbători.
- Zilele speciale se adaugă în lista `special`, apoi se mărește `program.js?v=` în `index.html` și se rulează `node scripts/build-seo.mjs`.
