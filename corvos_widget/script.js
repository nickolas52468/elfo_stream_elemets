/* =====================================
   CONFIGURAÇÕES DA META
===================================== */

const CONFIG = {
    goal: 500,
    currency: "BRL",
    celebrationDuration: 4000
};


/* =====================================
   VARIÁVEIS
===================================== */

let currentAmount = 0;
let celebrationTimer = null;

const progressFill =
    document.getElementById("progress-fill");

const currentValue =
    document.getElementById("current-value");

const targetValue =
    document.getElementById("target-value");

const crowIdle =
    document.getElementById("crow-idle");

const crowHappy =
    document.getElementById("crow-happy");


/* =====================================
   FORMATAR DINHEIRO
===================================== */

function formatMoney(value) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: CONFIG.currency
    }).format(value);
}


/* =====================================
   ATUALIZAR BARRA E VALORES
===================================== */

function updateGoal(value) {

    currentAmount = Math.max(
        0,
        Number(value) || 0
    );

    const percentage = Math.min(
        (currentAmount / CONFIG.goal) * 100,
        100
    );

    progressFill.style.width =
        percentage + "%";

    currentValue.textContent =
        formatMoney(currentAmount);

    targetValue.textContent =
        formatMoney(CONFIG.goal);
}


/* =====================================
   CONTROLE DOS CORVOS
===================================== */

function showCrow(type) {

    if (type === "happy") {

        crowIdle.classList.add("crow-hidden");
        crowIdle.classList.remove("crow-visible");

        crowHappy.classList.remove("crow-hidden");
        crowHappy.classList.add("crow-visible");

    } else {

        crowHappy.classList.add("crow-hidden");
        crowHappy.classList.remove("crow-visible");

        crowIdle.classList.remove("crow-hidden");
        crowIdle.classList.add("crow-visible");

    }
}


/* =====================================
   ANIMAÇÃO DE COMEMORAÇÃO
===================================== */

function celebrateDonation() {

    clearTimeout(celebrationTimer);

    // Mostra o GIF
    showCrow("happy");

    // Retorna ao corvo estático
    celebrationTimer = setTimeout(() => {

        showCrow("idle");

    }, CONFIG.celebrationDuration);

}


/* =====================================
   LER PROGRESSO DA META
===================================== */

function readGoal(data) {

    const goalData = data["tip-month"];

    if (
        goalData &&
        goalData.amount !== undefined
    ) {

        const newAmount =
            Number(goalData.amount) || 0;

        // Comemora quando o valor aumenta
        if (newAmount > currentAmount) {
            celebrateDonation();
        }

        updateGoal(newAmount);

    }

}


/* =====================================
   CARREGAMENTO INICIAL
===================================== */

window.addEventListener("onWidgetLoad", function(obj) {
    const fields = obj.detail.fieldData || {};
    const sessionData = obj.detail.session?.data || {};

    // Carrega as imagens configuradas nos Fields
    const barImage = document.getElementById("bar-image");

    if (fields.barImage) {
        barImage.src = fields.barImage;
    }

    if (fields.crowIdle) {
        crowIdle.src = fields.crowIdle;
    }

    if (fields.crowHappy) {
        crowHappy.src = fields.crowHappy;
    }

    // Inicializa a meta
    readGoal(sessionData);

    showCrow("idle");
});


/* =====================================
   ATUALIZAÇÃO DA SESSÃO
===================================== */

window.addEventListener("onSessionUpdate", function(obj) {

    readGoal(obj.detail.session);

});


/* =====================================
   RECEBIMENTO DE DOAÇÃO
===================================== */

window.addEventListener("onEventReceived", function(obj) {

    const listener = obj.detail.listener;

    if (listener === "tip-latest") {

        celebrateDonation();

    }

});


/* =====================================
   ESTADO INICIAL
===================================== */

// Esconde o GIF imediatamente
crowHappy.classList.add("crow-hidden");

// Mostra o corvo estático
crowIdle.classList.add("crow-visible");

// Inicializa a meta
updateGoal(0);

