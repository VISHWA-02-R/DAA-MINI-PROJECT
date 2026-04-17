document.addEventListener('DOMContentLoaded', () => {
    const visualizer = document.getElementById('visualizer');
    const searchInput = document.getElementById('search-input');
    const startBtn = document.getElementById('start-search');
    const regenerateBtn = document.getElementById('regenerate');
    const dataSizeSelect = document.getElementById('data-size');
    const statusText = document.getElementById('search-status');
    const overlay = document.getElementById('search-overlay');
    
    // Stats elements
    const binaryStepsEl = document.getElementById('binary-steps');
    const linearStepsEl = document.getElementById('linear-steps');
    const timeSavedEl = document.getElementById('time-saved');

    let accounts = [];
    let isSearching = false;

    // Generate sorted account numbers
    function generateData() {
        if (isSearching) return;
        
        const size = parseInt(dataSizeSelect.value);
        accounts = [];
        let current = 1000 + Math.floor(Math.random() * 500);
        
        for (let i = 0; i < size; i++) {
            accounts.push(current);
            current += Math.floor(Math.random() * 50) + 1;
        }

        renderNodes();
        resetStats();
    }

    function renderNodes() {
        visualizer.innerHTML = '';
        accounts.forEach((acc, index) => {
            const node = document.createElement('div');
            node.className = 'account-node';
            node.textContent = acc;
            node.id = `node-${index}`;
            visualizer.appendChild(node);
        });
    }

    function resetStats() {
        binaryStepsEl.textContent = '0';
        linearStepsEl.textContent = '0';
        timeSavedEl.textContent = '0% Faster';
        statusText.textContent = 'Analyzing search space...';
    }

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    async function binarySearch(target) {
        isSearching = true;
        startBtn.disabled = true;
        overlay.style.display = 'flex';
        
        let low = 0;
        let high = accounts.length - 1;
        let steps = 0;

        // Clear previous state
        document.querySelectorAll('.account-node').forEach(n => {
            n.className = 'account-node';
        });

        while (low <= high) {
            steps++;
            binaryStepsEl.textContent = steps;
            
            // Highlight current range
            for (let i = 0; i < accounts.length; i++) {
                const node = document.getElementById(`node-${i}`);
                if (i < low || i > high) {
                    node.classList.add('discarded');
                    node.classList.remove('range');
                } else {
                    node.classList.add('range');
                    node.classList.remove('discarded');
                }
            }

            let mid = Math.floor((low + high) / 2);
            const midNode = document.getElementById(`node-${mid}`);
            midNode.classList.add('active');
            
            statusText.textContent = `Checking index ${mid} (Value: ${accounts[mid]})...`;
            
            await sleep(600); // Animation delay

            if (accounts[mid] === target) {
                midNode.classList.remove('active');
                midNode.classList.add('found');
                statusText.textContent = `Account #${target} found at position ${mid}!`;
                finalizeSearch(steps, mid, true);
                return;
            }

            midNode.classList.remove('active');
            if (accounts[mid] < target) {
                low = mid + 1;
                statusText.textContent = `${accounts[mid]} is too low. Splitting right.`;
            } else {
                high = mid - 1;
                statusText.textContent = `${accounts[mid]} is too high. Splitting left.`;
            }
            
            await sleep(400);
        }

        overlay.style.display = 'none';
        statusText.textContent = `Account #${target} not found in dataset.`;
        finalizeSearch(steps, -1, false);
    }

    function finalizeSearch(binarySteps, foundIndex, found) {
        isSearching = false;
        startBtn.disabled = false;
        
        // Estimation for Linear Search
        // In linear search, if found, steps = index + 1. If not found, steps = length.
        const linearSteps = found ? (foundIndex + 1) : accounts.length;
        linearStepsEl.textContent = linearSteps;

        // Calculation time saved
        const savings = Math.round(((linearSteps - binarySteps) / linearSteps) * 100);
        timeSavedEl.textContent = found ? `${savings}% More Efficient` : 'Logarithmic Advantage';

        if (found) {
            setTimeout(() => {
                overlay.style.display = 'none';
            }, 1000);
        }
    }

    startBtn.addEventListener('click', () => {
        const val = parseInt(searchInput.value);
        if (isNaN(val)) {
            alert('Please enter a valid account number');
            return;
        }
        binarySearch(val);
    });

    regenerateBtn.addEventListener('click', generateData);
    dataSizeSelect.addEventListener('change', generateData);

    // Initial load
    generateData();
});
