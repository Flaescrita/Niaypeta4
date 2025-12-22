import React, { useState, useEffect } from 'react';
import { User, Lock, LogOut, Camera, Crown, Sword, Heart, Moon, Sun } from 'lucide-react';
import { pokemonSpecies } from './pokemonSpecies';
import { pokedex } from './pokedex';
import { naturezas, aplicarNatureza } from './naturezas';

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedUsername, setSelectedUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [tempLevel, setTempLevel] = useState('');
  const [showClassModal, setShowClassModal] = useState(false);
  const [currentSlot, setCurrentSlot] = useState(null);
  const [showImageUrlModal, setShowImageUrlModal] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [classSearch, setClassSearch] = useState('');
  const [showSkillsModal, setShowSkillsModal] = useState(false);
  const [showHPModal, setShowHPModal] = useState(false);
  const [hpValue, setHpValue] = useState('');
  const [hoveredAttribute, setHoveredAttribute] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [showAddPokemonModal, setShowAddPokemonModal] = useState(false);
  const [showXPModal, setShowXPModal] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [xpToAdd, setXpToAdd] = useState('');
  const [currentArea, setCurrentArea] = useState('Treinador');
  const [showPokemonImageModal, setShowPokemonImageModal] = useState(false);
  const [pokemonImageUrl, setPokemonImageUrl] = useState('');
  const [showPokedexModal, setShowPokedexModal] = useState(false);
  const [selectedPokedexEntry, setSelectedPokedexEntry] = useState(null);
  const [showEditPokemonModal, setShowEditPokemonModal] = useState(false);
  const [editingPokemon, setEditingPokemon] = useState(null);
  const [pokemonEditForm, setPokemonEditForm] = useState({
    natureza: '',
    atributosBasais: {
      saude: 1,
      ataque: 1,
      defesa: 1,
      ataqueEspecial: 1,
      defesaEspecial: 1,
      velocidade: 1
    },
    pontosPorNivel: {
      saude: 0,
      ataque: 0,
      defesa: 0,
      ataqueEspecial: 0,
      defesaEspecial: 0,
      velocidade: 0
    },
    deslocamentos: {
      terrestre: false,
      nadar: false,
      voar: false,
      cavar: false,
      submerso: false
    },
    peso: 0,
    altura: 0,
    lealdade: 0
  });
  
  const [pokemonForm, setPokemonForm] = useState({
    name: '',
    species: '',
    captured: true,
    exotic: false,
    level: 1,
    exoticName: '',
    currentXP: 0,
    image: ''
  });

  // Listener para receber Pokémon do gerador
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data.type === 'ADD_POKEMON_NPC') {
        if (currentUser && currentUser.type === 'mestre') {
          const pokemons = event.data.pokemons;
          // Adicionar à lista de Pokémon NPC do mestre
          const currentNPCs = currentUser.pokemonNPC || [];
          const newNPCs = [...currentNPCs, ...pokemons];
          
          updateUser('Mestre', { pokemonNPC: newNPCs });
          setCurrentUser(prev => ({ ...prev, pokemonNPC: newNPCs }));
        }
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [currentUser]);

  const defaultTrainer = {
    type: 'treinador', image: '', level: 1, mainTeam: 0, pcPokemon: 0, pokedexCount: 0,
    classes: ['', '', '', ''],
    attributes: { saude: 10, ataque: 10, defesa: 10, ataqueEspecial: 10, defesaEspecial: 10, velocidade: 10 },
    skills: { saude: [], ataque: [], defesa: [], ataqueEspecial: [], defesaEspecial: [], velocidade: [] },
    currentHP: 44, maxHP: 44,
    team: [null, null, null, null, null, null],
    pc: [],
    pokedex: []
  };

  // Função para carregar dados salvos do localStorage
  const loadSavedData = () => {
    try {
      const savedData = localStorage.getItem('niaypetacorp_data');
      if (savedData) {
        return JSON.parse(savedData);
      }
    } catch (error) {
      console.error('Erro ao carregar dados salvos:', error);
    }
    // Se não houver dados salvos, retorna dados padrão
    return {
      Mestre: { type: 'mestre', pokemonNPC: [] },
      Alocin: JSON.parse(JSON.stringify(defaultTrainer)),
      Lila: JSON.parse(JSON.stringify(defaultTrainer)),
      Ludovic: JSON.parse(JSON.stringify(defaultTrainer)),
      Noryat: JSON.parse(JSON.stringify(defaultTrainer)),
      Pedro: JSON.parse(JSON.stringify(defaultTrainer))
    };
  };

  const [usersData, setUsersData] = useState(loadSavedData());

  const users = [
    { username: 'Mestre', type: 'mestre' },
    { username: 'Alocin', type: 'treinador' },
    { username: 'Lila', type: 'treinador' },
    { username: 'Ludovic', type: 'treinador' },
    { username: 'Noryat', type: 'treinador' },
    { username: 'Pedro', type: 'treinador' }
  ];

  const correctPassword = 'DnD7MarPkm';
  const mestreAreas = ['Treinador NPC', 'Pokémon NPC', 'Enciclopédia M', 'Treinadores', 'Gerador de Pokémon'];
  const treinadorAreas = ['Treinador', 'PC', 'Pokédex', 'Mochila', 'Características & Talentos', 'Pokéloja', 'Enciclopédia'];

  const attributeModifiers = {
    1: -9, 2: -8, 3: -7, 4: -6, 5: -5, 6: -4, 7: -3, 8: -2, 9: -1, 10: 0,
    11: 0, 12: 1, 13: 1, 14: 2, 15: 2, 16: 3, 17: 3, 18: 4, 19: 4, 20: 5,
    21: 5, 22: 6, 23: 6, 24: 7, 25: 7, 26: 8, 27: 8, 28: 9, 29: 9, 30: 10,
    31: 10, 32: 11, 33: 11, 34: 12, 35: 12, 36: 13, 37: 13, 38: 14, 39: 14, 40: 15
  };

  const skillsByAttribute = {
    saude: ['Apneia', 'Imunidade', 'Jejum', 'Resiliência'],
    ataque: ['Corrida', 'Força', 'Intimidação', 'Salto'],
    defesa: ['Concentração', 'Deflexão', 'Incansável', 'Regeneração'],
    ataqueEspecial: ['Engenharia', 'História', 'Investigação', 'Programação'],
    defesaEspecial: ['Empatia', 'Manha', 'Manipulação', 'Percepção'],
    velocidade: ['Acrobacia', 'Furtividade', 'Performance', 'Prestidigitação']
  };

  const attributeNames = {
    saude: 'Saúde', ataque: 'Ataque', defesa: 'Defesa',
    ataqueEspecial: 'Ataque Especial', defesaEspecial: 'Defesa Especial', velocidade: 'Velocidade'
  };

  const levelXPTable = {
    1:0,2:25,3:50,4:100,5:150,6:200,7:400,8:600,9:800,10:1000,11:1500,12:2000,13:3000,14:4000,15:5000,
    16:6000,17:7000,18:8000,19:9000,20:10000,21:11500,22:13000,23:14500,24:16000,25:17500,26:19000,
    27:20500,28:22000,29:23500,30:25000,31:27500,32:30000,33:32500,34:35000,35:37500,36:40000,37:42500,
    38:45000,39:47500,40:50000,41:55000,42:60000,43:65000,44:70000,45:75000,46:80000,47:85000,48:90000,
    49:95000,50:100000,51:110000,52:120000,53:130000,54:140000,55:150000,56:160000,57:170000,58:180000,
    59:190000,60:200000,61:210000,62:220000,63:230000,64:240000,65:250000,66:260000,67:270000,68:280000,
    69:290000,70:300000,71:310000,72:320000,73:330000,74:340000,75:350000,76:360000,77:370000,78:380000,
    79:390000,80:400000,81:410000,82:420000,83:430000,84:440000,85:450000,86:460000,87:470000,88:480000,
    89:490000,90:500000,91:510000,92:520000,93:530000,94:540000,95:550000,96:560000,97:570000,98:580000,
    99:590000,100:600000
  };

  // pokemonSpecies agora importado de pokemonSpecies.js (1151 espécies)
  
  // Função para abrir detalhes do Pokémon na Pokédex
  const openPokedexDetails = (speciesName) => {
    const pokemonData = pokedex.find(p => p.nome.toLowerCase() === speciesName.toLowerCase());
    if (pokemonData) {
      setSelectedPokedexEntry(pokemonData);
      setShowPokedexModal(true);
    }
  };
  
  // Função para abrir modal de edição de Pokémon
  const openEditPokemon = (pokemon, location, index) => {
    // Carregar dados existentes ou valores padrão
    const pokemonData = pokedex.find(p => p.nome.toLowerCase() === pokemon.species.toLowerCase());
    
    setPokemonEditForm({
      natureza: pokemon.natureza || '',
      atributosBasais: pokemon.atributosBasais || pokemonData?.statusBasais || {
        saude: 1, ataque: 1, defesa: 1, ataqueEspecial: 1, defesaEspecial: 1, velocidade: 1
      },
      pontosPorNivel: pokemon.pontosPorNivel || {
        saude: 0, ataque: 0, defesa: 0, ataqueEspecial: 0, defesaEspecial: 0, velocidade: 0
      },
      deslocamentos: pokemon.deslocamentos || {
        terrestre: false, nadar: false, voar: false, cavar: false, submerso: false
      },
      peso: pokemon.peso || pokemonData?.peso || 0,
      altura: pokemon.altura || pokemonData?.altura || 0,
      lealdade: pokemon.lealdade || 0
    });
    
    setEditingPokemon({ ...pokemon, location, index });
    setShowEditPokemonModal(true);
  };
  
  // Função para salvar edição de Pokémon
  const saveEditPokemon = () => {
    if (!editingPokemon) return;
    
    const naturezaObj = naturezas.find(n => n.nome === pokemonEditForm.natureza);
    
    // Calcular atributos com natureza
    const atributosComNatureza = naturezaObj 
      ? aplicarNatureza(pokemonEditForm.atributosBasais, naturezaObj)
      : {...pokemonEditForm.atributosBasais};
    
    // Calcular atributos totais
    const atributosTotais = {
      saude: atributosComNatureza.saude + pokemonEditForm.pontosPorNivel.saude,
      ataque: atributosComNatureza.ataque + pokemonEditForm.pontosPorNivel.ataque,
      defesa: atributosComNatureza.defesa + pokemonEditForm.pontosPorNivel.defesa,
      ataqueEspecial: atributosComNatureza.ataqueEspecial + pokemonEditForm.pontosPorNivel.ataqueEspecial,
      defesaEspecial: atributosComNatureza.defesaEspecial + pokemonEditForm.pontosPorNivel.defesaEspecial,
      velocidade: atributosComNatureza.velocidade + pokemonEditForm.pontosPorNivel.velocidade
    };
    
    const updatedPokemon = {
      ...editingPokemon,
      natureza: pokemonEditForm.natureza,
      naturezaObj: naturezaObj,
      atributosBasais: pokemonEditForm.atributosBasais,
      atributosComNatureza: atributosComNatureza,
      pontosPorNivel: pokemonEditForm.pontosPorNivel,
      atributosTotais: atributosTotais,
      deslocamentos: pokemonEditForm.deslocamentos,
      peso: pokemonEditForm.peso,
      altura: pokemonEditForm.altura,
      lealdade: pokemonEditForm.lealdade
    };
    
    if (editingPokemon.location === 'team') {
      const newTeam = [...currentUser.team];
      newTeam[editingPokemon.index] = updatedPokemon;
      updateUser(currentUser.username, { team: newTeam });
      setCurrentUser(prev => ({ ...prev, team: newTeam }));
    } else if (editingPokemon.location === 'pc') {
      const newPC = [...currentUser.pc];
      newPC[editingPokemon.index] = updatedPokemon;
      updateUser(currentUser.username, { pc: newPC });
      setCurrentUser(prev => ({ ...prev, pc: newPC }));
    }
    
    setShowEditPokemonModal(false);
    setEditingPokemon(null);
  };
  
  const pokeballs = ['Pokébola', 'Grande Bola', 'Ultra Bola', 'Master Ball', 'Safari Ball', 'Rapid Ball', 'Level Ball', 'Heavy Ball'];

  const classes = [
    { name: 'Artista', isClass: true, color: 'bg-blue-300' },
    { name: 'Beldade', isClass: false, color: 'bg-blue-300' },
    { name: 'Cativante', isClass: false, color: 'bg-blue-300' },
    { name: 'Coreógrafo', isClass: false, color: 'bg-blue-300' },
    { name: 'Descolado', isClass: false, color: 'bg-blue-300' },
    { name: 'Estilista', isClass: false, color: 'bg-blue-300' },
    { name: 'Nerd', isClass: false, color: 'bg-blue-300' },
    { name: 'Parrudo', isClass: false, color: 'bg-blue-300' },
    { name: 'Captor', isClass: true, color: 'bg-orange-400' },
    { name: 'Artífice', isClass: false, color: 'bg-orange-400' },
    { name: 'Colecionador', isClass: false, color: 'bg-orange-400' },
    { name: 'Domador', isClass: false, color: 'bg-orange-400' },
    { name: 'Engenheiro', isClass: false, color: 'bg-orange-400' },
    { name: 'Ladrão', isClass: false, color: 'bg-orange-400' },
    { name: 'Malabarista', isClass: false, color: 'bg-orange-400' },
    { name: 'Pokébolista', isClass: false, color: 'bg-orange-400' },
    { name: 'Criador', isClass: true, color: 'bg-pink-400' },
    { name: 'Botânico', isClass: false, color: 'bg-pink-400' },
    { name: 'Cozinheiro', isClass: false, color: 'bg-pink-400' },
    { name: 'Cuidador', isClass: false, color: 'bg-pink-400' },
    { name: 'Evolucionista', isClass: false, color: 'bg-pink-400' },
    { name: 'Incubador', isClass: false, color: 'bg-pink-400' },
    { name: 'Médico', isClass: false, color: 'bg-pink-400' },
    { name: 'Tutor', isClass: false, color: 'bg-pink-400' },
    { name: 'Guerreiro', isClass: true, color: 'bg-yellow-600' },
    { name: 'Artista Marcial', isClass: false, color: 'bg-yellow-600' },
    { name: 'Atleta', isClass: false, color: 'bg-yellow-600' },
    { name: 'Áugure', isClass: false, color: 'bg-yellow-600' },
    { name: 'Bandido', isClass: false, color: 'bg-yellow-600' },
    { name: 'Monge', isClass: false, color: 'bg-yellow-600' },
    { name: 'Ninja', isClass: false, color: 'bg-yellow-600' },
    { name: 'Soldado', isClass: false, color: 'bg-yellow-600' },
    { name: 'Místico', isClass: true, color: 'bg-purple-500' },
    { name: 'Bardo', isClass: false, color: 'bg-purple-500' },
    { name: 'Guardião', isClass: false, color: 'bg-purple-500' },
    { name: 'Ilusionista', isClass: false, color: 'bg-purple-500' },
    { name: 'Médium', isClass: false, color: 'bg-purple-500' },
    { name: 'Orador', isClass: false, color: 'bg-purple-500' },
    { name: 'Rúnico', isClass: false, color: 'bg-purple-500' },
    { name: 'Xamã', isClass: false, color: 'bg-purple-500' },
    { name: 'Pesquisador', isClass: true, color: 'bg-blue-800' },
    { name: 'Cientista', isClass: false, color: 'bg-blue-800' },
    { name: 'Fotógrafo', isClass: false, color: 'bg-blue-800' },
    { name: 'Hipnólogo', isClass: false, color: 'bg-blue-800' },
    { name: 'Observador', isClass: false, color: 'bg-blue-800' },
    { name: 'Ocultista', isClass: false, color: 'bg-blue-800' },
    { name: 'Petrologista', isClass: false, color: 'bg-blue-800' },
    { name: 'Professor', isClass: false, color: 'bg-blue-800' },
    { name: 'Psíquico', isClass: true, color: 'bg-amber-700' },
    { name: 'Ardente', isClass: false, color: 'bg-amber-700' },
    { name: 'Bruxo', isClass: false, color: 'bg-amber-700' },
    { name: 'Célio', isClass: false, color: 'bg-amber-700' },
    { name: 'Empático', isClass: false, color: 'bg-amber-700' },
    { name: 'Nebuloso', isClass: false, color: 'bg-amber-700' },
    { name: 'Terrulento', isClass: false, color: 'bg-amber-700' },
    { name: 'Vidente', isClass: false, color: 'bg-amber-700' },
    { name: 'Ranger', isClass: true, color: 'bg-green-600' },
    { name: 'Aventureiro', isClass: false, color: 'bg-green-600' },
    { name: 'Cavaleiro', isClass: false, color: 'bg-green-600' },
    { name: 'Detetive', isClass: false, color: 'bg-green-600' },
    { name: 'Guia', isClass: false, color: 'bg-green-600' },
    { name: 'Oficial', isClass: false, color: 'bg-green-600' },
    { name: 'Pactuário', isClass: false, color: 'bg-green-600' },
    { name: 'Policial', isClass: false, color: 'bg-green-600' },
    { name: 'Treinador', isClass: true, color: 'bg-red-600' },
    { name: 'Azarão', isClass: false, color: 'bg-red-600' },
    { name: 'Caçador', isClass: false, color: 'bg-red-600' },
    { name: 'Elementalista', isClass: false, color: 'bg-red-600' },
    { name: 'Especialista', isClass: false, color: 'bg-red-600' },
    { name: 'Estrategista', isClass: false, color: 'bg-red-600' },
    { name: 'Inquebrável', isClass: false, color: 'bg-red-600' },
    { name: 'Síncrono', isClass: false, color: 'bg-red-600' }
  ];

  // SALVAMENTO AUTOMÁTICO: Salva dados toda vez que usersData mudar
  useEffect(() => {
    try {
      localStorage.setItem('niaypetacorp_data', JSON.stringify(usersData));
      console.log('✅ Dados salvos automaticamente!');
    } catch (error) {
      console.error('❌ Erro ao salvar dados:', error);
    }
  }, [usersData]);

  const getUserButtonStyle = (username) => {
    const base = "p-4 rounded-lg border-2 transition-all duration-200 flex items-center justify-center gap-2 ";
    const isSelected = selectedUsername === username;
    const styles = {
      'Mestre': 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white',
      'Alocin': 'bg-gradient-to-r from-blue-900 to-black text-white',
      'Noryat': 'bg-gradient-to-r from-black via-black to-white text-white',
      'Lila': 'bg-gradient-to-r from-purple-600 to-red-600 text-white',
      'Pedro': 'bg-gradient-to-r from-blue-600 to-green-600 text-white',
      'Ludovic': 'bg-gradient-to-r from-red-600 to-black text-white'
    };
    return base + styles[username] + ' ' + (isSelected ? 'border-blue-500' : 'hover:border-gray-400');
  };

  const updateUser = (username, updates) => {
    setUsersData(prev => ({ ...prev, [username]: { ...prev[username], ...updates } }));
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!selectedUsername) {
      setError('Por favor, selecione um usuário');
      return;
    }
    if (password === correctPassword) {
      setCurrentUser({ username: selectedUsername, ...usersData[selectedUsername] });
      setError('');
      setPassword('');
    } else {
      setError('Senha incorreta');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedUsername('');
    setPassword('');
    setError('');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateUser(currentUser.username, { image: reader.result });
        setCurrentUser(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const confirmImageUrl = () => {
    if (imageUrl) {
      updateUser(currentUser.username, { image: imageUrl });
      setCurrentUser(prev => ({ ...prev, image: imageUrl }));
      setImageUrl('');
      setShowImageUrlModal(false);
    }
  };

  const handleLevelChange = () => {
    const level = parseInt(tempLevel);
    if (level >= 0 && level <= 50) {
      const newMaxHP = (level + currentUser.attributes.saude) * 4;
      updateUser(currentUser.username, { level, maxHP: newMaxHP, currentHP: newMaxHP });
      setCurrentUser(prev => ({ ...prev, level, maxHP: newMaxHP, currentHP: newMaxHP }));
      setShowLevelModal(false);
      setTempLevel('');
    }
  };

  const incrementLevel = () => {
    if (currentUser.level < 50) {
      const newLevel = currentUser.level + 1;
      const newMaxHP = (newLevel + currentUser.attributes.saude) * 4;
      updateUser(currentUser.username, { level: newLevel, maxHP: newMaxHP, currentHP: newMaxHP });
      setCurrentUser(prev => ({ ...prev, level: newLevel, maxHP: newMaxHP, currentHP: newMaxHP }));
    }
  };

  const decrementLevel = () => {
    if (currentUser.level > 0) {
      const newLevel = currentUser.level - 1;
      const newMaxHP = (newLevel + currentUser.attributes.saude) * 4;
      updateUser(currentUser.username, { level: newLevel, maxHP: newMaxHP, currentHP: newMaxHP });
      setCurrentUser(prev => ({ ...prev, level: newLevel, maxHP: newMaxHP, currentHP: newMaxHP }));
    }
  };

  const handleClassSelect = (className) => {
    const newClasses = [...currentUser.classes];
    newClasses[currentSlot] = className;
    updateUser(currentUser.username, { classes: newClasses });
    setCurrentUser(prev => ({ ...prev, classes: newClasses }));
    setShowClassModal(false);
    setCurrentSlot(null);
    setClassSearch('');
  };

  const filteredClasses = classes.filter(item => item.name.toLowerCase().includes(classSearch.toLowerCase()));

  const handleAttributeChange = (attr, value) => {
    const num = parseInt(value) || 0;
    if (num >= 1 && num <= 40) {
      const newAttr = { ...currentUser.attributes, [attr]: num };
      let newMaxHP = currentUser.maxHP;
      let newCurHP = currentUser.currentHP;
      if (attr === 'saude') {
        newMaxHP = (currentUser.level + num) * 4;
        newCurHP = newMaxHP;
      }
      updateUser(currentUser.username, { attributes: newAttr, maxHP: newMaxHP, currentHP: newCurHP });
      setCurrentUser(prev => ({ ...prev, attributes: newAttr, maxHP: newMaxHP, currentHP: newCurHP }));
    }
  };

  const getModifier = (value) => attributeModifiers[value] || 0;

  const toggleSkill = (attribute, skill) => {
    const curr = currentUser.skills[attribute];
    const count = curr.filter(s => s === skill).length;
    let newSkills = count === 0 ? [...curr, skill] : count === 1 ? [...curr, skill] : curr.filter(s => s !== skill);
    const updSkills = { ...currentUser.skills, [attribute]: newSkills };
    updateUser(currentUser.username, { skills: updSkills });
    setCurrentUser(prev => ({ ...prev, skills: updSkills }));
  };

  const getSkillCount = (attr, skill) => currentUser.skills[attr].filter(s => s === skill).length;

  const handleHeal = () => {
    const val = parseInt(hpValue) || 0;
    if (val > 0) {
      const newHP = Math.min(currentUser.currentHP + val, currentUser.maxHP);
      updateUser(currentUser.username, { currentHP: newHP });
      setCurrentUser(prev => ({ ...prev, currentHP: newHP }));
      setHpValue('');
      setShowHPModal(false);
    }
  };

  const handleDamage = () => {
    const val = parseInt(hpValue) || 0;
    if (val > 0) {
      const newHP = currentUser.currentHP - val;
      updateUser(currentUser.username, { currentHP: newHP });
      setCurrentUser(prev => ({ ...prev, currentHP: newHP }));
      setHpValue('');
      setShowHPModal(false);
    }
  };

  const getHPBarWidth = () => Math.max(0, Math.min(100, (currentUser.currentHP / currentUser.maxHP) * 100));

  const calculateLevel = (xp) => {
    let level = 1;
    let remainingXP = xp;
    
    for (let i = 2; i <= 100; i++) {
      if (remainingXP >= levelXPTable[i]) {
        remainingXP -= levelXPTable[i];
        level = i;
      } else {
        break;
      }
    }
    
    return { level, currentXP: remainingXP };
  };

  const addPokemon = () => {
    if (!pokemonForm.captured && !pokemonForm.name) {
      pokemonForm.name = pokemonForm.exotic ? pokemonForm.exoticName : pokemonForm.species;
    }
    
    if (!pokemonForm.species && !pokemonForm.exotic) {
      alert('Selecione uma espécie');
      return;
    }
    
    const newPokemon = {
      id: Date.now(),
      name: pokemonForm.name,
      species: pokemonForm.exotic ? pokemonForm.exoticName : pokemonForm.species,
      captured: pokemonForm.captured,
      exotic: pokemonForm.exotic,
      exoticName: pokemonForm.exotic ? pokemonForm.exoticName : '',
      level: pokemonForm.captured ? pokemonForm.level : 1,
      currentXP: 0,
      image: pokemonForm.image || ''
    };
    
    let updates = {};
    let newPokedex = [...currentUser.pokedex];
    
    // SEMPRE adiciona na Pokédex (capturado ou visto)
    const existingEntry = newPokedex.find(p => p.species === newPokemon.species);
    if (existingEntry) {
      // Se já existe, atualiza status de captura (se agora foi capturado)
      if (pokemonForm.captured && !existingEntry.captured) {
        existingEntry.captured = true;
        updates.pokedex = newPokedex;
      }
    } else {
      // Adiciona novo entry
      newPokedex.push({ species: newPokemon.species, captured: pokemonForm.captured });
      updates.pokedex = newPokedex;
      updates.pokedexCount = newPokedex.length;
    }
    
    // Se capturado, adiciona no time ou PC
    if (pokemonForm.captured) {
      const teamCopy = [...currentUser.team];
      const emptySlot = teamCopy.findIndex(slot => slot === null);
      
      if (emptySlot !== -1) {
        // Tem espaço no time
        teamCopy[emptySlot] = newPokemon;
        updates.team = teamCopy;
        updates.mainTeam = teamCopy.filter(p => p !== null).length;
      } else {
        // Time cheio, vai direto para PC
        const pcCopy = [...currentUser.pc, newPokemon];
        updates.pc = pcCopy;
        updates.pcPokemon = pcCopy.length;
        alert(`⚠️ Time cheio! ${newPokemon.name} foi enviado para o PC.`);
      }
      
      // Verifica level up do treinador (a cada 10 capturados)
      const totalCaptured = newPokedex.filter(p => p.captured).length;
      if (totalCaptured % 10 === 0 && totalCaptured > 0) {
        const newLevel = currentUser.level + 1;
        const newMaxHP = (newLevel + currentUser.attributes.saude) * 4;
        updates.level = newLevel;
        updates.maxHP = newMaxHP;
        updates.currentHP = newMaxHP;
      }
    } else {
      // Verifica level up do treinador (a cada 40 escaneados)
      const totalScanned = newPokedex.filter(p => !p.captured).length;
      if (totalScanned % 40 === 0 && totalScanned > 0) {
        const newLevel = currentUser.level + 1;
        const newMaxHP = (newLevel + currentUser.attributes.saude) * 4;
        updates.level = newLevel;
        updates.maxHP = newMaxHP;
        updates.currentHP = newMaxHP;
      }
    }
    
    updateUser(currentUser.username, updates);
    setCurrentUser(prev => ({ ...prev, ...updates }));
    
    setPokemonForm({
      name: '', species: '', captured: true, exotic: false,
      level: 1, exoticName: '', currentXP: 0, image: ''
    });
    setShowAddPokemonModal(false);
  };

  // Função para mover Pokémon do time para o PC
  const movePokemonToPC = (teamIndex) => {
    const pokemon = currentUser.team[teamIndex];
    if (!pokemon) return;
    
    const newTeam = [...currentUser.team];
    newTeam[teamIndex] = null;
    
    const newPC = [...currentUser.pc, pokemon];
    
    updateUser(currentUser.username, {
      team: newTeam,
      pc: newPC,
      mainTeam: newTeam.filter(p => p !== null).length,
      pcPokemon: newPC.length
    });
    
    setCurrentUser(prev => ({
      ...prev,
      team: newTeam,
      pc: newPC,
      mainTeam: newTeam.filter(p => p !== null).length,
      pcPokemon: newPC.length
    }));
  };

  // Funções para imagem do Pokémon
  const handlePokemonImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPokemonForm(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const confirmPokemonImageUrl = () => {
    if (pokemonImageUrl) {
      setPokemonForm(prev => ({ ...prev, image: pokemonImageUrl }));
      setPokemonImageUrl('');
      setShowPokemonImageModal(false);
    }
  };

  // Função para atualizar imagem de Pokémon existente no time
  const updatePokemonImage = () => {
    if (!selectedPokemon || selectedPokemon.teamIndex === undefined) return;
    
    const newTeam = [...currentUser.team];
    newTeam[selectedPokemon.teamIndex] = {
      ...newTeam[selectedPokemon.teamIndex],
      image: pokemonImageUrl
    };
    
    updateUser(currentUser.username, { team: newTeam });
    setCurrentUser(prev => ({ ...prev, team: newTeam }));
    setPokemonImageUrl('');
    setShowPokemonImageModal(false);
    setSelectedPokemon(null);
  };

  // Função para upload de imagem de Pokémon existente
  const handleExistingPokemonImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (!selectedPokemon || selectedPokemon.teamIndex === undefined) return;
        
        const newTeam = [...currentUser.team];
        newTeam[selectedPokemon.teamIndex] = {
          ...newTeam[selectedPokemon.teamIndex],
          image: reader.result
        };
        
        updateUser(currentUser.username, { team: newTeam });
        setCurrentUser(prev => ({ ...prev, team: newTeam }));
        setShowPokemonImageModal(false);
        setSelectedPokemon(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // Função para mover Pokémon do PC para o Time Principal
  const movePCToTeam = (pcIndex) => {
    const pokemon = currentUser.pc[pcIndex];
    if (!pokemon) return;
    
    // Verificar se tem espaço no time
    const emptySlotIndex = currentUser.team.findIndex(slot => slot === null);
    if (emptySlotIndex === -1) {
      alert('⚠️ Time cheio! Libere um espaço primeiro.');
      return;
    }
    
    // Remove do PC
    const newPC = currentUser.pc.filter((_, i) => i !== pcIndex);
    
    // Adiciona no time
    const newTeam = [...currentUser.team];
    newTeam[emptySlotIndex] = pokemon;
    
    updateUser(currentUser.username, {
      team: newTeam,
      pc: newPC,
      mainTeam: newTeam.filter(p => p !== null).length,
      pcPokemon: newPC.length
    });
    
    setCurrentUser(prev => ({
      ...prev,
      team: newTeam,
      pc: newPC,
      mainTeam: newTeam.filter(p => p !== null).length,
      pcPokemon: newPC.length
    }));
  };

  const addXPToPokemon = () => {
    const xp = parseInt(xpToAdd) || 0;
    if (xp <= 0) return;
    
    const totalXP = selectedPokemon.currentXP + xp;
    const { level, currentXP } = calculateLevel(totalXP);
    
    const updatedPokemon = { ...selectedPokemon, level, currentXP };
    
    const teamCopy = [...currentUser.team];
    const teamIndex = teamCopy.findIndex(p => p && p.id === selectedPokemon.id);
    
    if (teamIndex !== -1) {
      teamCopy[teamIndex] = updatedPokemon;
      updateUser(currentUser.username, { team: teamCopy });
      setCurrentUser(prev => ({ ...prev, team: teamCopy }));
    }
    
    setXpToAdd('');
    setShowXPModal(false);
    setSelectedPokemon(null);
  };

  const closeModal = () => {
    setShowLevelModal(false);
    setShowClassModal(false);
    setShowSkillsModal(false);
    setShowHPModal(false);
    setShowImageUrlModal(false);
    setTempLevel('');
    setHpValue('');
    setImageUrl('');
    setClassSearch('');
    setCurrentSlot(null);
  };

  // Função para exportar dados (backup)
  const exportData = () => {
    try {
      const dataStr = JSON.stringify(usersData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `niaypetacorp_backup_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      alert('✅ Backup exportado com sucesso!');
    } catch (error) {
      alert('❌ Erro ao exportar dados: ' + error.message);
    }
  };

  // Função para importar dados (restaurar backup)
  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        setUsersData(importedData);
        alert('✅ Dados importados com sucesso!');
      } catch (error) {
        alert('❌ Erro ao importar dados: ' + error.message);
      }
    };
    reader.readAsText(file);
  };

  // Função para resetar todos os dados
  const resetAllData = () => {
    if (window.confirm('⚠️ ATENÇÃO! Isso vai apagar TODOS os dados. Tem certeza?')) {
      if (window.confirm('🚨 ÚLTIMA CHANCE! Todos os personagens, Pokémon e progresso serão perdidos!')) {
        localStorage.removeItem('niaypetacorp_data');
        window.location.reload();
      }
    }
  };

  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && closeModal();
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  if (!currentUser) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-blue-900 via-purple-900 to-red-900'} flex items-center justify-center p-4`}>
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-8 w-full max-w-md`}>
          <div className="text-center mb-8">
            <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-2`}>Niaypeta Corp™</h1>
            <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>O Professor Carvalho quer saber seu nome.</p>
          </div>
          <div className="space-y-6">
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>Selecione o Usuário</label>
              <div className="grid grid-cols-2 gap-3">
                {users.map((user, i) => (
                  <button key={i} type="button" onClick={() => setSelectedUsername(user.username)} className={getUserButtonStyle(user.username)}>
                    <User size={18} />
                    <span className="font-medium">{user.username}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>Senha</label>
              <div className="relative">
                <Lock className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-gray-400' : 'text-gray-400'}`} size={20} />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleLogin(e)} className={`w-full pl-10 pr-4 py-3 border-2 ${darkMode ? 'border-gray-600 bg-gray-700 text-white' : 'border-gray-300 bg-white text-gray-900'} rounded-lg focus:border-blue-500 focus:outline-none`} placeholder="Digite a senha" />
              </div>
            </div>
            {error && <div className={`${darkMode ? 'bg-red-900 border-red-700 text-red-200' : 'bg-red-50 border-red-200 text-red-700'} border px-4 py-3 rounded-lg`}>{error}</div>}
            <button onClick={handleLogin} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg">Entrar</button>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`mt-4 w-full flex items-center justify-center gap-2 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} py-2 rounded-lg transition-colors`}
          >
            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-gray-700" />}
            <span className={darkMode ? 'text-white' : 'text-gray-700'}>{darkMode ? 'Modo Claro' : 'Modo Escuro'}</span>
          </button>
          
          {/* BOTÕES DE BACKUP */}
          <div className="mt-6 pt-6 border-t border-gray-300 space-y-2">
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} text-center mb-3`}>💾 Gerenciar Dados</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={exportData}
                className={`${darkMode ? 'bg-green-700 hover:bg-green-600' : 'bg-green-600 hover:bg-green-700'} text-white py-2 px-3 rounded-lg text-sm font-semibold transition-colors`}
              >
                📥 Exportar
              </button>
              <label className={`${darkMode ? 'bg-blue-700 hover:bg-blue-600' : 'bg-blue-600 hover:bg-blue-700'} text-white py-2 px-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer text-center`}>
                📤 Importar
                <input type="file" accept=".json" onChange={importData} className="hidden" />
              </label>
            </div>
            <button
              onClick={resetAllData}
              className={`w-full ${darkMode ? 'bg-red-700 hover:bg-red-600' : 'bg-red-600 hover:bg-red-700'} text-white py-2 px-3 rounded-lg text-sm font-semibold transition-colors`}
            >
              🗑️ Resetar Tudo
            </button>
          </div>
        </div>
      </div>
    );
  }

  const areas = currentUser.type === 'mestre' ? mestreAreas : treinadorAreas;

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-blue-900 via-purple-900 to-red-900'}`}>
      <div className={darkMode ? 'bg-gray-800 shadow-lg' : 'bg-white shadow-lg'}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{currentUser.username}</h1>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}><span className="capitalize">{currentUser.type}</span></p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`flex items-center gap-2 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} px-4 py-2 rounded-lg transition-colors text-sm`}
              >
                {darkMode ? <Sun size={16} className="text-yellow-400" /> : <Moon size={16} />}
              </button>
              <button onClick={handleLogout} className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors text-sm">
                <LogOut size={16} />
                Sair
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {areas.map((area, i) => (
              <button 
                key={i} 
                onClick={() => setCurrentArea(area)}
                className={`${currentArea === area ? 'bg-gradient-to-br from-blue-600 to-purple-700' : 'bg-gradient-to-br from-blue-500 to-purple-600'} text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow hover:shadow-md text-sm font-medium`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>
      </div>

      {currentUser.type === 'treinador' && currentArea === 'Treinador' && (
        <div className="w-full min-h-screen overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 py-8">
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-8 mb-8`}>
              
              {/* SEÇÃO 1: IMAGEM E INFO BÁSICA */}
              <div className="flex items-start gap-6 mb-8 pb-8 border-b border-gray-300">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                    {currentUser.image ? <img src={currentUser.image} alt="Treinador" className="w-full h-full object-cover" /> : <User size={48} className="text-gray-400" />}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowImageUrlModal(true)} className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors">
                      <Camera size={20} />
                    </button>
                    <label className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-colors cursor-pointer">
                      <Camera size={20} />
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{currentUser.username}</h2>
                    <button onClick={() => setShowLevelModal(true)} className="bg-yellow-500 text-white px-3 py-1 rounded-lg hover:bg-yellow-600 font-semibold text-sm">Lvl</button>
                    <button onClick={() => setShowHPModal(true)} className="bg-gradient-to-r from-red-500 to-green-500 text-white px-3 py-1 rounded-lg hover:from-red-600 hover:to-green-600 font-semibold text-sm flex items-center gap-1">
                      <Sword size={16} />
                      <Heart size={16} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    <span className={`text-lg font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Nível: {currentUser.level}</span>
                    <button onClick={decrementLevel} className="bg-red-500 text-white w-8 h-8 rounded hover:bg-red-600 font-bold">-</button>
                    <button onClick={incrementLevel} className="bg-green-500 text-white w-8 h-8 rounded hover:bg-green-600 font-bold">+</button>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Vida: {currentUser.currentHP}/{currentUser.maxHP}</span>
                    </div>
                    <div className={`w-full ${darkMode ? 'bg-gray-700' : 'bg-gray-300'} rounded-full h-6 overflow-hidden relative`}>
                      <div className="bg-green-500 h-full transition-all duration-300 flex items-center justify-center" style={{ width: `${getHPBarWidth()}%` }}>
                        <span className="text-white font-bold text-sm z-10">{Math.round(getHPBarWidth())}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SEÇÃO 2: CONTADORES */}
              <div className="flex gap-4 mb-8 pb-8 border-b border-gray-300">
                <div className={`${darkMode ? 'bg-blue-900' : 'bg-blue-100'} px-4 py-2 rounded-lg`}>
                  <span className={`font-semibold ${darkMode ? 'text-blue-200' : 'text-gray-700'}`}>Time Principal: {currentUser.mainTeam}/6</span>
                </div>
                <div className={`${darkMode ? 'bg-green-900' : 'bg-green-100'} px-4 py-2 rounded-lg`}>
                  <span className={`font-semibold ${darkMode ? 'text-green-200' : 'text-gray-700'}`}>PC: {currentUser.pcPokemon}/1000</span>
                </div>
                <div className={`${darkMode ? 'bg-purple-900' : 'bg-purple-100'} px-4 py-2 rounded-lg`}>
                  <span className={`font-semibold ${darkMode ? 'text-purple-200' : 'text-gray-700'}`}>Pokédex: {currentUser.pokedexCount}</span>
                </div>
              </div>

              {/* SEÇÃO 3: CLASSES & SUBCLASSES */}
              <div className="mb-8 pb-8 border-b border-gray-300">
                <h3 className={`text-lg font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>Classes & Subclasses</h3>
                <div className="grid grid-cols-2 gap-3">
                  {currentUser.classes.map((cls, i) => (
                    <button key={i} onClick={() => { setCurrentSlot(i); setShowClassModal(true); }} className={`${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-300'} border-2 px-4 py-3 rounded-lg hover:border-blue-500 text-left`}>
                      <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{cls || 'Classe&Subclasse'}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* SEÇÃO 4: ATRIBUTOS */}
              <div className="mb-8 pb-8 border-b border-gray-300">
                <h3 className={`text-lg font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>Atributos</h3>
                <div className="overflow-x-auto">
                  <table className={`w-full border-collapse ${darkMode ? 'border-gray-600' : 'border-gray-300'} border`}>
                    <thead>
                      <tr className={darkMode ? 'bg-gray-700' : 'bg-gray-100'}>
                        <th className={`${darkMode ? 'border-gray-600' : 'border-gray-300'} border px-4 py-2 text-left ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Atributo</th>
                        <th className={`${darkMode ? 'border-gray-600' : 'border-gray-300'} border px-4 py-2 text-center ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Valor</th>
                        <th className={`${darkMode ? 'border-gray-600' : 'border-gray-300'} border px-4 py-2 text-center ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Modificador</th>
                        <th className={`${darkMode ? 'border-gray-600' : 'border-gray-300'} border px-4 py-2 text-left ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Perícias</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.keys(attributeNames).map((attr) => {
                        const modifier = getModifier(currentUser.attributes[attr]);
                        const skills = currentUser.skills[attr] || [];
                        return (
                          <tr key={attr} className={darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                            <td className={`${darkMode ? 'border-gray-600 text-gray-300' : 'border-gray-300 text-gray-700'} border px-4 py-2 font-semibold`}>{attributeNames[attr]}</td>
                            <td className={`${darkMode ? 'border-gray-600' : 'border-gray-300'} border px-4 py-2 text-center`}>
                              <input
                                type="number"
                                min="1"
                                max="40"
                                value={currentUser.attributes[attr]}
                                onChange={(e) => handleAttributeChange(attr, parseInt(e.target.value) || 1)}
                                className={`w-20 px-2 py-1 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'} border rounded text-center focus:outline-none focus:border-blue-500`}
                              />
                            </td>
                            <td className={`${darkMode ? 'border-gray-600 text-gray-300' : 'border-gray-300 text-gray-700'} border px-4 py-2 text-center font-semibold`}>
                              {modifier >= 0 ? '+' : ''}{modifier}
                            </td>
                            <td className={`${darkMode ? 'border-gray-600' : 'border-gray-300'} border px-4 py-2`}>
                              <div className="flex flex-wrap gap-1">
                                {skillsByAttribute[attr].map(skill => {
                                  const count = skills.filter(s => s === skill).length;
                                  return (
                                    <div
                                      key={skill}
                                      className="relative"
                                      onMouseEnter={() => setHoveredAttribute(skill)}
                                      onMouseLeave={() => setHoveredAttribute(null)}
                                    >
                                      <button
                                        onClick={() => toggleSkill(attr, skill)}
                                        className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                                          count > 0
                                            ? darkMode
                                              ? 'bg-blue-700 text-white hover:bg-blue-600'
                                              : 'bg-blue-500 text-white hover:bg-blue-600'
                                            : darkMode
                                            ? 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                        }`}
                                      >
                                        {skill} {count > 0 && `(${count}x)`}
                                      </button>
                                      {hoveredAttribute === skill && (
                                        <div className={`absolute z-10 ${darkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-700'} px-3 py-2 rounded shadow-lg text-sm whitespace-nowrap bottom-full left-1/2 transform -translate-x-1/2 mb-2 border ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                                          Modificador: {modifier >= 0 ? '+' : ''}{modifier + count}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SEÇÃO 5: DESLOCAMENTOS */}
              <div className="mb-8 pb-8 border-b border-gray-300">
                <h3 className={`text-lg font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>Deslocamentos</h3>
                <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4 space-y-3`}>
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Terrestre:</span>
                    <span className="text-xl font-bold text-blue-600">
                      {(() => {
                        const modAtaque = getModifier(currentUser.attributes.ataque);
                        const modVelocidade = getModifier(currentUser.attributes.velocidade);
                        const maior = Math.max(modAtaque, modVelocidade);
                        const calc = 3 + Math.floor(maior / 2);
                        return Math.max(calc, 5);
                      })()}m
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Natação:</span>
                    <span className="text-xl font-bold text-cyan-600">
                      {(() => {
                        const modDefesa = getModifier(currentUser.attributes.defesa);
                        const calc = 2 + Math.floor(modDefesa / 2);
                        return Math.max(calc, 4);
                      })()}m
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Subaquático:</span>
                    <span className="text-xl font-bold text-indigo-600">
                      {(() => {
                        const modAtaque = getModifier(currentUser.attributes.ataque);
                        const modDefesa = getModifier(currentUser.attributes.defesa);
                        return (modAtaque >= 3 || modDefesa >= 3) ? 4 : 3;
                      })()}m
                    </span>
                  </div>
                </div>
              </div>

              {/* SEÇÃO 6: EVASÃO */}
              <div className="mb-8 pb-8 border-b border-gray-300">
                <h3 className={`text-lg font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>Evasão</h3>
                <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4 space-y-3`}>
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Física:</span>
                    <span className="text-xl font-bold text-red-600">
                      {Math.floor(currentUser.attributes.defesa / 5)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Especial:</span>
                    <span className="text-xl font-bold text-purple-600">
                      {Math.floor(currentUser.attributes.defesaEspecial / 5)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Veloz:</span>
                    <span className="text-xl font-bold text-green-600">
                      {Math.floor(currentUser.attributes.velocidade / 5)}
                    </span>
                  </div>
                </div>
              </div>

              {/* SEÇÃO 7: TIME PRINCIPAL */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Time Principal ({currentUser.mainTeam}/6)</h3>
                  <button
                    onClick={() => setShowAddPokemonModal(true)}
                    className="flex items-center gap-2 bg-white border-4 border-black text-gray-800 px-4 py-2 rounded-full hover:scale-105 transition-transform font-semibold shadow-lg"
                    style={{
                      background: 'linear-gradient(180deg, #FF0000 0%, #FF0000 50%, #FFFFFF 50%, #FFFFFF 100%)',
                      borderColor: '#000'
                    }}
                  >
                    <div 
                      className="w-6 h-6 rounded-full border-4 border-black"
                      style={{
                        background: 'linear-gradient(180deg, #FF0000 0%, #FF0000 50%, #FFFFFF 50%, #FFFFFF 100%)'
                      }}
                    />
                    <span className="text-white font-bold" style={{ textShadow: '1px 1px 2px black' }}>Adicionar Pkm</span>
                  </button>
                </div>
                <div className="space-y-3">
                  {currentUser.team.map((pokemon, index) => (
                    <div key={index} className={`${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-300'} border-2 rounded-lg p-4`}>
                      {pokemon ? (
                        <div className="flex items-center gap-4">
                          {/* IMAGEM DO POKÉMON */}
                          <div className="flex-shrink-0 relative group">
                            {pokemon.image ? (
                              <img src={pokemon.image} alt={pokemon.name} className="w-20 h-20 object-cover rounded-lg border-2 border-gray-400" />
                            ) : (
                              <div className="w-20 h-20 bg-gray-300 rounded-lg border-2 border-gray-400 flex items-center justify-center">
                                <Camera size={32} className="text-gray-500" />
                              </div>
                            )}
                            <button
                              onClick={() => {
                                setSelectedPokemon({ ...pokemon, teamIndex: index });
                                setShowPokemonImageModal(true);
                              }}
                              className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-50 rounded-lg transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
                            >
                              <Camera size={24} className="text-white" />
                            </button>
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-gray-800'}`}>{pokemon.name}</span>
                              <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>({pokemon.species})</span>
                              {pokemon.exotic && <span className="bg-purple-500 text-white text-xs px-2 py-1 rounded">Exótico: {pokemon.exoticName}</span>}
                            </div>
                            <div className="flex items-center gap-4">
                              <span className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Nível: {pokemon.level}</span>
                              <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                XP: {pokemon.currentXP}/{levelXPTable[pokemon.level + 1] || '---'}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => movePokemonToPC(index)}
                              className={`${darkMode ? 'bg-blue-700 hover:bg-blue-600' : 'bg-blue-600 hover:bg-blue-700'} text-white px-3 py-2 rounded-lg font-semibold flex items-center gap-1 text-sm`}
                            >
                              <span>↓</span>
                              <span>PC</span>
                            </button>
                            <button
                              onClick={() => openEditPokemon(pokemon, 'team', index)}
                              className={`${darkMode ? 'bg-purple-700 hover:bg-purple-600' : 'bg-purple-600 hover:bg-purple-700'} text-white px-3 py-2 rounded-lg font-semibold text-sm`}
                            >
                              📝 Edição Pkm
                            </button>
                            <button
                              onClick={() => {
                                setSelectedPokemon({ ...pokemon, teamIndex: index });
                                setShowXPModal(true);
                              }}
                              className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 font-semibold"
                            >
                              +XP
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className={`flex items-center justify-center py-8 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                          Slot Vazio
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
      {currentUser.type === 'treinador' && currentArea === 'PC' && (
        <div className="max-w-7xl mx-auto px-4 py-2">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6 mt-4`}>
            <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>PC ({currentUser.pcPokemon}/1000)</h2>
            <div className="space-y-3">
              {currentUser.pc.map((pokemon, index) => (
                <div key={index} className={`${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-300'} border-2 rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <span className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-gray-800'}`}>{pokemon.name || pokemon.species}</span>
                        <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Espécie: {pokemon.species}</span>
                        <span className={`text-sm font-semibold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>Nv. {pokemon.level}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          XP: {pokemon.currentXP}/{levelXPTable[pokemon.level + 1] || 'MAX'}
                        </span>
                        <div className="flex-1 bg-gray-300 rounded-full h-3 overflow-hidden max-w-xs">
                          <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${levelXPTable[pokemon.level + 1] ? (pokemon.currentXP / levelXPTable[pokemon.level + 1]) * 100 : 100}%` }} />
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => movePCToTeam(index)}
                        className={`${darkMode ? 'bg-green-700 hover:bg-green-600' : 'bg-green-600 hover:bg-green-700'} text-white px-3 py-2 rounded-lg font-semibold flex items-center gap-1 text-sm`}
                      >
                        <span>↑</span>
                        <span>TP</span>
                      </button>
                      <button
                        onClick={() => openEditPokemon(pokemon, 'pc', index)}
                        className={`${darkMode ? 'bg-purple-700 hover:bg-purple-600' : 'bg-purple-600 hover:bg-purple-700'} text-white px-3 py-2 rounded-lg font-semibold text-sm`}
                      >
                        📝 Edição Pkm
                      </button>
                      <button onClick={() => { setSelectedPokemon(pokemon); setShowXPModal(true); }} className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 font-semibold">+XP</button>
                    </div>
                  </div>
                </div>
              ))}
              {currentUser.pc.length === 0 && (
                <div className={`text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Nenhum Pokémon no PC</div>
              )}
            </div>
          </div>
        </div>
      )}

      {currentUser.type === 'treinador' && currentArea === 'Pokédex' && (
        <div className="max-w-7xl mx-auto px-4 py-2">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6 mt-4`}>
            <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Pokédex ({currentUser.pokedexCount})</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {currentUser.pokedex.map((entry, index) => (
                <div 
                  key={index} 
                  onClick={() => openPokedexDetails(entry.species)}
                  className={`${darkMode ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' : 'bg-gray-100 border-gray-300 hover:bg-gray-200'} border-2 rounded-lg p-4 cursor-pointer transition-all hover:scale-105 hover:shadow-lg`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 rounded-full ${entry.captured ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                    <div className={`font-bold text-lg ${darkMode ? 'text-white' : 'text-gray-800'}`}>{entry.species}</div>
                  </div>
                  <div className={`text-sm ${entry.captured ? 'text-green-600 font-semibold' : darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                    {entry.captured ? '✓ Capturado' : '👁 Visto'}
                  </div>
                  <div className={`text-xs mt-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Clique para detalhes
                  </div>
                </div>
              ))}
              {currentUser.pokedex.length === 0 && (
                <div className={`col-span-full text-center py-8 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Nenhum Pokémon registrado</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ÁREA: GERADOR DE POKÉMON (MESTRE) */}
      {currentUser.type === 'mestre' && currentArea === 'Gerador de Pokémon' && (
        <div className="w-full h-screen">
          <iframe 
            src="/gerador-pokemon.html"
            className="w-full h-full border-none"
            title="Gerador de Pokémon"
          />
        </div>
      )}

      {/* ÁREA: POKÉMON NPC (MESTRE) */}
      {currentUser.type === 'mestre' && currentArea === 'Pokémon NPC' && (
        <div className="max-w-7xl mx-auto px-4 py-2">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-lg p-6 mt-4`}>
            <h2 className={`text-2xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              Pokémon NPC ({currentUser.pokemonNPC?.length || 0})
            </h2>
            
            <div className="space-y-4">
              {currentUser.pokemonNPC && currentUser.pokemonNPC.length > 0 ? (
                currentUser.pokemonNPC.map((pokemon, index) => (
                  <div key={index} className={`${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-300'} border-2 rounded-lg p-6 ${pokemon.shiny ? 'border-yellow-400 bg-gradient-to-r from-yellow-50 to-white' : ''}`}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* COLUNA ESQUERDA - INFO BÁSICA */}
                      <div>
                        <div className="flex items-center gap-3 mb-4">
                          <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                            {pokemon.name}
                          </h3>
                          {pokemon.shiny && <span className="text-2xl">✨</span>}
                          {pokemon.migracao && <span className="text-2xl">✈️</span>}
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <span className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Nível:</span>
                            <span className="text-blue-600 font-bold">{pokemon.level}</span>
                          </div>
                          
                          <div className="flex gap-2">
                            <span className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Sexo:</span>
                            <span>{pokemon.sexo}</span>
                          </div>
                          
                          <div className="flex gap-2">
                            <span className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Natureza:</span>
                            <span className="text-purple-600 font-semibold">{pokemon.natureza}</span>
                            {pokemon.naturezaDetalhes && (
                              <span className="text-sm text-gray-500">
                                ({pokemon.naturezaDetalhes.up}↑ {pokemon.naturezaDetalhes.down}↓)
                              </span>
                            )}
                          </div>
                          
                          <div className="flex gap-2">
                            <span className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Tipos:</span>
                            <div className="flex gap-2">
                              {pokemon.tipos?.map((tipo, i) => (
                                <span key={i} className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm font-semibold">
                                  {tipo}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <div className="flex gap-2">
                            <span className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>PV:</span>
                            <span className="text-red-600 font-bold">{pokemon.pontosDeVida}</span>
                          </div>
                          
                          <div className="flex gap-2">
                            <span className={`font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Catch Rate:</span>
                            <span>{pokemon.catchRate}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* COLUNA DIREITA - ATRIBUTOS */}
                      <div>
                        <h4 className={`font-bold mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Atributos Finais:</h4>
                        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                          <div className="flex justify-between">
                            <span>❤️ Saúde:</span>
                            <span className="font-bold">{pokemon.statusFinais?.saude}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>⚔️ Ataque:</span>
                            <span className="font-bold">{pokemon.statusFinais?.ataque}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>🛡️ Defesa:</span>
                            <span className="font-bold">{pokemon.statusFinais?.defesa}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>✨ At. Especial:</span>
                            <span className="font-bold">{pokemon.statusFinais?.ataqueEspecial}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>💎 Def. Especial:</span>
                            <span className="font-bold">{pokemon.statusFinais?.defesaEspecial}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>⚡ Velocidade:</span>
                            <span className="font-bold">{pokemon.statusFinais?.velocidade}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* BOTÕES */}
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => {
                          const newNPCs = currentUser.pokemonNPC.filter((_, i) => i !== index);
                          updateUser('Mestre', { pokemonNPC: newNPCs });
                          setCurrentUser(prev => ({ ...prev, pokemonNPC: newNPCs }));
                        }}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 font-semibold"
                      >
                        🗑️ Remover
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className={`text-center py-12 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  <p className="text-xl mb-2">Nenhum Pokémon NPC</p>
                  <p className="text-sm">Use o Gerador de Pokémon e clique em "📤 Enviar para Pokémon NPC"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showLevelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={closeModal}>
          <div className="bg-white rounded-lg p-6 w-80" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Definir Nível</h3>
            <input type="number" min="0" max="50" value={tempLevel} onChange={(e) => setTempLevel(e.target.value)} className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none mb-4" placeholder="Digite o nível (0-50)" />
            <div className="flex gap-2">
              <button onClick={handleLevelChange} className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">Confirmar</button>
              <button onClick={closeModal} className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {showClassModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={closeModal}>
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-96 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Selecione Classe ou Subclasse</h3>
            <input type="text" value={classSearch} onChange={(e) => setClassSearch(e.target.value)} placeholder="Pesquisar..." className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none mb-4" />
            <div className="space-y-2">
              {filteredClasses.map((item, i) => (
                <button key={i} onClick={() => handleClassSelect(item.name)} className={`w-full ${item.color} text-white px-4 py-3 rounded-lg hover:opacity-90 flex items-center gap-2 font-semibold`}>
                  {item.isClass && <Crown size={20} />}
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
            <button onClick={closeModal} className="w-full bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 mt-4">Cancelar</button>
          </div>
        </div>
      )}

      {showSkillsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={closeModal}>
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-96 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Selecione Perícias</h3>
            <div className="space-y-4">
              {Object.keys(skillsByAttribute).map((attr) => (
                <div key={attr} className="border-b pb-4">
                  <h4 className="font-semibold text-gray-700 mb-2">{attributeNames[attr]}</h4>
                  <div className="flex flex-wrap gap-2">
                    {skillsByAttribute[attr].map((skill) => {
                      const count = getSkillCount(attr, skill);
                      return (
                        <button key={skill} onClick={() => toggleSkill(attr, skill)} className={`px-3 py-2 rounded-lg font-medium ${count > 0 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                          {skill} {count === 2 ? 'x2' : count === 1 ? '✓' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={closeModal} className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 mt-4">Fechar</button>
          </div>
        </div>
      )}

      {showHPModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={closeModal}>
          <div className="bg-white rounded-lg p-6 w-80" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Dano/Cura Treinador</h3>
            <input type="number" min="1" max="1000" value={hpValue} onChange={(e) => setHpValue(e.target.value)} className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none mb-4" placeholder="Digite o valor (1-1000)" />
            <div className="flex gap-2 mb-2">
              <button onClick={handleHeal} className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-semibold">Curar Trainer</button>
              <button onClick={handleDamage} className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 font-semibold">Dano Trainer</button>
            </div>
            <button onClick={closeModal} className="w-full bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600">Cancelar</button>
          </div>
        </div>
      )}

      {showImageUrlModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={closeModal}>
          <div className="bg-white rounded-lg p-6 w-80" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Adicionar Imagem</h3>
            <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none mb-4" placeholder="Cole o link da imagem" />
            <div className="flex gap-2">
              <button onClick={confirmImageUrl} className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">Confirmar</button>
              <button onClick={closeModal} className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {showAddPokemonModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowAddPokemonModal(false)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Adicionar Pokémon</h3>
            
            <div className="space-y-4">
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={pokemonForm.captured} onChange={(e) => setPokemonForm({...pokemonForm, captured: e.target.checked})} className="w-4 h-4" />
                  <span className="text-sm font-medium">Capturado?</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={pokemonForm.exotic} onChange={(e) => setPokemonForm({...pokemonForm, exotic: e.target.checked})} className="w-4 h-4" />
                  <span className="text-sm font-medium">Pkm Exótico</span>
                </label>
              </div>

              {pokemonForm.captured && (
                <input
                  type="text"
                  value={pokemonForm.name}
                  onChange={(e) => setPokemonForm({...pokemonForm, name: e.target.value})}
                  placeholder="Nome do Pokémon"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              )}

              {!pokemonForm.exotic ? (
                <select
                  value={pokemonForm.species}
                  onChange={(e) => setPokemonForm({...pokemonForm, species: e.target.value})}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Selecione a Espécie</option>
                  {pokemonSpecies.map((species, i) => (
                    <option key={i} value={species}>{species}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={pokemonForm.exoticName}
                  onChange={(e) => setPokemonForm({...pokemonForm, exoticName: e.target.value})}
                  placeholder="Nome da Espécie Exótica"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              )}

              {pokemonForm.captured && (
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={pokemonForm.level}
                  onChange={(e) => setPokemonForm({...pokemonForm, level: parseInt(e.target.value) || 1})}
                  placeholder="Nível (1-100)"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              )}

              {/* SEÇÃO DE IMAGEM */}
              {pokemonForm.captured && (
                <div className="border-t pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Imagem do Pokémon (Opcional)</label>
                  {pokemonForm.image && (
                    <div className="mb-3 flex justify-center">
                      <img src={pokemonForm.image} alt="Preview" className="w-32 h-32 object-cover rounded-lg border-2 border-gray-300" />
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPokemonImageModal(true)}
                      className="flex-1 bg-blue-500 text-white py-2 px-3 rounded-lg hover:bg-blue-600 text-sm font-semibold"
                    >
                      📎 URL
                    </button>
                    <label className="flex-1 bg-green-500 text-white py-2 px-3 rounded-lg hover:bg-green-600 text-sm font-semibold cursor-pointer text-center">
                      📷 Upload
                      <input type="file" accept="image/*" onChange={handlePokemonImageUpload} className="hidden" />
                    </label>
                    {pokemonForm.image && (
                      <button
                        type="button"
                        onClick={() => setPokemonForm({...pokemonForm, image: ''})}
                        className="bg-red-500 text-white py-2 px-3 rounded-lg hover:bg-red-600 text-sm font-semibold"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4">
              <button onClick={addPokemon} className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-semibold">Adicionar</button>
              <button onClick={() => setShowAddPokemonModal(false)} className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE URL DE IMAGEM DO POKÉMON */}
      {showPokemonImageModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => { setShowPokemonImageModal(false); setSelectedPokemon(null); }}>
          <div className="bg-white rounded-lg p-6 w-96" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">
              {selectedPokemon && selectedPokemon.teamIndex !== undefined ? 'Editar Imagem do Pokémon' : 'URL da Imagem'}
            </h3>
            
            {selectedPokemon && selectedPokemon.teamIndex !== undefined ? (
              /* MODO EDIÇÃO - Pokémon já no time */
              <div className="space-y-4">
                {selectedPokemon.image && (
                  <div className="flex justify-center mb-3">
                    <img src={selectedPokemon.image} alt="Preview" className="w-32 h-32 object-cover rounded-lg border-2 border-gray-300" />
                  </div>
                )}
                <input
                  type="text"
                  value={pokemonImageUrl}
                  onChange={(e) => setPokemonImageUrl(e.target.value)}
                  placeholder="Cole a URL da nova imagem"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={updatePokemonImage}
                    className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 font-semibold"
                  >
                    📎 URL
                  </button>
                  <label className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 font-semibold cursor-pointer text-center">
                    📷 Upload
                    <input type="file" accept="image/*" onChange={handleExistingPokemonImageUpload} className="hidden" />
                  </label>
                </div>
                <button
                  onClick={() => { setShowPokemonImageModal(false); setPokemonImageUrl(''); setSelectedPokemon(null); }}
                  className="w-full bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              /* MODO ADICIONAR - Novo Pokémon */
              <div>
                <input
                  type="text"
                  value={pokemonImageUrl}
                  onChange={(e) => setPokemonImageUrl(e.target.value)}
                  placeholder="Cole a URL da imagem"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none mb-4"
                />
                <div className="flex gap-2">
                  <button onClick={confirmPokemonImageUrl} className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">Confirmar</button>
                  <button onClick={() => { setShowPokemonImageModal(false); setPokemonImageUrl(''); }} className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600">Cancelar</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showXPModal && selectedPokemon && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => setShowXPModal(false)}>
          <div className="bg-white rounded-lg p-6 w-80" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Adicionar XP</h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Pokémon: {selectedPokemon.name || selectedPokemon.species}</p>
              <p className="text-sm text-gray-600 mb-2">Nível Atual: {selectedPokemon.level}</p>
              <p className="text-sm text-gray-600 mb-4">XP Atual: {selectedPokemon.currentXP}/{levelXPTable[selectedPokemon.level + 1] || 'MAX'}</p>
            </div>
            <input
              type="number"
              min="1"
              value={xpToAdd}
              onChange={(e) => setXpToAdd(e.target.value)}
              placeholder="Quantidade de XP"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none mb-4"
            />
            <div className="flex gap-2">
              <button onClick={addXPToPokemon} className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 font-semibold">Adicionar</button>
              <button onClick={() => setShowXPModal(false)} className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE DETALHES DA POKÉDEX */}
      {showPokedexModal && selectedPokedexEntry && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={() => setShowPokedexModal(false)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">{selectedPokedexEntry.nome}</h2>
              <button onClick={() => setShowPokedexModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
            </div>

            {/* INFORMAÇÕES BÁSICAS */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-100 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Número</div>
                <div className="font-bold text-lg">#{selectedPokedexEntry.dexNumber}</div>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Catch Rate</div>
                <div className="font-bold text-lg">{selectedPokedexEntry.catchRate}</div>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Altura</div>
                <div className="font-bold text-lg">{selectedPokedexEntry.altura}m</div>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg">
                <div className="text-sm text-gray-600">Peso</div>
                <div className="font-bold text-lg">{selectedPokedexEntry.peso}kg</div>
              </div>
            </div>

            {/* TIPOS */}
            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">Tipos:</div>
              <div className="flex gap-2">
                {selectedPokedexEntry.tipos.map((tipo, i) => (
                  <span key={i} className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold">
                    {tipo}
                  </span>
                ))}
              </div>
            </div>

            {/* HABITATS */}
            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">Habitats:</div>
              <div className="flex flex-wrap gap-2">
                {selectedPokedexEntry.habitats.map((habitat, i) => (
                  <span key={i} className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm">
                    {habitat}
                  </span>
                ))}
              </div>
            </div>

            {/* ATRIBUTOS BASAIS */}
            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">Atributos Basais:</div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      <th className="text-left py-2">Atributo</th>
                      <th className="text-center py-2">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-200">
                      <td className="py-2">❤️ Saúde</td>
                      <td className="text-center font-bold">{selectedPokedexEntry.statusBasais.saude}</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-2">⚔️ Ataque</td>
                      <td className="text-center font-bold">{selectedPokedexEntry.statusBasais.ataque}</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-2">🛡️ Defesa</td>
                      <td className="text-center font-bold">{selectedPokedexEntry.statusBasais.defesa}</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-2">✨ Ataque Especial</td>
                      <td className="text-center font-bold">{selectedPokedexEntry.statusBasais.ataqueEspecial}</td>
                    </tr>
                    <tr className="border-b border-gray-200">
                      <td className="py-2">💎 Defesa Especial</td>
                      <td className="text-center font-bold">{selectedPokedexEntry.statusBasais.defesaEspecial}</td>
                    </tr>
                    <tr>
                      <td className="py-2">⚡ Velocidade</td>
                      <td className="text-center font-bold">{selectedPokedexEntry.statusBasais.velocidade}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* EVOLUÇÃO */}
            {selectedPokedexEntry.evolucao && (
              <div className="mb-4">
                <div className="text-sm text-gray-600 mb-2">Evolução:</div>
                <div className="bg-purple-100 p-3 rounded-lg">
                  <div className="font-semibold">
                    Evolui para: <span className="text-purple-700">Pokémon #{selectedPokedexEntry.evolucao}</span>
                  </div>
                  {selectedPokedexEntry.evolucaoNivel && (
                    <div className="text-sm mt-1">No nível: {selectedPokedexEntry.evolucaoNivel}</div>
                  )}
                  {selectedPokedexEntry.evolucaoItem && (
                    <div className="text-sm mt-1">Item necessário: {selectedPokedexEntry.evolucaoItem}</div>
                  )}
                </div>
              </div>
            )}

            {/* EXPERIÊNCIA */}
            <div className="bg-yellow-100 p-3 rounded-lg">
              <div className="text-sm text-gray-600">Experiência Base:</div>
              <div className="font-bold text-lg">{selectedPokedexEntry.baseExp} XP</div>
            </div>

            <button onClick={() => setShowPokedexModal(false)} className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 font-semibold mt-4">
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE EDIÇÃO DE POKÉMON */}
      {showEditPokemonModal && editingPokemon && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={() => setShowEditPokemonModal(false)}>
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl my-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">📝 Edição de Pokémon: {editingPokemon.name}</h2>
              <button onClick={() => setShowEditPokemonModal(false)} className="text-gray-500 hover:text-gray-700 text-3xl leading-none">×</button>
            </div>

            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
              {/* 1. NATUREZA */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">1. Natureza</label>
                <select
                  value={pokemonEditForm.natureza}
                  onChange={(e) => setPokemonEditForm({...pokemonEditForm, natureza: e.target.value})}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                >
                  <option value="">Selecione uma natureza</option>
                  {naturezas.map((nat, i) => (
                    <option key={i} value={nat.nome}>
                      {nat.nome} ({nat.up !== "Nenhum" ? nat.up + "↑" : ""} {nat.down !== "Nenhum" ? nat.down + "↓" : ""})
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. ATRIBUTOS */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">2. Atributos</label>
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-3 mb-3 text-sm text-yellow-800">
                  ⚠️ <strong>Importante:</strong> Todos os atributos flutuam entre +2/-2, menos a saúde, ela flutuará entre +1/-1.
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border-2 border-gray-300 px-4 py-2">Atributos</th>
                        <th className="border-2 border-gray-300 px-4 py-2">Pontos Basais</th>
                        <th className="border-2 border-gray-300 px-4 py-2">Basal + Natureza</th>
                        <th className="border-2 border-gray-300 px-4 py-2">Pontos por Nível</th>
                        <th className="border-2 border-gray-300 px-4 py-2">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {['saude', 'ataque', 'defesa', 'ataqueEspecial', 'defesaEspecial', 'velocidade'].map(attr => {
                        const naturezaObj = naturezas.find(n => n.nome === pokemonEditForm.natureza);
                        const attrNomes = {
                          saude: 'Saúde',
                          ataque: 'Ataque', 
                          defesa: 'Defesa',
                          ataqueEspecial: 'Ataque Especial',
                          defesaEspecial: 'Defesa Especial',
                          velocidade: 'Velocidade'
                        };
                        
                        let bgColor = '';
                        if (naturezaObj) {
                          const attrNome = attrNomes[attr];
                          if (naturezaObj.up === attrNome) bgColor = 'bg-green-100';
                          if (naturezaObj.down === attrNome) bgColor = 'bg-red-100';
                        }
                        
                        const atributosComNatureza = naturezaObj 
                          ? aplicarNatureza(pokemonEditForm.atributosBasais, naturezaObj)
                          : {...pokemonEditForm.atributosBasais};
                        
                        const total = atributosComNatureza[attr] + pokemonEditForm.pontosPorNivel[attr];
                        
                        return (
                          <tr key={attr} className={bgColor}>
                            <td className="border-2 border-gray-300 px-4 py-2 font-semibold">{attrNomes[attr]}</td>
                            <td className="border-2 border-gray-300 px-4 py-2 text-center">
                              <input
                                type="number"
                                min="1"
                                max="100"
                                value={pokemonEditForm.atributosBasais[attr]}
                                onChange={(e) => {
                                  const val = Math.min(100, Math.max(1, parseInt(e.target.value) || 1));
                                  setPokemonEditForm({
                                    ...pokemonEditForm,
                                    atributosBasais: {...pokemonEditForm.atributosBasais, [attr]: val}
                                  });
                                }}
                                className="w-20 px-2 py-1 border rounded text-center"
                              />
                            </td>
                            <td className="border-2 border-gray-300 px-4 py-2 text-center font-semibold">
                              {atributosComNatureza[attr]}
                            </td>
                            <td className="border-2 border-gray-300 px-4 py-2 text-center">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={pokemonEditForm.pontosPorNivel[attr]}
                                onChange={(e) => {
                                  const val = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                                  setPokemonEditForm({
                                    ...pokemonEditForm,
                                    pontosPorNivel: {...pokemonEditForm.pontosPorNivel, [attr]: val}
                                  });
                                }}
                                className="w-20 px-2 py-1 border rounded text-center"
                              />
                            </td>
                            <td className="border-2 border-gray-300 px-4 py-2 text-center font-bold text-lg">
                              {total}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. SABOR PREDILETO */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">3. Sabor Predileto</label>
                  <div className="px-4 py-3 bg-gray-100 border-2 border-gray-300 rounded-lg font-semibold text-gray-800">
                    {pokemonEditForm.natureza ? 
                      naturezas.find(n => n.nome === pokemonEditForm.natureza)?.gosto || 'Nenhum'
                      : 'Selecione uma natureza'}
                  </div>
                </div>

                {/* 4. SABOR QUE NÃO GOSTA */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">4. Sabor que Não Gosta</label>
                  <div className="px-4 py-3 bg-gray-100 border-2 border-gray-300 rounded-lg font-semibold text-gray-800">
                    {pokemonEditForm.natureza ? 
                      naturezas.find(n => n.nome === pokemonEditForm.natureza)?.desgosto || 'Nenhum'
                      : 'Selecione uma natureza'}
                  </div>
                </div>
              </div>

              {/* 5. DESLOCAMENTO */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">5. Deslocamento</label>
                <div className="flex flex-wrap gap-3">
                  {['terrestre', 'nadar', 'voar', 'cavar', 'submerso'].map(tipo => (
                    <label key={tipo} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pokemonEditForm.deslocamentos[tipo]}
                        onChange={(e) => setPokemonEditForm({
                          ...pokemonEditForm,
                          deslocamentos: {...pokemonEditForm.deslocamentos, [tipo]: e.target.checked}
                        })}
                        className="w-5 h-5 cursor-pointer"
                      />
                      <span className="font-semibold capitalize">{tipo}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 6. PESO E ALTURA */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">6. Peso (Kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={pokemonEditForm.peso}
                    onChange={(e) => setPokemonEditForm({...pokemonEditForm, peso: parseFloat(e.target.value) || 0})}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                    placeholder="Ex: 6.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Altura (M)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={pokemonEditForm.altura}
                    onChange={(e) => setPokemonEditForm({...pokemonEditForm, altura: parseFloat(e.target.value) || 0})}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                    placeholder="Ex: 0.40"
                  />
                </div>
              </div>

              {/* 7. LEALDADE */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">7. Lealdade</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={pokemonEditForm.lealdade}
                  onChange={(e) => setPokemonEditForm({...pokemonEditForm, lealdade: Math.min(100, Math.max(0, parseInt(e.target.value) || 0))})}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="0 a 100"
                />
              </div>
            </div>

            {/* BOTÕES */}
            <div className="flex gap-3 mt-6 pt-4 border-t-2">
              <button
                onClick={saveEditPokemon}
                className="flex-1 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 font-bold text-lg"
              >
                💾 Salvar Edições
              </button>
              <button
                onClick={() => setShowEditPokemonModal(false)}
                className="flex-1 bg-gray-500 text-white py-3 rounded-lg hover:bg-gray-600 font-bold text-lg"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;