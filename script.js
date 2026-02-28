const cells = document.querySelectorAll('.cell');
const statusText = document.querySelector('.status');
const resetBtn = document.querySelector('.reset-btn');
const modeBtns = document.querySelectorAll('.mode-btn');
let currentPlayer = 'X';
let gameActive = true;
let gameState = ['', '', '', '', '', '', '', '', ''];
let gameMode = 'two-player'; // 'two-player' or 'single-player'

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameState[clickedCellIndex] !== '' || !gameActive) {
        return;
    }

    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.textContent = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());

    checkResult();
}

function checkResult() {
    let roundWon = false;
    for (let i = 0; i < winningConditions.length; i++) {
        const winCondition = winningConditions[i];
        let a = gameState[winCondition[0]];
        let b = gameState[winCondition[1]];
        let c = gameState[winCondition[2]];
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            winCondition.forEach(index => {
                cells[index].classList.add('winner');
            });
            break;
        }
    }

    if (roundWon) {
        statusText.textContent = gameMode === 'single-player' && currentPlayer === 'O' ? 'Computer wins!' : `Player ${currentPlayer} wins!`;
        gameActive = false;
        return;
    }

    let roundDraw = !gameState.includes('');
    if (roundDraw) {
        statusText.textContent = 'Draw!';
        gameActive = false;
        return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusText.textContent = gameMode === 'single-player' ? (currentPlayer === 'X' ? 'Your turn' : 'Computer\'s turn') : `Player ${currentPlayer}'s turn`;

    if (gameMode === 'single-player' && currentPlayer === 'O' && gameActive) {
        setTimeout(computerMove, 500);
    }
}

function resetGame() {
    currentPlayer = 'X';
    gameActive = true;
    gameState = ['', '', '', '', '', '', '', '', ''];
    statusText.textContent = `Player ${currentPlayer}'s turn`;
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'winner');
    });
}

function computerMove() {
    // Simple AI: 1. Win if possible, 2. Block player win, 3. Take center, 4. Take corner, 5. Random
    let move = findBestMove('O'); // Try to win
    if (move === -1) {
        move = findBestMove('X'); // Block player
    }
    if (move === -1) {
        // Take center if available
        if (gameState[4] === '') move = 4;
    }
    if (move === -1) {
        // Take corners
        const corners = [0, 2, 6, 8];
        for (let corner of corners) {
            if (gameState[corner] === '') {
                move = corner;
                break;
            }
        }
    }
    if (move === -1) {
        // Random available cell
        const availableCells = gameState.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
        move = availableCells[Math.floor(Math.random() * availableCells.length)];
    }

    if (move !== -1) {
        gameState[move] = 'O';
        cells[move].textContent = 'O';
        cells[move].classList.add('o');
        checkResult();
    }
}

function findBestMove(player) {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        const values = [gameState[a], gameState[b], gameState[c]];
        const emptyIndex = values.findIndex(val => val === '');
        if (emptyIndex !== -1 && values.filter(val => val === player).length === 2) {
            return condition[emptyIndex];
        }
    }
    return -1;
}

function handleModeChange(event) {
    const selectedMode = event.target.getAttribute('data-mode');
    gameMode = selectedMode;

    // Update button styles
    modeBtns.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Reset game when mode changes
    resetGame();
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
modeBtns.forEach(btn => btn.addEventListener('click', handleModeChange));
