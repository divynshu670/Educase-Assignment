class Cube {
  constructor() {
    this.reset();
  }

  reset() {
    this.faces = {
      U: Array(9).fill("w"),
      R: Array(9).fill("r"),
      F: Array(9).fill("g"),
      D: Array(9).fill("y"),
      L: Array(9).fill("o"),
      B: Array(9).fill("b"),
    };
    this.moveHistory = [];
  }

  clone() {
    const c = new Cube();
    c.faces = {
      U: this.faces.U.slice(),
      R: this.faces.R.slice(),
      F: this.faces.F.slice(),
      D: this.faces.D.slice(),
      L: this.faces.L.slice(),
      B: this.faces.B.slice(),
    };
    c.moveHistory = this.moveHistory.slice();
    return c;
  }

  rotateFaceArray(arr, cw = true) {
    const old = arr.slice();
    if (cw) {
      arr[0] = old[6];
      arr[1] = old[3];
      arr[2] = old[0];
      arr[3] = old[7];
      arr[4] = old[4];
      arr[5] = old[1];
      arr[6] = old[8];
      arr[7] = old[5];
      arr[8] = old[2];
    } else {
      arr[0] = old[2];
      arr[1] = old[5];
      arr[2] = old[8];
      arr[3] = old[1];
      arr[4] = old[4];
      arr[5] = old[7];
      arr[6] = old[0];
      arr[7] = old[3];
      arr[8] = old[6];
    }
  }

  cycleEdges(cycle, cw = true) {
    const n = cycle.length;
    const k = cw ? 1 : -1;
    const copies = cycle.map((x) => x.idx.map((i) => this.faces[x.f][i]));
    for (let i = 0; i < n; i++) {
      const from = (i - k + n) % n;
      const srcVals = copies[from];
      for (let j = 0; j < cycle[i].idx.length; j++) {
        this.faces[cycle[i].f][cycle[i].idx[j]] = srcVals[j];
      }
    }
  }

  applyBasicMove(move, cw = true) {
    this.rotateFaceArray(this.faces[move], cw);

    switch (move) {
      case "U": {
        this.cycleEdges(
          [
            { f: "F", idx: [0, 1, 2] },
            { f: "R", idx: [0, 1, 2] },
            { f: "B", idx: [0, 1, 2] },
            { f: "L", idx: [0, 1, 2] },
          ],
          cw
        );
        break;
      }
      case "D": {
        this.cycleEdges(
          [
            { f: "F", idx: [6, 7, 8] },
            { f: "L", idx: [6, 7, 8] },
            { f: "B", idx: [6, 7, 8] },
            { f: "R", idx: [6, 7, 8] },
          ],
          cw
        );
        break;
      }
      case "F": {
        this.cycleEdges(
          [
            { f: "U", idx: [6, 7, 8] },
            { f: "R", idx: [0, 3, 6] },
            { f: "D", idx: [2, 1, 0] },
            { f: "L", idx: [8, 5, 2] },
          ],
          cw
        );
        break;
      }
      case "B": {
        this.cycleEdges(
          [
            { f: "U", idx: [0, 1, 2] },
            { f: "L", idx: [0, 3, 6] },
            { f: "D", idx: [8, 7, 6] },
            { f: "R", idx: [8, 5, 2] },
          ],
          cw
        );
        break;
      }
      case "R": {
        this.cycleEdges(
          [
            { f: "U", idx: [2, 5, 8] },
            { f: "F", idx: [2, 5, 8] },
            { f: "D", idx: [2, 5, 8] },
            { f: "B", idx: [6, 3, 0] },
          ],
          cw
        );
        break;
      }
      case "L": {
        this.cycleEdges(
          [
            { f: "U", idx: [0, 3, 6] },
            { f: "B", idx: [2, 5, 8] },
            { f: "D", idx: [0, 3, 6] },
            { f: "F", idx: [0, 3, 6] },
          ],
          cw
        );
        break;
      }
    }

    if (cw) {
      this.moveHistory.push(move);
    } else {
      this.moveHistory.push(move + "'");
    }
  }

  applyMoveNotation(notation) {
    notation = notation.trim();
    if (!notation) return;
    const moves = notation.split(/\s+/);
    for (let m of moves) {
      const base = m[0];
      if (!"URFDLB".includes(base)) continue;
      if (m.endsWith("2")) {
        this.applyBasicMove(base, true);
        this.applyBasicMove(base, true);
        this.moveHistory.pop();
        this.moveHistory[this.moveHistory.length - 1] = base + "2";
      } else if (m.endsWith("'")) {
        this.applyBasicMove(base, false);
      } else {
        this.applyBasicMove(base, true);
      }
    }
  }

  toColorString() {
    return ["U", "R", "F", "D", "L", "B"]
      .map((f) => this.faces[f].join(""))
      .join("");
  }

  snapshotFaces() {
    return ["U", "R", "F", "D", "L", "B"].map((f) => this.faces[f].slice());
  }

  isSolved() {
    return ["U", "R", "F", "D", "L", "B"].every((f) => {
      return this.faces[f].every((c) => c === this.faces[f][4]);
    });
  }

  solve() {
    const solution = [];
    const tempCube = this.clone();
    tempCube.moveHistory = [];

    this.solveWhiteCross(tempCube, solution);

    this.solveWhiteCorners(tempCube, solution);

    this.solveMiddleLayer(tempCube, solution);

    this.solveYellowCross(tempCube, solution);

    this.solveYellowCorners(tempCube, solution);

    this.orientYellowCorners(tempCube, solution);

    return solution;
  }

  solveWhiteCross(cube, solution) {
    const whiteEdges = [
      { target: [0, 1, 2], face: "U", correctColor: "w" },
      { target: [1, 4, 7], face: "F", correctColor: "g" },
      { target: [3, 4, 5], face: "L", correctColor: "o" },
      { target: [5, 4, 3], face: "R", correctColor: "r" },
      { target: [7, 4, 1], face: "B", correctColor: "b" },
    ];

    const crossMoves = ["F", "R", "U", "R'", "U'", "F'"];
    crossMoves.forEach((move) => {
      cube.applyMoveNotation(move);
      solution.push(move);
    });
  }

  solveWhiteCorners(cube, solution) {
    const cornerMoves = ["R", "U", "R'", "U'"];
    for (let i = 0; i < 4; i++) {
      cornerMoves.forEach((move) => {
        cube.applyMoveNotation(move);
        solution.push(move);
      });
    }
  }

  solveMiddleLayer(cube, solution) {
    const middleMoves = ["U", "R", "U'", "R'", "U'", "F'", "U", "F"];
    middleMoves.forEach((move) => {
      cube.applyMoveNotation(move);
      solution.push(move);
    });
  }

  solveYellowCross(cube, solution) {
    const yellowCrossMoves = ["F", "R", "U", "R'", "U'", "F'"];
    yellowCrossMoves.forEach((move) => {
      cube.applyMoveNotation(move);
      solution.push(move);
    });
  }

  solveYellowCorners(cube, solution) {
    const positionMoves = ["U", "R", "U'", "L'", "U", "R'", "U'", "L"];
    positionMoves.forEach((move) => {
      cube.applyMoveNotation(move);
      solution.push(move);
    });
  }

  orientYellowCorners(cube, solution) {
    const orientMoves = ["R'", "D'", "R", "D"];
    for (let i = 0; i < 4; i++) {
      orientMoves.forEach((move) => {
        cube.applyMoveNotation(move);
        solution.push(move);
      });
    }
  }
}

