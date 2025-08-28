document.getElementById('formRechercheMatricule').addEventListener('submit', function(e) {
    e.preventDefault();
    const matricule = document.getElementById('matricule_bacc').value;

    fetch(`http://localhost:3003/etudiant/by-matricule/${matricule}`)
        .then(res => res.json())
        .then(data => {
            if (!data || !data.idetu) return alert("Matricule non trouvé");

            document.getElementById('idetu').value = data.idetu;
            document.getElementById('formPaiement').style.display = 'block';

            const reste = 60000 - (data.total_paye || 0);
            resteGlobale = reste;
            document.getElementById('infosEtudiant').innerHTML = `
          <p>Nom: <strong>${data.nom}</strong> — Prénom: <strong>${data.prenom}</strong></p>
          <p>Montant déjà payé: <strong>${data.total_paye || 0} Ar</strong></p>
          <p>Reste à payer: <strong>${reste} Ar</strong></p>
        `;

            if (reste <= 0) {
                alert("Paiement déjà complet !");
                document.getElementById('formPaiement').style.display = 'none';
            }
        });
});

document.getElementById('formPaiement').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(this).entries());
    const montant = parseFloat(data.montant);

    //condition tsy azo alatsaka ny reste
    if (montant < resteGlobale) {
        return alert(`Tsy afaka mandoa vola ambany noho ny reste(${resteGlobale} Ar)`);
    }
    //conditiion tsy azo atao mihoatra ny reste
    if (montant > resteGlobale) {
        return alert(`Tsy afaka mandoa mihoatra ny reste(${resteGlobale} Ar)`);

    }

    fetch('http://localhost:3003/paiement', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .then(() => {
            alert("Paiement enregistré !");
            window.location.href = 'confirmation.html';
        })
        .catch(err => alert("Erreur : " + err));
});