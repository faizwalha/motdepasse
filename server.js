const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const {
  shuffle,
  getWordBank,
  resetRoomWordState,
  drawWord,
  buildWordQueue,
  getNextWord,
} = require("./wordManager");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

const DEFAULT_SETTINGS = {
  mode: "classic",
  language: "ar",
  turnSeconds: 30,
  wordsPerTurn: 5,
  maxRounds: 3,
  memoryPreviewMs: 0,
};

const MODES = {
  classic: {
    mode: "classic",
    turnSeconds: 30,
    wordsPerTurn: 5,
    maxRounds: 3,
    memoryPreviewMs: 0,
  },
  turbo: {
    mode: "turbo",
    turnSeconds: 20,
    wordsPerTurn: 8,
    maxRounds: 2,
    memoryPreviewMs: 0,
  },
  memory: {
    mode: "memory",
    turnSeconds: 25,
    wordsPerTurn: 5,
    maxRounds: 3,
    memoryPreviewMs: 3000,
  },
};

// rooms: { code, hostSocketId, players, teams, state, teamIndex, round, settings,
//   wordsLeft, turnQueue, passQueue, currentWord, clueGiverId, guesserId, timeLeft, interval }
const rooms = {};

function genCode() {
  let code;
  do {
    code = Math.floor(1000 + Math.random() * 9000).toString();
  } while (rooms[code]);
  return code;
}

function drawTurnQueue(room) {
  return buildWordQueue(room, room.settings.wordsPerTurn);
}

// Renvoie le mot suivant à faire deviner, ou null si le tour est terminé
// (tous les mots ont été trouvés, y compris ceux passés puis retentés).
function nextWord(room) {
  return getNextWord(room);
}

function remainingCount(room) {
  return room.turnQueue.length + (room.passQueue ? room.passQueue.length : 0) + (room.currentWord ? 1 : 0);
}
function lobbyState(room) {
  return {
    code: room.code,
    state: room.state,
    players: room.players.map((p) => ({ id: p.id, name: p.name, team: p.team })),
    teams: room.teams,
    settings: room.settings,
  };
}

function resetTeams(room) {
  room.teams = [];
  room.players.forEach((p) => {
    p.team = null;
  });
}

function sendWordToClueGiver(room) {
  const clueSocket = io.sockets.sockets.get(room.clueGiverId);
  if (clueSocket) {
    clueSocket.emit("game:yourWord", {
      word: room.currentWord,
      remaining: remainingCount(room),
      mode: room.settings.mode,
      language: room.settings.language,
      memoryPreviewMs: room.settings.memoryPreviewMs || 0,
    });
  }
}

function sendWordToClueGiverPass(room) {
  const clueSocket = io.sockets.sockets.get(room.clueGiverId);
  if (clueSocket) {
    clueSocket.emit("game:yourWord", {
      word: room.currentWord,
      remaining: -1,
      mode: room.settings.mode,
      language: room.settings.language,
      memoryPreviewMs: room.settings.memoryPreviewMs || 0,
    });
  }
}

function startTurn(room) {
  const team = room.teams[room.teamIndex];
  if (!team) return endGame(room);

  // Alterne qui donne l'indice dans l'équipe à chaque tour
  team.turnFlip = !team.turnFlip;
  const [m0, m1] = team.members;
  room.clueGiverId = team.turnFlip ? m0 : m1;
  room.guesserId = team.turnFlip ? m1 : m0;

  room.turnQueue = drawTurnQueue(room);
  room.passQueue = [];
  room.currentWord = nextWord(room);
  room.turnGuessed = 0;
  room.timeLeft = room.settings.turnSeconds;
  room.state = "playing";

  io.to(room.code).emit("game:turnStart", {
    teamName: team.name,
    clueGiverId: room.clueGiverId,
    guesserId: room.guesserId,
    timeLeft: room.timeLeft,
    turnGuessed: room.turnGuessed,
    turnTarget: room.settings.wordsPerTurn,
    teams: room.teams,
    settings: room.settings,
  });

  sendWordToClueGiver(room);

  clearInterval(room.interval);
  room.interval = setInterval(() => tick(room), 1000);
}

function tick(room) {
  room.timeLeft -= 1;
  io.to(room.code).emit("game:tick", { timeLeft: room.timeLeft });
  if (room.timeLeft <= 0) {
    clearInterval(room.interval);
    nextTurn(room);
  }
}

function nextTurn(room) {
  room.teamIndex += 1;
  if (room.teamIndex >= room.teams.length) {
    room.teamIndex = 0;
    room.round = (room.round || 1) + 1;
    if (room.round > room.settings.maxRounds) {
      return endGame(room);
    }
  }
  startTurn(room);
}

function endGame(room) {
  clearInterval(room.interval);
  room.state = "over";
  io.to(room.code).emit("game:over", { teams: room.teams });
}