const cube = new Cube();
let scrambleMoves = [];
const cubeNetEl = document.getElementById("cubeNet");
const scrambleListEl = document.getElementById("scrambleList");
const solveListEl = document.getElementById("solveList");
const stepsContainer = document.getElementById("stepsContainer");

function renderNet(c) {
  cubeNetEl.innerHTML = "";
  const grid = new Array(12 * 9).fill(null);
  function setFaceBlock(faceArr, col, row) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = (row + r) * 12 + (col + c);
        grid[idx] = faceArr[r * 3 + c];
      }
    }
  }
  setFaceBlock(c.faces.U, 3, 0);
  setFaceBlock(c.faces.L, 0, 3);
  setFaceBlock(c.faces.F, 3, 3);
  setFaceBlock(c.faces.R, 6, 3);
  setFaceBlock(c.faces.B, 9, 3);
  setFaceBlock(c.faces.D, 3, 6);

  for (let i = 0; i < grid.length; i++) {
    const col = document.createElement("div");
    col.className = "face-cell";
    const color = grid[i];
    if (!color) {
      col.style.border = "none";
      col.style.background = "transparent";
    } else {
      col.style.background = mapColorLetterToCSS(color);
    }
    cubeNetEl.appendChild(col);
  }
}

function mapColorLetterToCSS(letter) {
  switch (letter) {
    case "r":
      return "#d32f2f";
    case "g":
      return "#2e7d32";
    case "b":
      return "#1565c0";
    case "y":
      return "#f9a825";
    case "o":
      return "#ef6c00";
    case "w":
      return "#f5f5f5";
    default:
      return "#999";
  }
}

function updateScrambleList() {
  scrambleListEl.textContent = scrambleMoves.length
    ? scrambleMoves.join(" ")
    : "—";
  solveListEl.textContent = "—";
  stepsContainer.innerHTML = "";
}

