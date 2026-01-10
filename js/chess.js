// Chess Game (player-only) with FEN/PGN import-export, simple evaluation and hint, and UX tweaks
class ChessGame {
    constructor() {
        this.game = new Chess();
        this.selectedSquare = null;
        this.validMoves = [];
        this.boardFlipped = false;
        this.moveHistory = [];
        this.pieceStyle = 'unicode'; // 'unicode' or 'images' (SVG fallback)

        this.initializeBoard();
        this.attachEventListeners();
        this.updateDisplay();
    }

    initializeBoard() {
        const board = document.getElementById('chessboard');
        board.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                const fileIndex = this.boardFlipped ? 7 - col : col;
                const rankIndex = this.boardFlipped ? row : 7 - row;

                const file = String.fromCharCode(97 + fileIndex);
                const rank = (rankIndex + 1).toString();
                const squareName = file + rank;

                square.className = 'square';
                square.classList.add((row + col) % 2 === 0 ? 'light' : 'dark');
                square.id = squareName;
                square.addEventListener('click', () => this.handleSquareClick(squareName));

                const piece = this.game.get(squareName);
                if (piece) {
                    const span = document.createElement('span');
                    span.className = 'piece';
                    if (piece.color === 'w') span.classList.add('white-piece');

                    if (this.pieceStyle === 'images') {
                        const img = document.createElement('img');
                        img.className = 'piece-img';
                        img.src = this.svgForPiece(piece);
                        img.alt = piece.type;
                        span.appendChild(img);
                    } else {
                        span.textContent = this.getPieceEmoji(piece);
                    }

                    square.appendChild(span);
                }

                board.appendChild(square);
            }
        }

        if (this.moveHistory.length > 0) {
            const last = this.moveHistory[this.moveHistory.length - 1];
            const fromEl = document.getElementById(last.from);
            const toEl = document.getElementById(last.to);
            if (fromEl) fromEl.classList.add('last-move');
            if (toEl) toEl.classList.add('last-move');
        }
    }

    getPieceEmoji(piece) {
        const map = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
        const symbol = map[piece.type] || '';
        return piece.color === 'w' ? symbol.replace('♟', '♙').replace('♞', '♘').replace('♝', '♗').replace('♜', '♖').replace('♛', '♕').replace('♚', '♔') : symbol;
    }

    svgForPiece(piece) {
        // Use local SVG assets for realistic pieces (assets/pieces/<key>.svg)
        const key = (piece.color === 'w' ? 'w' : 'b') + piece.type.toUpperCase();
        return `assets/pieces/${key}.svg`;
    }

    handleSquareClick(squareName) {
        const piece = this.game.get(squareName);

        if (this.validMoves.includes(squareName)) {
            this.makeMove(this.selectedSquare, squareName);
            return;
        }

        if (piece && piece.color === this.game.turn()) {
            this.selectedSquare = squareName;
            this.showValidMoves(squareName);
            return;
        }

        this.selectedSquare = null;
        this.validMoves = [];
        this.initializeBoard();
    }

    showValidMoves(squareName) {
        this.validMoves = [];
        const moves = this.game.moves({ square: squareName, verbose: true });
        this.initializeBoard();
        const sel = document.getElementById(squareName);
        if (sel) sel.classList.add('selected');
        moves.forEach(m => {
            const el = document.getElementById(m.to);
            if (el) el.classList.add('valid-move');
            this.validMoves.push(m.to);
        });
    }

    makeMove(from, to) {
        // Slide animation using a floating clone between squares
        const board = document.getElementById('chessboard');
        const fromEl = document.getElementById(from);
        const toEl = document.getElementById(to);
        const pieceEl = fromEl ? fromEl.querySelector('.piece') : null;
        // capture visual (image src or emoji text)
        let imgSrc = null;
        let emoji = null;
        if (pieceEl) {
            const img = pieceEl.querySelector('.piece-img');
            if (img) imgSrc = img.src;
            else emoji = pieceEl.textContent || '';
        }

        const mv = this.game.move({ from, to, promotion: 'q' });
        if (!mv) return;
        this.moveHistory.push(mv);
        this.selectedSquare = null;
        this.validMoves = [];

        if (!board || !fromEl || !toEl) {
            // fallback: immediate rerender
            this.initializeBoard();
            this.updateDisplay();
            return;
        }

        const boardRect = board.getBoundingClientRect();
        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();

        // create floating element positioned relative to board
        const floating = document.createElement('div');
        floating.className = 'floating-piece';
        floating.style.left = (fromRect.left - boardRect.left) + 'px';
        floating.style.top = (fromRect.top - boardRect.top) + 'px';
        if (imgSrc) {
            const fimg = document.createElement('img');
            fimg.src = imgSrc;
            fimg.className = 'piece-img';
            floating.appendChild(fimg);
        } else {
            const span = document.createElement('span');
            span.className = 'piece';
            span.textContent = emoji || '';
            floating.appendChild(span);
        }

        board.appendChild(floating);

        // compute translation delta
        const dx = (toRect.left - fromRect.left);
        const dy = (toRect.top - fromRect.top);
        // force reflow then transform
        void floating.offsetWidth;
        floating.style.transform = `translate(${dx}px, ${dy}px)`;

        // after animation ends, remove floating and re-render
        const cleanUp = () => {
            if (floating && floating.parentNode) floating.parentNode.removeChild(floating);
            this.initializeBoard();
            this.updateDisplay();
        };

        floating.addEventListener('transitionend', cleanUp, { once: true });
        // safety fallback
        setTimeout(cleanUp, 520);
    }

    flipBoard() {
        this.boardFlipped = !this.boardFlipped;
        this.initializeBoard();
    }

    undoMove() {
        const last = this.game.undo();
        if (last) this.moveHistory.pop();
        this.selectedSquare = null;
        this.validMoves = [];
        this.initializeBoard();
        this.updateDisplay();
    }

    resetBoard() {
        if (!confirm('Are you sure you want to reset the board?')) return;
        this.game.reset();
        this.moveHistory = [];
        this.selectedSquare = null;
        this.validMoves = [];
        this.boardFlipped = false;
        this.initializeBoard();
        this.updateDisplay();
    }

    updateDisplay() {
        document.getElementById('moveCount').textContent = this.moveHistory.length;
        document.getElementById('turnDisplay').textContent = this.game.turn() === 'w' ? 'White' : 'Black';
        this.updateMoveHistory();
        this.updateBoardStatus();
    }

    updateMoveHistory() {
        const historyDiv = document.getElementById('moveHistory');
        if (!historyDiv) return;
        let html = '';
        for (let i = 0; i < this.moveHistory.length; i++) {
            const move = this.moveHistory[i];
            if (i % 2 === 0) html += `<div class="move-item"><span class="move-number">${Math.floor(i / 2) + 1}.</span> `;
            html += `${move.san} `;
            if ((i + 1) % 2 === 0) html += '</div>';
        }
        if (this.moveHistory.length % 2 !== 0) html += '</div>';
        historyDiv.innerHTML = html || '<p style="color:#999">No moves yet</p>';
        historyDiv.scrollTop = historyDiv.scrollHeight;
    }

    updateBoardStatus() {
        const statusDiv = document.getElementById('boardStatus');
        if (!statusDiv) return;
        let s = '';
        if (this.game.isCheckmate()) {
            const winner = this.game.turn() === 'w' ? 'Black' : 'White';
            s = `<p style="color:#d32f2f;font-weight:700">Checkmate! ${winner} wins!</p>`;
        } else if (this.game.isCheck()) s = `<p style="color:#ff9800;font-weight:700">Check!</p>`;
        else if (this.game.isStalemate()) s = `<p>Stalemate - Draw</p>`;
        else s = `<p>${this.game.turn() === 'w' ? 'White' : 'Black'} to move</p><p>Total moves: ${this.moveHistory.length}</p>`;

        statusDiv.innerHTML = s;
        // update eval badges near the board
        const evalScore = this.evaluatePosition(this.game);
        this.updateEvalBadges(evalScore);
    }

    formatEval(score) {
        // score in pawns; format +0.30 or -1.20 or mate
        if (!isFinite(score)) return '—';
        const sign = score > 0 ? '+' : '';
        return `${sign}${(score).toFixed(2)}`;
    }

    updateEvalBadges(score) {
        const top = document.getElementById('evalTop');
        const bottom = document.getElementById('evalBottom');
        if (!top || !bottom) return;
        // score is white-perspective (positive = white advantage)
        const whiteScore = score;
        const blackScore = -score;
        const wText = this.formatEval(whiteScore);
        const bText = this.formatEval(blackScore);

        // apply text
        bottom.textContent = `White ${wText}`;
        top.textContent = `Black ${bText}`;

        // set color classes
        bottom.classList.remove('positive', 'negative', 'neutral');
        top.classList.remove('positive', 'negative', 'neutral');
        if (whiteScore > 0.09) bottom.classList.add('positive');
        else if (whiteScore < -0.09) bottom.classList.add('negative');
        else bottom.classList.add('neutral');

        if (blackScore > 0.09) top.classList.add('positive');
        else if (blackScore < -0.09) top.classList.add('negative');
        else top.classList.add('neutral');

        // reveal badges
        bottom.classList.add('show');
        top.classList.add('show');
    }

    evaluatePosition(gameInstance) {
        // simple material-only evaluator: pawns=1, n/b=3, r=5, q=9
        const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
        const board = gameInstance.board();
        let score = 0;
        for (let r = 0; r < 8; r++) {
            for (let f = 0; f < 8; f++) {
                const p = board[r][f];
                if (!p) continue;
                const v = values[p.type] || 0;
                score += (p.color === 'w' ? v : -v);
            }
        }
        return score; // positive = white advantage in pawns
    }

    getBestHint() {
        const moves = this.game.moves({ verbose: true });
        if (!moves || moves.length === 0) return null;
        let best = null;
        const turn = this.game.turn();
        for (const m of moves) {
            const tmp = new Chess(this.game.fen());
            tmp.move({ from: m.from, to: m.to, promotion: 'q' });
            const sc = this.evaluatePosition(tmp);
            if (!best) best = { move: m, score: sc };
            else {
                if (turn === 'w') {
                    if (sc > best.score) best = { move: m, score: sc };
                } else {
                    if (sc < best.score) best = { move: m, score: sc };
                }
            }
        }
        return best;
    }

    exportFEN() {
        const fen = this.game.fen();
        const input = document.getElementById('fenInput');
        if (input) input.value = fen;
        if (navigator.clipboard) navigator.clipboard.writeText(fen).catch(() => { });
        alert('FEN copied to clipboard');
    }

    importFEN() {
        const input = document.getElementById('fenInput');
        if (!input) return;
        const fen = input.value.trim();
        if (!fen) return alert('Please paste a FEN string first');
        try {
            const ok = this.game.load(fen);
            if (!ok) return alert('Invalid FEN');
            this.moveHistory = this.game.history({ verbose: true });
            this.initializeBoard();
            this.updateDisplay();
        } catch (e) {
            alert('Failed to load FEN');
        }
    }

    exportPGN() {
        const pgn = this.game.pgn();
        const input = document.getElementById('pgnInput');
        if (input) input.value = pgn;
        if (navigator.clipboard) navigator.clipboard.writeText(pgn).catch(() => { });
        alert('PGN copied to clipboard');
    }

    importPGN() {
        const input = document.getElementById('pgnInput');
        if (!input) return;
        const pgn = input.value.trim();
        if (!pgn) return alert('Please paste a PGN string first');
        try {
            // chess.js supports load_pgn or loadPgn in different builds; try both
            if (typeof this.game.load_pgn === 'function') this.game.load_pgn(pgn);
            else if (typeof this.game.loadPgn === 'function') this.game.loadPgn(pgn);
            else if (typeof this.game.load === 'function') {
                // fallback: reset and play moves from pgn via new Chess(pgn) isn't available; attempt to use Chess constructor
                const tmp = new Chess();
                if (typeof tmp.load_pgn === 'function') tmp.load_pgn(pgn);
                if (tmp && tmp.fen) {
                    this.game = tmp;
                }
            }
            this.moveHistory = this.game.history({ verbose: true });
            this.initializeBoard();
            this.updateDisplay();
        } catch (e) {
            alert('Failed to load PGN (engine may not support PGN import in this build)');
        }
    }

    setPieceStyle(style) {
        this.pieceStyle = style === 'images' ? 'images' : 'unicode';
        this.initializeBoard();
    }

    attachEventListeners() {
        document.getElementById('flipBtn').addEventListener('click', () => this.flipBoard());
        document.getElementById('undoBtn').addEventListener('click', () => this.undoMove());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetBoard());
        const evalBtn = document.getElementById('evalBtn');
        if (evalBtn) evalBtn.addEventListener('click', () => {
            // refresh and briefly highlight eval badges
            this.updateBoardStatus();
            const top = document.getElementById('evalTop');
            const bottom = document.getElementById('evalBottom');
            if (top) top.classList.add('show');
            if (bottom) bottom.classList.add('show');
        });
        const hintBtn = document.getElementById('hintBtn');
        if (hintBtn) hintBtn.addEventListener('click', () => {
            const best = this.getBestHint();
            if (!best) return alert('No legal moves');
            // display hint in the board status area
            const statusDiv = document.getElementById('boardStatus');
            if (statusDiv) statusDiv.innerHTML = `<p style="font-weight:700">Hint: ${best.move.san} (score ${this.formatEval(best.score)})</p>`;
        });

        const pieceStyle = document.getElementById('pieceStyle');
        if (pieceStyle) pieceStyle.addEventListener('change', (e) => this.setPieceStyle(e.target.value));

        const importFenBtn = document.getElementById('importFenBtn');
        if (importFenBtn) importFenBtn.addEventListener('click', () => this.importFEN());
        const exportFenBtn = document.getElementById('exportFenBtn');
        if (exportFenBtn) exportFenBtn.addEventListener('click', () => this.exportFEN());

        const importPgnBtn = document.getElementById('importPgnBtn');
        if (importPgnBtn) importPgnBtn.addEventListener('click', () => this.importPGN());
        const exportPgnBtn = document.getElementById('exportPgnBtn');
        if (exportPgnBtn) exportPgnBtn.addEventListener('click', () => this.exportPGN());
    }
}

document.addEventListener('DOMContentLoaded', () => new ChessGame());

