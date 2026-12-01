import React from 'react';
import { SaveData } from '../../types/game';
import { REGIONS } from '../../data/regions';
import { QUESTS } from '../../data/quests';
import { getEquippedRod } from '../../data/equipment';
import {
  PixelStardustIcon,
  PixelCatIcon,
  PixelShopIcon,
  PixelAlmanacIcon,
  PixelConstellationIcon,
  PixelRegionIcon,
  PixelAudioIcon,
  PixelPauseIcon,
  PixelFishingRodIcon,
  PixelQuestIcon
} from './PixelIcons';

interface HUDProps {
  saveData: SaveData;
  interactionPrompt: string | null;
  onInteract: () => void;
  onOpenShop: () => void;
  onOpenCollection: () => void;
  onOpenQuests: () => void;
  onOpenConstellations: () => void;
  onOpenRegions: () => void;
  onOpenWardrobe: () => void;
  onOpenWishing: () => void;
  onOpenPause: () => void;
  onToggleMute: () => void;
  isMuted: boolean;
}

export const HUD: React.FC<HUDProps> = ({
  saveData,
  interactionPrompt,
  onInteract,
  onOpenShop,
  onOpenCollection,
  onOpenQuests,
  onOpenConstellations,
  onOpenRegions,
  onOpenWardrobe,
  onOpenWishing,
  onOpenPause,
  onToggleMute,
  isMuted
}) => {
  // Required EXP formula
  const requiredExp = Math.round(50 * Math.pow(saveData.playerLevel, 1.45));
  const expProgress = Math.min(100, Math.round((saveData.playerExp / Math.max(1, requiredExp)) * 100));

  const currentRegion = REGIONS.find(r => r.id === saveData.currentRegionId) || REGIONS[0];
  const equippedRod = getEquippedRod(saveData);

  // Active uncompleted quest
  const activeQuest = QUESTS.find(q => !saveData.claimedQuestIds.includes(q.id));
  const currentProgress = activeQuest ? (saveData.questProgress[activeQuest.id] || 0) : 0;
  const isQuestDone = activeQuest ? saveData.completedQuestIds.includes(activeQuest.id) : false;

  return (
    <div className="ui-overlay">
      {/* Top HUD */}
      <div className="hud-top">
        {/* Player Level & EXP */}
        <div className="cosmic-panel player-card pointer-events-auto">
          <div className="level-badge">
            <span style={{ fontSize: '15px', color: '#fff', lineHeight: 1 }}>{saveData.playerLevel}</span>
            <small style={{ fontSize: '9px', color: '#fef08a' }}>LVL</small>
          </div>
          <div className="exp-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', fontFamily: 'var(--font-heading)' }}>
              <span>EXP</span>
              <span>{saveData.playerExp} / {requiredExp}</span>
            </div>
            <div className="exp-bar-bg">
              <div className="exp-bar-fill" style={{ width: `${expProgress}%` }} />
            </div>
          </div>
        </div>

        {/* Currency & Action shortcuts */}
        <div className="hud-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            type="button"
            className="cosmic-panel currency-badge wish-token-badge pointer-events-auto"
            onClick={onOpenWishing}
            style={{ cursor: 'pointer', background: '#0e0c29', borderColor: '#7c3aed' }}
            title="Celestial Wish Tokens - Click to Visit Fountain"
          >
            <span style={{ fontSize: '15px' }}>⭐</span>
            <span style={{ color: '#fef08a' }}>{saveData.wishTokens || 0} WISHES</span>
          </button>

          <div className="cosmic-panel currency-badge stardust-badge pointer-events-auto">
            <PixelStardustIcon size={20} />
            <span>{saveData.stardust.toLocaleString()} STARDUST</span>
          </div>

          <div className="quick-buttons pointer-events-auto" aria-label="Game menu shortcuts">
            <button
              className="quick-action-btn"
              onClick={onOpenWishing}
              title="Wishing Fountain (Buffs & Wishes)"
            >
              <div className="quick-action-icon"><span style={{ fontSize: '16px' }}>🌟</span></div>
              <span className="quick-action-label">WISH</span>
              <span className="quick-action-tooltip">Wishing Fountain</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={onOpenWardrobe}
              title="Cat Wardrobe (Change Breed & Outfits)"
            >
              <div className="quick-action-icon">
                <img
                  src={`/assets/character/${saveData.catBreed || 'celestial'}/CharacterPortraits/icon.png`}
                  alt="Cat Wardrobe"
                  style={{ width: '20px', height: '20px', imageRendering: 'pixelated', objectFit: 'contain' }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <span className="quick-action-label">CAT</span>
              <span className="quick-action-tooltip">Cat Wardrobe</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={onOpenShop}
              title="Cosmic Gear Emporium & Rod Armory"
            >
              <div className="quick-action-icon"><PixelShopIcon size={18} /></div>
              <span className="quick-action-label">SHOP</span>
              <span className="quick-action-tooltip">Gear & Armory</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={onOpenCollection}
              title="Star Almanac (Fish Species Catalog)"
            >
              <div className="quick-action-icon"><PixelAlmanacIcon size={18} /></div>
              <span className="quick-action-label">ALMANAC</span>
              <span className="quick-action-tooltip">Star Almanac</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={onOpenConstellations}
              title="Constellation Altar (Sky Map & Lore)"
            >
              <div className="quick-action-icon"><PixelConstellationIcon size={18} /></div>
              <span className="quick-action-label">STARS</span>
              <span className="quick-action-tooltip">Constellations</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={onOpenRegions}
              title="Cosmic Realm Gateway (Travel to Regions)"
            >
              <div className="quick-action-icon"><PixelRegionIcon size={18} /></div>
              <span className="quick-action-label">REALMS</span>
              <span className="quick-action-tooltip">Realm Travel</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={onToggleMute}
              title={isMuted ? "Unmute Audio (BGM & SFX)" : "Mute Audio"}
            >
              <div className="quick-action-icon"><PixelAudioIcon size={18} isMuted={isMuted} /></div>
              <span className="quick-action-label">{isMuted ? 'MUTED' : 'AUDIO'}</span>
              <span className="quick-action-tooltip">{isMuted ? 'Unmute Audio' : 'Mute Audio'}</span>
            </button>
            <button
              className="quick-action-btn"
              onClick={onOpenPause}
              title="System Pause & Controls Guide"
            >
              <div className="quick-action-icon"><PixelPauseIcon size={18} /></div>
              <span className="quick-action-label">MENU</span>
              <span className="quick-action-tooltip">Game Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Blessings Bar (Directly below top HUD) */}
      {(saveData.activeBlessings || []).filter(b => b.expiresAt > Date.now()).length > 0 && (
        <div style={{ position: 'absolute', top: '70px', right: '20px', display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end', zIndex: 10 }}>
          {(saveData.activeBlessings || [])
            .filter(b => b.expiresAt > Date.now())
            .map(b => {
              const secLeft = Math.max(0, Math.floor((b.expiresAt - Date.now()) / 1000));
              const m = Math.floor(secLeft / 60);
              const s = secLeft % 60;
              return (
                <div
                  key={b.id}
                  className="cosmic-panel pointer-events-auto"
                  onClick={onOpenWishing}
                  style={{
                    padding: '4px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11px',
                    cursor: 'pointer',
                    background: 'rgba(15, 23, 42, 0.85)',
                    border: '1px solid #38bdf8',
                    boxShadow: '0 0 10px rgba(56, 189, 248, 0.3)'
                  }}
                  title={`${b.description} (Click to open Wishing Fountain)`}
                >
                  <span style={{ fontSize: '14px' }}>{b.icon}</span>
                  <span style={{ color: '#fef08a', fontFamily: 'var(--font-heading)' }}>{b.name}</span>
                  <span style={{ color: '#38bdf8', fontFamily: 'var(--font-heading)', fontSize: '10px' }}>
                    {m}m {s < 10 ? '0' : ''}{s}s
                  </span>
                </div>
              );
            })}
        </div>
      )}

      {interactionPrompt && (
        <button type="button" className="prompt-banner pointer-events-auto" onClick={onInteract}>
          {interactionPrompt}
        </button>
      )}

      {/* Bottom HUD */}
      <div className="hud-bottom">
        {/* Current Region info */}
        <button type="button" className="cosmic-panel location-info pointer-events-auto" onClick={onOpenRegions} style={{ cursor: 'pointer' }}>
          <div className="region-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PixelRegionIcon size={16} />
            <span>{currentRegion.name}</span>
          </div>
          <div className="gear-subtitle" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <PixelFishingRodIcon size={14} />
            <span>{equippedRod.name} (Lv.{saveData.rodLevel})</span>
          </div>
        </button>

        {/* Mini Quest Tracker */}
        {activeQuest && (
          <button type="button" className="cosmic-panel mini-quest-card pointer-events-auto" onClick={onOpenQuests} style={{ cursor: 'pointer' }}>
            <div className="mini-quest-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <PixelQuestIcon size={16} />
              <span>ACTIVE QUEST</span>
            </div>
            <div className="mini-quest-desc">{activeQuest.title}</div>
            <div style={{ fontSize: '11px', color: isQuestDone ? '#4ade80' : '#38bdf8', fontFamily: 'var(--font-heading)' }}>
              {isQuestDone ? '★ READY TO CLAIM!' : `PROGRESS: ${currentProgress} / ${activeQuest.targetCount}`}
            </div>
          </button>
        )}
      </div>
    </div>
  );
};
