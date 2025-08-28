let etudiantID = null;
document.getElementById('formInscription').addEventListener('submit', async(e) => {
    e.preventDefault();
    const data = {
        nom: document.getElementById('nom').value,
        prenom: document.getElementById('prenom').value,
        email: document.getElementById('email').value,
        telephone: document.getElementById('telephone').value,
        motivation: document.getElementById('motivation').value
    };
    const res = await fetch('/inscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    const result = await res.json();
    etudiantID = result.id;
    document.getElementById('paiement').style.display = 'block';
});

document.getElementById('formPaiement').addEventListener('submit', async(e) => {
    e.preventDefault();
    const data = {
        etudiant_id: etudiantID,
        numero_transaction: document.getElementById('transaction').value,
        montant: document.getElementById('montant').value,
        operateur: document.getElementById('operateur').value
    };
    const res = await fetch('/paiement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    const result = await res.json();
    document.getElementById('confirmation').innerHTML = `✅ ${result.message}<br><a href="/pdf/fiche-inscription.pdf" download>Télécharger la fiche PDF</a>`;
});