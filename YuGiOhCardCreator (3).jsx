import React, { useState, useRef, useEffect } from 'react';

const YuGiOhCardCreator = () => {
  const [inputText, setInputText] = useState('');
  const [pendulumEffect, setPendulumEffect] = useState('');
  const [flavorText, setFlavorText] = useState('');
  const [convertedText, setConvertedText] = useState('');
  const [convertedPendulumText, setConvertedPendulumText] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  
  const [cardImage, setCardImage] = useState(null);
  const [cardName, setCardName] = useState('');
  const [cardCategory, setCardCategory] = useState('monster');
  
  const [isNormalMonster, setIsNormalMonster] = useState(false);
  const [mainDeckType, setMainDeckType] = useState(null);
  const [extraDeckType, setExtraDeckType] = useState(null);
  const [subtypes, setSubtypes] = useState([]);
  const [spellTrapType, setSpellTrapType] = useState('normal');
  
  const [cardAttribute, setCardAttribute] = useState('DARK');
  const [cardLevel, setCardLevel] = useState(4);
  const [cardRank, setCardRank] = useState(4);
  const [cardLink, setCardLink] = useState(2);
  const [cardPendulumScale, setCardPendulumScale] = useState(1);
  const [cardAtk, setCardAtk] = useState('0');
  const [cardDef, setCardDef] = useState('0');
  const [cardRace, setCardRace] = useState('Dragon');
  const [showCardPreview, setShowCardPreview] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  
  const [archetypeName, setArchetypeName] = useState('Generic');
  const [archetypes, setArchetypes] = useState(() => {
    try {
      const saved = window.localStorage?.getItem('yugioh-archetypes');
      return saved ? JSON.parse(saved) : { 'Generic': [] };
    } catch {
      return { 'Generic': [] };
    }
  });
  const [selectedArchetype, setSelectedArchetype] = useState('Generic');
  const [showArchetypeView, setShowArchetypeView] = useState(false);
  const [newArchetypeName, setNewArchetypeName] = useState('');
  
  const fileInputRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage?.setItem('yugioh-archetypes', JSON.stringify(archetypes));
    } catch (e) {
      console.error('Could not save to localStorage:', e);
    }
  }, [archetypes]);

  const convertToPSCT = async (text, isPendulum = false) => {
    if (!text.trim()) {
      setError('Please enter a card effect to convert');
      return;
    }

    setIsConverting(true);
    setError('');

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are a Yu-Gi-Oh! PSCT expert. Convert this to proper PSCT format:\n\n"${text}"\n\nProvide ONLY the converted text, no explanations.`
          }]
        })
      });

      if (!response.ok) throw new Error('Failed to convert');

      const data = await response.json();
      const result = data.content.filter(b => b.type === 'text').map(b => b.text).join('\n').trim();

      if (isPendulum) setConvertedPendulumText(result);
      else setConvertedText(result);
    } catch (err) {
      setError('Failed to convert. Please try again.');
    } finally {
      setIsConverting(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setCardImage(event.target.result);
      reader.readAsDataURL(file);
    }
  };

  const toggleSubtype = (subtype) => {
    setSubtypes(prev => 
      prev.includes(subtype) ? prev.filter(s => s !== subtype) : [...prev, subtype]
    );
  };

  const getCardTypeString = () => {
    if (cardCategory !== 'monster') return spellTrapType.charAt(0).toUpperCase() + spellTrapType.slice(1);

    let types = [];
    if (extraDeckType) types.push(extraDeckType.charAt(0).toUpperCase() + extraDeckType.slice(1));
    else if (mainDeckType === 'ritual') types.push('Ritual');
    else if (mainDeckType === 'pendulum') types.push('Pendulum');
    
    subtypes.forEach(st => types.push(st.charAt(0).toUpperCase() + st.slice(1)));
    types.push(isNormalMonster ? 'Normal' : 'Effect');
    
    return types.length > 0 ? types.join('/') : 'Normal';
  };

  const saveCardToArchetype = () => {
    const cardData = {
      id: Date.now(),
      name: cardName,
      category: cardCategory,
      isNormalMonster,
      mainDeckType,
      extraDeckType,
      subtypes: [...subtypes],
      spellTrapType,
      attribute: cardAttribute,
      level: cardLevel,
      rank: cardRank,
      link: cardLink,
      pendulumScale: cardPendulumScale,
      atk: cardAtk,
      def: cardDef,
      race: cardRace,
      effect: convertedText,
      pendulumEffect: convertedPendulumText,
      flavorText,
      image: cardImage
    };

    setArchetypes(prev => ({
      ...prev,
      [archetypeName]: [...(prev[archetypeName] || []), cardData]
    }));

    alert(`Card "${cardName}" saved to ${archetypeName}!`);
    resetForm();
  };

  const resetForm = () => {
    setCardName('');
    setInputText('');
    setPendulumEffect('');
    setFlavorText('');
    setConvertedText('');
    setConvertedPendulumText('');
    setCardImage(null);
    setShowCardPreview(false);
    setIsNormalMonster(false);
    setMainDeckType(null);
    setExtraDeckType(null);
    setSubtypes([]);
  };

  const deleteCard = (archetype, cardId) => {
    if (confirm('Delete this card?')) {
      setArchetypes(prev => ({
        ...prev,
        [archetype]: prev[archetype].filter(card => card.id !== cardId)
      }));
    }
  };

  const createNewArchetype = () => {
    if (newArchetypeName.trim() && !archetypes[newArchetypeName]) {
      setArchetypes(prev => ({ ...prev, [newArchetypeName]: [] }));
      setArchetypeName(newArchetypeName);
      setNewArchetypeName('');
    }
  };

  const downloadSingleCard = async () => {
    if (!cardRef.current) return;
    setIsGeneratingImage(true);
    
    try {
      const html2canvas = (await import('https://cdn.skypack.dev/html2canvas@1.4.1')).default;
      const canvas = await html2canvas(cardRef.current, { scale: 3, backgroundColor: null });
      
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `${cardName.replace(/[^a-z0-9]/gi, '_')}_yugioh.png`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        setIsGeneratingImage(false);
      }, 'image/png');
    } catch (err) {
      console.error('Error:', err);
      setIsGeneratingImage(false);
      alert('Download failed.');
    }
  };

  const attributes = ['DARK', 'LIGHT', 'EARTH', 'WATER', 'FIRE', 'WIND', 'DIVINE'];
  const races = ['Dragon', 'Spellcaster', 'Warrior', 'Machine', 'Fiend', 'Fairy', 'Beast', 'Beast-Warrior', 'Dinosaur', 'Zombie', 'Aqua', 'Pyro', 'Thunder', 'Rock', 'Plant', 'Insect', 'Winged Beast', 'Reptile', 'Fish', 'Sea Serpent', 'Psychic', 'Illusion', 'Cyberse', 'Wyrm'];
  const extraDeckTypes = ['Fusion', 'Synchro', 'Xyz', 'Link'];
  const mainDeckSpecialTypes = ['Ritual', 'Pendulum'];
  const monsterSubtypes = ['Tuner', 'Gemini', 'Spirit', 'Union', 'Toon', 'Flip'];
  const spellTypes = ['Normal', 'Continuous', 'Quick-Play', 'Field', 'Equip', 'Ritual'];
  const trapTypes = ['Normal', 'Continuous', 'Counter'];

  const getAttributeColor = (attr) => ({
    DARK: '#8B5CF6', LIGHT: '#FCD34D', EARTH: '#92400E',
    WATER: '#3B82F6', FIRE: '#EF4444', WIND: '#10B981', DIVINE: '#F59E0B'
  }[attr] || '#8B5CF6');

  const getCardFrameColor = () => {
    if (cardCategory === 'spell') return 'from-teal-600 to-cyan-700';
    if (cardCategory === 'trap') return 'from-pink-700 to-purple-800';
    if (extraDeckType === 'fusion') return 'from-purple-700 to-violet-800';
    if (extraDeckType === 'synchro') return 'from-slate-100 to-gray-300';
    if (extraDeckType === 'xyz') return 'from-slate-900 to-black';
    if (extraDeckType === 'link') return 'from-blue-700 to-blue-900';
    if (mainDeckType === 'ritual') return 'from-blue-500 to-sky-600';
    if (isNormalMonster) return 'from-amber-600 to-yellow-700';
    return 'from-orange-700 to-amber-800';
  };

  const isPendulumMonster = cardCategory === 'monster' && mainDeckType === 'pendulum';
  const isMonster = cardCategory === 'monster';
  const effectText = isNormalMonster ? flavorText : convertedText;

  const renderCard = () => (
    <div ref={cardRef} className="relative mx-auto" style={{width: '420px', height: '614px'}}>
      <div className={`absolute inset-0 bg-gradient-to-br ${getCardFrameColor()} rounded-xl shadow-2xl shine-effect`}>
        <div className="absolute inset-0 holographic opacity-20 rounded-xl"></div>
        <div className="absolute inset-2 border-4 border-yellow-600 rounded-lg"></div>
        
        <div className="absolute top-6 left-6 right-6 h-10 bg-gradient-to-r from-slate-900 to-slate-800 rounded-lg flex items-center px-4 border-2 border-yellow-600">
          <span className="card-name-text text-white text-xl truncate">{cardName}</span>
        </div>

        {isMonster && (
          <>
            <div className="absolute top-6 right-8 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg" 
                 style={{backgroundColor: getAttributeColor(cardAttribute)}}>
              {cardAttribute[0]}
            </div>

            <div className="absolute top-20 left-6 right-6 flex justify-end gap-1">
              {extraDeckType === 'xyz' ? (
                [...Array(cardRank)].map((_, i) => (
                  <svg key={i} className="w-6 h-6" viewBox="0 0 24 24" fill="#FFD700">
                    <circle cx="12" cy="12" r="10"/>
                    <circle cx="12" cy="12" r="6" fill="#000"/>
                  </svg>
                ))
              ) : extraDeckType === 'link' ? (
                <div className="text-white font-bold text-lg bg-blue-600 px-3 py-1 rounded">LINK-{cardLink}</div>
              ) : (
                [...Array(cardLevel)].map((_, i) => (
                  <svg key={i} className="w-6 h-6 star-level" viewBox="0 0 24 24" fill="#FFD700">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                ))
              )}
            </div>

            {isPendulumMonster && (
              <>
                <div className="absolute top-[290px] left-2 w-12 h-16 bg-blue-600 rounded-lg flex items-center justify-center text-white border-2 border-blue-800">
                  <div className="text-2xl font-bold">{cardPendulumScale}</div>
                </div>
                <div className="absolute top-[290px] right-2 w-12 h-16 bg-red-600 rounded-lg flex items-center justify-center text-white border-2 border-red-800">
                  <div className="text-2xl font-bold">{cardPendulumScale}</div>
                </div>
              </>
            )}
          </>
        )}

        {(cardCategory === 'spell' || cardCategory === 'trap') && (
          <div className="absolute top-6 right-8">
            <div className="text-white font-bold text-xs bg-slate-800 px-3 py-1 rounded border border-yellow-600">
              {cardCategory === 'spell' ? '🔮 SPELL' : '⚠️ TRAP'}
            </div>
          </div>
        )}

        <div className={`absolute ${isMonster ? 'top-32' : 'top-20'} left-6 right-6 ${isMonster ? 'h-52' : 'h-60'} overflow-hidden rounded-lg border-4 border-slate-900 bg-slate-900`}>
          {cardImage && <img src={cardImage} alt="Card" className="w-full h-full object-cover"/>}
        </div>

        {isMonster && (
          <div className="absolute top-[360px] left-6 right-6">
            <div className="bg-gradient-to-r from-yellow-700 to-amber-700 px-3 py-1 rounded text-white text-xs font-bold border border-yellow-800">
              [{cardRace}/{getCardTypeString()}]
            </div>
          </div>
        )}

        {(cardCategory === 'spell' || cardCategory === 'trap') && (
          <div className="absolute top-[295px] right-6">
            <div className="bg-slate-900 px-3 py-1 rounded text-white text-xs font-bold border border-yellow-600">
              [{spellTrapType.toUpperCase()}]
            </div>
          </div>
        )}

        {isPendulumMonster ? (
          <>
            <div className="absolute top-[315px] left-16 right-16 h-12 bg-amber-50 border-2 border-slate-800 rounded p-2 overflow-hidden">
              <div className="text-[7px] font-semibold text-slate-700 mb-0.5">Pendulum Effect:</div>
              <div className="card-effect-text text-slate-900 leading-tight text-[7px]">{convertedPendulumText}</div>
            </div>
            <div className="absolute top-[372px] left-6 right-6 h-24 bg-amber-50 border-2 border-slate-800 rounded p-3 overflow-hidden">
              <div className="text-[7px] font-semibold text-slate-700 mb-0.5">Monster Effect:</div>
              <div className="card-effect-text text-slate-900 leading-tight">{convertedText}</div>
            </div>
          </>
        ) : (
          <div className={`absolute ${isMonster ? 'top-[395px]' : 'top-[310px]'} left-6 right-6 ${isMonster ? 'h-36' : 'h-48'} bg-amber-50 border-2 border-slate-800 rounded p-3 overflow-auto`}>
            <div className={`card-effect-text text-slate-900 leading-tight ${isNormalMonster ? 'italic' : ''}`}>{effectText}</div>
          </div>
        )}

        {isMonster && extraDeckType !== 'link' && (
          <div className="absolute bottom-6 right-6 flex gap-4">
            <div className="card-stats text-slate-900 font-bold flex items-center gap-1">
              <span className="text-xs">ATK/</span><span className="text-lg">{cardAtk}</span>
            </div>
            <div className="card-stats text-slate-900 font-bold flex items-center gap-1">
              <span className="text-xs">DEF/</span><span className="text-lg">{cardDef}</span>
            </div>
          </div>
        )}

        {isMonster && extraDeckType === 'link' && (
          <div className="absolute bottom-6 right-6">
            <div className="card-stats text-slate-900 font-bold flex items-center gap-1">
              <span className="text-xs">ATK/</span><span className="text-lg">{cardAtk}</span>
            </div>
          </div>
        )}

        <div className="absolute bottom-6 left-6 text-[8px] text-slate-900 font-mono">
          {Math.floor(Math.random() * 90000000 + 10000000)}
        </div>

        <div className="absolute bottom-4 right-32 w-6 h-6 bg-yellow-600 rounded-full border-2 border-yellow-900 flex items-center justify-center">
          <span className="text-white text-xs font-bold">★</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-4 sm:p-8">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@600;700;900&family=Spectral:wght@400;600&display=swap');
        .card-name-text { font-family: 'Crimson Pro', serif; font-weight: 900; letter-spacing: 0.5px; }
        .card-effect-text { font-family: 'Spectral', serif; font-size: 9px; line-height: 1.3; }
        .card-stats { font-family: 'Crimson Pro', serif; font-weight: 700; }
        .shine-effect { position: relative; overflow: hidden; }
        .shine-effect::before {
          content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%;
          background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
          animation: shine 3s infinite;
        }
        @keyframes shine {
          0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); }
          100% { transform: translateX(100%) translateY(100%) rotate(45deg); }
        }
        .holographic {
          background: linear-gradient(135deg, rgba(255, 0, 255, 0.1) 0%, rgba(0, 255, 255, 0.1) 25%, rgba(255, 255, 0, 0.1) 50%, rgba(0, 255, 255, 0.1) 75%, rgba(255, 0, 255, 0.1) 100%);
          background-size: 400% 400%;
          animation: holographic 6s ease infinite;
        }
        @keyframes holographic {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .star-level { filter: drop-shadow(0 0 2px rgba(255, 215, 0, 0.8)); }
      `}</style>

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-purple-400 to-blue-400 mb-3" style={{fontFamily: 'Crimson Pro, serif'}}>
            Yu-Gi-Oh! Card Creator
          </h1>
          <div className="flex justify-center gap-4 mt-4">
            <button onClick={() => setShowArchetypeView(false)}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${!showArchetypeView ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
              Create Cards
            </button>
            <button onClick={() => setShowArchetypeView(true)}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${showArchetypeView ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
              Browse Archetypes
            </button>
          </div>
        </div>

        {!showArchetypeView && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* LEFT PANEL - Card Construction */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-slate-800/90 to-blue-900/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-blue-500/30 p-6">
                <h2 className="text-2xl font-bold text-blue-100 mb-4" style={{fontFamily: 'Crimson Pro, serif'}}>1. Card Construction</h2>
                
                <div className="space-y-4">
                  {/* Category Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-blue-200 mb-2">Card Category</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button onClick={() => { setCardCategory('monster'); setIsNormalMonster(false); setMainDeckType(null); setExtraDeckType(null); setSubtypes([]); }}
                        className={`py-2 px-4 rounded-lg font-semibold transition-all ${cardCategory === 'monster' ? 'bg-orange-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                        Monster
                      </button>
                      <button onClick={() => { setCardCategory('spell'); setSpellTrapType('normal'); }}
                        className={`py-2 px-4 rounded-lg font-semibold transition-all ${cardCategory === 'spell' ? 'bg-teal-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                        Spell
                      </button>
                      <button onClick={() => { setCardCategory('trap'); setSpellTrapType('normal'); }}
                        className={`py-2 px-4 rounded-lg font-semibold transition-all ${cardCategory === 'trap' ? 'bg-pink-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                        Trap
                      </button>
                    </div>
                  </div>

                  {/* Card Name */}
                  <div>
                    <label className="block text-sm font-semibold text-blue-200 mb-2">Card Name</label>
                    <input type="text" value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Enter card name..."
                      className="w-full p-3 bg-slate-900/50 border-2 border-blue-500/30 rounded-lg text-blue-100" />
                  </div>

                  {/* Monster Type Selection */}
                  {isMonster && (
                    <>
                      <div>
                        <label className="block text-sm font-semibold text-blue-200 mb-2">Base Type (Required)</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => setIsNormalMonster(false)}
                            className={`py-2 px-4 rounded-lg font-semibold ${!isNormalMonster ? 'bg-orange-600 text-white border-2 border-orange-400' : 'bg-slate-700 text-slate-300'}`}>
                            Effect
                          </button>
                          <button onClick={() => setIsNormalMonster(true)}
                            className={`py-2 px-4 rounded-lg font-semibold ${isNormalMonster ? 'bg-amber-600 text-white border-2 border-amber-400' : 'bg-slate-700 text-slate-300'}`}>
                            Normal
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-blue-200 mb-2">Main Deck Special (Optional)</label>
                        <div className="flex flex-wrap gap-2">
                          {mainDeckSpecialTypes.map(type => (
                            <button key={type} onClick={() => {
                              setMainDeckType(mainDeckType === type.toLowerCase() ? null : type.toLowerCase());
                              if (mainDeckType !== type.toLowerCase()) setExtraDeckType(null);
                            }}
                              className={`px-3 py-1 rounded text-sm font-semibold ${mainDeckType === type.toLowerCase() ? 'bg-blue-600 text-white border-2 border-blue-400' : 'bg-slate-700 text-slate-300'}`}>
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-blue-200 mb-2">Extra Deck (Optional)</label>
                        <div className="flex flex-wrap gap-2">
                          {extraDeckTypes.map(type => (
                            <button key={type} onClick={() => {
                              setExtraDeckType(extraDeckType === type.toLowerCase() ? null : type.toLowerCase());
                              if (extraDeckType !== type.toLowerCase()) setMainDeckType(null);
                            }}
                              className={`px-3 py-1 rounded text-sm font-semibold ${extraDeckType === type.toLowerCase() ? 'bg-purple-600 text-white border-2 border-purple-400' : 'bg-slate-700 text-slate-300'}`}>
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-blue-200 mb-2">Subtypes (Multi-select)</label>
                        <div className="flex flex-wrap gap-2">
                          {monsterSubtypes.map(subtype => (
                            <button key={subtype} onClick={() => toggleSubtype(subtype.toLowerCase())}
                              className={`px-3 py-1 rounded text-sm font-semibold ${subtypes.includes(subtype.toLowerCase()) ? 'bg-green-600 text-white border-2 border-green-400' : 'bg-slate-700 text-slate-300'}`}>
                              {subtype}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="p-3 bg-blue-900/30 rounded-lg border border-blue-500/30">
                        <p className="text-xs text-blue-200 mb-1">Current Type:</p>
                        <p className="text-sm text-blue-100 font-semibold">{cardRace}/{getCardTypeString()}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-blue-200 mb-2">Attribute</label>
                          <select value={cardAttribute} onChange={(e) => setCardAttribute(e.target.value)}
                            className="w-full p-3 bg-slate-900/50 border-2 border-blue-500/30 rounded-lg text-blue-100">
                            {attributes.map(attr => <option key={attr} value={attr}>{attr}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-blue-200 mb-2">
                            {extraDeckType === 'xyz' ? 'Rank' : extraDeckType === 'link' ? 'Link Rating' : 'Level'}
                          </label>
                          <input type="number" min="1" max="12"
                            value={extraDeckType === 'xyz' ? cardRank : extraDeckType === 'link' ? cardLink : cardLevel}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              if (extraDeckType === 'xyz') setCardRank(val);
                              else if (extraDeckType === 'link') setCardLink(val);
                              else setCardLevel(val);
                            }}
                            className="w-full p-3 bg-slate-900/50 border-2 border-blue-500/30 rounded-lg text-blue-100" />
                        </div>
                      </div>

                      {isPendulumMonster && (
                        <div>
                          <label className="block text-sm font-semibold text-blue-200 mb-2">Pendulum Scale</label>
                          <input type="number" min="0" max="13" value={cardPendulumScale}
                            onChange={(e) => setCardPendulumScale(parseInt(e.target.value))}
                            className="w-full p-3 bg-slate-900/50 border-2 border-blue-500/30 rounded-lg text-blue-100" />
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-semibold text-blue-200 mb-2">Monster Race</label>
                        <select value={cardRace} onChange={(e) => setCardRace(e.target.value)}
                          className="w-full p-3 bg-slate-900/50 border-2 border-blue-500/30 rounded-lg text-blue-100">
                          {races.map(race => <option key={race} value={race}>{race}</option>)}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-blue-200 mb-2">ATK</label>
                          <input type="text" value={cardAtk} onChange={(e) => setCardAtk(e.target.value)}
                            className="w-full p-3 bg-slate-900/50 border-2 border-blue-500/30 rounded-lg text-blue-100" />
                        </div>
                        {extraDeckType !== 'link' && (
                          <div>
                            <label className="block text-sm font-semibold text-blue-200 mb-2">DEF</label>
                            <input type="text" value={cardDef} onChange={(e) => setCardDef(e.target.value)}
                              className="w-full p-3 bg-slate-900/50 border-2 border-blue-500/30 rounded-lg text-blue-100" />
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {/* Spell/Trap Type Selection */}
                  {cardCategory === 'spell' && (
                    <div>
                      <label className="block text-sm font-semibold text-blue-200 mb-2">Spell Type</label>
                      <div className="flex flex-wrap gap-2">
                        {spellTypes.map(type => (
                          <button key={type} onClick={() => setSpellTrapType(type.toLowerCase())}
                            className={`px-3 py-1 rounded text-sm font-semibold ${spellTrapType === type.toLowerCase() ? 'bg-teal-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {cardCategory === 'trap' && (
                    <div>
                      <label className="block text-sm font-semibold text-blue-200 mb-2">Trap Type</label>
                      <div className="flex flex-wrap gap-2">
                        {trapTypes.map(type => (
                          <button key={type} onClick={() => setSpellTrapType(type.toLowerCase())}
                            className={`px-3 py-1 rounded text-sm font-semibold ${spellTrapType === type.toLowerCase() ? 'bg-pink-600 text-white' : 'bg-slate-700 text-slate-300'}`}>
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Image Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-blue-200 mb-2">Card Artwork</label>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()}
                      className="w-full p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg border-2 border-dashed border-blue-400/50 flex items-center justify-center gap-2">
                      {cardImage ? 'Change Image' : 'Upload Artwork'}
                    </button>
                  </div>

                  {/* Archetype Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-blue-200 mb-2">Archetype</label>
                    <select value={archetypeName} onChange={(e) => setArchetypeName(e.target.value)}
                      className="w-full p-3 bg-slate-900/50 border-2 border-blue-500/30 rounded-lg text-blue-100">
                      {Object.keys(archetypes).map(name => <option key={name} value={name}>{name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Effect/Text Input */}
              <div className="bg-gradient-to-br from-slate-800/90 to-purple-900/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-purple-500/30 p-6">
                <h2 className="text-2xl font-bold text-purple-100 mb-4" style={{fontFamily: 'Crimson Pro, serif'}}>
                  2. {isNormalMonster ? 'Flavor Text' : isPendulumMonster ? 'Card Effects' : 'Card Effect'}
                </h2>

                {isNormalMonster ? (
                  <textarea value={flavorText} onChange={(e) => setFlavorText(e.target.value)}
                    placeholder="Enter flavor text for your Normal Monster..."
                    className="w-full h-32 p-4 bg-slate-900/50 border-2 border-purple-500/30 rounded-xl text-purple-100 resize-none" />
                ) : isPendulumMonster ? (
                  <>
                    <div className="mb-4">
                      <label className="block text-sm font-semibold text-purple-200 mb-2">Pendulum Zone Effect</label>
                      <textarea value={pendulumEffect} onChange={(e) => setPendulumEffect(e.target.value)}
                        placeholder="Enter pendulum zone effect..."
                        className="w-full h-24 p-4 bg-slate-900/50 border-2 border-purple-500/30 rounded-xl text-purple-100 resize-none" />
                      <button onClick={() => convertToPSCT(pendulumEffect, true)} disabled={isConverting || !pendulumEffect.trim()}
                        className="mt-2 w-full bg-blue-600 text-white py-2 rounded-lg font-semibold disabled:bg-slate-600">
                        Convert Pendulum Effect
                      </button>
                      {convertedPendulumText && (
                        <div className="mt-2 p-3 bg-green-900/30 border border-green-500/50 rounded-lg">
                          <p className="text-sm text-green-100">{convertedPendulumText}</p>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-purple-200 mb-2">Monster Effect</label>
                      <textarea value={inputText} onChange={(e) => setInputText(e.target.value)}
                        placeholder="Enter monster effect..."
                        className="w-full h-24 p-4 bg-slate-900/50 border-2 border-purple-500/30 rounded-xl text-purple-100 resize-none" />
                      <button onClick={() => convertToPSCT(inputText, false)} disabled={isConverting || !inputText.trim()}
                        className="mt-2 w-full bg-purple-600 text-white py-2 rounded-lg font-semibold disabled:bg-slate-600">
                        Convert Monster Effect
                      </button>
                      {convertedText && (
                        <div className="mt-2 p-3 bg-green-900/30 border border-green-500/50 rounded-lg">
                          <p className="text-sm text-green-100">{convertedText}</p>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    <textarea value={inputText} onChange={(e) => setInputText(e.target.value)}
                      placeholder="Enter your card effect..."
                      className="w-full h-32 p-4 bg-slate-900/50 border-2 border-purple-500/30 rounded-xl text-purple-100 resize-none" />
                    <button onClick={() => convertToPSCT(inputText, false)} disabled={isConverting || !inputText.trim()}
                      className="mt-4 w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold py-3 rounded-xl disabled:bg-slate-600">
                      {isConverting ? 'Converting...' : 'Convert to PSCT'}
                    </button>
                    {convertedText && (
                      <div className="mt-4 p-4 bg-green-900/30 border border-green-500/50 rounded-lg">
                        <p className="text-sm text-green-100">{convertedText}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* RIGHT PANEL - Preview */}
            <div className="lg:sticky lg:top-8 lg:h-fit">
              <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/30 p-8">
                <h2 className="text-2xl font-bold text-slate-100 mb-6 text-center" style={{fontFamily: 'Crimson Pro, serif'}}>
                  3. Card Preview
                </h2>
                
                <div className="flex justify-center mb-6">
                  <button onClick={() => setShowCardPreview(true)}
                    disabled={!cardName || (!convertedText && !flavorText && !convertedPendulumText) || !cardImage}
                    className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 disabled:from-slate-600 disabled:to-slate-700 text-white font-bold rounded-xl shadow-lg disabled:cursor-not-allowed">
                    {!cardName ? 'Enter Card Name' : (!convertedText && !flavorText && !convertedPendulumText) ? 'Add Effect/Flavor' : !cardImage ? 'Upload Artwork' : 'Generate Preview ✨'}
                  </button>
                </div>

                {showCardPreview && cardName && (convertedText || flavorText || convertedPendulumText) && cardImage ? (
                  <>
                    {renderCard()}
                    <div className="mt-6 space-y-3">
                      <button onClick={downloadSingleCard} disabled={isGeneratingImage}
                        className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg font-semibold">
                        {isGeneratingImage ? 'Generating...' : 'Download Card (PNG)'}
                      </button>
                      <button onClick={saveCardToArchetype}
                        className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold">
                        Save to {archetypeName}
                      </button>
                      <button onClick={() => { setShowCardPreview(false); resetForm(); }}
                        className="w-full py-3 bg-slate-700 text-white rounded-lg">
                        Create Another Card
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="w-full aspect-[420/614] bg-gradient-to-br from-slate-700/50 to-slate-800/50 rounded-xl border-2 border-dashed border-slate-600 flex flex-col items-center justify-center gap-4 text-slate-400">
                    <p className="font-semibold text-lg">Fill in all details</p>
                    <p className="text-sm">Complete the form to preview your card</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {showArchetypeView && (
          <div className="bg-gradient-to-br from-slate-800/90 to-purple-900/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-purple-500/30 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-purple-100">Your Archetypes</h2>
              <div className="flex gap-2">
                <input type="text" value={newArchetypeName} onChange={(e) => setNewArchetypeName(e.target.value)}
                  placeholder="New archetype..." className="px-3 py-2 bg-slate-900/50 border-2 border-purple-500/30 rounded-lg text-purple-100" />
                <button onClick={createNewArchetype} className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold">
                  Create
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {Object.entries(archetypes).map(([name, cards]) => (
                <div key={name} className="bg-slate-900/50 border border-purple-500/30 rounded-lg p-4">
                  <h3 className="text-xl font-bold text-purple-200 mb-2">{name}</h3>
                  <p className="text-sm text-purple-400 mb-2">{cards.length} cards</p>
                  <button onClick={() => setSelectedArchetype(name)}
                    className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold mb-2">
                    View Cards
                  </button>
                </div>
              ))}
            </div>

            {selectedArchetype && archetypes[selectedArchetype]?.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xl font-bold text-purple-100 mb-4">{selectedArchetype} Cards</h3>
                <div className="grid md:grid-cols-4 gap-4">
                  {archetypes[selectedArchetype].map((card) => (
                    <div key={card.id} className="bg-slate-900/50 border border-purple-500/30 rounded-lg p-3">
                      <div className="aspect-[420/614] bg-slate-800 rounded mb-2 overflow-hidden">
                        {card.image && <img src={card.image} alt={card.name} className="w-full h-full object-cover"/>}
                      </div>
                      <p className="text-purple-100 font-semibold text-sm">{card.name}</p>
                      <button onClick={() => deleteCard(selectedArchetype, card.id)}
                        className="w-full mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm">
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default YuGiOhCardCreator;