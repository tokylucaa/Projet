document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    document.getElementById('idetu').value = params.get('idetu') || '';
});

document.getElementById('formPaiement').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(this).entries());
    fetch('http://localhost:3003/paiement', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(res => res.json())
        .then(() => {
            alert('Paiement enregistré');
            window.location.href = 'confirmation.html';
        })
        .catch(err => alert('Erreur : ' + err));
});