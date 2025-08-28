let allPaiements = [];

function chargerPaiements() {
    fetch('http://localhost:3003/admin/paiements')
        .then(res => res.json())
        .then(data => {
            allPaiements = data;
            afficherPaiements();
        });
}

function afficherPaiements() {
    const tbody = document.getElementById('tablePaiements');
    const filtreTexte = document.getElementById('recherchePaiement').value.toLowerCase();
    const filtreIdEtu = document.getElementById('rechercheIdEtu').value.trim();
    const filtreStatut = document.getElementById('filtreStatut').value;
    tbody.innerHTML = '';
    allPaiements.forEach(p => {
                const texte = `${p.id_paiement} ${p.idetu} ${p.numero_transaction} ${p.operateur} ${p.reference} ${p.statut}`.toLowerCase();
                const matchTexte = texte.includes(filtreTexte);
                const matchStatut = filtreStatut === 'Tous' || p.statut === filtreStatut;
                const matchIdEtu = filtreIdEtu === '' || p.idetu.toString().includes(filtreIdEtu);
                if (matchTexte && matchStatut && matchIdEtu) {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
    <td>${p.idetu}</td><td>${p.nom}</td><td>${p.prenom}</td><td>${p.numero_transaction}</td>
    <td>${p.operateur}</td><td>${p.montant}</td><td>${p.reference}</td>
    <td>${p.statut}</td><td>${p.date_paiement}</td>
    <td>${p.statut === 'En attente' ? `<button onclick="confirmerPaiement(${p.id_paiement})">Confirmer</button>` : ''}</td>
  `;
  tbody.appendChild(tr);
}
});
}

function confirmerPaiement(id) {
fetch(`http://localhost:3003/paiement/confirmer?id=${id}`, { method: 'PUT' })
.then(res => res.json())
.then(() => {
  alert('Paiement confirmé');
  chargerPaiements();
})
.catch(err => alert("Erreur : " + err));
}

fetch('http://localhost:3003/admin/etudiants')
.then(res => res.json())
.then(data => {
const tbody = document.getElementById('tableEtudiants');
tbody.innerHTML = '';
data.forEach(e => {
  tbody.innerHTML += `
    <tr>
      <td>${e.idetu}</td><td>${e.nom}</td><td>${e.prenom}</td><td>${e.date_naissance}</td>
      <td>${e.serie_bacc}</td><td>${e.date_bacc}</td><td>${e.matricule_bacc}</td>
      <td>${e.centre_formation}</td><td>${e.adresse}</td><td>${e.telephone}</td><td>${e.email}</td>
    </tr>`;
});
});

document.getElementById('filtreStatut').addEventListener('change', afficherPaiements);
document.getElementById('recherchePaiement').addEventListener('keyup', afficherPaiements);
document.getElementById('rechercheIdEtu').addEventListener('keyup', afficherPaiements);

document.getElementById('rechercheEtudiantNom').addEventListener('keyup', () => {
const filter = document.getElementById('rechercheEtudiantNom').value.toLowerCase();
const rows = document.getElementById('tableEtudiants').getElementsByTagName('tr');
for (let row of rows) {
const match = [...row.cells].some(td => td.textContent.toLowerCase().includes(filter));
row.style.display = match ? '' : 'none';
}
});

document.getElementById('rechercheEtudiantID').addEventListener('keyup', () => {
const filter = document.getElementById('rechercheEtudiantID').value.trim();
const rows = document.getElementById('tableEtudiants').getElementsByTagName('tr');
for (let row of rows) {
row.style.display = row.cells[0].textContent.includes(filter) ? '' : 'none';
}
});

chargerPaiements();