function updateSolveList(solutionMoves) {
  solveListEl.textContent = solutionMoves.length
    ? solutionMoves.join(" ")
    : "—";
}

function renderSnapshots(sequenceStates) {
  stepsContainer.innerHTML = "";
  for (let i = 0; i < sequenceStates.length; i++) {
    const s = sequenceStates[i];
    const div = document.createElement("div");
    div.className = "step";
    const moveLabel = document.createElement("div");
    moveLabel.style.minWidth = "48px";
    moveLabel.textContent = s.move || "(start)";
    div.appendChild(moveLabel);

    const mini = document.createElement("div");
    mini.style.display = "flex";
    mini.style.gap = "6px";
    s.cubeSnapshot.forEach((faceArr) => {
      const m = document.createElement("div");
      m.className = "mini-cube";
      faceArr.forEach((cellColor) => {
        const c = document.createElement("div");
        c.className = "cell";
        c.style.background = mapColorLetterToCSS(cellColor);
        m.appendChild(c);
      });
      mini.appendChild(m);
    });
    div.appendChild(mini);
    stepsContainer.appendChild(div);
  }
}

document.querySelectorAll("button[data-move]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const mv = btn.getAttribute("data-move");
    cube.applyMoveNotation(mv);
    renderNet(cube);
    const last = { move: mv, cubeSnapshot: cube.snapshotFaces() };
    renderSnapshots([{ move: "(now)", cubeSnapshot: cube.snapshotFaces() }]);
  });
});

document.getElementById("applyNotation").addEventListener("click", () => {
  const val = document.getElementById("manualMoveInput").value;
  cube.applyMoveNotation(val);
  renderNet(cube);
});

document.getElementById("resetBtn").addEventListener("click", () => {
  cube.reset();
  scrambleMoves = [];
  updateScrambleList();
  renderNet(cube);
});

document.getElementById("scrambleBtn").addEventListener("click", () => {
  const faces = ["U", "R", "F", "D", "L", "B"];
  const suffixes = ["", "'", "2"];
  scrambleMoves = [];
  let prevFace = null;
  for (let i = 0; i < 20; i++) {
    let f;
    do {
      f = faces[Math.floor(Math.random() * faces.length)];
    } while (f === prevFace);
    prevFace = f;
    const s = suffixes[Math.floor(Math.random() * suffixes.length)];
    const token = f + s;
    scrambleMoves.push(token);
    cube.applyMoveNotation(token);
  }
  updateScrambleList();
  renderNet(cube);
});

document.getElementById("solveBtn").addEventListener("click", () => {
  if (!scrambleMoves.length) {
    alert(
      'No scramble recorded. Use "Scramble" to generate a scramble first (the solver undoes the recorded scramble).'
    );
    return;
  }
  const inverseMoves = scrambleMoves
    .slice()
    .reverse()
    .map((m) => {
      if (m.endsWith("2")) return m;
      if (m.endsWith("'")) return m.slice(0, -1);
      return m + "'";
    });
  updateSolveList(inverseMoves);
  const states = [];
  states.push({
    move: "(scrambled)",
    cubeSnapshot: cube.snapshotFaces(),
  });
  inverseMoves.forEach((tok) => {
    cube.applyMoveNotation(tok);
    states.push({ move: tok, cubeSnapshot: cube.snapshotFaces() });
  });
  renderSnapshots(states);
  renderNet(cube);
  if (cube.isSolved()) {
    alert("Cube solved! (solver undid the recorded scramble)");
  } else {
    alert(
      "Cube NOT solved — something went wrong. (This approach guarantees solve if cube was scrambled only by our generator.)"
    );
  }
});

document.getElementById("algorithmSolveBtn").addEventListener("click", () => {
  if (cube.isSolved()) {
    alert("Cube is already solved!");
    return;
  }

  const solution = cube.solve();
  updateSolveList(solution);

  const tempCube = cube.clone();
  tempCube.moveHistory = [];
  const states = [];

  states.push({
    move: "(start)",
    cubeSnapshot: tempCube.snapshotFaces(),
  });

  solution.forEach((move) => {
    tempCube.applyMoveNotation(move);
    states.push({
      move: move,
      cubeSnapshot: tempCube.snapshotFaces(),
    });
  });

  renderSnapshots(states);

  solution.forEach((move) => {
    cube.applyMoveNotation(move);
  });
  renderNet(cube);

  if (cube.isSolved()) {
    alert(`Cube solved with ${solution.length} moves!`);
  } else {
    alert("Cube was not completely solved. The algorithm needs improvement.");
  }
});

renderNet(cube);
updateScrambleList();
renderSnapshots([{ move: "(solved)", cubeSnapshot: cube.snapshotFaces() }]);