function resetRoomToLobby(room) {
  clearInterval(room.interval);
  room.state = "lobby";
  room.teamIndex = 0;
  room.round = 1;

  if (!room.wordPoolInitialized) {
    resetRoomWordState(room);
    room.wordPoolInitialized = true;
  }

  room.turnQueue = [];
  room.passQueue = [];
  room.currentWord = null;
  room.timeLeft = room.settings.turnSeconds;
  room.clueGiverId = null;
  room.guesserId = null;

  room.teams = room.teams.map((team) => ({
    ...team,
    score: 0,
    turnFlip: false,
  }));

  io.to(room.code).emit("game:backToLobby");
  io.to(room.code).emit("lobby:update", lobbyState(room));
}

io.on("connection", (socket) => {
  socket.on("host:create", (_data, cb) => {
    const code = genCode();
    rooms[code] = {
      code,
      hostSocketId: socket.id,
      players: [],
      teams: [],
      state: "lobby",
      teamIndex: 0,
      round: 1,
      settings: { ...DEFAULT_SETTINGS },
      wordsLeft: [],
      usedWords: [],
      usedWordsSet: new Set(),
      wordPoolInitialized: false,
      turnQueue: [],
      passQueue: [],
      currentWord: null,
    };
    socket.join(code);
    cb({ code });
  });

  socket.on("player:join", ({ code, name }, cb) => {
    const room = rooms[code];
    const safeName = typeof name === "string" ? name.trim() : "";
    if (!/^\d{4}$/.test(code || "")) return cb({ error: "Code invalide (4 chiffres)." });
    if (safeName.length < 2) return cb({ error: "Le prenom doit contenir au moins 2 caracteres." });
    if (!room) return cb({ error: "Code de salle invalide." });
    if (room.state !== "lobby") return cb({ error: "La partie a déjà commencé." });
    room.players.push({ id: socket.id, name: safeName.slice(0, 20), team: null });
    resetTeams(room);
    socket.join(code);
    socket.data.roomCode = code;
    cb({ ok: true });
    io.to(code).emit("lobby:update", lobbyState(room));
  });

  socket.on("host:setTeams", ({ code, teamIds }, cb = () => {}) => {
    const room = rooms[code];
    if (!room || socket.id !== room.hostSocketId) return cb({ error: "Hôte non autorisé." });
    if (room.state !== "lobby") return cb({ error: "La partie est déjà en cours." });
    if (!Array.isArray(teamIds) || teamIds.length === 0) return cb({ error: "Aucune équipe reçue." });

    const playersById = new Map(room.players.map((p) => [p.id, p]));
    const flatIds = teamIds.flat();

    if (teamIds.some((team) => !Array.isArray(team) || team.length !== 2)) {
      return cb({ error: "Chaque équipe doit contenir exactement 2 joueurs." });
    }
    if (flatIds.length !== room.players.length) {
      return cb({ error: "Tous les joueurs doivent être assignés." });
    }
    if (new Set(flatIds).size !== flatIds.length) {
      return cb({ error: "Un joueur ne peut pas être dans plusieurs équipes." });
    }
    if (flatIds.some((id) => !playersById.has(id))) {
      return cb({ error: "Un joueur sélectionné est introuvable." });
    }

    resetTeams(room);

    room.teams = teamIds.map((ids, idx) => {
      const members = ids.map((id) => playersById.get(id));
      const teamName = `Équipe ${idx + 1}`;

      members.forEach((p) => {
        p.team = teamName;
      });

      return {
        name: teamName,
        score: 0,
        members: members.map((p) => p.id),
        memberNames: members.map((p) => p.name),
        turnFlip: false,
      };
    });

    io.to(code).emit("lobby:update", lobbyState(room));
    cb({ ok: true });
  });

  socket.on("host:setMode", ({ code, mode }, cb = () => {}) => {
    const room = rooms[code];
    if (!room || socket.id !== room.hostSocketId) return cb({ error: "Hôte non autorisé." });
    if (room.state !== "lobby") return cb({ error: "Mode verrouillé: partie déjà lancée." });

    const preset = MODES[mode];
    if (!preset) return cb({ error: "Mode invalide." });

    room.settings = {
      ...room.settings,
      ...preset,
      language: room.settings.language || DEFAULT_SETTINGS.language,
    };
    io.to(code).emit("lobby:update", lobbyState(room));
    cb({ ok: true, settings: room.settings });
  });

  socket.on("host:setLanguage", ({ code, language }, cb = () => {}) => {
    const room = rooms[code];
    if (!room || socket.id !== room.hostSocketId) return cb({ error: "Hôte non autorisé." });
    if (room.state !== "lobby") return cb({ error: "Langue verrouillée: partie déjà lancée." });
    if (!["ar", "fr", "en"].includes(language)) return cb({ error: "Langue invalide." });

    room.settings.language = language;
    resetRoomWordState(room);
    room.wordPoolInitialized = false;
    io.to(code).emit("lobby:update", lobbyState(room));
    cb({ ok: true, settings: room.settings });
  });

  socket.on("host:kickPlayer", ({ code, playerId }, cb = () => {}) => {
    const room = rooms[code];
    if (!room || socket.id !== room.hostSocketId) return cb({ error: "Hôte non autorisé." });
    if (room.state !== "lobby") return cb({ error: "Impossible de supprimer pendant la partie." });
    if (!playerId) return cb({ error: "Joueur invalide." });

    room.players = room.players.filter((p) => p.id !== playerId);
    resetTeams(room);

    const targetSocket = io.sockets.sockets.get(playerId);
    if (targetSocket) {
      targetSocket.leave(code);
      targetSocket.data.roomCode = null;
      targetSocket.emit("lobby:kicked", { message: "Tu as été retiré de la salle." });
    }

    io.to(code).emit("lobby:update", lobbyState(room));
    cb({ ok: true });
  });

  socket.on("host:assignTeams", ({ code }) => {
    const room = rooms[code];
    if (!room || socket.id !== room.hostSocketId) return;
    const shuffled = shuffle(room.players);
    const teams = [];
    for (let i = 0; i < shuffled.length; i += 2) {
      const pair = shuffled.slice(i, i + 2);
      if (pair.length < 2) pair.push(null); // équipe incomplète
      const teamName = `Équipe ${teams.length + 1}`;
      pair.forEach((p) => {
        if (p) p.team = teamName;
      });
      teams.push({
        name: teamName,
        score: 0,
        members: pair.map((p) => (p ? p.id : null)),
        memberNames: pair.map((p) => (p ? p.name : "—")),
        turnFlip: false,
      });
    }
    room.teams = teams;
    io.to(code).emit("lobby:update", lobbyState(room));
  });

  socket.on("host:startGame", ({ code }) => {
    const room = rooms[code];
    if (!room || socket.id !== room.hostSocketId) return;
    if (room.teams.length === 0 || room.teams.some((t) => t.members.includes(null))) return;

    if (!room.wordPoolInitialized) {
      resetRoomWordState(room);
      room.wordPoolInitialized = true;
    }

    room.teamIndex = 0;
    room.round = 1;
    startTurn(room);
  });

  socket.on("host:backToLobby", ({ code }, cb = () => {}) => {
    const room = rooms[code];
    if (!room || socket.id !== room.hostSocketId) return cb({ error: "Hôte non autorisé." });
    resetRoomToLobby(room);
    cb({ ok: true });
  });

  // Le donneur d'indice (qui voit le mot) valide que son coéquipier
  // a bien deviné le mot dit à voix haute.
  socket.on("player:correct", ({ code }) => {
    const room = rooms[code];
    if (!room || room.state !== "playing") return;
    if (socket.id !== room.clueGiverId) return;

    const team = room.teams[room.teamIndex];
    team.score += 1;
    room.turnGuessed += 1;

    // Le tour se termine immédiatement si l'objectif de mots est atteint.
    if (room.turnGuessed >= room.settings.wordsPerTurn) {
      io.to(code).emit("game:correct", {
        teams: room.teams,
        turnGuessed: room.turnGuessed,
        turnTarget: room.settings.wordsPerTurn,
      });
      clearInterval(room.interval);
      io.to(code).emit("game:allFound", { teamName: team.name });
      return setTimeout(() => nextTurn(room), 2000);
    }

    room.currentWord = nextWord(room);
    io.to(code).emit("game:correct", {
      teams: room.teams,
      turnGuessed: room.turnGuessed,
      turnTarget: room.settings.wordsPerTurn,
    });

    if (room.currentWord === null) {
      // Tous les mots du tour ont été devinés avant la fin du temps
      clearInterval(room.interval);
      io.to(code).emit("game:allFound", { teamName: team.name });
      setTimeout(() => nextTurn(room), 2000);
    } else {
      sendWordToClueGiver(room);
    }
  });

  // Le donneur d'indice passe le mot : il revient plus tard dans le tour.
socket.on("player:pass", ({ code }) => {
  const room = rooms[code];
  if (!room || room.state !== "playing") return;
  if (socket.id !== room.clueGiverId) return;
  if (!room.currentWord) return;

  room.passQueue.push(room.currentWord); // <-- ajoute cette ligne
  room.currentWord = nextWord(room);
  if (room.currentWord) {
    sendWordToClueGiverPass(room);
  } else {
    io.to(code).emit("game:allFound", { teamName: room.teams[room.teamIndex]?.name || "Équipe" });
  }
});

  socket.on("disconnect", () => {
    const code = socket.data.roomCode;
    if (code && rooms[code]) {
      const room = rooms[code];
      room.players = room.players.filter((p) => p.id !== socket.id);
      if (room.state === "lobby") resetTeams(room);
      io.to(code).emit("lobby:update", lobbyState(room));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Mot de Passe Party sur le port ${PORT}`));
