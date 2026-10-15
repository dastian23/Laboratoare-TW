let loginForm = document.getElementById("loginForm");
let emailInput = document.getElementById("email");
let passwordInput = document.getElementById("password");
let errorMessage = document.getElementById("errorMessage");

loginForm.addEventListener("submit", function(event) {
    errorMessage.style.display = 'none';
    errorMessage.textContent = '';
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    
    // Validare Email (Format UVT: nume.prenume[0-9]{0,2}@e-uvt.ro)
    const emailRegex = /^[a-zA-Z-]+\.[a-zA-Z-]+\d{0,2}@e-uvt\.ro$/;
    if (!emailRegex.test(email)) {
        event.preventDefault();
        errorMessage.textContent = 'Eroare: Email-ul trebuie să fie instituțional (nume.prenume@e-uvt.ro)!';
        errorMessage.style.display = 'block';
        return;
    }
    
    // 2. Verificare reguli parola (minim 8 caractere, o litera mare, o cifra)
    const regexParola = /^(?=.*\d)(?=.*[A-Z]).{8,}$/;
    if (!regexParola.test(password)) {
        event.preventDefault();
        errorMessage.textContent = 'Eroare: Parola trebuie să conțină minim 8 caractere, o literă mare și o cifră!';
        errorMessage.style.display = 'block';
        return;
    }
    
    alert("Login reușit!");
    window.location.href = "home.html";
});