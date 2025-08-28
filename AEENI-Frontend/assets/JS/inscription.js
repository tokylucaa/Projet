document.getElementById('formInscription').addEventListener('submit', function(e) {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(this).entries());

    fetch('http://localhost:3003/etudiant', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .then(res => {
            if (res.idetu) {
                const btn = document.querySelector('button[type="submit"]');
                btn.textContent = 'Suivant';
                btn.disabled = true;

                setTimeout(() => {
                    window.location.href = `paiement.html?idetu=${ res.idetu }`;
                }, 1000);
            } else {
                alert('Erreur lors de inscription.');
            }
        })
        .catch(err => {
            console.erreur(err);
            alert('Erreur reseau ou serveur.');
        });
});