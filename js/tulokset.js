const STORAGE_KEY = "hirsipuu_parhaat_tulokset";

export function haeTulokset() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

export function tallennaTulos(uusiTulos) {
    const tulokset = haeTulokset();
    tulokset.push(uusiTulos);

    // Järjestetään pisteiden mukaan (tasatilanteessa nopeampi aika voittaa)
    tulokset.sort((a, b) => b.pisteet - a.pisteet || a.aika - b.aika);

    const parhaat = tulokset.slice(0, 10);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parhaat));
    return parhaat;
}

export function tyhjennaTulokset() {
    localStorage.removeItem(STORAGE_KEY);
}

export function vieTuloksetJSON() {
    const tulokset = haeTulokset();
    const jsonStr = JSON.stringify(tulokset, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "hirsipuu_tulokset.json";
    a.click();
    URL.revokeObjectURL(url);
