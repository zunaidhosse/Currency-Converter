// PWA Install Prompt
let deferredPrompt;
const installPopup = document.getElementById('installPopup');

// Show install popup
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    setTimeout(() => {
        installPopup.style.display = 'flex';
    }, 1000);
});

// Install button click
document.getElementById('installButton').addEventListener('click', async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
        }
        deferredPrompt = null;
    }
    installPopup.style.display = 'none';
});

// Close popup
document.getElementById('closeInstallPopup').addEventListener('click', () => {
    installPopup.style.display = 'none';
});

// Hide popup after install
window.addEventListener('appinstalled', () => {
    installPopup.style.display = 'none';
});

// Currency conversion function
function convertCurrency() {
    const rate = parseFloat(document.getElementById("rate").value.replace(/,/g, ''));
    const amount = parseFloat(document.getElementById("amount").value.replace(/,/g, ''));
    const clientName = document.getElementById("clientName").value;
    const clientAmountPaid = parseFloat(document.getElementById("clientAmountPaid").value.replace(/,/g, ''));
    const previousAmount = parseFloat(document.getElementById("previousAmount").value.replace(/,/g, ''));
    const customDate = document.getElementById("customDate").value;

    if (isNaN(rate) || isNaN(amount) || rate <= 0 || amount <= 0 || !clientName || !customDate) {
        document.getElementById("result").innerText = "";
        document.getElementById("error").innerText = "Please provide valid information including the date.";
        return;
    }

    const convertedAmount = (amount / rate).toFixed(2);
    document.getElementById("calculatedSAR").innerText = convertedAmount;

    let shortfall = 0;
    let excess = 0;
    if (!isNaN(clientAmountPaid)) {
        if (clientAmountPaid < convertedAmount) {
            shortfall = (convertedAmount - clientAmountPaid).toFixed(2);
        } else if (clientAmountPaid > convertedAmount) {
            excess = (clientAmountPaid - convertedAmount).toFixed(2);
        }
    }

    document.getElementById("result").innerText = `Client Name: ${clientName}\nConverted SAR: ${convertedAmount} SAR`;
    document.getElementById("amountResult").innerText = amount.toLocaleString();
    document.getElementById("rateResult").innerText = rate.toLocaleString();
    document.getElementById("calculatedSAR").innerText = Number(convertedAmount).toLocaleString();
    document.getElementById("clientAmountPaidResult").innerText = clientAmountPaid ? clientAmountPaid.toLocaleString() : "Not Paid Yet";

    if (shortfall > 0) {
        document.getElementById("shortfallResult").innerText = `Short paid today: ${Number(shortfall).toLocaleString()} SAR`;
    } else {
        document.getElementById("shortfallResult").innerText = "";
    }

    if (excess > 0) {
        document.getElementById("excessAmountResult").innerText = `Excess paid: ${Number(excess).toLocaleString()} SAR`;
    } else {
        document.getElementById("excessAmountResult").innerText = "";
    }

    const remainingBalance = shortfall - excess + (isNaN(previousAmount) ? 0 : previousAmount);
    const remainingBalanceElement = document.getElementById("remainingBalanceResult");
    remainingBalanceElement.innerText = `Total Due: ${Number(remainingBalance).toLocaleString()} SAR`;
    remainingBalanceElement.className = '';

    if (remainingBalance > 0) {
        remainingBalanceElement.classList.add('negative-amount');
    } else if (remainingBalance < 0) {
        remainingBalanceElement.classList.add('positive-amount');
    }

    document.getElementById("clientNameResult").innerText = clientName;
    const formattedDate = new Date(customDate).toLocaleDateString();
    document.getElementById("currentDate").innerText = `Date: ${formattedDate}`;
    document.getElementById("idCardContent").style.display = "block";
    document.getElementById("error").innerText = "";
}

// Download PNG function
function downloadPNG() {
    const scale = 3;
    const element = document.getElementById("idCardContent");
    html2canvas(element, {
        scale: scale,
        backgroundColor: null,
        logging: false,
        useCORS: true,
        allowTaint: true
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = `ID_Card_${document.getElementById("customDate").value}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    });
}

// Card color schemes
const cardColorSchemes = [{
    background: 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)',
    chipBackground: 'linear-gradient(135deg, #ffd700 0%, #b8860b 100%)'
}, {
    background: 'linear-gradient(135deg, #311b92 0%, #4527a0 100%)',
    chipBackground: 'linear-gradient(135deg, #ffeb3b 0%, #fbc02d 100%)'
}, {
    background: 'linear-gradient(135deg, #006064 0%, #00838f 100%)',
    chipBackground: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'
}, {
    background: 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
    chipBackground: 'linear-gradient(135deg, #ffd54f 0%, #ffb300 100%)'
}, {
    background: 'linear-gradient(135deg, #bf360c 0%, #d84315 100%)',
    chipBackground: 'linear-gradient(135deg, #ffd700 0%, #daa520 100%)'
}];

let currentColorIndex = 0;

// Change card color function
function changeCardColor() {
    const idCard = document.getElementById('idCardContent');
    const chip = document.querySelector('.chip');
    currentColorIndex = (currentColorIndex + 1) % cardColorSchemes.length;
    const newScheme = cardColorSchemes[currentColorIndex];
    idCard.style.background = newScheme.background;
    chip.style.background = newScheme.chipBackground;
    idCard.style.transform = 'scale(1.02) rotateX(5deg)';
    setTimeout(() => {
        idCard.style.transform = 'scale(1) rotateX(0)';
    }, 300);
}

// Format number function
function formatNumber(input) {
    let value = input.value.replace(/[^\d.,]/g, '');
    value = value.replace(/,/g, '');
    let parts = value.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    input.value = parts.join('.');
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', function () {
    const numericInputs = ['rate', 'amount', 'clientAmountPaid', 'previousAmount'];
    numericInputs.forEach(id => {
        const input = document.getElementById(id);
        input.addEventListener('input', function () {
            formatNumber(this);
        });
    });

    // Register service worker with proper error handling
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('ServiceWorker registration successful');
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            console.log('New content available');
                        }
                    });
                });
            })
            .catch(error => {
                console.log('ServiceWorker registration failed:', error);
            });
    }

    // Handle app installed event
    window.addEventListener('appinstalled', () => {
        console.log('App was installed');
        installPopup.style.display = 'none';
    });
});