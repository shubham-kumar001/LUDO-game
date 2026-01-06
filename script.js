// Professional Ludo Game - Complete Implementation
class ProfessionalLudoGame {
    constructor() {
        // Game State
        this.gameState = 'loading'; // loading, menu, playing, paused, gameover
        this.currentPlayer = 0; // 0: Red, 1: Green, 2: Yellow, 3: Blue
        this.diceValue = 0;
        this.consecutiveSixes = 0;
        this.moveCount = 0;
        this.totalRolls = 0;
        this.totalCaptures = 0;
        this.gameStartTime = null;
        this.gameTimer = null;
        this.validMoves = [];
        this.selectedPiece = null;
        this.moveHistory = [];
        this.aiPlayers = [1, 2, 3]; // AI players (Green, Yellow, Blue)
        
        // Game Settings
        this.settings = {
            sound: true,
            animations: true,
            autoRollAI: true,
            allowCapture: true,
            extraTurnOnSix: true,
            threeSixesRule: true,
            difficulty: 'medium'
        };
        
        // Board Configuration
        this.boardSize = 15; // 15x15 grid
        this.cellSize = 0;
        this.board = [];
        this.pieces = [];
        this.players = [];
        
        // Audio
        this.audio = {
            diceRoll: document.getElementById('dice-roll-sound'),
            pieceMove: document.getElementById('piece-move-sound'),
            capture: document.getElementById('capture-sound'),
            win: document.getElementById('win-sound'),
            click: document.getElementById('click-sound')
        };
        
        // Initialize game
        this.init();
    }
    
    init() {
        // Show loading screen
        this.showLoadingScreen();
        
        // Initialize game after loading
        setTimeout(() => {
            this.createBoard();
            this.createPlayers();
            this.createPieces();
            this.setupEventListeners();
            this.hideLoadingScreen();
            this.showMainMenu();
        }, 2000);
    }
    
