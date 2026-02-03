
import React, { useState } from 'react';
import { UserStats } from '../types';
import { auth, db } from '../lib/firebase';
import { signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

interface UserProfileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  userStats: UserStats;
}

const PREMIUM_EMOJIS = [
  '🜂', '🜁', '🧠✨', '🧬', '📚🔥', '🧿', '🜃', '🧠⚡', 
  '🕯️', '🧩', '🪐', '🗝️', '🧠📈', '🪄', '🏛️', '🧠🜄', 
  '📖🪶', '🧠🧭', '🧬🔬', '🌌'
];

const AVATAR_COLLECTIONS = [
  {
    category: "Times (M/F)",
    items: [
      { name: "Flamengo M", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=FlamengoM&topType=shortHair&clothingType=hoodie&clothingColor=ff0000" },
      { name: "Flamengo F", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=FlamengoF&topType=longHair&clothingType=hoodie&clothingColor=ff0000" },
      { name: "Vasco M", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=VascoM&topType=shortHair&clothingType=hoodie&clothingColor=ffffff" },
      { name: "Vasco F", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=VascoF&topType=longHair&clothingType=hoodie&clothingColor=ffffff" },
      { name: "Palmeiras M", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=PalmeirasM&topType=shortHair&clothingType=hoodie&clothingColor=008000" },
      { name: "Palmeiras F", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=PalmeirasF&topType=longHair&clothingType=hoodie&clothingColor=008000" },
      { name: "Corinthians M", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=CorinthiansM&topType=shortHair&clothingType=hoodie&clothingColor=000000" },
      { name: "Corinthians F", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=CorinthiansF&topType=longHair&clothingType=hoodie&clothingColor=000000" },
      { name: "São Paulo M", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=SPM&topType=shortHair&clothingType=hoodie&clothingColor=ff0000" },
      { name: "São Paulo F", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=SPF&topType=longHair&clothingType=hoodie&clothingColor=ff0000" },
    ]
  },
  {
    category: "Estilo Estudo",
    items: [
      { name: "Headphones M", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&accessories=wayfarers" },
      { name: "Coffee F", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka&accessories=wayfarers" },
      { name: "Lab Coat", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Doc&clothingType=collarAndSweater" },
      { name: "Writing M", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=James&accessories=prescription01" },
      { name: "Tablet F", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vivian&accessories=prescription02" },
      { name: "Night Owl", url: "https://api.dicebear.com/7.x/avataaars/svg?seed=George&accessories=prescription01" },
    ]
  },
  {
    category: "Ilustrados",
    items: [
      { name: "Minimal Dark", url: "https://api.dicebear.com/7.x/bottts/svg?seed=Dark&backgroundColor=0a0a0a" },
      { name: "Minimal Light", url: "https://api.dicebear.com/7.x/bottts/svg?seed=Light&backgroundColor=f5f5f5" },
      { name: "Chibi Med", url: "https://api.dicebear.com/7.x/pixel-art/svg?seed=Med" },
      { name: "Anime Study", url: "https://api.dicebear.com/7.x/adventurer/svg?seed=Study" },
    ]
  }
];

const UserProfileMenu: React.FC<UserProfileMenuProps> = ({ isOpen, onClose, userStats }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(userStats.displayName);
  const [selectedAvatar, setSelectedAvatar] = useState(userStats.photoURL || AVATAR_COLLECTIONS[0].items[0].url);
  const [selectedEmoji, setSelectedEmoji] = useState(userStats.premiumEmoji || PREMIUM_EMOJIS[0]);
  const [selectedTheme, setSelectedTheme] = useState<'dark' | 'light'>(userStats.themePreference || 'dark');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogout = () => signOut(auth);

  const handleSave = async () => {
    if (!auth.currentUser || loading) return;
    setLoading(true);
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, { 
        displayName: newName, 
        photoURL: selectedAvatar,
        themePreference: selectedTheme,
        premiumEmoji: userStats.isPremium ? selectedEmoji : null
      });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-8 border-b border-neutral-100 dark:border-neutral-800 flex justify-between items-center bg-neutral-50 dark:bg-neutral-900/50">
          <h2 className="text-xl font-black text-neutral-900 dark:text-white uppercase tracking-tighter italic">
            {isEditing ? "Editar Perfil e Identidade" : "Sua Conta Nexus"}
          </h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div className="p-8 max-h-[75vh] overflow-y-auto no-scrollbar">
          {isEditing ? (
            <div className="space-y-10">
              {/* Header de Preview */}
              <div className="flex items-center gap-6 p-6 bg-neutral-50 dark:bg-neutral-950 rounded-[2rem] border border-neutral-100 dark:border-neutral-800">
                <div className="relative">
                  <img src={selectedAvatar} alt="Preview" className="w-20 h-20 rounded-2xl border-2 border-blue-600 shadow-xl bg-white" />
                  {userStats.isPremium && (
                    <div className="absolute -bottom-2 -right-2 bg-blue-600 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-lg">
                      {selectedEmoji}
                    </div>
                  )}
                </div>
                <div>
                   <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-1">Preview no Ranking</p>
                   <h3 className="text-lg font-black text-neutral-900 dark:text-white flex items-center gap-2">
                     {newName || 'Estudante'} {userStats.isPremium && selectedEmoji}
                   </h3>
                </div>
              </div>

              {/* Seleção de Avatar */}
              <div className="space-y-6">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-1">👤 Galeria de Avatares</label>
                {AVATAR_COLLECTIONS.map((coll, idx) => (
                  <div key={idx} className="space-y-3">
                    <p className="text-[9px] font-bold text-neutral-500 uppercase px-1">{coll.category}</p>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                      {coll.items.map((item, i) => (
                        <button 
                          key={i} 
                          onClick={() => setSelectedAvatar(item.url)} 
                          title={item.name}
                          className={`aspect-square rounded-xl overflow-hidden border-2 transition-all bg-white/5 ${selectedAvatar === item.url ? 'border-blue-500 scale-110 shadow-lg' : 'border-transparent opacity-40 hover:opacity-100'}`}
                        >
                          <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Seleção de Emoji Premium */}
              {userStats.isPremium && (
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest px-1">🎖️ Símbolo Premium de Status</label>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {PREMIUM_EMOJIS.map((emoji, i) => (
                      <button 
                        key={i} 
                        onClick={() => setSelectedEmoji(emoji)} 
                        className={`p-3 rounded-xl border-2 transition-all flex items-center justify-center text-xl ${selectedEmoji === emoji ? 'bg-blue-600 border-blue-600 text-white shadow-lg scale-110' : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-100 dark:border-neutral-800 text-neutral-400 hover:text-blue-500'}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Nome */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-1">Nome de Exibição</label>
                <input type="text" maxLength={20} className="w-full bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl py-4 px-6 text-neutral-900 dark:text-white outline-none focus:border-blue-600 transition-all" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>

              {/* Preferência de Tema */}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-1">🎨 Experiência Visual</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setSelectedTheme('dark')}
                    className={`flex items-center justify-center gap-3 p-4 rounded-2xl border transition-all ${selectedTheme === 'dark' ? 'bg-neutral-900 border-blue-600 text-white shadow-lg' : 'bg-neutral-50 border-neutral-200 text-neutral-400 dark:bg-neutral-950 dark:border-neutral-800'}`}
                  >
                    <span className="text-lg">🌙</span>
                    <span className="text-[10px] font-black uppercase tracking-widest">Nexus Dark</span>
                  </button>
                  <button 
                    onClick={() => setSelectedTheme('light')}
                    className={`flex items-center justify-center gap-3 p-4 rounded-2xl border transition-all ${selectedTheme === 'light' ? 'bg-white border-blue-600 text-neutral-900 shadow-lg' : 'bg-neutral-50 border-neutral-200 text-neutral-400 dark:bg-neutral-950 dark:border-neutral-800'}`}
                  >
                    <span className="text-lg">☀️</span>
                    <span className="text-[10px] font-black uppercase tracking-widest">Nexus Light</span>
                  </button>
                </div>
              </div>

              <div className="flex gap-4 pt-4 sticky bottom-0 bg-white dark:bg-neutral-900 py-4 border-t border-neutral-100 dark:border-neutral-800">
                <button onClick={handleSave} disabled={loading} className="flex-grow bg-blue-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs shadow-lg shadow-blue-600/20">{loading ? "..." : "Confirmar Mudanças"}</button>
                <button onClick={() => setIsEditing(false)} className="px-6 py-4 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 font-bold rounded-2xl text-xs uppercase tracking-widest">Voltar</button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center gap-6 bg-neutral-50 dark:bg-neutral-950/50 p-6 rounded-3xl border border-neutral-100 dark:border-neutral-800 shadow-sm relative overflow-hidden">
                {userStats.isPremium && <div className="absolute top-0 right-0 p-12 bg-blue-600/5 rounded-full -mr-16 -mt-16"></div>}
                <div className="relative">
                  <img src={userStats.photoURL || AVATAR_COLLECTIONS[0].items[0].url} alt="Perfil" className="w-16 h-16 rounded-2xl shadow-lg border-2 border-white dark:border-neutral-800 bg-white" />
                  {userStats.isPremium && (
                    <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white w-6 h-6 rounded-md flex items-center justify-center text-[10px] shadow-lg">
                      {userStats.premiumEmoji || '✨'}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-black text-neutral-900 dark:text-white truncate mb-1 flex items-center gap-2">
                    {userStats.displayName}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${userStats.plan === 'premium' ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'}`}>
                      {userStats.plan === 'premium' ? '✨ Premium Elite' : 'Básico'}
                    </span>
                    <span className="text-[10px] opacity-40 uppercase font-bold tracking-widest">{userStats.ciclo}</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setIsEditing(true)} className="w-full flex items-center justify-between p-5 bg-neutral-50 dark:bg-neutral-800/30 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-2xl border border-neutral-100 dark:border-neutral-800 transition-all text-neutral-900 dark:text-white text-[10px] font-bold uppercase tracking-widest">
                  Editar Identidade Visual e Status <span>🎨</span>
                </button>
                <button onClick={handleLogout} className="w-full flex items-center justify-between p-5 bg-rose-50/50 dark:bg-red-500/5 hover:bg-rose-100 dark:hover:bg-red-500/10 rounded-2xl border border-rose-100 dark:border-red-500/10 transition-all text-rose-600 dark:text-red-500 text-[10px] font-bold uppercase tracking-widest">
                  Sair da Sessão Nexus <span>⎋</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfileMenu;
