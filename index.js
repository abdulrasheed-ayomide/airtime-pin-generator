const generateInput = document.getElementById('generateInp');
const network = document.getElementById('network');
const amount = document.getElementById('amount');
const saveBtn = document.getElementById('saveBtn');
const rechargeInp = document.getElementById('rechargepin');
const rechargeCodeBtn = document.getElementById('rechargeBtn');
const searchField = document.getElementById('search');
const displayData = document.getElementById('display');
const messageBox = document.getElementById('message');
const cardCount = document.getElementById('cardCount');

const networkPins = {
    mtn: '*555*',
    '9mobile': '*313*',
    airtel: '*126*',
    glo: '*123*'
};

const STORAGE_KEY = 'rechargeCards';
let rechargeCards = [];

const loadStorage = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return [];

        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed)) return [];

        const normalizedCards = parsed.map(normalizeCard);
        const needsRewrite = normalizedCards.some((card, index) => {
            const original = parsed[index] || {};
            return (
                card.id !== original.id ||
                card.rechargePin !== original.rechargePin ||
                card.fullCode !== original.fullCode ||
                card.status !== original.status ||
                card.dateUsed !== original.dateUsed ||
                card.network !== original.network
            );
        });

        if (needsRewrite) {
            rechargeCards = normalizedCards;
            saveStorage();
        }

        return normalizedCards;
    } catch (error) {
        console.error('Failed to load saved cards:', error);
        return [];
    }
};

const saveStorage = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rechargeCards));
};

const renderValue = (value) => {
    return value === undefined || value === null || value === '' ? '—' : value;
};

const normalizeCard = (card) => {
    const normalizedNetwork = String(card.network || '').trim();
    const networkKey = normalizedNetwork.toLowerCase();
    const rechargePin = card.rechargePin || networkPins[networkKey] || '';
    const fullCode = card.fullCode || (card.code ? `${rechargePin}${card.code}#` : '');
    const status = typeof card.status === 'boolean'
        ? card.status ? 'Used' : 'Unused'
        : String(card.status || 'Unused');

    return {
        id: card.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        network: normalizedNetwork || 'Unknown',
        amount: card.amount || '',
        rechargePin,
        fullCode,
        status,
        dateCreated: card.dateCreated || 'Unknown date',
        dateUsed: card.dateUsed || 'Not used yet'
    };
};

const showMessage = (text, type = 'info') => {
    if (!messageBox) return;
    const colors = {
        info: 'border-slate-200 bg-slate-100 text-slate-800',
        success: 'border-emerald-200 bg-emerald-100 text-emerald-800',
        warning: 'border-yellow-200 bg-yellow-100 text-yellow-800',
        error: 'border-red-200 bg-red-100 text-red-800'
    };

    messageBox.textContent = text;
    messageBox.className = `rounded-2xl border px-4 py-3 text-sm ${colors[type] || colors.info}`;
    setTimeout(() => {
        messageBox.textContent = '';
        messageBox.className = 'rounded-2xl border border-transparent bg-slate-100 px-4 py-3 text-sm text-slate-700';
    }, 3500);
};

const updateCounter = (count) => {
    if (!cardCount) return;
    cardCount.textContent = count === 0 ? 'No cards yet' : `${count} saved card${count === 1 ? '' : 's'}`;
};

const generateNumber = () => {
    const randomNum = Math.floor(Math.random() * 1e12).toString().padStart(12, '0');
    generateInput.value = randomNum;
};

