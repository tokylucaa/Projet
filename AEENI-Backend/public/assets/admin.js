fetch('/etudiants')
    .then(res => res.json())
    .then(data => {
        const tbody = document.querySelector('#tableau tbody');
        data.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
            <td>${row.nom}</td>
            <td>${row.prenom}</td>
            <td>${row.montant}</td>
            <td>${row.operateur}</td>
            <td>${row.statut}</td>
            `;
            tbody.appendChild(tr);


        });

    });