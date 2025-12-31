import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Play, ArrowLeft, Clock, CheckCircle, XCircle, Trophy } from 'lucide-react';

export default function BluffMasterGame() {
  const [screen, setScreen] = useState('welcome');
  const [players, setPlayers] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [selectedRounds, setSelectedRounds] = useState(null);
  const [selectedGameMode, setSelectedGameMode] = useState(null); // 'twoTruths', 'trivia', 'mixed'
  
  // Game state
  const [scores, setScores] = useState({});
  const [currentRound, setCurrentRound] = useState(0);
  const [gamePhase, setGamePhase] = useState('setup');
  const [timeLeft, setTimeLeft] = useState(0);
  const [subjectPlayer, setSubjectPlayer] = useState('');
  const [statements, setStatements] = useState(['', '', '']);
  const [lieIndex, setLieIndex] = useState(null);
  const [votes, setVotes] = useState({});
  const [roundScoreChanges, setRoundScoreChanges] = useState({});
  const [roundType, setRoundType] = useState('twoTruths'); // 'twoTruths' or 'trivia'
  const [triviaQuestion, setTriviaQuestion] = useState(null);
  const [triviaAnswer, setTriviaAnswer] = useState('');
  const [expertPlayer, setExpertPlayer] = useState('');
  const [bluffAnswers, setBluffAnswers] = useState({});

  // Trivia questions bank
  const triviaQuestions = [
    { question: "What year did the first iPhone release?", answer: "2007" },
    { question: "How many bones are in the adult human body?", answer: "206" },
    { question: "What is the smallest country in the world?", answer: "Vatican City" },
    { question: "How many strings does a standard guitar have?", answer: "6" },
    { question: "What planet is closest to the Sun?", answer: "Mercury" },
    { question: "How many hearts does an octopus have?", answer: "3" },
    { question: "What is the longest river in the world?", answer: "Nile River" },
    { question: "How many time zones does Russia have?", answer: "11" },
    { question: "What year did World War II end?", answer: "1945" },
    { question: "How many teeth does an adult human typically have?", answer: "32" },
    { question: "What is the largest ocean on Earth?", answer: "Pacific Ocean" },
    { question: "How many players are on a basketball team on the court?", answer: "5" },
    { question: "What is the chemical symbol for gold?", answer: "Au" },
    { question: "How many continents are there?", answer: "7" },
    { question: "What is the fastest land animal?", answer: "Cheetah" },
    { question: "How many chambers does the human heart have?", answer: "4" },
    { question: "What year did the Titanic sink?", answer: "1912" },
    { question: "How many zeros are in one billion?", answer: "9" },
    { question: "What is the hardest natural substance on Earth?", answer: "Diamond" },
    { question: "How many keys are on a standard piano?", answer: "88" }
  ];

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0 && screen === 'game') {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && screen === 'game' && gamePhase !== 'scoring') {
      handleTimeUp();
    }
  }, [timeLeft, screen, gamePhase]);

  const handleTimeUp = () => {
    if (gamePhase === 'creation') {
      if (statements.some(s => s.trim() === '')) {
        const filledStatements = statements.map((s, i) => 
          s.trim() === '' ? `Statement ${i + 1}` : s
        );
        setStatements(filledStatements);
      }
      if (lieIndex === null) {
        setLieIndex(Math.floor(Math.random() * 3));
      }
      startVoting();
    } else if (gamePhase === 'voting') {
      const newVotes = { ...votes };
      players.forEach(player => {
        if (player !== subjectPlayer && !newVotes[player]) {
          newVotes[player] = Math.floor(Math.random() * 3);
        }
      });
      setVotes(newVotes);
      showReveal();
    }
  };

  const addPlayer = () => {
    if (currentInput.trim() && players.length < 8) {
      setPlayers([...players, currentInput.trim()]);
      setCurrentInput('');
    }
  };

  const removePlayer = (index) => {
    setPlayers(players.filter((_, i) => i !== index));
  };

  const startGame = () => {
    const finalPlayers = [...players];
    const botsNeeded = Math.max(0, 3 - players.length);
    const botNames = ['Bot Alice', 'Bot Bob', 'Bot Charlie', 'Bot Dana', 'Bot Eve'];
    
    for (let i = 0; i < botsNeeded; i++) {
      finalPlayers.push(botNames[i]);
    }
    
    setPlayers(finalPlayers);
    
    const initialScores = {};
    finalPlayers.forEach(player => {
      initialScores[player] = 0;
    });
    setScores(initialScores);
    
    setScreen('gameMode');
  };

  const selectGameMode = (mode) => {
    setSelectedGameMode(mode);
    setScreen('roundSelection');
  };

  const selectRounds = (rounds) => {
    setSelectedRounds(rounds);
    setScreen('practice');
  };

  const startPractice = () => {
    setScreen('game');
    setCurrentRound(1);
    setTimeout(() => {
      // Determine which game type based on selected mode
      if (selectedGameMode === 'trivia') {
        startTriviaRound();
      } else if (selectedGameMode === 'twoTruths') {
        startTwoTruthsRound();
      } else if (selectedGameMode === 'mixed') {
        // Start with Two Truths for round 1
        startTwoTruthsRound();
      }
    }, 100);
  };

  const startRound = () => {
    // Determine which game type based on selected mode
    let shouldBeTrivia = false;
    
    if (selectedGameMode === 'trivia') {
      shouldBeTrivia = true;
    } else if (selectedGameMode === 'twoTruths') {
      shouldBeTrivia = false;
    } else if (selectedGameMode === 'mixed') {
      // Alternate between two truths and trivia (odd rounds = two truths, even rounds = trivia)
      shouldBeTrivia = currentRound % 2 === 0;
    }
    
    if (shouldBeTrivia) {
      startTriviaRound();
    } else {
      startTwoTruthsRound();
    }
  };

  const startTwoTruthsRound = () => {
    const randomPlayer = players[Math.floor(Math.random() * players.length)];
    setSubjectPlayer(randomPlayer);
    setRoundType('twoTruths');
    setGamePhase('creation');
    setStatements(['', '', '']);
    setLieIndex(null);
    setVotes({});
    setRoundScoreChanges({});
    setTimeLeft(45);
    
    if (randomPlayer.startsWith('Bot')) {
      setTimeout(() => {
        const botStatements = [
          'I have traveled to 5 different countries',
          'I can play the guitar',
          'I once met a famous celebrity'
        ];
        setStatements(botStatements);
        setLieIndex(Math.floor(Math.random() * 3));
        startVoting();
      }, 3000);
    }
  };

  const startTriviaRound = () => {
    // Clear any Two Truths state
    setSubjectPlayer('');
    setStatements(['', '', '']);
    setLieIndex(null);
    
    // Select random expert first
    const randomExpert = players[Math.floor(Math.random() * players.length)];
    setExpertPlayer(randomExpert);
    
    // Select random trivia question
    const randomQuestion = triviaQuestions[Math.floor(Math.random() * triviaQuestions.length)];
    setTriviaQuestion(randomQuestion);
    setTriviaAnswer(randomQuestion.answer);
    
    setRoundType('trivia');
    setGamePhase('expertAnnouncement');
    setBluffAnswers({});
    setVotes({});
    setRoundScoreChanges({});
    setTimeLeft(5);
  };

  const updateStatement = (index, value) => {
    const newStatements = [...statements];
    newStatements[index] = value;
    setStatements(newStatements);
  };

  const selectLie = (index) => {
    setLieIndex(index);
  };

  const submitStatements = () => {
    if (statements.every(s => s.trim() !== '') && lieIndex !== null) {
      startVoting();
    }
  };

  const submitBluffAnswer = (player, answer) => {
    setBluffAnswers({ ...bluffAnswers, [player]: answer });
  };

  const startVotingTrivia = () => {
    setGamePhase('voting');
    setTimeLeft(20);
    
    // Auto-vote for bots after a delay
    setTimeout(() => {
      const newVotes = {};
      players.forEach(player => {
        if (player.startsWith('Bot')) {
          // Bots vote on random answer index
          const allAnswers = [triviaAnswer, ...Object.values(bluffAnswers)];
          newVotes[player] = Math.floor(Math.random() * allAnswers.length);
        }
      });
      setVotes(newVotes);
    }, 2000);
  };

  const expertUnderstood = () => {
    setGamePhase('creation');
    setTimeLeft(30);
    
    // Auto-submit for bots after delay
    setTimeout(() => {
      const newBluffAnswers = { ...bluffAnswers };
      players.forEach(player => {
        if (player.startsWith('Bot') && player !== expertPlayer) {
          const bluffs = [
            '2010', 'Paris', 'Blue', '42', '100', 'Mozart', 'Antarctica',
            'Diamond', 'Jupiter', '1990', 'Tokyo', 'Seven', '50', '1776',
            '12', 'Red', 'Gold', 'Mars', 'Shakespeare', 'Einstein'
          ];
          newBluffAnswers[player] = bluffs[Math.floor(Math.random() * bluffs.length)];
        }
      });
      setBluffAnswers(newBluffAnswers);
    }, 3000);
  };

  const startVoting = () => {
    setGamePhase('voting');
    setTimeLeft(20);
    
    setTimeout(() => {
      const newVotes = {};
      players.forEach(player => {
        if (player.startsWith('Bot') && player !== subjectPlayer) {
          newVotes[player] = Math.floor(Math.random() * 3);
        }
      });
      setVotes(newVotes);
    }, 2000);
  };

  const castVote = (player, statementIndex) => {
    const humanPlayers = players.filter(p => !p.startsWith('Bot'));
    if (humanPlayers.includes(player) && player !== subjectPlayer) {
      setVotes({ ...votes, [player]: statementIndex });
    }
  };

  const castVoteTrivia = (player, answerIndex) => {
    const humanPlayers = players.filter(p => !p.startsWith('Bot'));
    if (humanPlayers.includes(player)) {
      setVotes({ ...votes, [player]: answerIndex });
    }
  };

  const showReveal = () => {
    setGamePhase('reveal');
    setTimeLeft(5);
    
    setTimeout(() => {
      calculateScores();
    }, 5000);
  };

  const calculateScores = () => {
    setGamePhase('scoring');
    const newScores = { ...scores };
    const scoreChanges = {};
    
    players.forEach(player => {
      scoreChanges[player] = 0;
    });
    
    let playersFooled = 0;
    let correctVoters = 0;
    let allFooled = true;
    let onlyCorrect = null;
    
    players.forEach(player => {
      if (player !== subjectPlayer && votes[player] !== undefined) {
        if (votes[player] === lieIndex) {
          newScores[player] += 10;
          scoreChanges[player] += 10;
          correctVoters++;
          allFooled = false;
          if (onlyCorrect === null) onlyCorrect = player;
          else onlyCorrect = false;
        } else {
          playersFooled++;
        }
      }
    });
    
    const subjectPoints = playersFooled * 10;
    newScores[subjectPlayer] += subjectPoints;
    scoreChanges[subjectPlayer] += subjectPoints;
    
    if (allFooled && playersFooled > 0) {
      newScores[subjectPlayer] += 25;
      scoreChanges[subjectPlayer] += 25;
    }
    
    if (onlyCorrect && onlyCorrect !== false) {
      newScores[onlyCorrect] += 15;
      scoreChanges[onlyCorrect] += 15;
    }
    
    setScores(newScores);
    setRoundScoreChanges(scoreChanges);
    setTimeLeft(3);
    
    setTimeout(() => {
      nextRound();
    }, 3000);
  };

  const nextRound = () => {
    if (currentRound < selectedRounds) {
      setCurrentRound(currentRound + 1);
      setTimeout(() => {
        startRound();
      }, 100);
    } else {
      setScreen('endGame');
    }
  };

  const resetGame = () => {
    setScreen('welcome');
    setPlayers([]);
    setCurrentInput('');
    setSelectedRounds(null);
    setScores({});
    setCurrentRound(0);
    setGamePhase('setup');
    setTimeLeft(0);
    setSubjectPlayer('');
    setStatements(['', '', '']);
    setLieIndex(null);
    setVotes({});
    setRoundScoreChanges({});
  };

  const getSortedPlayers = () => {
    return [...players].sort((a, b) => scores[b] - scores[a]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-gray-900 to-black text-white font-bold">
      
      {screen === 'welcome' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="text-center space-y-8">
            <h1 className="text-7xl md:text-9xl font-black tracking-wider animate-pulse">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-500 to-yellow-400">
                BLUFF
              </span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400">
                MASTER
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-cyan-300 max-w-lg mx-auto">
              Lie, Detect, Win! The Ultimate Party Bluffing Game
            </p>
            <button
              onClick={() => setScreen('playerEntry')}
              className="group relative px-12 py-6 text-3xl font-black rounded-2xl overflow-hidden transition-all duration-300 hover:scale-110"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-pink-500 opacity-100 group-hover:opacity-90"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="relative z-10 flex items-center gap-3">
                <Play className="w-8 h-8" />
                PLAY
              </span>
            </button>
          </div>
        </div>
      )}

      {screen === 'playerEntry' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="w-full max-w-2xl space-y-8">
            <button
              onClick={() => setScreen('welcome')}
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors text-xl"
            >
              <ArrowLeft className="w-6 h-6" />
              BACK
            </button>

            <h2 className="text-5xl md:text-6xl font-black text-center">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500">
                ADD PLAYERS
              </span>
            </h2>

            <div className="bg-purple-900/50 backdrop-blur-sm border-4 border-cyan-400 rounded-3xl p-8 shadow-2xl shadow-cyan-500/50">
              <div className="flex items-center gap-4 mb-6">
                <Users className="w-8 h-8 text-cyan-400" />
                <span className="text-2xl text-cyan-300">
                  Players: {players.length}/8
                  {players.length < 3 && (
                    <span className="text-yellow-400 text-lg ml-2">
                      ({3 - players.length} AI bot{3 - players.length > 1 ? 's' : ''} will be added)
                    </span>
                  )}
                </span>
              </div>

              <div className="flex gap-3 mb-6">
                <input
                  type="text"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addPlayer()}
                  placeholder="Enter player name..."
                  maxLength={20}
                  className="flex-1 px-6 py-4 bg-black/50 border-3 border-pink-500 rounded-xl text-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:shadow-lg focus:shadow-cyan-500/50 transition-all"
                />
                <button
                  onClick={addPlayer}
                  disabled={!currentInput.trim() || players.length >= 8}
                  className="px-6 py-4 bg-gradient-to-r from-pink-500 to-cyan-400 rounded-xl hover:from-pink-400 hover:to-cyan-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 disabled:hover:scale-100"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                {players.map((player, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-black/30 border-2 border-cyan-400/50 rounded-xl px-6 py-3 hover:border-cyan-400 transition-all"
                  >
                    <span className="text-xl text-cyan-300">{player}</span>
                    <button
                      onClick={() => removePlayer(index)}
                      className="text-pink-500 hover:text-pink-400 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={startGame}
                disabled={players.length === 0}
                className="w-full px-8 py-5 text-2xl font-black bg-gradient-to-r from-cyan-400 to-pink-500 rounded-xl hover:from-cyan-300 hover:to-pink-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 disabled:hover:scale-100 shadow-lg shadow-pink-500/50"
              >
                START GAME
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'gameMode' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="w-full max-w-5xl space-y-8">
            <button
              onClick={() => setScreen('gameMode')}
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors text-xl"
            >
              <ArrowLeft className="w-6 h-6" />
              BACK TO GAME MODE
            </button>

            <h2 className="text-5xl md:text-6xl font-black text-center">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-yellow-400">
                CHOOSE GAME MODE
              </span>
            </h2>

            <div className="grid md:grid-cols-3 gap-6">
              <button
                onClick={() => selectGameMode('twoTruths')}
                className="group relative p-8 bg-purple-900/50 backdrop-blur-sm border-4 border-pink-500 rounded-3xl hover:border-pink-400 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-pink-500/50"
              >
                <div className="text-center space-y-4">
                  <div className="text-6xl mb-4">🎭</div>
                  <div className="text-3xl font-black text-pink-400">
                    TWO TRUTHS & A LIE
                  </div>
                  <div className="text-lg text-cyan-300">
                    Create statements about yourself and fool your friends
                  </div>
                </div>
              </button>

              <button
                onClick={() => selectGameMode('trivia')}
                className="group relative p-8 bg-purple-900/50 backdrop-blur-sm border-4 border-yellow-400 rounded-3xl hover:border-yellow-300 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-yellow-500/50"
              >
                <div className="text-center space-y-4">
                  <div className="text-6xl mb-4">🧠</div>
                  <div className="text-3xl font-black text-yellow-400">
                    TRIVIA WITH BLUFF
                  </div>
                  <div className="text-lg text-cyan-300">
                    Create fake answers and trick others into believing you
                  </div>
                </div>
              </button>

              <button
                onClick={() => selectGameMode('mixed')}
                className="group relative p-8 bg-purple-900/50 backdrop-blur-sm border-4 border-cyan-400 rounded-3xl hover:border-cyan-300 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-cyan-500/50"
              >
                <div className="text-center space-y-4">
                  <div className="text-6xl mb-4">🎲</div>
                  <div className="text-3xl font-black text-cyan-400">
                    MIXED MODE
                  </div>
                  <div className="text-lg text-cyan-300">
                    Alternate between both game types for maximum fun
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'roundSelection' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="w-full max-w-4xl space-y-8">
            <button
              onClick={() => setScreen('playerEntry')}
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors text-xl"
            >
              <ArrowLeft className="w-6 h-6" />
              BACK TO PLAYERS
            </button>

            <h2 className="text-5xl md:text-6xl font-black text-center">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-500">
                CHOOSE ROUNDS
              </span>
            </h2>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                { rounds: 5, time: '5-10 min', label: 'QUICK' },
                { rounds: 10, time: '10-15 min', label: 'STANDARD' },
                { rounds: 15, time: '20-25 min', label: 'LONG' }
              ].map(({ rounds, time, label }) => (
                <button
                  key={rounds}
                  onClick={() => selectRounds(rounds)}
                  className="group relative p-8 bg-purple-900/50 backdrop-blur-sm border-4 border-cyan-400 rounded-3xl hover:border-pink-500 transition-all duration-300 hover:scale-105 shadow-2xl hover:shadow-pink-500/50"
                >
                  <div className="text-center space-y-4">
                    <div className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500 group-hover:from-pink-500 group-hover:to-yellow-400 transition-all">
                      {rounds}
                    </div>
                    <div className="text-3xl font-black text-yellow-400">
                      {label}
                    </div>
                    <div className="text-xl text-cyan-300">
                      {time}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {screen === 'practice' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="w-full max-w-3xl space-y-8">
            <button
              onClick={() => setScreen('roundSelection')}
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors text-xl"
            >
              <ArrowLeft className="w-6 h-6" />
              BACK TO ROUNDS
            </button>

            <h2 className="text-5xl md:text-6xl font-black text-center">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-yellow-400">
                HOW TO PLAY
              </span>
            </h2>

            {selectedGameMode === 'twoTruths' && (
              <div className="bg-purple-900/50 backdrop-blur-sm border-4 border-pink-500 rounded-3xl p-8 shadow-2xl shadow-pink-500/50 space-y-6">
                <div className="text-center">
                  <h3 className="text-3xl font-black text-cyan-400 mb-4">
                    Two Truths & A Lie
                  </h3>
                  <p className="text-xl text-white mb-6">
                    Here's how it works:
                  </p>
                </div>

                <div className="space-y-4 text-lg text-cyan-300">
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">1.</span> A random player becomes <span className="text-pink-400 font-black">THE SUBJECT</span>
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">2.</span> The Subject writes <span className="text-pink-400 font-black">2 truths and 1 lie</span> about themselves (45 seconds)
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">3.</span> Other players <span className="text-pink-400 font-black">vote</span> on which statement is the lie (20 seconds)
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">4.</span> The lie is revealed! See who got fooled
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-pink-500">
                    <div className="text-yellow-400 font-black text-2xl mb-2">SCORING:</div>
                    <div>✨ Subject: <span className="text-pink-400">+10 points</span> for each player fooled</div>
                    <div>🎯 Voters: <span className="text-cyan-400">+10 points</span> for detecting the lie</div>
                  </div>
                </div>

                <button
                  onClick={startPractice}
                  className="w-full px-8 py-6 text-3xl font-black bg-gradient-to-r from-pink-500 to-yellow-400 rounded-xl hover:from-pink-400 hover:to-yellow-300 transition-all hover:scale-105 shadow-lg shadow-yellow-500/50"
                >
                  GOT IT! LET'S PLAY
                </button>
              </div>
            )}

            {selectedGameMode === 'trivia' && (
              <div className="bg-purple-900/50 backdrop-blur-sm border-4 border-yellow-500 rounded-3xl p-8 shadow-2xl shadow-yellow-500/50 space-y-6">
                <div className="text-center">
                  <h3 className="text-3xl font-black text-yellow-400 mb-4">
                    Trivia with Bluff Answers
                  </h3>
                  <p className="text-xl text-white mb-6">
                    Here's how it works:
                  </p>
                </div>

                <div className="space-y-4 text-lg text-cyan-300">
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">1.</span> A random player becomes <span className="text-yellow-400 font-black">THE EXPERT</span> (announced for 5 seconds)
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">2.</span> The Expert sees the <span className="text-yellow-400 font-black">trivia question and correct answer</span> (15 seconds to read)
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">3.</span> All other players create <span className="text-pink-400 font-black">fake answers</span> to trick everyone (30 seconds)
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">4.</span> Everyone votes on which answer is <span className="text-green-400 font-black">the real one</span> (20 seconds)
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-400/50">
                    <span className="text-yellow-400 font-black text-2xl">5.</span> The real answer is revealed! See who fooled who
                  </div>
                  
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-yellow-500">
                    <div className="text-yellow-400 font-black text-2xl mb-2">SCORING:</div>
                    <div>🎭 Bluffers: <span className="text-pink-400">+10 points</span> for each vote their fake answer gets</div>
                    <div>🎯 Voters: <span className="text-cyan-400">+10 points</span> for finding the real answer</div>
                    <div>⭐ Bonus: <span className="text-yellow-400">+25 points</span> if your fake answer gets the most votes</div>
                  </div>
                </div>

                <button
                  onClick={startPractice}
                  className="w-full px-8 py-6 text-3xl font-black bg-gradient-to-r from-yellow-500 to-orange-400 rounded-xl hover:from-yellow-400 hover:to-orange-300 transition-all hover:scale-105 shadow-lg shadow-yellow-500/50"
                >
                  GOT IT! LET'S PLAY
                </button>
              </div>
            )}

            {selectedGameMode === 'mixed' && (
              <div className="bg-purple-900/50 backdrop-blur-sm border-4 border-cyan-500 rounded-3xl p-8 shadow-2xl shadow-cyan-500/50 space-y-6">
                <div className="text-center">
                  <h3 className="text-3xl font-black text-cyan-400 mb-4">
                    Mixed Mode
                  </h3>
                  <p className="text-xl text-white mb-6">
                    You'll play both game types:
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="bg-black/30 rounded-xl p-6 border-2 border-pink-400/50">
                    <h4 className="text-2xl font-black text-pink-400 mb-3">🎭 Two Truths & A Lie</h4>
                    <p className="text-cyan-300">Create statements about yourself and fool your friends by hiding one lie among two truths.</p>
                  </div>

                  <div className="bg-black/30 rounded-xl p-6 border-2 border-yellow-400/50">
                    <h4 className="text-2xl font-black text-yellow-400 mb-3">🧠 Trivia with Bluff</h4>
                    <p className="text-cyan-300">One expert knows the answer. Others create fake answers to trick everyone into voting for their bluff.</p>
                  </div>

                  <div className="bg-black/30 rounded-xl p-6 border-2 border-cyan-500">
                    <div className="text-cyan-400 font-black text-2xl mb-2">The rounds will alternate!</div>
                    <div className="text-lg text-cyan-300">Round 1: Two Truths & A Lie → Round 2: Trivia → Round 3: Two Truths...</div>
                  </div>
                </div>

                <button
                  onClick={startPractice}
                  className="w-full px-8 py-6 text-3xl font-black bg-gradient-to-r from-cyan-500 to-pink-400 rounded-xl hover:from-cyan-400 hover:to-pink-300 transition-all hover:scale-105 shadow-lg shadow-cyan-500/50"
                >
                  GOT IT! LET'S PLAY
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {screen === 'game' && (
        <div className="min-h-screen p-6">
          <div className="max-w-6xl mx-auto mb-6">
            <div className="flex justify-between items-center mb-4">
              <div className="text-2xl font-black text-cyan-400">
                ROUND {currentRound}/{selectedRounds}
              </div>
              <div className="text-2xl font-black text-pink-400">
                {roundType === 'twoTruths' ? 'TWO TRUTHS & A LIE' : 'TRIVIA WITH BLUFF'}
              </div>
            </div>
            
            <div className="bg-purple-900/50 border-2 border-cyan-400/50 rounded-xl p-4">
              <div className="flex flex-wrap gap-4 justify-center">
                {players.map(player => (
                  <div key={player} className="flex items-center gap-2">
                    <span className="text-cyan-300">{player}:</span>
                    <span className="text-yellow-400 font-black">{scores[player]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {gamePhase === 'setup' && (
            <div className="max-w-3xl mx-auto flex flex-col items-center justify-center" style={{minHeight: '60vh'}}>
              <div className="bg-gradient-to-r from-pink-500 to-yellow-400 border-4 border-yellow-400 rounded-3xl p-12 shadow-2xl shadow-pink-500/50 text-center">
                <h2 className="text-6xl font-black mb-6 text-black">
                  {subjectPlayer}
                </h2>
                <div className="text-4xl font-black text-black mb-4">
                  IS THE SUBJECT!
                </div>
                <div className="text-8xl font-black text-black animate-pulse">
                  {timeLeft}
                </div>
              </div>
            </div>
          )}

          {gamePhase === 'creation' && roundType === 'twoTruths' && (
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-center mb-8">
                <div className={`flex items-center gap-3 px-8 py-4 rounded-full border-4 ${
                  timeLeft <= 5 ? 'border-red-500 bg-red-500/20 animate-pulse' : 'border-cyan-400 bg-cyan-400/20'
                }`}>
                  <Clock className="w-8 h-8" />
                  <span className="text-4xl font-black">{timeLeft}s</span>
                </div>
              </div>

              <div className="bg-purple-900/50 border-4 border-pink-500 rounded-3xl p-8 space-y-6">
                <div className="text-center mb-8">
                  <h3 className="text-4xl font-black text-pink-400 mb-2">
                    {(() => {
                      const humanPlayers = players.filter(p => !p.startsWith('Bot'));
                      const isHumanSubject = humanPlayers.includes(subjectPlayer);
                      
                      if (isHumanSubject) {
                        return `${subjectPlayer.toUpperCase()} - YOU ARE THE SUBJECT!`;
                      } else {
                        return `${subjectPlayer} IS CREATING...`;
                      }
                    })()}
                  </h3>
                  <p className="text-xl text-cyan-300">
                    Write 2 truths and 1 lie about yourself
                  </p>
                </div>

                {(() => {
                  const humanPlayers = players.filter(p => !p.startsWith('Bot'));
                  const isHumanSubject = humanPlayers.includes(subjectPlayer);
                  
                  if (isHumanSubject) {
                    return (
                      <>
                        {[0, 1, 2].map(index => (
                          <div key={index} className="space-y-2">
                            <div className="flex items-center justify-between mb-2">
                              <label className="text-xl font-black text-yellow-400">
                                Statement {index + 1}
                              </label>
                              <button
                                onClick={() => selectLie(index)}
                                disabled={statements[index].trim() === ''}
                                className={`px-4 py-2 rounded-lg font-black transition-all ${
                                  lieIndex === index 
                                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/50' 
                                    : statements[index].trim() === ''
                                    ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
                                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600 cursor-pointer'
                                }`}
                              >
                                {lieIndex === index ? '❌ THIS IS THE LIE' : '⭕ Mark as Lie'}
                              </button>
                            </div>
                            <input
                              type="text"
                              value={statements[index]}
                              onChange={(e) => updateStatement(index, e.target.value)}
                              placeholder="Enter your statement..."
                              maxLength={100}
                              className="w-full px-6 py-4 bg-black/50 border-3 border-cyan-400 rounded-xl text-xl text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 transition-all"
                            />
                          </div>
                        ))}

                        <div className="flex gap-4">
                          <button
                            onClick={submitStatements}
                            disabled={!statements.every(s => s.trim() !== '') || lieIndex === null}
                            className={`flex-1 px-8 py-6 text-3xl font-black rounded-xl transition-all ${
                              statements.every(s => s.trim() !== '') && lieIndex !== null
                                ? 'bg-gradient-to-r from-cyan-400 to-pink-500 hover:from-cyan-300 hover:to-pink-400 hover:scale-105 cursor-pointer'
                                : 'bg-gray-700 opacity-50 cursor-not-allowed'
                            }`}
                          >
                            {!statements.every(s => s.trim() !== '') 
                              ? 'FILL ALL STATEMENTS' 
                              : lieIndex === null 
                              ? 'MARK WHICH IS THE LIE' 
                              : 'SUBMIT & CONTINUE'}
                          </button>
                        </div>
                      </>
                    );
                  } else {
                    return (
                      <div className="text-center py-12">
                        <div className="text-6xl mb-4">⏳</div>
                        <p className="text-2xl text-cyan-300">
                          Wait for {subjectPlayer} to create their statements...
                        </p>
                      </div>
                    );
                  }
                })()}
              </div>
            </div>
          )}

          {/* TRIVIA CREATION PHASE */}
          {gamePhase === 'creation' && roundType === 'trivia' && triviaQuestion && (
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-center mb-8">
                <div className={`flex items-center gap-3 px-8 py-4 rounded-full border-4 ${
                  timeLeft <= 5 ? 'border-red-500 bg-red-500/20 animate-pulse' : 'border-cyan-400 bg-cyan-400/20'
                }`}>
                  <Clock className="w-8 h-8" />
                  <span className="text-4xl font-black">{timeLeft}s</span>
                </div>
              </div>

              <div className="bg-purple-900/50 border-4 border-yellow-400 rounded-3xl p-8 space-y-6">
                <div className="text-center mb-8">
                  <h3 className="text-4xl font-black text-yellow-400 mb-4">
                    TRIVIA QUESTION
                  </h3>
                  <p className="text-2xl text-white bg-black/30 rounded-xl p-6">
                    {triviaQuestion?.question}
                  </p>
                </div>

                {(() => {
                  const humanPlayers = players.filter(p => !p.startsWith('Bot'));
                  const isHumanExpert = humanPlayers.includes(expertPlayer);
                  const humanBluffers = humanPlayers.filter(p => p !== expertPlayer);
                  const needToBluff = humanBluffers.filter(p => !bluffAnswers[p]);
                  
                  if (isHumanExpert) {
                    // Human is the expert
                    const otherPlayers = players.filter(p => p !== expertPlayer);
                    const allSubmitted = otherPlayers.every(p => bluffAnswers[p] || p.startsWith('Bot'));
                    
                    return (
                      <div className="space-y-4">
                        <div className="bg-green-500/20 border-2 border-green-500 rounded-xl p-6">
                          <p className="text-xl text-green-400 font-black mb-2">
                            ✓ YOU ARE THE EXPERT!
                          </p>
                          <p className="text-lg text-cyan-300">
                            The correct answer is: <span className="text-yellow-400 font-black">{triviaAnswer}</span>
                          </p>
                          <p className="text-md text-gray-300 mt-2">
                            Wait for others to create fake answers...
                          </p>
                        </div>
                        {allSubmitted && (
                          <button
                            onClick={startVotingTrivia}
                            className="w-full px-8 py-6 text-3xl font-black bg-gradient-to-r from-yellow-400 to-pink-500 rounded-xl hover:from-yellow-300 hover:to-pink-400 transition-all hover:scale-105"
                          >
                            ALL ANSWERS IN - START VOTING!
                          </button>
                        )}
                      </div>
                    );
                  } else {
                    // Human needs to create bluff answer
                    return (
                      <div className="space-y-4">
                        <div className="bg-pink-500/20 border-2 border-pink-500 rounded-xl p-6">
                          <p className="text-xl text-pink-400 font-black mb-4">
                            🎭 CREATE A FAKE ANSWER!
                          </p>
                          <p className="text-md text-cyan-300 mb-4">
                            Make it believable to fool others into thinking it's the real answer
                          </p>
                          
                          {humanBluffers.map(player => {
                            const hasSubmitted = bluffAnswers[player];
                            return (
                              <div key={player} className="mb-4">
                                <label className="text-lg font-black text-yellow-400 mb-2 block">
                                  {player}'s Fake Answer:
                                </label>
                                <div className="flex gap-3">
                                  <input
                                    type="text"
                                    value={bluffAnswers[player] || ''}
                                    onChange={(e) => submitBluffAnswer(player, e.target.value)}
                                    placeholder="Enter your fake answer..."
                                    maxLength={50}
                                    disabled={hasSubmitted}
                                    className="flex-1 px-6 py-4 bg-black/50 border-3 border-cyan-400 rounded-xl text-xl text-white placeholder-gray-400 focus:outline-none focus:border-pink-500 transition-all disabled:opacity-50"
                                  />
                                  {hasSubmitted && (
                                    <div className="flex items-center px-4 bg-green-500/20 border-2 border-green-500 rounded-xl">
                                      <CheckCircle className="w-6 h-6 text-green-400" />
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        
                        {needToBluff.length === 0 && (
                          <div className="text-center py-6 bg-green-500/20 border-2 border-green-500 rounded-xl">
                            <p className="text-2xl text-green-400 font-black">
                              ✓ ANSWER SUBMITTED! Waiting for others...
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  }
                })()}
              </div>
            </div>
          )}

          {gamePhase === 'voting' && roundType === 'twoTruths' && (
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-center mb-8">
                <div className={`flex items-center gap-3 px-8 py-4 rounded-full border-4 ${
                  timeLeft <= 5 ? 'border-red-500 bg-red-500/20 animate-pulse' : 'border-cyan-400 bg-cyan-400/20'
                }`}>
                  <Clock className="w-8 h-8" />
                  <span className="text-4xl font-black">{timeLeft}s</span>
                </div>
              </div>

              <div className="bg-purple-900/50 border-4 border-cyan-400 rounded-3xl p-8 space-y-6">
                <div className="text-center mb-8">
                  <h3 className="text-4xl font-black text-cyan-400 mb-2">
                    WHICH ONE IS THE LIE?
                  </h3>
                  <p className="text-xl text-pink-400">
                    {subjectPlayer}'s Statements
                  </p>
                </div>

                {/* Voting Status Display */}
                <div className="bg-black/30 rounded-xl p-4 mb-6">
                  <div className="flex flex-wrap gap-3 justify-center">
                    {players.filter(p => p !== subjectPlayer).map(player => {
                      const hasVoted = votes[player] !== undefined;
                      const isBot = player.startsWith('Bot');
                      
                      return (
                        <div
                          key={player}
                          className={`px-4 py-2 rounded-lg font-black border-2 ${
                            hasVoted
                              ? 'bg-green-500/20 border-green-500 text-green-400'
                              : isBot
                              ? 'bg-gray-700/20 border-gray-600 text-gray-400'
                              : 'bg-yellow-400/20 border-yellow-400 text-yellow-400 animate-pulse'
                          }`}
                        >
                          {hasVoted ? '✓ ' : '⏳ '}
                          {player}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  {statements.map((statement, index) => {
                    const humanPlayers = players.filter(p => !p.startsWith('Bot'));
                    
                    return (
                      <button
                        key={index}
                        onClick={() => {
                          // Check if any human player can vote
                          humanPlayers.forEach(player => {
                            if (player !== subjectPlayer && votes[player] === undefined) {
                              castVote(player, index);
                            }
                          });
                        }}
                        disabled={humanPlayers.every(p => p === subjectPlayer || votes[p] !== undefined)}
                        className={`w-full p-6 rounded-xl border-4 text-left text-xl transition-all ${
                          humanPlayers.some(p => votes[p] === index)
                            ? 'border-yellow-400 bg-yellow-400/20 scale-105'
                            : humanPlayers.every(p => p === subjectPlayer || votes[p] !== undefined)
                            ? 'border-gray-600 bg-gray-800/20 opacity-50 cursor-not-allowed'
                            : 'border-pink-500 bg-pink-500/10 hover:bg-pink-500/20 hover:scale-102 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <span className="font-black text-cyan-400 mr-3">
                              {index + 1}.
                            </span>
                            <span className="text-white">{statement}</span>
                          </div>
                          {humanPlayers.some(p => votes[p] === index) && (
                            <CheckCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 ml-3" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const humanPlayers = players.filter(p => !p.startsWith('Bot'));
                  const humanSubject = humanPlayers.includes(subjectPlayer);
                  const humanVoters = humanPlayers.filter(p => p !== subjectPlayer);
                  const allHumanVoted = humanVoters.every(p => votes[p] !== undefined);
                  const waitingVoters = humanVoters.filter(p => votes[p] === undefined);
                  
                  if (humanSubject) {
                    // Human is the subject
                    const otherPlayers = players.filter(p => p !== subjectPlayer);
                    const allVoted = otherPlayers.every(p => votes[p] !== undefined);
                    
                    return (
                      <div className="space-y-4">
                        <div className="text-center py-6">
                          <p className="text-2xl text-cyan-300">
                            Wait for others to vote on your statements...
                          </p>
                        </div>
                        {allVoted && (
                          <button
                            onClick={showReveal}
                            className="w-full px-8 py-6 text-3xl font-black bg-gradient-to-r from-yellow-400 to-pink-500 rounded-xl hover:from-yellow-300 hover:to-pink-400 transition-all hover:scale-105 shadow-lg shadow-pink-500/50"
                          >
                            EVERYONE VOTED - REVEAL NOW!
                          </button>
                        )}
                      </div>
                    );
                  } else if (allHumanVoted) {
                    // All human voters have voted
                    return (
                      <div className="text-center py-6 bg-green-500/20 border-2 border-green-500 rounded-xl">
                        <p className="text-2xl text-green-400 font-black">
                          ✓ ALL VOTES SUBMITTED! Waiting for others...
                        </p>
                      </div>
                    );
                  } else {
                    // Show who needs to vote
                    return (
                      <div className="text-center py-6 bg-yellow-400/20 border-2 border-yellow-400 rounded-xl">
                        <p className="text-2xl text-yellow-400 font-black mb-2">
                          👉 {waitingVoters.join(', ')} - YOUR TURN TO VOTE!
                        </p>
                        <p className="text-lg text-cyan-300">
                          Click on the statement you think is the lie
                        </p>
                      </div>
                    );
                  }
                })()}
              </div>
            </div>
          )}

          {/* TRIVIA VOTING PHASE */}
          {gamePhase === 'voting' && roundType === 'trivia' && (
            <div className="max-w-4xl mx-auto">
              <div className="flex justify-center mb-8">
                <div className={`flex items-center gap-3 px-8 py-4 rounded-full border-4 ${
                  timeLeft <= 5 ? 'border-red-500 bg-red-500/20 animate-pulse' : 'border-cyan-400 bg-cyan-400/20'
                }`}>
                  <Clock className="w-8 h-8" />
                  <span className="text-4xl font-black">{timeLeft}s</span>
                </div>
              </div>

              <div className="bg-purple-900/50 border-4 border-yellow-400 rounded-3xl p-8 space-y-6">
                <div className="text-center mb-8">
                  <h3 className="text-4xl font-black text-yellow-400 mb-2">
                    WHICH ANSWER IS REAL?
                  </h3>
                  <p className="text-xl text-cyan-300">
                    {triviaQuestion?.question}
                  </p>
                </div>

                {/* Voting Status Display */}
                <div className="bg-black/30 rounded-xl p-4 mb-6">
                  <div className="flex flex-wrap gap-3 justify-center">
                    {players.map(player => {
                      const hasVoted = votes[player] !== undefined;
                      const isBot = player.startsWith('Bot');
                      
                      return (
                        <div
                          key={player}
                          className={`px-4 py-2 rounded-lg font-black border-2 ${
                            hasVoted
                              ? 'bg-green-500/20 border-green-500 text-green-400'
                              : isBot
                              ? 'bg-gray-700/20 border-gray-600 text-gray-400'
                              : 'bg-yellow-400/20 border-yellow-400 text-yellow-400 animate-pulse'
                          }`}
                        >
                          {hasVoted ? '✓ ' : '⏳ '}
                          {player}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  {(() => {
                    // Create array of all answers (real + bluff)
                    const allAnswers = [
                      { text: triviaAnswer, isReal: true, player: expertPlayer },
                      ...Object.entries(bluffAnswers).map(([player, answer]) => ({
                        text: answer,
                        isReal: false,
                        player: player
                      }))
                    ];
                    
                    // Shuffle answers
                    const shuffled = allAnswers.sort(() => Math.random() - 0.5);
                    const humanPlayers = players.filter(p => !p.startsWith('Bot'));
                    
                    return shuffled.map((answer, index) => {
                      const humanVotedFor = humanPlayers.some(p => votes[p] === index);
                      
                      return (
                        <button
                          key={index}
                          onClick={() => {
                            humanPlayers.forEach(player => {
                              if (votes[player] === undefined) {
                                castVoteTrivia(player, index);
                              }
                            });
                          }}
                          disabled={humanPlayers.every(p => votes[p] !== undefined)}
                          className={`w-full p-6 rounded-xl border-4 text-left text-xl transition-all ${
                            humanVotedFor
                              ? 'border-yellow-400 bg-yellow-400/20 scale-105'
                              : humanPlayers.every(p => votes[p] !== undefined)
                              ? 'border-gray-600 bg-gray-800/20 opacity-50 cursor-not-allowed'
                              : 'border-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20 hover:scale-102 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <span className="font-black text-yellow-400 mr-3">
                                {String.fromCharCode(65 + index)}.
                              </span>
                              <span className="text-white">{answer.text}</span>
                            </div>
                            {humanVotedFor && (
                              <CheckCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 ml-3" />
                            )}
                          </div>
                        </button>
                      );
                    });
                  })()}
                </div>

                {(() => {
                  const humanPlayers = players.filter(p => !p.startsWith('Bot'));
                  const allHumanVoted = humanPlayers.every(p => votes[p] !== undefined);
                  const waitingVoters = humanPlayers.filter(p => votes[p] === undefined);
                  
                  if (allHumanVoted) {
                    return (
                      <div className="text-center py-6 bg-green-500/20 border-2 border-green-500 rounded-xl">
                        <p className="text-2xl text-green-400 font-black">
                          ✓ ALL VOTES SUBMITTED! Waiting for others...
                        </p>
                      </div>
                    );
                  } else {
                    return (
                      <div className="text-center py-6 bg-yellow-400/20 border-2 border-yellow-400 rounded-xl">
                        <p className="text-2xl text-yellow-400 font-black mb-2">
                          👉 {waitingVoters.join(', ')} - YOUR TURN TO VOTE!
                        </p>
                        <p className="text-lg text-cyan-300">
                          Click on the answer you think is real
                        </p>
                      </div>
                    );
                  }
                })()}
              </div>
            </div>
          )}

          {gamePhase === 'reveal' && roundType === 'twoTruths' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-purple-900/50 border-4 border-yellow-400 rounded-3xl p-8 space-y-6">
                <div className="text-center mb-8">
                  <h3 className="text-5xl font-black text-yellow-400 mb-4 animate-pulse">
                    REVEAL!
                  </h3>
                </div>

                <div className="space-y-4">
                  {statements.map((statement, index) => {
                    const isLie = index === lieIndex;
                    const votesForThis = Object.values(votes).filter(v => v === index).length;
                    const voterNames = Object.entries(votes)
                      .filter(([, voteIndex]) => voteIndex === index)
                      .map(([name]) => name);
                    
                    return (
                      <div
                        key={index}
                        className={`p-6 rounded-xl border-4 ${
                          isLie 
                            ? 'border-red-500 bg-red-500/20' 
                            : 'border-green-500 bg-green-500/20'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0">
                            {isLie ? (
                              <XCircle className="w-8 h-8 text-red-500" />
                            ) : (
                              <CheckCircle className="w-8 h-8 text-green-500" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="text-xl text-white mb-2">
                              <span className="font-black text-cyan-400 mr-3">{index + 1}.</span>
                              {statement}
                            </div>
                            <div className={`text-lg font-black ${isLie ? 'text-red-400' : 'text-green-400'}`}>
                              {isLie ? '❌ LIE!' : '✓ TRUTH!'}
                            </div>
                            {votesForThis > 0 && (
                              <div className="text-sm text-cyan-300 mt-2">
                                Voted by: {voterNames.join(', ')} ({votesForThis} vote{votesForThis > 1 ? 's' : ''})
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-center py-6 bg-yellow-400/20 border-2 border-yellow-400 rounded-xl">
                  <p className="text-2xl text-yellow-400 font-black">
                    Calculating scores...
                  </p>
                </div>
              </div>
            </div>
          )}

          {gamePhase === 'scoring' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-purple-900/50 border-4 border-pink-500 rounded-3xl p-8 space-y-6">
                <div className="text-center mb-8">
                  <h3 className="text-5xl font-black text-pink-400 mb-4">
                    ROUND {currentRound} SCORES
                  </h3>
                </div>

                <div className="space-y-3">
                  {players.map(player => {
                    const change = roundScoreChanges[player] || 0;
                    return (
                      <div
                        key={player}
                        className="bg-black/30 border-2 border-cyan-400/50 rounded-xl px-6 py-4 flex items-center justify-between"
                      >
                        <span className="text-xl text-cyan-300">{player}</span>
                        <div className="flex items-center gap-4">
                          {change > 0 && (
                            <span className="text-lg text-green-400 font-black">
                              +{change}
                            </span>
                          )}
                          <span className="text-2xl text-yellow-400 font-black">
                            {scores[player]}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-center py-6">
                  <p className="text-xl text-cyan-300">
                    Next round starting soon...
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {screen === 'endGame' && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6">
          <div className="w-full max-w-4xl space-y-8">
            <h2 className="text-6xl md:text-7xl font-black text-center mb-8">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 animate-pulse">
                GAME OVER!
              </span>
            </h2>

            <div className="bg-purple-900/50 backdrop-blur-sm border-4 border-yellow-400 rounded-3xl p-8 shadow-2xl shadow-yellow-500/50 space-y-6">
              <div className="text-center mb-8">
                <Trophy className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
                <h3 className="text-4xl font-black text-yellow-400">FINAL RANKINGS</h3>
              </div>

              <div className="space-y-4">
                {getSortedPlayers().map((player, index) => {
                  const colors = [
                    'border-yellow-400 bg-yellow-400/20',
                    'border-gray-300 bg-gray-300/20',
                    'border-orange-600 bg-orange-600/20'
                  ];
                  const medals = ['🥇', '🥈', '🥉'];
                  
                  return (
                    <div
                      key={player}
                      className={`p-6 rounded-xl border-4 ${
                        index < 3 ? colors[index] : 'border-cyan-400/50 bg-cyan-400/10'
                      } transform transition-all hover:scale-105`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-4xl font-black text-white">
                            {index < 3 ? medals[index] : `${index + 1}.`}
                          </span>
                          <span className="text-2xl font-black text-cyan-300">
                            {player}
                          </span>
                        </div>
                        <span className="text-3xl font-black text-yellow-400">
                          {scores[player]} pts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid md:grid-cols-2 gap-4 pt-6">
                <button
                  onClick={resetGame}
                  className="px-8 py-5 text-2xl font-black bg-gradient-to-r from-cyan-400 to-pink-500 rounded-xl hover:from-cyan-300 hover:to-pink-400 transition-all hover:scale-105 shadow-lg shadow-pink-500/50"
                >
                  NEW GAME
                </button>
                <button
                  onClick={() => {
                    setScreen('playerEntry');
                    setCurrentRound(0);
                    setSelectedRounds(null);
                  }}
                  className="px-8 py-5 text-2xl font-black bg-gradient-to-r from-pink-500 to-yellow-400 rounded-xl hover:from-pink-400 hover:to-yellow-300 transition-all hover:scale-105 shadow-lg shadow-yellow-500/50"
                >
                  CHANGE PLAYERS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}