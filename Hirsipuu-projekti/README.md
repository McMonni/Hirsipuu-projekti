Tehtävien jakaminen


Ryhmä: Violeta, Iiris, Bohdan, Juuso

## Työnjako

| Osa | Tiedosto | Tekijä |
| :--- | :--- | :--- |
| Pelilogiikka ja sanasto | `js/game.js`, `js/dictionary.js`, `data/sanat.json` | Violeta |
| Käyttöliittymä ja grafiikka | `index.html`, `css/style.css`, `css/game.css`, `css/responsive.css`, `js/ui.js` | Iiris |
| Tulokset, ajanotto ja JSON | `js/results.js`, `js/timer.js`, `data/tulokset.json`,  `README.md` | Bohdan |
| Pelaajaprofiilit, tilastot, asetukset ja testaus | `js/main.js`, `js/profile.js`, `js/statistics.js` | Juuso |

Jokainen muokkaa vain omia tiedostojaan. Ennen työn aloittamista aina `git pull`, ja pieniä committeja usein.

Violeta – Pelilogiikka ja sanasto

JavaScript

Vastuualue: pelin toiminnallisuus ja sääntöjen toteuttaminen.

Tehtävät:

Toteuttaa uuden pelin aloittaminen ja pelitilan nollaaminen.
Ladata satunnainen sana sanat.json-tiedostosta.
Toteuttaa oikeiden ja väärien kirjainten tarkistaminen.
Paljastaa kaikki saman kirjaimen esiintymät sanassa.
Estää saman kirjaimen arvaaminen uudelleen.
Toteuttaa voiton ja häviön tunnistaminen.
Käsitellä suomen kielen erikoiskirjaimet ä, ö ja å.
Käsitellä välimerkit ja yhdysmerkit.
Toteuttaa vaikeustasot ja sanakategoriat, jos ne sisällytetään ensimmäiseen julkaisuun.
Käsitellä sanaston lataamiseen liittyvät virheet.
User Stories: US-001–US-010, US-021–US-030, US-054.

Lopputulos: toimiva pelilogiikka ja sanastomoduuli.

Iiris – Käyttöliittymä ja grafiikka

HTML / CSS

Vastuualue: pelin ulkoasu ja pelaajan käyttöliittymä.

Tehtävät:

Luoda pelin HTML-rakenne.
Suunnitella pelinäkymän visuaalinen ilme.
Toteuttaa hirsipuun grafiikka ja kuusi virhetilannetta.
Luoda aloitusnäkymä ja pelin lopetusnäkymä.
Toteuttaa näytöllä näkyvät kirjainpainikkeet.
Toteuttaa kirjainten syöttäminen näppäimistöllä.
Näyttää oikeat ja väärät arvaukset eri tavoin.
Toteuttaa responsiivinen käyttöliittymä puhelimelle, tabletille ja tietokoneelle.
Lisätä vaalea ja tumma teema.
Huomioida saavutettavuus: näppäimistökäyttö, tekstimuotoiset kuvaukset ja
animaatioiden vähentäminen.

User Stories: US-011–US-020, US-056–US-059.

Lopputulos: valmis ja responsiivinen pelikäyttöliittymä.

Bohdan – Tulokset, ajanotto ja JSON

JavaScript / JSON

Vastuualue: tulosten tallentaminen ja tulostaulukko.

Tehtävät:

Toteuttaa ajanotto käyttämällä performance.now()-toimintoa.
Pysäyttää ajanoton pelin päättyessä voittoon tai häviöön.
Tallentaa voitetut pelitulokset localStorageen.
Luoda tulosolion tietorakenne.
Toteuttaa tulostaulukko.
Järjestää tulokset virheiden määrän ja sen jälkeen peliajan perusteella.
Näyttää 10 parasta tulosta.
Toteuttaa tulosten vienti JSON-tiedostoon.
Toteuttaa JSON-tiedoston tuonti.
Tarkistaa tuotujen tietojen oikeellisuus.
Yhdistää eri tiedostojen tulokset ja estää kaksoiskappaleet.
Käsitellä tallennukseen ja tuontiin liittyvät virheet.
User Stories: US-031–US-040, US-063.

Lopputulos: ajanotto, tulostaulukko ja tulosten tallennusjärjestelmä.

Juuso – Pelaajaprofiilit, tilastot, asetukset ja testaus

JavaScript