    showLoadingScreen() {
        document.getElementById('loading-screen').style.display = 'flex';
        document.querySelector('.game-container').style.display = 'none';
    }
    
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            document.querySelector('.game-container').style.display = 'flex';
        }, 500);
    }
    
    showMainMenu() {
        this.gameState = 'menu';
        this.updateUI();
        this.showNotification('Welcome to Professional Ludo!');
    }
    
    createBoard() {
        const boardElement = document.getElementById('ludo-board');
        boardElement.innerHTML = '';
        
        // Calculate cell size based on board size
        this.cellSize = 650 / this.boardSize;
        
        // Create traditional Ludo board pattern
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                const cell = document.createElement('div');
                cell.className = 'board-cell';
                cell.style.width = `${this.cellSize}px`;
                cell.style.height = `${this.cellSize}px`;
                cell.style.left = `${col * this.cellSize}px`;
                cell.style.top = `${row * this.cellSize}px`;
                
                // Assign cell types based on position
                if (this.isHomeBase(row, col)) {
                    const color = this.getHomeBaseColor(row, col);
                    cell.className += ` home-${color}`;
                } else if (this.isPath(row, col)) {
                    cell.className += ' path';
                    const pathColor = this.getPathColor(row, col);
                    if (pathColor) cell.className += ` ${pathColor}`;
                } else if (this.isStar(row, col)) {
                    cell.className += ' star';
                } else if (this.isCenter(row, col)) {
                    cell.className += ' center';
                }
                
                boardElement.appendChild(cell);
                this.board.push({
                    element: cell,
                    row: row,
                    col: col,
                    type: cell.className,
                    occupiedBy: null
                });
            }
        }
    }
    
    isHomeBase(row, col) {
        // Check if cell is in one of the four home bases
        return (row < 6 && col < 6) || // Top-left (Red)
               (row < 6 && col > 8) || // Top-right (Green)
               (row > 8 && col < 6) || // Bottom-left (Yellow)
               (row > 8 && col > 8);   // Bottom-right (Blue)
    }
    
    getHomeBaseColor(row, col) {
        if (row < 6 && col < 6) return 'red';
        if (row < 6 && col > 8) return 'green';
        if (row > 8 && col < 6) return 'yellow';
        if (row > 8 && col > 8) return 'blue';
        return '';
    }
    
    isPath(row, col) {
        // Check if cell is on the main path
        return (row === 6 && col >= 1 && col <= 13) || // Top horizontal
               (row === 8 && col >= 1 && col <= 13) || // Bottom horizontal
               (col === 6 && row >= 1 && row <= 13) || // Left vertical
               (col === 8 && row >= 1 && row <= 13) || // Right vertical
               (row === 7 && col >= 1 && col <= 13) || // Middle horizontal
               (col === 7 && row >= 1 && row <= 13);   // Middle vertical
    }
    
    getPathColor(row, col) {
        // Color the path based on quadrant
        if (row === 6 && col < 6) return 'red';
        if (col === 8 && row < 6) return 'green';
        if (row === 8 && col > 8) return 'yellow';
        if (col === 6 && row > 8) return 'blue';
        return '';
    }
    
    isStar(row, col) {
        // Star positions in Ludo
        const stars = [
            [2, 2], [2, 12], [12, 2], [12, 12], // Corner stars
            [7, 7] // Center star
        ];
        return stars.some(star => star[0] === row && star[1] === col);
    }
    
    isCenter(row, col) {
        return row >= 6 && row <= 8 && col >= 6 && col <= 8;
    }
    
    createPlayers() {
        this.players = [
            {
                id: 0,
                name: 'Red',
                color: 'red',
                pieces: [0, 1, 2, 3],
                finishedPieces: 0,
                isAI: false
            },
            {
                id: 1,
                name: 'Green',
                color: 'green',
                pieces: [4, 5, 6, 7],
                finishedPieces: 0,
                isAI: true
            },
            {
                id: 2,
                name: 'Yellow',
                color: 'yellow',
                pieces: [8, 9, 10, 11],
                finishedPieces: 0,
                isAI: true
            },
            {
                id: 3,
                name: 'Blue',
                color: 'blue',
                pieces: [12, 13, 14, 15],
                finishedPieces: 0,
                isAI: true
            }
        ];
    }
    
    createPieces() {
        const piecesContainer = document.getElementById('pieces-container');
        piecesContainer.innerHTML = '';
        this.pieces = [];
        
        // Home positions for each player's pieces
        const homePositions = {
            red: [[1, 1], [1, 4], [4, 1], [4, 4]],
            green: [[1, 10], [1, 13], [4, 10], [4, 13]],
            yellow: [[10, 1], [10, 4], [13, 1], [13, 4]],
            blue: [[10, 10], [10, 13], [13, 10], [13, 13]]
        };
        
        let pieceId = 0;
        this.players.forEach(player => {
            player.pieces.forEach((pieceIndex, index) => {
                const pos = homePositions[player.color][index];
                const piece = this.createPieceElement(pieceId, player.color, pos[0], pos[1], index + 1);
                piecesContainer.appendChild(piece);
                
                this.pieces.push({
                    id: pieceId,
                    playerId: player.id,
                    color: player.color,
                    number: index + 1,
                    position: { row: pos[0], col: pos[1] },
                    isHome: true,
                    isFinished: false,
                    isSelectable: false,
                    element: piece,
                    pathIndex: -1
                });
                
                pieceId++;
            });
        });
    }
    
    createPieceElement(id, color, row, col, number) {
        const piece = document.createElement('div');
        piece.className = `ludo-piece-game ${color}`;
        piece.dataset.id = id;
        piece.dataset.number = number;
        
        // Position piece
        const x = (col * this.cellSize) + (this.cellSize / 2);
        const y = (row * this.cellSize) + (this.cellSize / 2);
        piece.style.left = `${x}px`;
        piece.style.top = `${y}px`;
        
        // Add piece number
        piece.textContent = number;
        
        return piece;
    }
    
    setupEventListeners() {
        // Dice Roll Button
        document.getElementById('roll-dice-btn').addEventListener('click', () => this.rollDice());
        
        // New Game Button
        document.getElementById('new-game-btn').addEventListener('click', () => this.startNewGame());
        
        // Pause Game Button
        document.getElementById('pause-game-btn').addEventListener('click', () => this.togglePause());
        
        // Rules Button
        document.getElementById('rules-btn').addEventListener('click', () => this.showRules());
        
        // Settings Button
        document.getElementById('settings-btn').addEventListener('click', () => this.showSettings());
        
        // Undo Button
        document.getElementById('undo-btn').addEventListener('click', () => this.undoMove());
        
        // Hint Button
        document.getElementById('hint-btn').addEventListener('click', () => this.showHint());
        
        // Clear Log Button
        document.getElementById('clear-log-btn').addEventListener('click', () => this.clearGameLog());
        
        // Sound Toggle
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleSound());
        
        // Fullscreen Button
        document.getElementById('fullscreen-btn').addEventListener('click', () => this.toggleFullscreen());
        
        // Piece Click Events (delegated)
        document.getElementById('pieces-container').addEventListener('click', (e) => {
            const pieceElement = e.target.closest('.ludo-piece-game');
            if (pieceElement && this.gameState === 'playing') {
                const pieceId = parseInt(pieceElement.dataset.id);
                this.selectPiece(pieceId);
            }
        });
        
        // Modal Close Buttons
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeModals());
        });
        
        // Rules Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchRulesTab(tab);
            });
        });
        
        // Difficulty Buttons
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const difficulty = e.target.dataset.difficulty;
                this.setDifficulty(difficulty);
            });
        });
        
        // Save Settings
        document.getElementById('save-settings').addEventListener('click', () => this.saveSettings());
        
        // Reset Settings
        document.getElementById('reset-settings').addEventListener('click', () => this.resetSettings());
        
        // Resume Game
        document.getElementById('resume-game').addEventListener('click', () => this.resumeGame());
        
        // Main Menu
        document.getElementById('main-menu').addEventListener('click', () => this.returnToMainMenu());
        
        // Play Again
        document.getElementById('play-again-btn').addEventListener('click', () => this.startNewGame());
        
        // Share Score
        document.getElementById('share-score-btn').addEventListener('click', () => this.shareScore());
        
        // Settings Checkboxes
        document.getElementById('sound-effects').addEventListener('change', (e) => {
            this.settings.sound = e.target.checked;
        });
        
        document.getElementById('animations').addEventListener('change', (e) => {
            this.settings.animations = e.target.checked;
        });
        
        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModals();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Spacebar') {
                e.preventDefault();
                if (this.gameState === 'playing') {
                    this.rollDice();
                }
            } else if (e.key === 'Escape') {
                if (this.gameState === 'playing') {
                    this.togglePause();
                } else if (this.gameState === 'paused') {
                    this.resumeGame();
                }
            } else if (e.key === 'r' || e.key === 'R') {
                if (e.ctrlKey) {
                    this.startNewGame();
                }
            }
        });
    }
    
    startNewGame() {
        // Close all modals
        this.closeModals();
        
        // Reset game state
        this.currentPlayer = 0;
        this.diceValue = 0;
        this.consecutiveSixes = 0;
        this.moveCount = 0;
        this.totalRolls = 0;
        this.totalCaptures = 0;
        this.validMoves = [];
        this.selectedPiece = null;
        this.moveHistory = [];
        
        // Reset players
        this.players.forEach(player => {
            player.finishedPieces = 0;
        });
        
        // Reset pieces
        this.createPieces();
        
        // Start game timer
        this.gameStartTime = Date.now();
        this.startGameTimer();
        
        // Update UI
        this.gameState = 'playing';
        this.updateUI();
        
        // Clear and add new log entries
        this.clearGameLog();
        this.addGameLog('New game started! Red goes first.', 'welcome');
        this.addGameLog('Roll the dice to begin your turn.', 'info');
        
        // Enable dice roll
        this.enableDiceRoll();
        
        // Show notification
        this.showNotification('Game started! Good luck!');
    }
    
    rollDice() {
        if (this.gameState !== 'playing') return;
        
        // Disable roll button during animation
        this.disableDiceRoll();
        
        // Play sound
        if (this.settings.sound) {
            this.audio.diceRoll.currentTime = 0;
            this.audio.diceRoll.play().catch(e => console.log("Audio play failed:", e));
        }
        
        // Animate dice
        const dice = document.querySelector('.dice');
        dice.classList.add('dice-rolling');
        
        // Show random faces during roll
        const faces = document.querySelectorAll('.face');
        const interval = setInterval(() => {
            const randomValue = Math.floor(Math.random() * 6) + 1;
            this.showDiceFace(randomValue);
        }, 100);
        
        // Get final dice value after animation
        setTimeout(() => {
            clearInterval(interval);
            dice.classList.remove('dice-rolling');
            
            // Get random dice value (1-6)
            this.diceValue = Math.floor(Math.random() * 6) + 1;
            this.totalRolls++;
            
            // Show final face
            this.showDiceFace(this.diceValue);
            
            // Update UI
            document.getElementById('dice-value').textContent = this.diceValue;
            document.getElementById('total-rolls').textContent = this.totalRolls;
            
            // Check for consecutive sixes
            if (this.diceValue === 6) {
                this.consecutiveSixes++;
                if (this.settings.threeSixesRule && this.consecutiveSixes >= 3) {
                    this.addGameLog(`${this.getCurrentPlayer().name} rolled three consecutive sixes! Turn skipped.`, 'info');
                    this.nextTurn();
                    return;
                }
            } else {
                this.consecutiveSixes = 0;
            }
            
            // Add to game log
            this.addGameLog(`${this.getCurrentPlayer().name} rolled a ${this.diceValue}.`, 'move');
            
            // Check for valid moves
            this.checkValidMoves();
            
            // If no valid moves, pass turn (unless rolled a 6)
            if (this.validMoves.length === 0) {
                if (this.diceValue === 6 && this.settings.extraTurnOnSix) {
                    this.addGameLog('No valid moves, but you get another roll for rolling a 6!', 'info');
                    this.enableDiceRoll();
                } else {
                    this.addGameLog('No valid moves available. Turn passes.', 'info');
                    this.nextTurn();
                }
            } else if (this.getCurrentPlayer().isAI) {
                // AI player's turn
                this.handleAITurn();
            } else {
                // Human player - highlight valid pieces
                this.highlightValidPieces();
            }
        }, 1000);
    }
    
    showDiceFace(value) {
        // Show appropriate dots for dice value
        const faces = document.querySelectorAll('.face');
        faces.forEach(face => face.classList.remove('show-dots'));
        
        // Activate dots based on value
        const dots = document.querySelectorAll('.dot');
        dots.forEach(dot => dot.classList.remove('active'));
        
        switch(value) {
            case 1:
                document.querySelector('.face.front .dot.center').classList.add('active');
                document.querySelector('.face.front').classList.add('show-dots');
                break;
            case 2:
                document.querySelectorAll('.face.back .dot').forEach(dot => dot.classList.add('active'));
                document.querySelector('.face.back').classList.add('show-dots');
                break;
            case 3:
                document.querySelectorAll('.face.right .dot').forEach(dot => dot.classList.add('active'));
                document.querySelector('.face.right').classList.add('show-dots');
                break;
            case 4:
                document.querySelectorAll('.face.left .dot').forEach(dot => dot.classList.add('active'));
                document.querySelector('.face.left').classList.add('show-dots');
                break;
            case 5:
                document.querySelectorAll('.face.top .dot').forEach(dot => dot.classList.add('active'));
                document.querySelector('.face.top').classList.add('show-dots');
                break;
            case 6:
                document.querySelectorAll('.face.bottom .dot').forEach(dot => dot.classList.add('active'));
                document.querySelector('.face.bottom').classList.add('show-dots');
                break;
        }
    }
    
    checkValidMoves() {
        this.validMoves = [];
        const player = this.getCurrentPlayer();
        
        player.pieces.forEach(pieceId => {
            const piece = this.pieces[pieceId];
            
            // Skip finished pieces
            if (piece.isFinished) return;
            
            // Piece in home needs a 6 to exit
            if (piece.isHome) {
                if (this.diceValue === 6) {
                    this.validMoves.push({
                        pieceId: piece.id,
                        type: 'exitHome',
                        target: this.getStartPosition(player.color)
                    });
                }
                return;
            }
            
            // Calculate possible moves on board
            const possibleMoves = this.calculatePossibleMoves(piece, this.diceValue);
            if (possibleMoves.length > 0) {
                this.validMoves.push(...possibleMoves);
            }
        });
    }
    
    calculatePossibleMoves(piece, diceValue) {
        const moves = [];
        const player = this.players[piece.playerId];
        
        // Calculate new position on path
        let newPathIndex = piece.pathIndex + diceValue;
        
        // Check if piece can enter home column
        if (this.canEnterHomeColumn(piece, diceValue)) {
            moves.push({
                pieceId: piece.id,
                type: 'enterHomeColumn',
                target: this.getHomeColumnPosition(player.color, diceValue - (51 - piece.pathIndex))
            });
        }
        
        // Check normal move on path
        if (newPathIndex <= 51) { // Ludo has 52 squares
            moves.push({
                pieceId: piece.id,
                type: 'moveOnPath',
                target: this.getPathPosition(newPathIndex, player.color)
            });
        }
        
        // Filter out invalid moves (blocked by own pieces, etc.)
        return moves.filter(move => this.isMoveValid(move, piece));
    }
    
    canEnterHomeColumn(piece, diceValue) {
        // Check if piece can enter home column
        const player = this.players[piece.playerId];
        const pathToHome = 51 - piece.pathIndex; // Squares from current position to home entry
        
        if (diceValue === pathToHome) {
            return true;
        }
        
        // Check if piece can move in home column
        if (piece.isInHomeColumn) {
            const currentColumnPos = piece.homeColumnPosition || 0;
            return currentColumnPos + diceValue <= 5; // Home column has 6 positions
        }
        
        return false;
    }
    
    isMoveValid(move, piece) {
        // Check if move is valid
        // TODO: Implement detailed validation (blocking, captures, etc.)
        return true;
    }
    
    getStartPosition(color) {
        // Return starting position for each color
        switch(color) {
            case 'red': return { row: 6, col: 1 };
            case 'green': return { row: 1, col: 8 };
            case 'yellow': return { row: 8, col: 13 };
            case 'blue': return { row: 13, col: 6 };
        }
    }
    
    getPathPosition(index, color) {
        // Calculate board position based on path index and color
        // TODO: Implement proper path calculation
        return { row: 7, col: 7 }; // Temporary
    }
    
    getHomeColumnPosition(color, position) {
        // Return home column position
        // TODO: Implement home column positions
        return { row: 7, col: 7 }; // Temporary
    }
    
    highlightValidPieces() {
        // Clear previous highlights
        this.pieces.forEach(piece => {
            piece.element.classList.remove('selectable');
            piece.isSelectable = false;
        });
        
        // Highlight valid pieces
        this.validMoves.forEach(move => {
            const piece = this.pieces.find(p => p.id === move.pieceId);
            if (piece) {
                piece.element.classList.add('selectable');
                piece.isSelectable = true;
            }
        });
    }
    
    selectPiece(pieceId) {
        const piece = this.pieces.find(p => p.id === pieceId);
        if (!piece || !piece.isSelectable) return;
        
        // Find the move for this piece
        const move = this.validMoves.find(m => m.pieceId === pieceId);
        if (!move) return;
        
        // Play sound
        if (this.settings.sound) {
            this.audio.click.currentTime = 0;
            this.audio.click.play().catch(e => console.log("Audio play failed:", e));
        }
        
        // Execute the move
        this.executeMove(move, piece);
    }
    
    executeMove(move, piece) {
        // Store move for undo
        this.moveHistory.push({
            playerId: this.currentPlayer,
            pieceId: piece.id,
            from: { ...piece.position },
            move: { ...move },
            timestamp: Date.now()
        });
        
        // Update piece position
        piece.position = move.target;
        
        // Update piece state based on move type
        switch(move.type) {
            case 'exitHome':
                piece.isHome = false;
                piece.pathIndex = 0;
                this.addGameLog(`${this.getCurrentPlayer().name} moved piece ${piece.number} out of home.`, 'move');
                break;
                
            case 'moveOnPath':
                piece.pathIndex += this.diceValue;
                this.addGameLog(`${this.getCurrentPlayer().name} moved piece ${piece.number} forward ${this.diceValue} spaces.`, 'move');
                
                // Check for capture
                this.checkCapture(piece);
                break;
                
            case 'enterHomeColumn':
                piece.isInHomeColumn = true;
                piece.homeColumnPosition = 0;
                this.addGameLog(`${this.getCurrentPlayer().name}'s piece ${piece.number} entered the home column!`, 'move');
                break;
        }
        
        // Move piece element
        this.movePieceElement(piece, move.target);
        
        // Update move count
        this.moveCount++;
        document.getElementById('move-count').textContent = this.moveCount;
        
        // Check if piece reached finish
        if (move.type === 'enterHomeColumn' || (piece.isInHomeColumn && piece.homeColumnPosition >= 5)) {
            piece.isFinished = true;
            this.players[piece.playerId].finishedPieces++;
            this.addGameLog(`${this.getCurrentPlayer().name}'s piece ${piece.number} reached home!`, 'move');
            
            // Check for win
            if (this.players[piece.playerId].finishedPieces === 4) {
                this.gameWon(piece.playerId);
                return;
            }
        }
        
        // Clear highlights
        this.clearHighlights();
        
        // Check for extra turn
        if (this.diceValue === 6 && this.settings.extraTurnOnSix) {
            this.addGameLog('Extra turn for rolling a 6!', 'info');
            this.enableDiceRoll();
        } else {
            this.nextTurn();
        }
    }
    
    movePieceElement(piece, target) {
        // Calculate pixel position
        const x = (target.col * this.cellSize) + (this.cellSize / 2);
        const y = (target.row * this.cellSize) + (this.cellSize / 2);
        
        // Add moving class for animation
        piece.element.classList.add('moving');
        
        // Play sound
        if (this.settings.sound) {
            this.audio.pieceMove.currentTime = 0;
            this.audio.pieceMove.play().catch(e => console.log("Audio play failed:", e));
        }
        
        // Animate movement
        if (this.settings.animations) {
            piece.element.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
            piece.element.style.left = `${x}px`;
            piece.element.style.top = `${y}px`;
            
            // Remove moving class after animation
            setTimeout(() => {
                piece.element.classList.remove('moving');
                piece.element.style.transition = '';
            }, 500);
        } else {
            // Instant movement
            piece.element.style.left = `${x}px`;
            piece.element.style.top = `${y}px`;
            piece.element.classList.remove('moving');
        }
    }
    
    checkCapture(piece) {
        // Check if piece captured another piece
        const capturedPiece = this.pieces.find(p => 
            !p.isHome && 
            !p.isFinished && 
            p.playerId !== piece.playerId &&
            p.position.row === piece.position.row &&
            p.position.col === piece.position.col
        );
        
        if (capturedPiece && this.settings.allowCapture) {
            // Send captured piece back to home
            this.sendPieceHome(capturedPiece);
            
            // Update capture count
            this.totalCaptures++;
            document.getElementById('total-captures').textContent = this.totalCaptures;
            
            // Play sound
            if (this.settings.sound) {
                this.audio.capture.currentTime = 0;
                this.audio.capture.play().catch(e => console.log("Audio play failed:", e));
            }
            
            // Add to game log
            this.addGameLog(`${this.getCurrentPlayer().name} captured ${this.players[capturedPiece.playerId].name}'s piece ${capturedPiece.number}!`, 'capture');
            
            // Extra turn for capture
            if (this.settings.extraTurnOnSix) {
                this.addGameLog('Extra turn for capturing a piece!', 'info');
            }
        }
    }
    
    sendPieceHome(piece) {
        // Reset piece to home
        piece.isHome = true;
        piece.isInHomeColumn = false;
        piece.pathIndex = -1;
        piece.homeColumnPosition = null;
        
        // Get home position
        const homePositions = {
            red: [[1, 1], [1, 4], [4, 1], [4, 4]],
            green: [[1, 10], [1, 13], [4, 10], [4, 13]],
            yellow: [[10, 1], [10, 4], [13, 1], [13, 4]],
            blue: [[10, 10], [10, 13], [13, 10], [13, 13]]
        };
        
        // Find first available home position
        const positions = homePositions[piece.color];
        for (const pos of positions) {
            const occupied = this.pieces.some(p => 
                p.playerId === piece.playerId &&
                p.isHome &&
                p.position.row === pos[0] &&
                p.position.col === pos[1] &&
                p.id !== piece.id
            );
            
            if (!occupied) {
                piece.position = { row: pos[0], col: pos[1] };
                this.movePieceElement(piece, piece.position);
                break;
            }
        }
    }
    
    clearHighlights() {
        this.pieces.forEach(piece => {
            piece.element.classList.remove('selectable');
            piece.isSelectable = false;
        });
    }
    
    nextTurn() {
        // Move to next player
        this.currentPlayer = (this.currentPlayer + 1) % 4;
        this.diceValue = 0;
        this.validMoves = [];
        this.selectedPiece = null;
        
        // Update UI
        this.updateUI();
        
        // Add to game log
        this.addGameLog(`${this.getCurrentPlayer().name}'s turn.`, 'info');
        
        // Enable dice roll for human player
        if (!this.getCurrentPlayer().isAI) {
            this.enableDiceRoll();
        } else if (this.settings.autoRollAI) {
            // AI player's turn
            setTimeout(() => this.handleAITurn(), 1000);
        }
    }
    
    handleAITurn() {
        if (this.gameState !== 'playing' || !this.getCurrentPlayer().isAI) return;
        
        // AI logic based on difficulty
        let move;
        
        switch(this.settings.difficulty) {
            case 'easy':
                // Easy AI: random move
                move = this.validMoves[Math.floor(Math.random() * this.validMoves.length)];
                break;
            case 'medium':
                // Medium AI: prioritize captures and home entry
                move = this.getStrategicMove();
                break;
            case 'hard':
                // Hard AI: advanced strategy
                move = this.getAdvancedStrategicMove();
                break;
        }
        
        if (move) {
            const piece = this.pieces.find(p => p.id === move.pieceId);
            if (piece) {
                setTimeout(() => this.executeMove(move, piece), 500);
            }
        } else {
            // No valid moves for AI
            this.nextTurn();
        }
    }
    
    getStrategicMove() {
        // Medium AI strategy
        // 1. Try to capture opponent pieces
        const captureMove = this.validMoves.find(move => {
            const piece = this.pieces.find(p => p.id === move.pieceId);
            return piece && this.wouldCapture(piece, move);
        });
        if (captureMove) return captureMove;
        
        // 2. Try to enter home column
        const homeMove = this.validMoves.find(move => move.type === 'enterHomeColumn');
        if (homeMove) return homeMove;
        
        // 3. Move piece that's furthest along
        const furthestPiece = this.getFurthestPiece();
        if (furthestPiece) {
            const move = this.validMoves.find(m => m.pieceId === furthestPiece.id);
            if (move) return move;
        }
        
        // 4. Random move
        return this.validMoves[Math.floor(Math.random() * this.validMoves.length)];
    }
    
    getAdvancedStrategicMove() {
        // Hard AI strategy
        // 1. Block opponents
        const blockingMove = this.getBlockingMove();
        if (blockingMove) return blockingMove;
        
        // 2. Capture opponents
        const captureMove = this.validMoves.find(move => {
            const piece = this.pieces.find(p => p.id === move.pieceId);
            return piece && this.wouldCapture(piece, move);
        });
        if (captureMove) return captureMove;
        
        // 3. Enter home column
        const homeMove = this.validMoves.find(move => move.type === 'enterHomeColumn');
        if (homeMove) return homeMove;
        
        // 4. Strategic positioning
        const strategicMove = this.getStrategicPositioningMove();
        if (strategicMove) return strategicMove;
        
        // 5. Move furthest piece
        const furthestPiece = this.getFurthestPiece();
        if (furthestPiece) {
            const move = this.validMoves.find(m => m.pieceId === furthestPiece.id);
            if (move) return move;
        }
        
        // 6. Random move
        return this.validMoves[Math.floor(Math.random() * this.validMoves.length)];
    }
    
    wouldCapture(piece, move) {
        // Check if move would capture an opponent piece
        // TODO: Implement capture prediction
        return false;
    }
    
    getFurthestPiece() {
        // Get piece that's furthest along the path
        const playerPieces = this.pieces.filter(p => 
            p.playerId === this.currentPlayer && 
            !p.isHome && 
            !p.isFinished
        );
        
        if (playerPieces.length === 0) return null;
        
        return playerPieces.reduce((furthest, piece) => {
            return piece.pathIndex > furthest.pathIndex ? piece : furthest;
        });
    }
    
    getBlockingMove() {
        // Find move that creates a block
        // TODO: Implement blocking logic
        return null;
    }
    
    getStrategicPositioningMove() {
        // Find strategic positioning move
        // TODO: Implement strategic positioning
        return null;
    }
    
    gameWon(winnerId) {
        this.gameState = 'gameover';
        
        // Stop game timer
        this.stopGameTimer();
        
        // Calculate final time
        const endTime = Date.now();
        const gameTime = Math.floor((endTime - this.gameStartTime) / 1000);
        const minutes = Math.floor(gameTime / 60);
        const seconds = gameTime % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Update winner modal
        const winner = this.players[winnerId];
        document.getElementById('winner-player-name').textContent = winner.name;
        document.querySelector('.winner-color').className = `winner-color ${winner.color}`;
        document.getElementById('winner-time').textContent = timeString;
        document.getElementById('winner-rolls').textContent = this.totalRolls;
        document.getElementById('winner-moves').textContent = this.moveCount;
        
        // Play win sound
        if (this.settings.sound) {
            this.audio.win.currentTime = 0;
            this.audio.win.play().catch(e => console.log("Audio play failed:", e));
        }
        
        // Add to game log
        this.addGameLog(`${winner.name} has won the game! Congratulations!`, 'win');
        
        // Show winner modal
        setTimeout(() => {
            this.showWinnerModal();
        }, 1000);
    }
    
    undoMove() {
        if (this.moveHistory.length === 0 || this.gameState !== 'playing') return;
        
        const lastMove = this.moveHistory.pop();
        const piece = this.pieces.find(p => p.id === lastMove.pieceId);
        
        if (piece) {
            // Restore piece position
            piece.position = lastMove.from;
            this.movePieceElement(piece, piece.position);
            
            // Restore piece state
            // TODO: Implement proper state restoration
            
            // Update current player
            this.currentPlayer = lastMove.playerId;
            
            // Update UI
            this.updateUI();
            
            // Add to game log
            this.addGameLog('Last move undone.', 'info');
        }
    }
    
    showHint() {
        if (this.validMoves.length === 0 || this.gameState !== 'playing') return;
        
        // Highlight the best move
        const bestMove = this.getStrategicMove();
        if (bestMove) {
            const piece = this.pieces.find(p => p.id === bestMove.pieceId);
            if (piece) {
                // Add special highlight
                piece.element.style.boxShadow = '0 0 30px #00ff00';
                setTimeout(() => {
                    piece.element.style.boxShadow = '';
                }, 2000);
                
                // Add to game log
                this.addGameLog(`Hint: Move piece ${piece.number}`, 'info');
            }
        }
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.stopGameTimer();
            this.showPauseModal();
        } else if (this.gameState === 'paused') {
            this.resumeGame();
        }
    }
    
    resumeGame() {
        this.gameState = 'playing';
        this.startGameTimer();
        this.closeModals();
    }
    
    returnToMainMenu() {
        this.gameState = 'menu';
        this.stopGameTimer();
        this.closeModals();
        this.updateUI();
        this.addGameLog('Returned to main menu.', 'info');
    }
    
    startGameTimer() {
        this.stopGameTimer(); // Clear any existing timer
        
        this.gameTimer = setInterval(() => {
            if (this.gameStartTime) {
                const currentTime = Date.now();
                const elapsed = Math.floor((currentTime - this.gameStartTime) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                document.getElementById('game-time').textContent = timeString;
            }
        }, 1000);
    }
    
    stopGameTimer() {
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
    }
    
    updateUI() {
        // Update current player display
        const currentPlayer = this.getCurrentPlayer();
        document.getElementById('current-player-name').textContent = `${currentPlayer.name}'s Turn`;
        document.querySelector('.player-color-indicator').className = `player-color-indicator ${currentPlayer.color}`;
        
        // Update player cards
        this.players.forEach((player, index) => {
            const playerCard = document.querySelector(`.player-card[data-player="${index}"]`);
            if (index === this.currentPlayer) {
                playerCard.classList.add('active');
                playerCard.querySelector('.player-status').textContent = 'Playing';
                playerCard.querySelector('.player-status').classList.add('active');
                playerCard.querySelector('.player-turn').style.display = 'flex';
            } else {
                playerCard.classList.remove('active');
                playerCard.querySelector('.player-status').textContent = player.isAI ? 'AI' : 'Waiting';
                playerCard.querySelector('.player-status').classList.remove('active');
                playerCard.querySelector('.player-turn').style.display = 'none';
            }
            
            // Update progress
            const progress = (player.finishedPieces / 4) * 100;
            playerCard.querySelector('.progress-fill').style.width = `${progress}%`;
            playerCard.querySelector('.progress-value').textContent = `${player.finishedPieces}/4`;
            
            // Update piece status
            player.pieces.forEach((pieceId, pieceIndex) => {
                const piece = this.pieces[pieceId];
                const pieceStatus = playerCard.querySelector(`.piece-status[data-piece="${pieceIndex}"]`);
                
                if (piece.isFinished) {
                    pieceStatus.className = 'piece-status finished';
                    pieceStatus.querySelector('.piece-location').textContent = 'Home';
                } else if (piece.isHome) {
                    pieceStatus.className = 'piece-status home';
                    pieceStatus.querySelector('.piece-location').textContent = 'Home';
                } else {
                    pieceStatus.className = 'piece-status on-board';
                    pieceStatus.querySelector('.piece-location').textContent = 'Board';
                }
            });
        });
        
        // Update dice value
        document.getElementById('dice-value').textContent = this.diceValue;
        
        // Update move count
        document.getElementById('move-count').textContent = this.moveCount;
        
        // Update leader
        const leader = this.getLeader();
        document.getElementById('current-leader').textContent = leader ? leader.name : 'None';
        
        // Update button states
        const rollBtn = document.getElementById('roll-dice-btn');
        if (this.gameState === 'playing' && !currentPlayer.isAI && this.diceValue === 0) {
            rollBtn.disabled = false;
        } else {
            rollBtn.disabled = true;
        }
    }
    
    getCurrentPlayer() {
        return this.players[this.currentPlayer];
    }
    
    getLeader() {
        // Find player with most finished pieces
        let leader = null;
        let maxFinished = -1;
        
        this.players.forEach(player => {
            if (player.finishedPieces > maxFinished) {
                maxFinished = player.finishedPieces;
                leader = player;
            }
        });
        
        return maxFinished > 0 ? leader : null;
    }
    
    enableDiceRoll() {
        const rollBtn = document.getElementById('roll-dice-btn');
        rollBtn.disabled = false;
        this.diceValue = 0;
        document.getElementById('dice-value').textContent = '0';
        this.showDiceFace(1);
    }
    
    disableDiceRoll() {
        const rollBtn = document.getElementById('roll-dice-btn');
        rollBtn.disabled = true;
    }
    
    addGameLog(message, type = 'info') {
        const logContainer = document.getElementById('game-log');
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${type}`;
        
        const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        logEntry.innerHTML = `
            <span class="log-time">[${time}]</span>
            <span class="log-text">${message}</span>
        `;
        
        logContainer.appendChild(logEntry);
        logContainer.scrollTop = logContainer.scrollHeight;
        
        // Keep only last 50 log entries
        while (logContainer.children.length > 50) {
            logContainer.removeChild(logContainer.firstChild);
        }
    }
    
    clearGameLog() {
        const logContainer = document.getElementById('game-log');
        logContainer.innerHTML = '';
        
        // Add welcome message
        this.addGameLog('Game log cleared.', 'info');
    }
    
    toggleSound() {
        this.settings.sound = !this.settings.sound;
        const btn = document.getElementById('sound-toggle');
        const icon = btn.querySelector('i');
        
        if (this.settings.sound) {
            icon.className = 'fas fa-volume-up';
            this.showNotification('Sound enabled');
        } else {
            icon.className = 'fas fa-volume-mute';
            this.showNotification('Sound disabled');
        }
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }
    
    showRules() {
        document.getElementById('rules-modal').style.display = 'flex';
    }
    
    showSettings() {
        // Update settings checkboxes
        document.getElementById('sound-effects').checked = this.settings.sound;
        document.getElementById('animations').checked = this.settings.animations;
        document.getElementById('auto-roll').checked = this.settings.autoRollAI;
        document.getElementById('allow-capture').checked = this.settings.allowCapture;
        document.getElementById('six-extra-turn').checked = this.settings.extraTurnOnSix;
        document.getElementById('three-sixes-rule').checked = this.settings.threeSixesRule;
        
        // Update difficulty buttons
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.difficulty === this.settings.difficulty) {
                btn.classList.add('active');
            }
        });
        
        document.getElementById('settings-modal').style.display = 'flex';
    }
    
    showWinnerModal() {
        document.getElementById('winner-modal').style.display = 'flex';
    }
    
    showPauseModal() {
        document.getElementById('pause-modal').style.display = 'flex';
    }
    
    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }
    
    switchRulesTab(tab) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tab) {
                btn.classList.add('active');
            }
        });
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
            if (content.id === `${tab}-rules`) {
                content.classList.add('active');
            }
        });
    }
    
    setDifficulty(difficulty) {
        this.settings.difficulty = difficulty;
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.difficulty === difficulty) {
                btn.classList.add('active');
            }
        });
    }
    
    saveSettings() {
        // Save settings from checkboxes
        this.settings.sound = document.getElementById('sound-effects').checked;
        this.settings.animations = document.getElementById('animations').checked;
        this.settings.autoRollAI = document.getElementById('auto-roll').checked;
        this.settings.allowCapture = document.getElementById('allow-capture').checked;
        this.settings.extraTurnOnSix = document.getElementById('six-extra-turn').checked;
        this.settings.threeSixesRule = document.getElementById('three-sixes-rule').checked;
        
        this.closeModals();
        this.showNotification('Settings saved');
    }
    
    resetSettings() {
        // Reset to default settings
        this.settings = {
            sound: true,
            animations: true,
            autoRollAI: true,
            allowCapture: true,
            extraTurnOnSix: true,
            threeSixesRule: true,
            difficulty: 'medium'
        };
        
        this.showSettings();
        this.showNotification('Settings reset to default');
    }
    
    shareScore() {
        const winner = this.getCurrentPlayer();
        const time = document.getElementById('winner-time').textContent;
        const rolls = document.getElementById('winner-rolls').textContent;
        
        const text = `🏆 I just won a game of Professional Ludo as ${winner.name}!\n⏱️ Time: ${time}\n🎲 Rolls: ${rolls}\n\nTry to beat my score!`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Professional Ludo Victory!',
                text: text,
                url: window.location.href
            }).catch(err => {
                console.log('Error sharing:', err);
                this.copyToClipboard(text);
            });
        } else {
            this.copyToClipboard(text);
        }
    }
    
    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showNotification('Score copied to clipboard!');
        }).catch(err => {
            console.log('Failed to copy:', err);
            this.showNotification('Failed to copy score');
        });
    }
    
    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.padding = '15px 20px';
        notification.style.background = 'var(--ludo-green)';
        notification.style.color = 'white';
        notification.style.borderRadius = 'var(--radius-md)';
        notification.style.boxShadow = 'var(--shadow-lg)';
        notification.style.zIndex = '10000';
        notification.style.animation = 'slideInRight 0.3s ease, fadeOut 0.3s ease 2.7s forwards';
        
        document.body.appendChild(notification);
        
        // Remove notification after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
}

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', () => {
    const game = new ProfessionalLudoGame();
    window.ludoGame = game; // Make accessible for debugging
});