const renderTable = (cards) => {
    displayData.innerHTML = '';

    if (cards.length === 0) {
        displayData.innerHTML = `
            <tr>
                <td class="px-3 py-4 text-sm text-slate-500 text-center" colspan="9">No records found.</td>
            </tr>
        `;
        updateCounter(rechargeCards.length);
        return;
    }

    cards.forEach((card, index) => {
        const statusClass = card.status.toLowerCase() === 'used' ? 'status-pill used' : 'status-pill unused';
        displayData.innerHTML += `
            <tr class="hover:bg-slate-50">
                <td class="px-4 py-4 text-slate-700" data-label="S/N">${index + 1}</td>
                <td class="px-4 py-4 text-slate-700" data-label="Network">${renderValue(card.network)}</td>
                <td class="px-4 py-4 text-slate-700" data-label="Amount">${renderValue(card.amount)}</td>
                <td class="hide-sm px-4 py-4 text-slate-700" data-label="Recharge Pin">${renderValue(card.rechargePin)}</td>
                <td class="px-4 py-4 text-slate-700 break-all" data-label="Code">${renderValue(card.fullCode)}</td>
                <td class="px-4 py-4" data-label="Status"><span class="${statusClass}">${renderValue(card.status)}</span></td>
                <td class="hide-md px-4 py-4 text-slate-700" data-label="Date Created">${renderValue(card.dateCreated)}</td>
                <td class="hide-lg px-4 py-4 text-slate-700" data-label="Date Used">${renderValue(card.dateUsed)}</td>
                <td class="px-4 py-4" data-label="Actions">
                    <button class="text-red-600 hover:underline" onclick="deleteCard('${card.id}')">Delete</button>
                </td>
            </tr>
        `;
    });

    updateCounter(rechargeCards.length);
};

window.deleteCard = (id) => {
    rechargeCards = rechargeCards.filter((card) => card.id !== id);
    saveStorage();
    renderTable(filterCards(searchField.value));
    showMessage('Card deleted successfully', 'warning');
};

const filterCards = (query = '') => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return [...rechargeCards];

    return rechargeCards.filter((card) => {
        return (
            card.network.toLowerCase().includes(normalizedQuery) ||
            card.amount.toString().includes(normalizedQuery) ||
            card.rechargePin.toLowerCase().includes(normalizedQuery) ||
            card.fullCode.toLowerCase().includes(normalizedQuery) ||
            card.status.toLowerCase().includes(normalizedQuery)
        );
    });
};

const saveCard = () => {
    const userNetwork = network.value;
    const userAmount = amount.value;
    const code = generateInput.value;

    if (!userNetwork) {
        showMessage('Please select a network before saving.', 'error');
        return;
    }

    if (!userAmount) {
        showMessage('Please select an amount before saving.', 'error');
        return;
    }

    if (!code) {
        showMessage('Generate a recharge code before saving.', 'error');
        return;
    }

    const rechargePin = networkPins[userNetwork];
    const fullCode = `${rechargePin}${code}#`;
    const newCard = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        network: userNetwork,
        amount: userAmount,
        rechargePin,
        fullCode,
        status: 'Unused',
        dateCreated: new Date().toLocaleString(),
        dateUsed: 'Not used yet'
    };

    rechargeCards.unshift(newCard);
    saveStorage();
    renderTable(filterCards(searchField.value));
    showMessage('Recharge card saved successfully', 'success');

    network.value = '';
    amount.value = '';
    generateInput.value = '';
};

const rechargeCard = () => {
    const enteredCode = rechargeInp.value.trim();
    if (!enteredCode) {
        showMessage('Enter a recharge code to recharge.', 'error');
        return;
    }

    const matchingCard = rechargeCards.find((card) => card.fullCode === enteredCode);
    if (!matchingCard) {
        showMessage('No matching code found.', 'error');
        return;
    }

    if (matchingCard.status.toLowerCase() === 'used') {
        showMessage('This code has already been used.', 'warning');
        return;
    }

    matchingCard.status = 'Used';
    matchingCard.dateUsed = new Date().toLocaleString();
    saveStorage();
    renderTable(filterCards(searchField.value));
    showMessage('Recharge successful!', 'success');
    rechargeInp.value = '';
};

searchField.addEventListener('input', () => {
    renderTable(filterCards(searchField.value));
});

generateInput.addEventListener('click', generateNumber);

document.getElementById('generateBtn').addEventListener('click', generateNumber);
document.getElementById('saveBtn').addEventListener('click', saveCard);
rechargeCodeBtn.addEventListener('click', rechargeCard);

rechargeCards = loadStorage();
renderTable(filterCards(searchField.value));