Vastuualue: pelaajan lisäominaisuudet ja sovelluksen laadunvarmistus.

Tehtävät:

Toteuttaa paikallinen pelaajaprofiili ja nimimerkin tallentaminen.
Lisätä pelihistoria.
Näyttää pelattujen pelien määrä ja voittoprosentti.
Toteuttaa väärien kirjainten tilastot ja voittoputket.
Lisätä saavutukset, jos ne sisällytetään ensimmäiseen julkaisuun.
Tallentaa käyttäjän asetukset.
Lisätä äänitehosteet ja mahdollisuus mykistää äänet.
Toteuttaa yksittäisten tulosten poistaminen vahvistuksen jälkeen.
Testata keskeneräisen pelin palauttaminen, jos tämä ominaisuus toteutetaan.
Laatia testitapaukset ja testata moduulien yhteistoimintaa.
Tarkistaa, ettei selaimen konsolissa ole virheitä.
Auttaa moduulien integroinnissa.
Valmistella README ja projektin dokumentaatio.
User Stories: US-041–US-048, US-062, US-064–US-065.

Lopputulos: pelaajaprofiilit, tilastot, asetukset ja testattu sovellus.

Kaikkien yhteiset tehtävät

Seuraavia tehtäviä ei voida jättää kokonaan yhden osallistujan vastuulle. Kaikkien tulee

osallistua niihin.

Vaihe Yhteiset tehtävät

Suunnittelu Tutustutaan vaatimuksiin, priorisoidaan tehtävät ja arvioidaan työmäärä.

Käyttöliittymä Sovitaan käyttöliittymän ulkoasusta ja sovelluksen rakenteesta.

Kehitys Työskennellään omissa Git-haaroissa.

Integrointi Yhdistetään moduulit ja tarkistetaan niiden yhteensopivuus.

Testaus Testataan koko pelin toiminta.

Esittely Esitellään valmiit ominaisuudet ja keskustellaan jatkokehityksestä.

Ehdotettu projektin tiedostorakenne

Jotta osallistujien moduulit eivät mene päällekkäin, suosittelen sopimaan tiedostorakenteesta

etukäteen.

hangman/

│

├── index.html

├── README.md

│

├── css/

│ ├── style.css

│ ├── game.css

│ └── responsive.css

│

├── js/

│ ├── main.js

│ ├── game.js

│ ├── dictionary.js

│ ├── ui.js

│ ├── results.js

│ ├── timer.js

│ ├── profile.js

│ └── statistics.js

│

├── data/

│ ├── sanat.json

│ └── tulokset.json

│

└── assets/

├── images/

└── sounds/

Työskentelyn eteneminen

En aloittaisi pelaajaprofiileista, saavutuksista tai lisäpelimuodoista. Ensin kannattaa toteuttaa

mahdollisimman pieni mutta toimiva tuote eli MVP.

Vaihe 1 – Peruspeli
Osallistuja 1 toteuttaa pelilogiikan ja osallistuja 2 peruskäyttöliittymän. Näiden

moduulien tulee toimia yhdessä.

2. Vaihe 2 – Tulokset

Osallistuja 3 lisää ajanoton, tulosten tallentamisen ja tulostaulukon.

3. Vaihe 3 – Lisäominaisuudet

Osallistuja 4 lisää pelaajaprofiilin, tilastot ja asetukset.

4. Vaihe 4 – Integrointi ja testaus

Kaikki yhdistävät koodin, käyvät läpi testitapaukset T-001–T-027 ja korjaavat löydetyt

virheet.

Suositukset tiimityöskentelyyn

Suosittelen, että yksi henkilö ottaa vastuun koodin integroinnista ja yhteisen koodin

tarkistamisesta. Tämä henkilö osallistuu kuitenkin myös varsinaiseen ohjelmointityöhön.

Jokainen osallistuja tallentaa oman koodinsa GitHubiin, ja muutokset yhdistetään yhteiseen

projektiin Pull Requestien kautta.

Lisäksi kannattaa sopia etukäteen moduulien välisistä rajapinnoista: mitä funktioita game.js

tarjoaa ja mitä tietoja välitetään ui.js- ja results.js-moduuleille.

Näin vältetään tilanne, jossa neljä osallistujaa toteuttaa omat osuutensa, mutta niitä ei saada

yhdistettyä toimivaksi sovellukseksi
